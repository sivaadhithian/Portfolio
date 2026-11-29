"use client";

import { useState, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

/** Gentle fade-and-rise on load. Respects the user's reduced-motion setting. */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  // While the page morph is running the stars are the entrance, so content appears in place.
  const [inPlace] = useState(() => typeof document !== "undefined" && document.documentElement.hasAttribute("data-morph"));
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        data-reveal=""
        initial={inPlace ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
