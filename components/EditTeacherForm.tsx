"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UNCATEGORIZED_DEPARTMENT } from "@/lib/types";
import DepartmentDatalist from "@/components/DepartmentDatalist";

// 강사 화면 맨 위: 강사 이름 + 학과. 학과는 강사 본인(작성자)도 정할 수 있고, 이름은 관리자만 바꾼다.
// 학과를 저장하면 그 강사의 모든 반에 같은 학과가 들어간다.
export default function EditTeacherForm({
  teacherName,
  departments,
  departmentOptions,
  canRename,
}: {
  teacherName: string;
  departments: string[]; // 이 강사 반들의 학과 (미분류 포함, 중복 없음)
  departmentOptions: string[];
  canRename: boolean;
}) {
  const router = useRouter();
  const named = departments.filter((d) => d !== UNCATEGORIZED_DEPARTMENT);
  const mixed = departments.length > 1;
  // 반들이 한 학과로 같으면 그 학과를 채워 두고, 섞여 있으면 비워 둔다(손대지 않으면 그대로 둠)
  const initialDept = !mixed && named.length === 1 ? named[0] : "";

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(teacherName);
  const [dept, setDept] = useState(initialDept);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setName(teacherName);
    setDept(initialDept);
    setError("");
    setEditing(false);
  }

  async function handleSave() {
    const trimmedName = name.trim();
    const trimmedDept = dept.trim();
    const body: { name?: string; department?: string } = {};
    if (canRename && trimmedName && trimmedName !== teacherName) body.name = trimmedName;
    if (trimmedDept !== initialDept) body.department = trimmedDept;
    if (!body.name && body.department === undefined) {
      reset();
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/teachers/${encodeURIComponent(teacherName)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "저장하지 못했습니다. 다시 시도해 주세요.");
        return;
      }
      setEditing(false);
      if (body.name) router.push(`/dashboard/teachers/${encodeURIComponent(body.name)}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold text-zinc-900">{teacherName} 강사</h1>
        <span className="text-sm text-zinc-500">{departments.join(", ")}</span>
        <button
          onClick={() => setEditing(true)}
          className="rounded-md border border-zinc-300 px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-50"
        >
          수정
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {canRename ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="강사 이름"
            className="w-40 rounded-md border border-zinc-300 px-2 py-1 text-xl font-semibold outline-none focus:border-zinc-500"
          />
        ) : (
          <h1 className="text-xl font-semibold text-zinc-900">{teacherName} 강사</h1>
        )}
        <input
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          placeholder={mixed ? `반마다 다름: ${departments.join(", ")}` : "학과"}
          aria-label="학과"
          list="department-options"
          autoFocus={!canRename}
          className="w-56 rounded-md border border-zinc-300 px-2 py-1.5 text-sm outline-none focus:border-zinc-500"
        />
        <DepartmentDatalist options={departmentOptions} />
        <button
          onClick={handleSave}
          disabled={loading}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          저장
        </button>
        <button onClick={reset} className="text-sm text-zinc-500 hover:text-zinc-700">
          취소
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        학과를 저장하면 이 강사의 반 전부에 같은 학과가 들어갑니다. 반마다 다르게 하려면 반 화면에서 바꾸세요.
      </p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
