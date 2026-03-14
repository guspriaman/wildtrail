"use client";

import Image from "next/image";

interface BrandLogoProps {
  width?: number;
  height?: number;
  priority?: boolean;
  alt?: string;
}

export default function BrandLogo({
  width = 132,
  height = 44,
  priority = false,
  alt = "WildTrail Logo",
}: BrandLogoProps) {
  return (
    <Image
      src="/logo/logo.png"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
    />
  );
}
