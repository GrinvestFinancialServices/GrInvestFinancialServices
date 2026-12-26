import Link from "next/link";
import { House, Mail } from "lucide-react";
import Pic, { Lines } from "./Pic";
import Waves from "./Waves";

// Used by the 404 page and the error page.
export default function Notice({ kicker, title, accent, text, picture = "/images/robot-2.webp", children }) {
  return (
      <main id="main" className="relative isolate overflow-hidden">
        <Waves id="w-notice" className="top-0 left-0 h-full w-[9rem] max-md:opacity-50" />
        <div className="mx-auto grid min-h-[65vh] max-w-[72rem] items-center gap-6 px-6 py-14 text-center md:grid-cols-[1fr_20rem] md:text-left">
          <div>
            <p className="bg-linear-to-b from-[#dda032] to-[#a96b08] bg-clip-text font-serif text-[clamp(2.8rem,11vw,6rem)] leading-none font-bold tracking-[-0.04em] text-transparent italic">{kicker}</p>
            <h1 className="mt-3 font-serif text-[2.2rem] leading-tight font-bold tracking-[-0.02em] text-navy"><Lines>{title}</Lines> {accent && <em className="text-gold">{accent}</em>}</h1>
            <p className="mx-auto mt-3 max-w-[30rem] font-medium md:mx-0">{text}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/" className="btn btn-navy"><House className="size-4" /> Back to Home</Link>
              {children}
              <Link href="/contact" className="btn btn-line"><Mail className="size-4 text-gold" /> Contact Us</Link>
            </div>
          </div>
          <Pic src={picture} width={720} height={804} sizes="20rem" preload className="a-float mx-auto h-auto w-[13rem] md:w-[19rem]" />
        </div>
      </main>
  );
}
