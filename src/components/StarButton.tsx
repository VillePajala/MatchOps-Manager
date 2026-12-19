"use client";
import type { Edition } from "@/lib/schema";
import { snapshotOf } from "@/lib/snapshot";
import { follow, unfollow, useUserData } from "@/lib/store";

export function StarButton({ id, edition, name }: { id: string; edition: Omit<Edition, "sources" | "notes">; name: string }) {
  const f = useUserData().follows[id];
  const on = !!f;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Lopeta seuraaminen: ${name}` : `Seuraa: ${name}`}
      onClick={(ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (on) unfollow(id);
        else follow(id, snapshotOf({ ...edition, sources: [], notes: null }));
      }}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl transition active:scale-90 ${
        on ? "text-amber-500" : "text-slate-300 hover:text-slate-400"
      }`}
    >
      {on ? "★" : "☆"}
    </button>
  );
}
