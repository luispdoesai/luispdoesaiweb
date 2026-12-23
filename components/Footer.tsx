import Link from "next/link";
import { ME, SOCIAL } from "@/lib/site";

export function Footer() {
  return (
    <footer className="foot">
      <p>{ME.name}</p>
      <ul>
        <li>
          <Link href="/work">Work</Link>
        </li>
        <li>
          <Link href="/about">About</Link>
        </li>
        <li>
          <Link href="/book">Book a time</Link>
        </li>
      </ul>
      <ul>
        {SOCIAL.map((s) => (
          <li key={s.href}>
            <a href={s.href} target="_blank" rel="noopener">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
