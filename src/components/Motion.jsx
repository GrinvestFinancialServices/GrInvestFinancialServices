"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

const ease = [0.22, 1, 0.36, 1];
const from = { up: { y: 28 }, left: { x: -44 }, right: { x: 44 }, zoom: { scale: 0.9 } };

export function MotionRoot({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({ children, className, dir = "up", delay = 0 }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, ...from[dir] }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.75, ease, delay }}>
      {children}
    </motion.div>
  );
}

// Children made with <Item> appear one after another.
export function Stagger({ children, className, gap = 0.06 }) {
  return (
    <motion.ul className={className} initial="hide" whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }} variants={{ show: { transition: { staggerChildren: gap } } }}>
      {children}
    </motion.ul>
  );
}

export function Item({ children, className, id }) {
  return (
    <motion.li id={id} className={className}
      variants={{ hide: { opacity: 0, y: 24, scale: 0.95 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease } } }}>
      {children}
    </motion.li>
  );
}

export function Counter({ to, suffix = "" }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!seen || still) return;
    const run = animate(0, to, { duration: 1.8, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => run.stop();
  }, [seen, still, to]);
  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
}

export function Parallax({ children, className, by = 40 }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-by, by]);
  return <div ref={ref} className={className}><motion.div style={{ y }} className="h-full">{children}</motion.div></div>;
}

export function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-60 h-[3px] origin-left bg-linear-to-r from-gold to-[#f3c969]" />;
}
