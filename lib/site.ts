// An explicit custom domain wins, then Vercel's production host, then this deployment's own host.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "https://jacksonzheng.me")).replace(/\/+$/, "");

export const site = {
  name: "Jackson Zheng",
  role: "Software Engineer",
  location: "Boston, MA",
  email: "jacksonzheng425@gmail.com",
  github: "https://github.com/JacksonZheng07",
  linkedin: "https://www.linkedin.com/in/zheng-jackson",
  description:
    "Jackson Zheng is a software engineer studying Computer Science, concentrating in systems, at Northeastern, building backend systems and infrastructure that hold under load.",
};
