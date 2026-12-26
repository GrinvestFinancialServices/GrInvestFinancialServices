"use client";

import { motion } from "motion/react";

const pop = (delay, x) => ({
  initial: { opacity: 0, scale: 0.7, x }, whileInView: { opacity: 1, scale: 1, x: 0 }, viewport: { once: true },
  transition: { type: "spring", stiffness: 260, damping: 20, delay },
});

export default function ChatDemo({ bot, user }) {
  return (
    <div className="flex w-full flex-col gap-5 text-[0.86rem] font-semibold whitespace-nowrap text-navy" aria-hidden="true">
      <motion.p {...pop(0.4, -20)} className="self-start rounded-2xl rounded-bl-sm bg-white px-3.5 py-2 shadow-card">{bot}</motion.p>
      <motion.p {...pop(1.3, 20)} className="self-end rounded-2xl rounded-br-sm bg-linear-to-r from-[#a99cf8] to-[#8d7cf3] px-4 py-2 shadow-card">{user}</motion.p>
      <motion.p {...pop(2.1, -20)} className="flex gap-1 self-start rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-card">
        {[0, 1, 2].map((d) => <span key={d} className="a-dot size-1.5 rounded-full bg-navy-2" style={{ animationDelay: `${d * 0.18}s` }} />)}
      </motion.p>
    </div>
  );
}
