"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { motionTokens } from "@/config/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Scroll-triggered entrance animation powered by Motion.
 *
 * Content is rendered in the DOM on the server. For reduced-motion users the
 * stylesheet forces [data-reveal] elements visible; a <noscript> rule in the
 * locale layout does the same when JavaScript is disabled.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = motionTokens.revealDistance,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={prefersReducedMotion ? false : { opacity: 0, y }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18, margin: "0px 0px -8% 0px" }}
      transition={{
        duration: motionTokens.duration.reveal,
        ease: motionTokens.ease.editorial,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
