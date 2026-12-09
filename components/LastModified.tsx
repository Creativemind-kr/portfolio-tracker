import { STALE_AFTER_DAYS, type Recency, type RecencyLevel } from "@/lib/recency";

const LEVEL_CLASS: Record<RecencyLevel, string> = {
  fresh: "bg-emerald-50 text-emerald-800",
  warn: "bg-amber-50 text-amber-800",
  stale: "bg-red-50 text-red-700",
};

// 카드 맨 아래 띠: 카드 안쪽 여백(p-4)을 상쇄해 가장자리까지 채운다.
export function LastModifiedStrip({ recency }: { recency: Recency }) {
  return (
    <div className={`-mx-4 -mb-4 mt-auto rounded-b-lg px-4 py-2 text-xs ${LEVEL_CLASS[recency.level]}`}>
      <RecencyText recency={recency} />
    </div>
  );
}

// 반 상세 화면 위쪽 안내 줄
export function LastModifiedBanner({ recency }: { recency: Recency }) {
  return (
    <div className={`rounded-lg px-4 py-3 text-sm ${LEVEL_CLASS[recency.level]}`}>
      <RecencyText recency={recency} />
      {recency.level === "stale" && (
        <span className="ml-2">
          {recency.when ? `— ${STALE_AFTER_DAYS - 1}일 넘게 수정이 없습니다.` : "— 작업을 추가해 주세요."}
        </span>
      )}
    </div>
  );
}

function RecencyText({ recency }: { recency: Recency }) {
  if (!recency.when) {
    return <span className="font-semibold">{recency.ago}</span>;
  }
  return (
    <span>
      마지막 수정 {recency.when} ·{" "}
      <span className={recency.level === "fresh" ? "font-medium" : "font-semibold"}>{recency.ago}</span>
    </span>
  );
}
