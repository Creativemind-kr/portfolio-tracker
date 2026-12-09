"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// 관리자 전용: 강사 한 명의 반·학생·작업을 모두 지운다. 되돌릴 수 없어서 강사 이름을 직접 입력해야 버튼이 켜진다.
export default function DeleteTeacherButton({
  teacherName,
  classCount,
  studentCount,
  taskCount,
}: {
  teacherName: string;
  classCount: number;
  studentCount: number;
  taskCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const matches = typed.trim() === teacherName;

  async function handleDelete() {
    if (!matches) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/teachers/${encodeURIComponent(teacherName)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmName: typed.trim() }),
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "삭제하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="shrink-0 rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50"
      >
        강사 삭제
      </button>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 [word-break:keep-all]">
      <p>
        <strong>{teacherName} 강사</strong>의 반 {classCount}개, 학생 {studentCount}명, 작업 {taskCount}건이 모두
        지워집니다. 되돌릴 수 없습니다.
      </p>
      <label className="flex flex-col gap-1">
        <span>확인을 위해 강사 이름을 그대로 입력하세요.</span>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleDelete()}
          placeholder={teacherName}
          autoFocus
          className="rounded-md border border-red-200 bg-white px-2 py-1.5 text-zinc-900 outline-none focus:border-red-400"
        />
      </label>
      {error && <p className="text-red-700">{error}</p>}
      <div className="flex justify-end gap-2">
        <button
          onClick={() => {
            setOpen(false);
            setTyped("");
            setError("");
          }}
          className="rounded-md px-3 py-1.5 text-zinc-600 hover:bg-white"
        >
          취소
        </button>
        <button
          onClick={handleDelete}
          disabled={!matches || loading}
          className="rounded-md bg-red-600 px-3 py-1.5 font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-40"
        >
          {loading ? "삭제 중…" : "영구 삭제"}
        </button>
      </div>
    </div>
  );
}
