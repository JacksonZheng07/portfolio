/** A tiny Python-shaped language: tokenizer, Pratt parser and an evaluator that yields after every statement. */
export type Tok = { t: "num" | "str" | "name" | "op" | "nl" | "in" | "out" | "end"; v: string; line: number };
export type Expr =
  | { k: "num"; v: number }
  | { k: "str"; v: string }
  | { k: "bool"; v: boolean }
  | { k: "var"; name: string; line: number }
  | { k: "un"; op: string; e: Expr }
  | { k: "bin"; op: string; l: Expr; r: Expr; line: number };
export type Stmt =
  | { k: "set"; name: string; e: Expr; line: number }
  | { k: "print"; args: Expr[]; line: number }
  | { k: "if"; cond: Expr; body: Stmt[]; other: Stmt[]; line: number }
  | { k: "while"; cond: Expr; body: Stmt[]; line: number };
export type Value = number | string | boolean;
export type Step = { line: number; vars: Record<string, Value>; out: string[] };

export class LangError extends Error {
  constructor(message: string, public line: number) {
    super(message);
  }
}

export const MAX_STEPS = 2000;
// Anyone can type anything here, so every input that could freeze or crash the page has a limit.
export const MAX_SOURCE = 5000, MAX_VALUES = 60, MAX_OUTPUT = 10_000;

const exact = (v: number, line: number) => {
  if (!Number.isFinite(v) || (Number.isInteger(v) && !Number.isSafeInteger(v))) throw new LangError("that number is too big to keep exact here", line);
  return v;
};

export function tokenize(src: string): Tok[] {
  if (src.length > MAX_SOURCE) throw new LangError(`programs here stop at ${MAX_SOURCE.toLocaleString("en-US")} characters`, 1);
  const out: Tok[] = [];
  const indents = [0];
  src.split("\n").forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim() || raw.trim().startsWith("#")) return;
    if (/^\s*\t/.test(raw)) throw new LangError("indent with spaces, not tabs", line);
    const depth = raw.length - raw.trimStart().length;
    if (depth > indents[indents.length - 1]) {
      indents.push(depth);
      out.push({ t: "in", v: "", line });
    }
    while (depth < indents[indents.length - 1]) {
      indents.pop();
      out.push({ t: "out", v: "", line });
    }
    if (depth !== indents[indents.length - 1]) throw new LangError("this indent doesn't match any block above", line);
    const re = /\s*(?:(\d+(?:\.\d+)?)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(\*\*|\/\/|==|!=|<=|>=|[-+*/%<>=():,])|(#.*)|(\S))/gy;
    const body = raw.trimEnd();
    re.lastIndex = depth;
    for (let m; re.lastIndex < body.length && (m = re.exec(body)); ) {
      if (m[5]) break;
      if (m[6]) throw new LangError(`unexpected character ${m[6]}`, line);
      if (m[1]) out.push({ t: "num", v: m[1], line });
      else if (m[2]) out.push({ t: "str", v: m[2].slice(1, -1), line });
      else if (m[3]) out.push({ t: "name", v: m[3], line });
      else out.push({ t: "op", v: m[4], line });
    }
    out.push({ t: "nl", v: "", line });
  });
  const line = src.split("\n").length;
  while (indents.length > 1) {
    indents.pop();
    out.push({ t: "out", v: "", line });
  }
  out.push({ t: "end", v: "", line });
  return out;
}

// A Map, so names like toString aren't mistaken for operators.
const POWER = new Map(Object.entries({
  or: 1, and: 2, "==": 4, "!=": 4, "<": 4, ">": 4, "<=": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "//": 6, "%": 6, "**": 8,
}));
const KEYWORDS = new Set(["if", "else", "while", "and", "or", "not", "True", "False", "print"]);

export function parse(src: string): Stmt[] {
  const toks = tokenize(src);
  let i = 0, values = 0;
  const peek = () => toks[i];
  const is = (v: string) => (peek().t === "op" || peek().t === "name") && peek().v === v;
  const label = (k: Tok) => (k.t === "nl" || k.t === "end" ? "the end of the line" : k.t === "in" || k.t === "out" ? "a change of indent" : k.v);
  const want = (v: string) => {
    if (!is(v)) throw new LangError(`expected ${v} but found ${label(peek())}`, peek().line);
    return toks[i++];
  };

  const expr = (min = 0): Expr => {
    const k = toks[i++];
    // Counting values bounds the depth of the tree too, whichever way it leans.
    if (++values > MAX_VALUES) throw new LangError(`a line can hold at most ${MAX_VALUES} values`, k.line);
    let left: Expr;
    if (k.t === "num") left = { k: "num", v: exact(Number(k.v), k.line) };
    else if (k.t === "str") left = { k: "str", v: k.v };
    else if (k.t === "op" && k.v === "(") {
      left = expr();
      want(")");
    } else if (k.t === "op" && k.v === "-") left = { k: "un", op: "-", e: expr(7) };
    else if (k.t === "name" && k.v === "not") left = { k: "un", op: "not", e: expr(3) };
    else if (k.t === "name" && (k.v === "True" || k.v === "False")) left = { k: "bool", v: k.v === "True" };
    else if (k.t === "name" && !KEYWORDS.has(k.v)) left = { k: "var", name: k.v, line: k.line };
    else throw new LangError(`expected a value but found ${label(k)}`, k.line);

    for (;;) {
      const o = peek();
      const p = o.t === "op" || o.t === "name" ? POWER.get(o.v) : undefined;
      if (p === undefined || p < min) return left;
      i++;
      // ** binds to the right, everything else to the left. Its right side may start with a minus, which prefix parsing handles.
      left = { k: "bin", op: o.v, l: left, r: expr(o.v === "**" ? p : p + 1), line: o.line };
    }
  };

  const eol = () => {
    if (peek().t !== "nl") throw new LangError(`expected the end of the line but found ${label(peek())}`, peek().line);
    i++;
  };
  const block = (): Stmt[] => {
    want(":");
    eol();
    if (peek().t !== "in") throw new LangError("expected an indented block", peek().line);
    i++;
    const body: Stmt[] = [];
    while (peek().t !== "out") body.push(stmt());
    i++;
    return body;
  };
  const stmt = (): Stmt => {
    values = 0;
    const k = peek();
    if (k.t === "in") throw new LangError("unexpected indent", k.line);
    if (is("while")) {
      i++;
      const cond = expr();
      return { k: "while", cond, body: block(), line: k.line };
    }
    if (is("if")) {
      i++;
      const cond = expr();
      const body = block();
      let other: Stmt[] = [];
      if (is("else")) {
        i++;
        other = block();
      }
      return { k: "if", cond, body, other, line: k.line };
    }
    if (is("print")) {
      i++;
      want("(");
      const args: Expr[] = [];
      while (!is(")")) {
        args.push(expr());
        if (!is(")")) want(",");
      }
      want(")");
      eol();
      return { k: "print", args, line: k.line };
    }
    if (k.t !== "name" || KEYWORDS.has(k.v)) throw new LangError(`a line can't start with ${label(k)}`, k.line);
    i++;
    want("=");
    const e = expr();
    eol();
    return { k: "set", name: k.v, e, line: k.line };
  };

  const out: Stmt[] = [];
  while (peek().t !== "end") out.push(stmt());
  return out;
}

const typeName = (v: Value) => (typeof v === "number" ? "a number" : typeof v === "string" ? "text" : "True/False");
export const show = (v: Value) => (typeof v === "boolean" ? (v ? "True" : "False") : String(v));

export function evaluate(e: Expr, vars: Record<string, Value>, line: number): Value {
  if (e.k === "num" || e.k === "str" || e.k === "bool") return e.v;
  if (e.k === "var") {
    if (!Object.hasOwn(vars, e.name)) throw new LangError(`${e.name} isn't defined yet`, e.line);
    return vars[e.name];
  }
  if (e.k === "un") {
    const v = evaluate(e.e, vars, line);
    if (e.op === "not") return !v;
    if (typeof v !== "number") throw new LangError(`can't negate ${typeName(v)}`, line);
    return -v;
  }
  const l = evaluate(e.l, vars, line);
  if (e.op === "and") return l ? evaluate(e.r, vars, line) : l;
  if (e.op === "or") return l ? l : evaluate(e.r, vars, line);
  const r = evaluate(e.r, vars, line);
  if (e.op === "==") return l === r;
  if (e.op === "!=") return l !== r;
  if (e.op === "+" && typeof l === "string" && typeof r === "string") {
    if (l.length + r.length > 10_000) throw new LangError("that text is getting too long", e.line);
    return l + r;
  }
  if (typeof l === "string" && typeof r === "string" && /^[<>]=?$/.test(e.op)) {
    return e.op === "<" ? l < r : e.op === ">" ? l > r : e.op === "<=" ? l <= r : l >= r;
  }
  if (typeof l !== "number" || typeof r !== "number") throw new LangError(`can't use ${e.op} on ${typeName(l)} and ${typeName(r)}`, e.line);
  switch (e.op) {
    case "+": return exact(l + r, e.line);
    case "-": return exact(l - r, e.line);
    case "*": return exact(l * r, e.line);
    case "**": return exact(l ** r, e.line);
    case "<": return l < r;
    case ">": return l > r;
    case "<=": return l <= r;
    case ">=": return l >= r;
  }
  if (r === 0) throw new LangError("division by zero", e.line);
  if (e.op === "/") return exact(l / r, e.line);
  const q = Math.floor(l / r);
  // Python's remainder takes the sign of the divisor.
  return e.op === "//" ? q : l - q * r;
}

/** Runs the program, yielding a snapshot after each statement so a page can step through it. */
export function* run(prog: Stmt[]): Generator<Step> {
  const vars: Record<string, Value> = Object.create(null);
  const out: string[] = [];
  let steps = 0, printed = 0;
  const snap = (line: number): Step => {
    if (++steps > MAX_STEPS) throw new LangError(`stopped after ${MAX_STEPS.toLocaleString("en-US")} steps`, line);
    return { line, vars: { ...vars }, out: [...out] };
  };
  function* body(list: Stmt[]): Generator<Step> {
    for (const s of list) {
      if (s.k === "set") {
        vars[s.name] = evaluate(s.e, vars, s.line);
        yield snap(s.line);
      } else if (s.k === "print") {
        const text = s.args.map((a) => show(evaluate(a, vars, s.line))).join(" ");
        if ((printed += text.length) > MAX_OUTPUT) throw new LangError("that's more output than fits here", s.line);
        out.push(text);
        yield snap(s.line);
      } else if (s.k === "if") {
        const yes = evaluate(s.cond, vars, s.line);
        yield snap(s.line);
        yield* body(yes ? s.body : s.other);
      } else {
        for (;;) {
          const go = evaluate(s.cond, vars, s.line);
          yield snap(s.line);
          if (!go) break;
          yield* body(s.body);
        }
      }
    }
  }
  yield* body(prog);
}
