import Link from "next/link";
import { Arrow, Label, Ship, primary, wrap } from "@/components/ui";

export default function NotFound() {
  return (
    <section className={`${wrap} flex flex-col items-start py-24 md:py-32`}>
      <Ship className="bob size-20" />
      <div className="mt-8">
        <Label>404</Label>
      </div>
      <h1 className="mt-5 text-[clamp(3rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]">
        Lost at <span className="text-accent">sea</span>.
      </h1>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-body">This page sailed off the map. Head back to port.</p>
      <Link href="/" className={`${primary} mt-8`}>
        Back home
        <Arrow />
      </Link>
    </section>
  );
}
