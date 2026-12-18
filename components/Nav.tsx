"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [{ href: "/", label: "Home" }];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-x-4 gap-y-1 md:flex-col md:gap-5 md:text-lg">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={active ? "font-semibold text-stone-900" : "text-stone-600 hover:text-stone-900"}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
