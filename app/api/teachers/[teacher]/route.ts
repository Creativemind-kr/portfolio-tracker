import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteTeacher, renameTeacher } from "@/lib/firestore";

export async function PATCH(request: Request, { params }: { params: Promise<{ teacher: string }> }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { teacher } = await params;
  const oldTeacherName = decodeURIComponent(teacher);

  const body = await request.json().catch(() => null);
  const newTeacherName = typeof body?.name === "string" ? body.name.trim() : "";
  if (!newTeacherName) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  const updated = await renameTeacher(oldTeacherName, newTeacherName);
  return NextResponse.json({ ok: true, updated });
}

// 관리자만: 강사의 반 전부와 소속 학생·작업 삭제. 실수 방지로 강사 이름을 그대로 다시 보내야 한다.
export async function DELETE(request: Request, { params }: { params: Promise<{ teacher: string }> }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { teacher } = await params;
  const teacherName = decodeURIComponent(teacher);

  const body = await request.json().catch(() => null);
  const confirmName = typeof body?.confirmName === "string" ? body.confirmName.trim() : "";
  if (confirmName !== teacherName) {
    return NextResponse.json({ error: "강사 이름이 일치하지 않습니다." }, { status: 400 });
  }

  const deleted = await deleteTeacher(teacherName);
  if (deleted.classes === 0) {
    return NextResponse.json({ error: "해당 강사의 반이 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, deleted });
}
