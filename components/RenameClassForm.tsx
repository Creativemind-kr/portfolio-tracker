"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UNASSIGNED_TEACHER, UNCATEGORIZED_DEPARTMENT } from "@/lib/types";
import DepartmentDatalist from "@/components/DepartmentDatalist";

export default function RenameClassForm({
  classId,
  initialName,
  teacherName,
  department,
  departmentOptions,
}: {
  classId: string;
  initialName: string;
  teacherName: string;
  department: string; // 빈 문자열 = 미분류
  departmentOptions: string[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(initialName);
  const [teacher, setTeacher] = useState(teacherName || UNASSIGNED_TEACHER);
  const [dept, setDept] = useState(department);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    const trimmedName = name.trim();
    const trimmedTeacher = teacher.trim();
    const trimmedDept = dept.trim();
    if (!trimmedName || !trimmedTeacher) return;
    if (trimmedName === initialName && trimmedTeacher === teacherName && trimmedDept === department) {
      setEditing(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/classes/${classId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, teacherName: trimmedTeacher, department: trimmedDept }),
      });
      if (res.ok) {
        setEditing(false);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Link
        href={`/dashboard/teachers/${encodeURIComponent(teacherName || UNASSIGNED_TEACHER)}`}
        className="text-xs text-zinc-400 hover:text-zinc-600"
      >
        ← {teacherName || UNASSIGNED_TEACHER} 강사
      </Link>
      {editing ? (
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={teacher}
            onChange={(e) => setTeacher(e.target.value)}
            placeholder="강사명"
            className="w-28 rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-500"
          />
          <input
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            placeholder="학과"
            list="department-options"
            className="w-28 rounded-md border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-500"
          />
          <DepartmentDatalist options={departmentOptions} />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="rounded-md border border-zinc-300 px-2 py-1 text-xl font-semibold outline-none focus:border-zinc-500"
          />
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-3 py-1 text-sm text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            저장
          </button>
          <button
            onClick={() => {
              setName(initialName);
              setTeacher(teacherName || UNASSIGNED_TEACHER);
              setDept(department);
              setEditing(false);
            }}
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            취소
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold text-zinc-900">{initialName}</h1>
          <span className="text-sm text-zinc-500">{department || UNCATEGORIZED_DEPARTMENT}</span>
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-zinc-300 px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-50"
          >
            수정
          </button>
        </div>
      )}
    </div>
  );
}
