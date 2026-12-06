"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useAppState } from "@/hooks/use-app-state";
import { randomId } from "@/lib/utils";
import { useState } from "react";

export default function PantryPage() {
  const { state, update } = useAppState();
  const [newItem, setNewItem] = useState("");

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
    <div className="min-h-screen bg-[#12100e] px-4 pt-8 text-[#f0ebe3] md:px-8">
      <header className="mx-auto max-w-xl pb-6">
        <h1 className="text-2xl font-semibold text-[#f5efe6]">Kitchen pantry</h1>
        <p className="text-sm text-[#9a8f82]">팬트리 · shopping checklist</p>
      </header>
      <div className="mx-auto max-w-xl space-y-4 pb-8">
        <ul className="space-y-2">
          {state.pantry.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-[#3d3530] bg-[#221e1a]/90 px-4 py-3"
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
              <span className={item.checked ? "text-[#8a7f72]" : "font-medium text-[#e8a87c]"}>
                {item.name}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Input
            placeholder="Add staple…"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            className="border-[#3d3530] bg-[#1a1612] text-[#f0ebe3]"
          />
          <Button onClick={addItem} className="bg-[#e8a87c] text-[#1a1410]">
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}