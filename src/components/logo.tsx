import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark with a small masala-dabba mark: a round tin with seven spice bowls. */
export function Logo({ href = "/", className, inverted = false }: { href?: string; className?: string; inverted?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-bold tracking-[-0.03em] text-[1.2rem]", inverted && "text-white", className)}>
      <DabbaMark className="size-7" />
      <span>
        Chef <span className={inverted ? "text-turmeric" : "text-accent"}>Guruji</span>
      </span>
    </Link>
  );
}

export function DabbaMark({ className }: { className?: string }) {
  const bowls = ["#e9a21b", "#c2402a", "#7a4b2a", "#2e6b3f", "#d9772b", "#8c1d18"];
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#c9cfc4" />
      <circle cx="16" cy="16" r="13.5" fill="#e8ece4" />
      {bowls.map((c, i) => {
        const a = (i / bowls.length) * Math.PI * 2 - Math.PI / 2;
        return <circle key={c} cx={16 + Math.cos(a) * 8.2} cy={16 + Math.sin(a) * 8.2} r="3.6" fill={c} />;
      })}
      <circle cx="16" cy="16" r="3.6" fill="#f2d16b" />
    </svg>
  );
}
