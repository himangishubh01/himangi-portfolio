"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/config/profile";

const initials = profile.name
  .split(" ")
  .map((word) => word.charAt(0))
  .join("")
  .slice(0, 2)
  .toUpperCase();

/**
 * Circular portrait that fills its parent. Shows your photo from `profile.photo`
 * (default: public/profile.jpg). If that file is missing, a placeholder with your
 * initials is shown instead, so a missing photo never breaks the page.
 */
export function ProfilePhoto() {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // The image can fail before React attaches onError, so check once after mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (profile.photo && !failed) {
    return (
      <Image
        ref={imgRef}
        src={profile.photo}
        alt={`Portrait of ${profile.name}`}
        fill
        priority
        sizes="(max-width: 1024px) 45vw, 240px"
        className="object-cover object-top"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label="Profile photo placeholder"
      className="flex h-full w-full items-center justify-center bg-elevated"
    >
      <span className="font-display text-4xl font-semibold tracking-tight text-accent sm:text-5xl">{initials}</span>
    </div>
  );
}
