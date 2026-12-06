"use client";

import Link from "next/link";
import { CorbelSalesDashboard } from "@/components/ui/corbel-sales-dashboard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useAppState } from "@/hooks/use-app-state";
import { randomId } from "@/lib/utils";
import { useState } from "react";

export default function PantryPage() {
  const { state, update } = useAppState();
  const [newItem, setNewItem] = useState("");

  const canonical = state.recipes.filter((r) => !r.isVariant);
  const stats = {
    codexUnlocked: state.codex.length,
    codexTotal: canonical.length,
    cooksCompleted: state.cooksCompleted,
    pantryReady: state.pantry.filter((p) => p.checked).length,
    pantryTotal: state.pantry.length,
    streakDays: Math.min(7, state.cooksCompleted),
  };

  const addItem = () => {
    const name = newItem.trim();
    if (!name) return;
    update((prev) => ({
      ...prev,
      pantry: [...prev.pantry, { id: randomId("pantry"), name, checked: false }],
    }));
    setNewItem("");
  };

  return (
    <div className="min-h-screen bg-[#f4f6f1]">
      <CorbelSalesDashboard
        stats={stats}
        codexRows={[]}
        shoppingPreview={state.pantry.filter((p) => !p.checked).map((p) => p.name)}
        activeNav="pantry"
      />
      <div className="mx-auto max-w-xl space-y-4 px-4 pb-12 md:px-8">
        <h2 className="text-lg font-semibold">Kitchen pantry · 팬트리</h2>
        <ul className="space-y-2">
          {state.pantry.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-[#dde5d6] bg-white px-4 py-3"
            >
              <Checkbox
                checked={item.checked}
                onCheckedChange={(v) =>
                  update((prev) => ({
                    ...prev,
                    pantry: prev.pantry.map((p) =>
                      p.id === item.id ? { ...p, checked: v === true } : p
                    ),
                  }))
                }
              />
              <span className={item.checked ? "" : "text-[#8a5a42] font-medium"}>
                {item.name}
              </span>
              {!item.checked && (
                <span className="ml-auto text-xs text-[#8a9484]">Need · 구매</span>
              )}
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Input
            placeholder="Add staple…"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
          />
          <Button onClick={addItem}>Add</Button>
        </div>
        <Button variant="outline" asChild>
          <Link href="/">Back</Link>
        </Button>
      </div>
    </div>
  );
}