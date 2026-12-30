import Link from "next/link";
import { ArrowRight, ChartNoAxesCombined } from "lucide-react";
import BrandIcon from "./BrandIcons";

/** The three buttons for people who want to join: two open the registration form, the third one opens WhatsApp. */
export default function CareerButtons({ c, link, light, className = "" }) {
  const fit = "!min-h-12 max-sm:w-full max-sm:!px-3 max-sm:!text-[0.88rem]", line = light ? "btn border border-white/40 bg-white/10 text-white hover:bg-white/20" : "btn btn-line";
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Link href="/join-our-team#enquiry" className={`btn btn-gold ${fit}`}>{c.join} <ArrowRight className="go size-4" /></Link>
      <Link href="/join-our-team?role=wealth-manager#enquiry" className={`${line} ${fit}`}><ChartNoAxesCombined className={`size-4 ${light ? "text-sand" : "text-gold"}`} /> {c.wealth}</Link>
      <a href={link} target="_blank" rel="noopener noreferrer" className={`${line} ${fit}`}><BrandIcon name="whatsapp" className={`size-[1.1rem] ${light ? "text-[#4ade80]" : "text-[#168a3a]"}`} /> {c.start}<span className="sr-only"> (opens WhatsApp)</span></a>
    </div>
  );
}
