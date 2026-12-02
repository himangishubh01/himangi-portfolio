"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface CompanyLogoProps {
  company: string;
  /** Path under /public, e.g. "/logos/siemens.svg". */
  logo?: string;
  className?: string;
}

const EXTENSIONS = ["svg", "png", "webp", "jpg", "jpeg"];

/**
 * The configured path first, then the same file name with other common image
 * extensions, so "/logos/siemens.svg" also finds siemens.png or siemens.webp.
 */
function candidatesFor(logo?: string): string[] {
  if (!logo) return [];
  const base = logo.replace(/\.[a-z0-9]+$/i, "");
  return [logo, ...EXTENSIONS.map((ext) => `${base}.${ext}`)].filter((path, i, all) => all.indexOf(path) === i);
}

/**
 * Company logo on a light tile (brand logos are designed for light backgrounds,
 * so they stay legible in dark mode). If no image is found, the company name is
 * shown instead.
 */
export function CompanyLogo({ company, logo, className }: CompanyLogoProps) {
  const candidates = candidatesFor(logo);
  const [index, setIndex] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = candidates[index];

  // An image can fail before React attaches onError, so check after mount too.
  // Only advance if this check is still about the image currently shown.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setIndex((current) => (current === index ? current + 1 : current));
    }
  }, [index]);

  if (src) {
    return (
      <span className={cn("inline-flex items-center justify-center rounded-lg bg-white px-3 py-1.5", className)}>
        {/* Plain <img>: logos may be SVG, which next/image does not optimise. */}
        <img
          key={src}
          ref={imgRef}
          src={src}
          alt={`${company} logo`}
          className="max-h-full w-auto max-w-full object-contain"
          onError={() => setIndex((current) => (current === index ? current + 1 : current))}
        />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-lg border border-line/30 bg-elevated px-3 text-center text-xs font-medium leading-tight text-muted",
        className,
      )}
    >
      {company.replace(/ (Pvt\.|Limited).*$/, "")}
    </span>
  );
}