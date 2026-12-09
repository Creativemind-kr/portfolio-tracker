// 마지막 수정(작업 추가·수정) 시각을 한국 시간으로 보여주고, 오래될수록 경고 단계를 올린다.
// 서버(Vercel, UTC)에서 계산하므로 시간대를 직접 +9시간으로 맞춘다.

export type RecencyLevel = "fresh" | "warn" | "stale";

export interface Recency {
  level: RecencyLevel;
  when: string | null; // "12월 2일(수) 15:45" — 기록이 없으면 null
  ago: string; // "오늘" / "어제" / "7일 전" / "등록된 작업 없음"
}

// 마지막 수정이 이 날수 이상 지났으면 주황(주의), 빨강(경고)
export const WARN_AFTER_DAYS = 4;
export const STALE_AFTER_DAYS = 8;

const DAY_MS = 86_400_000;
const KST_OFFSET_MS = 9 * 3_600_000;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function kstDayIndex(ms: number): number {
  return Math.floor((ms + KST_OFFSET_MS) / DAY_MS);
}

// 작업 목록 중 가장 최근에 추가·수정된 시각. 작업이 없으면 null.
export function lastModifiedOf(tasks: { createdAt: number; updatedAt: number }[]): number | null {
  let last: number | null = null;
  for (const t of tasks) {
    const ms = Math.max(t.createdAt || 0, t.updatedAt || 0);
    if (ms > 0 && (last === null || ms > last)) last = ms;
  }
  return last;
}

export function describeRecency(lastMs: number | null, nowMs: number = Date.now()): Recency {
  if (lastMs === null) return { level: "stale", when: null, ago: "등록된 작업 없음" };

  const d = new Date(lastMs + KST_OFFSET_MS);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  const when = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEKDAYS[d.getUTCDay()]}) ${hh}:${mm}`;

  const days = Math.max(0, kstDayIndex(nowMs) - kstDayIndex(lastMs));
  const ago = days === 0 ? "오늘" : days === 1 ? "어제" : `${days}일 전`;
  const level: RecencyLevel = days >= STALE_AFTER_DAYS ? "stale" : days >= WARN_AFTER_DAYS ? "warn" : "fresh";

  return { level, when, ago };
}

// 카드 정렬: 최근 수정순 / 오래된 수정순 / 이름순
export type CardSort = "recent" | "stale" | "name";

export const CARD_SORT_LABELS: Record<CardSort, string> = {
  recent: "최근 수정순",
  stale: "오래된 수정순",
  name: "이름순",
};

export function sortCards<T>(
  items: T[],
  sort: CardSort,
  getName: (item: T) => string,
  getModifiedMs: (item: T) => number | null
): T[] {
  const byName = (a: T, b: T) => getName(a).localeCompare(getName(b), "ko");
  return [...items].sort((a, b) => {
    if (sort === "name") return byName(a, b);
    const ma = getModifiedMs(a);
    const mb = getModifiedMs(b);
    if (ma === mb) return byName(a, b);
    // 작업이 하나도 없으면: 최근순에선 맨 뒤, 오래된순에선 맨 앞(가장 방치된 것으로 봄)
    if (ma === null) return sort === "recent" ? 1 : -1;
    if (mb === null) return sort === "recent" ? -1 : 1;
    return sort === "recent" ? mb - ma : ma - mb;
  });
}
