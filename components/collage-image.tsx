"use client";

import Image from "next/image";
import { useState } from "react";

export default function CollageImage({ src, alt, fallback, className }: {
  src: string | null;
  alt: string;
  fallback: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  return <div className={className}>
    {src && !failed ? <Image src={src} alt={alt} fill unoptimized sizes="(max-width: 700px) 90vw, 32vw" onError={() => setFailed(true)} /> : <span>{fallback}</span>}
  </div>;
}
