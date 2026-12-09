"use client";

import { CARD_SORT_LABELS, type CardSort } from "@/lib/recency";

export default function SortSelect({ value, onChange }: { value: CardSort; onChange: (v: CardSort) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as CardSort)}
      aria-label="정렬"
      className="rounded-md border border-zinc-300 px-2 py-2 text-sm"
    >
      {(Object.keys(CARD_SORT_LABELS) as CardSort[]).map((key) => (
        <option key={key} value={key}>
          {CARD_SORT_LABELS[key]}
        </option>
      ))}
    </select>
  );
}
