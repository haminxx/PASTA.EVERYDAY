"use client";

import { motion } from "motion/react";
import {
  BookOpen,
  ChefHat,
  Home,
  Package,
  Play,
  Search,
  ShoppingBasket,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { GoogleAuthBar } from "@/components/google-auth-bar";
import { cn } from "@/lib/utils";

export type DashboardNavId = "home" | "pantry" | "codex" | "cook";

export type CorbelDashboardStats = {
  codexUnlocked: number;
  codexTotal: number;
  cooksCompleted: number;
  pantryReady: number;
  pantryTotal: number;
  streakDays: number;
};

export type CodexRow = {
  id: string;
  name: string;
  region: string;
  unlocked: boolean;
  nameKo?: string;
};

type CorbelSalesDashboardProps = {
  storeName?: string;
  stats: CorbelDashboardStats;
  codexRows: CodexRow[];
  shoppingPreview: string[];
  activeNav?: DashboardNavId;
  onStartToday?: () => void;
  onQuickCook?: () => void;
};

const navItems: { id: DashboardNavId; label: string; labelKo: string; href: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", labelKo: "홈", href: "/", icon: Home },
  { id: "pantry", label: "Pantry", labelKo: "팬트리", href: "/pantry", icon: Package },
  { id: "codex", label: "Codex", labelKo: "코덱스", href: "/codex", icon: BookOpen },
  { id: "cook", label: "Cook", labelKo: "요리", href: "/cook", icon: ChefHat },
];

function KpiCard({
  title,
  titleKo,
  value,
  sub,
  icon: Icon,
  delay,
}: {
  title: string;
  titleKo: string;
  value: string;
  sub: string;
  icon: typeof TrendingUp;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div>
            <CardDescription className="font-mono text-[10px] uppercase tracking-widest text-[#7a8575]">
              {titleKo}
            </CardDescription>
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
          </div>
          <motion.div
            className="rounded-lg bg-[#e8ede3] p-2 text-[#5c6b52]"
            whileHover={{ rotate: 6, scale: 1.05 }}
          >
            <Icon className="h-4 w-4" />
          </motion.div>
        </CardHeader>
        <CardContent>
          <div className="font-mono text-2xl font-semibold tracking-tight text-[#2d3328]">
            {value}
          </div>
          <p className="mt-1 text-xs text-[#6b7464]">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function CorbelSalesDashboard({
  storeName = "Pasta Everyday",
  stats,
  codexRows,
  shoppingPreview,
  activeNav = "home",
  onStartToday,
  onQuickCook,
}: CorbelSalesDashboardProps) {
  const codexPct = stats.codexTotal
    ? Math.round((stats.codexUnlocked / stats.codexTotal) * 100)
    : 0;

  const unlockedRows = useMemo(
    () => codexRows.filter((r) => r.unlocked).slice(0, 4),
    [codexRows]
  );
  const lockedRows = useMemo(
    () => codexRows.filter((r) => !r.unlocked).slice(0, 4),
    [codexRows]
  );

  return (
    <div className="flex min-h-screen bg-[#f4f6f1] text-[#2d3328]">
      <aside className="hidden w-64 flex-shrink-0 border-r border-[#d8e0d2] bg-[#eef2ea] p-4 md:flex md:flex-col">
        <div className="mb-8 flex items-center gap-2 px-2">
          <motion.div
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5c6b52] text-white"
            whileHover={{ scale: 1.05 }}
          >
            <UtensilsCrossed className="h-5 w-5" />
          </motion.div>
          <div>
            <p className="text-sm font-semibold leading-tight">{storeName}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#7a8575]">
              Global Pasta Codex
            </p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-white font-medium text-[#3d4a36] shadow-sm"
                    : "text-[#5a6354] hover:bg-white/60"
                )}
              >
                <Icon className="h-4 w-4 opacity-80" />
                <span>{item.label}</span>
                <span className="ml-auto font-mono text-[10px] text-[#8a9484]">
                  {item.labelKo}
                </span>
              </Link>
            );
          })}
        </nav>
        <Card className="mt-auto border-[#d0dbc8] bg-white/70">
          <CardContent className="space-y-3 p-4">
            <p className="text-xs font-medium">Account · 계정</p>
            <GoogleAuthBar />
            <p className="text-[11px] leading-relaxed text-[#6b7464]">
              Sign in with Google to sync pantry, codex, and photos to R2.
            </p>
          </CardContent>
        </Card>
      </aside>

      <main className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[#d8e0d2] bg-[#f4f6f1]/90 px-4 py-4 backdrop-blur-md md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <motion.h1
                className="text-xl font-semibold tracking-tight md:text-2xl"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {storeName} Dashboard
              </motion.h1>
              <p className="text-sm text-[#6b7464]">
                Pantry · shopping · codex progress · start cooking
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <GoogleAuthBar compact />
              <div className="relative hidden max-w-xs flex-1 sm:block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9484]" />
                <input
                  placeholder="Search pasta codex…"
                  className="h-10 w-full rounded-lg border border-[#d0d9ca] bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#9caf88]"
                />
              </div>
              <Button onClick={onStartToday} className="shrink-0">
                <Sparkles className="h-4 w-4" />
                Today&apos;s pasta
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 space-y-6 overflow-auto p-4 md:p-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Codex unlocked"
              titleKo="코덱스"
              value={`${stats.codexUnlocked}/${stats.codexTotal}`}
              sub={`${codexPct}% of world pasta map`}
              icon={BookOpen}
              delay={0.05}
            />
            <KpiCard
              title="Cooks completed"
              titleKo="완료"
              value={String(stats.cooksCompleted)}
              sub="Sessions finished with photo"
              icon={ChefHat}
              delay={0.1}
            />
            <KpiCard
              title="Pantry ready"
              titleKo="팬트리"
              value={`${stats.pantryReady}/${stats.pantryTotal}`}
              sub="Staples checked in kitchen"
              icon={Package}
              delay={0.15}
            />
            <KpiCard
              title="Streak"
              titleKo="연속"
              value={`${stats.streakDays}d`}
              sub="Keep the ritual going"
              icon={TrendingUp}
              delay={0.2}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Codex progress</CardTitle>
                <CardDescription>
                  Collect regions by cooking and uploading your plate photo.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6b7464]">Unlock progress</span>
                  <span className="font-mono font-medium">{codexPct}%</span>
                </div>
                <Progress value={codexPct} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#7a8575]">
                      Unlocked
                    </p>
                    <ul className="space-y-2">
                      {unlockedRows.length ? (
                        unlockedRows.map((row) => (
                          <li
                            key={row.id}
                            className="flex items-center justify-between rounded-lg border border-[#d4e8c8] bg-[#f7faf5] px-3 py-2 text-sm"
                          >
                            <span>{row.name}</span>
                            <Badge variant="success">Open</Badge>
                          </li>
                        ))
                      ) : (
                        <li className="text-sm text-[#8a9484]">Cook your first pasta to unlock.</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#7a8575]">
                      Next to discover
                    </p>
                    <ul className="space-y-2">
                      {lockedRows.map((row) => (
                        <li
                          key={row.id}
                          className="flex items-center justify-between rounded-lg border border-dashed border-[#d0d9ca] px-3 py-2 text-sm text-[#6b7464]"
                        >
                          <span>{row.name}</span>
                          <Badge variant="muted">Locked</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBasket className="h-4 w-4" />
                  Shopping list
                </CardTitle>
                <CardDescription>From unchecked pantry staples</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {shoppingPreview.length ? (
                    shoppingPreview.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-[#e0e8da] bg-[#fafbf8] px-3 py-2 text-sm"
                      >
                        {item}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-[#8a9484]">Pantry looks stocked.</li>
                  )}
                </ul>
                <Button variant="secondary" className="mt-4 w-full" asChild>
                  <Link href="/pantry">Manage pantry</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Start cooking</CardTitle>
                <CardDescription>
                  Random or sequenced pasta from the catalog → story → ingredients → steps.
                </CardDescription>
              </div>
              <Button variant="outline" onClick={onQuickCook} asChild>
                <Link href="/cook/start">
                  <Play className="h-4 w-4" />
                  Open cook start
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {["Story & region", "Ingredient checklist", "Step-by-step + video"].map(
                  (step, i) => (
                    <motion.div
                      key={step}
                      className="rounded-xl border border-[#dde5d6] bg-gradient-to-br from-white to-[#eef2ea] p-4"
                      whileHover={{ y: -2 }}
                    >
                      <p className="font-mono text-[10px] text-[#8a9484]">0{i + 1}</p>
                      <p className="mt-1 text-sm font-medium">{step}</p>
                    </motion.div>
                  )
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}