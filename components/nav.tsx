import Link from "next/link";

export default function Nav() {
  return (
    <nav>
      <Link href={"/"}>Kezdőlap</Link>
      <Link href={"/events"}>Események</Link>
    </nav>
  );
}
