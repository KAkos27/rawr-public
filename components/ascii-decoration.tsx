import { footerArtwork } from "@/components/footer-ascii-art";
import { pageArtwork } from "@/components/page-ascii-art";
import { heroArtwork } from "@/components/hero-ascii-art";

const artwork = { footer: footerArtwork, page: pageArtwork, hero: heroArtwork };

export default function AsciiDecoration({
  variant,
  className,
}: {
  variant: keyof typeof artwork;
  className: string;
}) {
  return (
    <div
      className={`ascii-decoration ascii-decoration--${variant} ${className}`}
      aria-hidden="true"
    >
      <pre>{artwork[variant]}</pre>
    </div>
  );
}
