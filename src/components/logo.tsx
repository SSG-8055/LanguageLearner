import Link from "next/link";
import { APP_NAME } from "@/lib/brand";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="bf-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff5a5f" />
          <stop offset=".55" stopColor="#ffb000" />
          <stop offset="1" stopColor="#c6ff3d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#0b0918" />
      <path d="M32 9c3 7 11 11 11 22a11 11 0 0 1-22 0c0-5 2-8 5-11 0 4 2 6 4 7-1-7 0-12 2-18z" fill="url(#bf-flame)" />
      <rect x="18" y="44" width="28" height="4" rx="2" fill="#8b6dff" />
      <rect x="14" y="50" width="36" height="4" rx="2" fill="#5ce1e6" />
      <rect x="22" y="38" width="20" height="4" rx="2" fill="#ff4fd8" opacity=".9" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5">
      <span className="transition-transform group-hover:-rotate-6 group-hover:scale-105">
        <LogoMark />
      </span>
      <span className="font-display text-lg font-black tracking-tight">
        Babel<span className="text-gradient">fire</span>
      </span>
    </Link>
  );
}

export { APP_NAME };
