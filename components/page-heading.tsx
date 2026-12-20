import type { ReactNode } from "react";

export default function PageHeading({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div className="page-heading__copy">{children}</div>
    </header>
  );
}
