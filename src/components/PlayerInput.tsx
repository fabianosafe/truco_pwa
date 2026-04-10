"use client";

import { useEffect, useRef, useState } from "react";

import type { Player } from "@/lib/types";

interface PlayerInputProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  suggestions: Player[];
  onChange: (value: string) => void;
  onDeleteSuggestion?: (player: Player) => void;
}

export function PlayerInput({
  id,
  label,
  placeholder,
  value,
  suggestions,
  onChange,
  onDeleteSuggestion,
}: PlayerInputProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function handleSelect(name: string) {
    onChange(name);
    setOpen(false);
  }

  function handleDelete(event: React.PointerEvent, player: Player) {
    // Impede que o pointerdown externo feche o dropdown antes do delete processar
    event.stopPropagation();
    onDeleteSuggestion?.(player);
  }

  const showDropdown = open && suggestions.length > 0;

  return (
    <div ref={containerRef} className="relative space-y-2">
      <label
        htmlFor={id}
        className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-stone-600 dark:text-stone-300"
      >
        {label}
      </label>

      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-11 w-full rounded-[1.15rem] border border-black/10 bg-white/80 px-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:ring-3 focus:ring-amber-500/15 dark:border-white/10 dark:bg-white/5 dark:text-stone-50 dark:placeholder:text-stone-500"
      />

      {showDropdown ? (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto overscroll-contain rounded-[1.15rem] border border-black/10 bg-white shadow-[0_8px_32px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-stone-900"
        >
          {suggestions.map((player) => (
            <li
              key={player.id ?? player.name}
              role="option"
              aria-selected={false}
              className="flex items-center justify-between gap-2 border-b border-black/5 px-3 last:border-none dark:border-white/5"
            >
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleSelect(player.name)}
                className="flex-1 py-3 text-left text-sm text-stone-800 dark:text-stone-100"
              >
                {player.name}
              </button>

              {onDeleteSuggestion && player.id !== undefined ? (
                <button
                  type="button"
                  aria-label={`Remover ${player.name}`}
                  onPointerDown={(e) => handleDelete(e, player)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-stone-400 transition hover:bg-red-500/10 hover:text-red-500 dark:text-stone-500 dark:hover:text-red-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="currentColor" className="h-2.5 w-2.5">
                    <path d="M2.22 2.22a.75.75 0 0 1 1.06 0L6 4.94l2.72-2.72a.75.75 0 1 1 1.06 1.06L7.06 6l2.72 2.72a.75.75 0 1 1-1.06 1.06L6 7.06 3.28 9.78a.75.75 0 0 1-1.06-1.06L4.94 6 2.22 3.28a.75.75 0 0 1 0-1.06Z" />
                  </svg>
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
