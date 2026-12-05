"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookHeart, CalendarDays, ChefHat, Settings, ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/cook", label: "Cook", icon: ChefHat },
  { href: "/recipes", label: "My recipes", icon: BookHeart },
  { href: "/pantry", label: "Pantry", icon: ShoppingBasket },
  { href: "/planner", label: "Meal planner", icon: CalendarDays },
  { href: "/settings", label: "Preferences", icon: Settings },
];

type Orientation = "vertical" | "horizontal";

/** usePathname is request data, so the active state streams in behind Suspense. */
export function AppNav({ orientation = "vertical" }: { orientation?: Orientation }) {
  return (
    <Suspense fallback={<NavLinks orientation={orientation} pathname={null} />}>
      <ActiveNav orientation={orientation} />
    </Suspense>
  );
}

function ActiveNav({ orientation }: { orientation: Orientation }) {
  return <NavLinks orientation={orientation} pathname={usePathname()} />;
}

function NavLinks({ orientation, pathname }: { orientation: Orientation; pathname: string | null }) {
  return (
    <nav
      aria-label="Main"
      className={cn(orientation === "vertical" ? "flex flex-col gap-0.5" : "flex gap-1 overflow-x-auto -mx-1 px-1")}
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = !!pathname && (pathname === href || pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-control px-3 py-2 text-[0.9375rem] transition-colors whitespace-nowrap",
              active ? "bg-accent text-white" : "text-ink-soft hover:bg-accent-soft",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
