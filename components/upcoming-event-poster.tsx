"use client";

import Image from "next/image";
import { useState } from "react";

export default function UpcomingEventPoster({
  src,
  alt,
}: {
  src: string | null;
  alt: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <div className="upcoming-event__poster">
      {src && failedSrc !== src ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1100px) 40vw, 430px"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="upcoming-event__poster-fallback" aria-hidden="true">
          R<span>&#x2733;&#xFE0E;</span>R
        </span>
      )}
    </div>
  );
}
