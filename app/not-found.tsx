import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container page-section">
      <div className="page-heading">
        <p className="eyebrow">404</p>
        <h1>Az oldal nem található<span>.</span></h1>
        <p>A keresett oldal nem létezik vagy már nem elérhető.</p>
      </div>
      <Link className="text-link" href="/events">Események <span aria-hidden="true">→</span></Link>
    </div>
  );
}
