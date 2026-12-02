"use client";

import { MotionConfig } from "framer-motion";

/** Global client providers. `reducedMotion="user"` respects the OS "reduce motion" setting. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
