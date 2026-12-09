"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sortCards, type CardSort, type Recency } from "@/lib/recency";
import SortSelect from "@/components/SortSelect";
import { LastModifiedStrip } from "@/components/LastModified";

export interface TeacherCardData {
  teacherName: string;
  classCount: number;
  studentCount: number;
  taskCount: number;
  overdue: number;
  lastModified: Recency;
  lastModifiedMs: number | null;
  departments: string[];
  color: string;
}

export default function TeacherGrid({ teachers }: { teachers: TeacherCardData[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<CardSort>("recent");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = q ? teachers.filter((t) => t.teacherName.toLowerCase().includes(q)) : teachers;
    return sortCards(matched, sort, (t) => t.teacherName, (t) => t.lastModifiedMs);
  }, [teachers, query, sort]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && filtered.length > 0) {
      router.push(`/dashboard/teachers/${encodeURIComponent(filtered[0].teacherName)}`);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="강사명 검색 (Enter로 바로 이동)"
          className="w-64 rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
        />
        <SortSelect value={sort} onChange={setSort} />
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">검색 결과가 없습니다.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <Link
              key={t.teacherName}
              href={`/dashboard/teachers/${encodeURIComponent(t.teacherName)}`}
              className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
              style={{ borderTopWidth: 4, borderTopColor: t.color }}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-medium text-zinc-900">{t.teacherName} 강사</h2>
                {t.overdue > 0 && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    지연 {t.overdue}
                  </span>
                )}
              </div>
              <p className="text-sm text-zinc-500">
                {t.departments.join(", ")} · 반 {t.classCount}개 · 학생 {t.studentCount}명 · 작업 {t.taskCount}건
              </p>
              <LastModifiedStrip recency={t.lastModified} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
