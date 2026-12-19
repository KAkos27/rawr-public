import type { ReactNode } from "react";
import AsciiDecoration from "@/components/ascii-decoration";

export default function PageHeading({
  children,
  artwork = "page",
}: {
  children: ReactNode;
  artwork?: "hero" | "page" | "footer";
}) {
  return (
    <header className="page-heading page-heading--art">
      <div className="page-heading__copy">{children}</div>
      <AsciiDecoration variant={artwork} className="page-heading__art" />
    </header>
  );
}
