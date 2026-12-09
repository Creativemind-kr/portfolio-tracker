import Link from "next/link";

// 첫 화면 학과 필터: 누르면 ?dept=학과 로 이동해 그 학과 반만 모아 강사 카드를 다시 계산한다.
export default function DepartmentFilter({
  departments,
  selected,
  total,
}: {
  departments: { name: string; count: number }[];
  selected: string | null;
  total: number;
}) {
  const base = "rounded-md border px-3 py-1.5 text-sm transition-colors";
  const on = "border-zinc-900 bg-zinc-900 text-white";
  const off = "border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50";

  return (
    <nav aria-label="학과" className="flex flex-wrap gap-2">
      <Link href="/dashboard" className={`${base} ${selected === null ? on : off}`}>
        전체 학과 <span className="opacity-60">{total}</span>
      </Link>
      {departments.map((d) => (
        <Link
          key={d.name}
          href={`/dashboard?dept=${encodeURIComponent(d.name)}`}
          className={`${base} ${selected === d.name ? on : off}`}
        >
          {d.name} <span className="opacity-60">{d.count}</span>
        </Link>
      ))}
    </nav>
  );
}
