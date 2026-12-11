import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Label, wrap } from "@/components/ui";
import photos from "@/content/photos.json";

export const metadata: Metadata = { title: "Photos of the world" };

// Photos I've taken, filed in public/photos and listed in content/photos.json. Until there are some, the frames stay empty.
type Photo = { src: string; place: string; year: string; alt: string };
const shots = photos as Photo[];
const dev = process.env.NODE_ENV === "development";

export default function Photos() {
  return (
    <>
      <h1 className="sr-only">Photos of the world</h1>
      {/* The strip pins while you scroll and slides sideways through the frames, both ways. */}
      <section data-scrub="pin" aria-label="Photos I've taken" className="sc-pin relative h-[320vh]">
        <div className="sc-stage sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16">
          <div className={`${wrap} w-full`}>
            <Label n="01">Shore leave</Label>
            <p aria-hidden="true" className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
              Photos of the <span className="text-accent">world</span>.
            </p>
          </div>
          <ul data-track className="sc-track mt-10 flex w-max gap-6 px-[max(1.5rem,calc((100vw-75rem)/2))]">
            {(shots.length ? shots : Array.from({ length: 6 }, () => null)).map((ph, i) => (
              <li key={i} className="sc-frame w-[min(72vw,380px)] shrink-0" style={{ "--o": i } as CSSProperties}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-soft ring-1 ring-line">
                  {ph ? (
                    <Image src={ph.src} alt={ph.alt} fill sizes="380px" className="object-cover" />
                  ) : (
                    <div className="grid size-full place-items-center border-2 border-dashed border-line text-center font-mono text-xs text-body">
                      {dev ? (
                        <>
                          public/photos
                          <br />+ content/photos.json
                        </>
                      ) : (
                        "Developing…"
                      )}
                    </div>
                  )}
                </div>
                <p className="mt-3 font-mono text-xs uppercase tracking-wider text-body">
                  {ph ? `${ph.place} · ${ph.year}` : dev ? "Your photo here" : "Coming soon"}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
