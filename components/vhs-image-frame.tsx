import Image from "next/image";

export default function VhsImageFrame({
  src,
  alt,
  index,
  type,
}: {
  src: string;
  alt: string;
  index: number;
  type: "promo" | "event";
}) {
  return (
    <figure className="vhs-frame">
      <div className="vhs-frame__top" aria-hidden="true">
        <span>
          <span className="vhs-frame__play">▶</span> PLAY
        </span>
        <span>RAW R / {type === "promo" ? "PROMO" : "EVENT"}</span>
        <span>SP</span>
      </div>
      <div className="vhs-frame__screen">
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 700px) 50vw, 33vw"
        />
      </div>
      <figcaption className="vhs-frame__bottom" aria-hidden="true">
        <span>{type === "promo" ? "PROMO_IMAGE" : "EVENT_IMAGE"}</span>
        <span>FRAME {String(index + 1).padStart(3, "0")}</span>
      </figcaption>
    </figure>
  );
}
