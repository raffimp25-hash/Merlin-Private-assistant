"use client";

import * as React from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/**
 * Root motion provider (Audit v4 §6): lazy-loaded DOM animation features and
 * explicit `reducedMotion="user"` so the OS preference is always honoured.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
