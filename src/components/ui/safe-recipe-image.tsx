"use client";

import Image from "next/image";
import { useState } from "react";
import { FALLBACK_HERO } from "@/lib/recipe-images";
import { cn } from "@/lib/utils";

type SafeRecipeImageProps = {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
};

export function SafeRecipeImage({
  src,
  alt,
  className,
  fill,
  sizes,
  priority,
}: SafeRecipeImageProps) {
  const [url, setUrl] = useState(src || FALLBACK_HERO);
  return (
    <Image
      src={url}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      unoptimized
      className={cn("object-cover", className)}
      onError={() => {
        if (url !== FALLBACK_HERO) setUrl(FALLBACK_HERO);
      }}
    />
  );
}