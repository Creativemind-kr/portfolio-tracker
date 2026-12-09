import { UNCATEGORIZED_DEPARTMENT, departmentOf } from "@/lib/types";

// 실제로 이름이 붙은 학과만 가나다순 (입력칸 자동완성용)
export function departmentNames(classes: { department?: string }[]): string[] {
  const names = new Set<string>();
  for (const c of classes) {
    const d = c.department?.trim();
    if (d) names.add(d);
  }
  return [...names].sort((a, b) => a.localeCompare(b, "ko"));
}

// 학과별 반 개수, 가나다순 + 미분류는 맨 뒤 (필터 버튼용)
export function departmentCounts(classes: { department?: string }[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const c of classes) {
    const d = departmentOf(c);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      if (a.name === UNCATEGORIZED_DEPARTMENT) return 1;
      if (b.name === UNCATEGORIZED_DEPARTMENT) return -1;
      return a.name.localeCompare(b.name, "ko");
    });
}
