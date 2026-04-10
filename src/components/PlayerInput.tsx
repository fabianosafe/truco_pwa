"use client";

import type { Player } from "@/lib/types";

interface PlayerInputProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  suggestions: Player[];
  onChange: (value: string) => void;
}

export function PlayerInput({
  id,
  label,
  placeholder,
  value,
  suggestions,
  onChange,
}: PlayerInputProps) {
  return (
    <div className="space-y-3">
      <label htmlFor={id} className="block text-sm font-semibold text-stone-700 dark:text-stone-200">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-14 w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-base text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 dark:border-white/10 dark:bg-white/5 dark:text-stone-50 dark:placeholder:text-stone-500"
      />

      {suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((player) => (
            <button
              key={`${player.id ?? player.name}-${player.name}`}
              type="button"
              onClick={() => onChange(player.name)}
              className="rounded-full border border-black/8 bg-black/5 px-3 py-2 text-sm text-stone-700 transition hover:border-amber-500/40 hover:bg-amber-500/10 dark:border-white/10 dark:bg-white/5 dark:text-stone-200"
            >
              {player.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
