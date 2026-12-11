import Effects from "@/components/Effects";
import { Footer, Nav } from "@/components/ui";

// The case-study pages keep the previous design; the home page draws its own chrome.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Effects />
      <Nav />
      <main className="pt-[68px]">{children}</main>
      <Footer />
    </>
  );
}
