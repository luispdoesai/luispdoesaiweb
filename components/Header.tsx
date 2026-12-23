"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname();
  const here = (href: string) => (path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined);
  return (
    <header className="bar">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>
        Luis Padilla
      </Link>
      <nav aria-label="Main">
        <Link href="/work" aria-current={here("/work")}>
          Work
        </Link>
        <Link href="/about" aria-current={here("/about")}>
          About
        </Link>
        <Link className="btn small" href="/book" aria-current={here("/book")}>
          Book a time
        </Link>
      </nav>
    </header>
  );
}
