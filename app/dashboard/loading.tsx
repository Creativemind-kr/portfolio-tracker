// 페이지를 옮길 때 서버 응답을 기다리는 동안 바로 보이는 화면
export default function Loading() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="불러오는 중">
      <p className="text-sm text-zinc-500">불러오는 중…</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-28 rounded-xl border border-zinc-200 bg-white" />
        ))}
      </div>
    </div>
  );
}
