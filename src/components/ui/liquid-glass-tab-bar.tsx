"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Compass, Home, Package, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabId = "home" | "explore" | "codex" | "pantry" | "profile";

const TABS: {
  id: TabId;
  href: string;
  label: string;
  labelKo: string;
  icon: typeof Home;
}[] = [
  { id: "home", href: "/", label: "Home", labelKo: "홈", icon: Home },
  { id: "explore", href: "/explore", label: "Explore", labelKo: "탐색", icon: Compass },
  { id: "codex", href: "/codex", label: "Codex", labelKo: "코덱스", icon: BookOpen },
  { id: "pantry", href: "/pantry", label: "Pantry", labelKo: "팬트리", icon: Package },
  { id: "profile", href: "/profile", label: "Profile", labelKo: "프로필", icon: User },
];

export function LiquidGlassTabBar({ active }: { active?: TabId }) {
  const pathname = usePathname();

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      aria-label="Main"
    >
      <div className="pointer-events-auto flex w-full max-w-lg items-center justify-around rounded-2xl border border-[#f4d9c6]/25 bg-gradient-to-t from-[#2a221c]/90 to-[#3d3228]/75 px-2 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            active === tab.id ||
            (tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] transition-colors",
                isActive
                  ? "bg-[#e8a87c]/20 text-[#f5e6d8]"
                  : "text-[#b8a89a] hover:bg-white/5 hover:text-[#f0ebe3]"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "text-[#e8a87c]")} />
              <span className="font-medium leading-none">{tab.label}</span>
              <span className="font-mono text-[8px] uppercase tracking-wider opacity-70">
                {tab.labelKo}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}