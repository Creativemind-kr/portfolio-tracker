import { NextResponse } from "next/server";
import { getSession, requireAdmin } from "@/lib/auth";
import { deleteTeacher, updateTeacherClasses } from "@/lib/firestore";

// 강사 정보 수정: 학과는 로그인한 사람 누구나(강사 본인이 정하도록), 이름 바꾸기는 관리자만.
// 학과는 그 강사의 모든 반에 똑같이 들어가고, 빈칸이면 미분류로 되돌린다.
export async function PATCH(request: Request, { params }: { params: Promise<{ teacher: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { teacher } = await params;
  const oldTeacherName = decodeURIComponent(teacher);

  const body = await request.json().catch(() => null);
  const patch: { teacherName?: string; department?: string } = {};

  if (typeof body?.name === "string") {
    const newTeacherName = body.name.trim();
    if (!newTeacherName) return NextResponse.json({ error: "강사 이름을 입력하세요." }, { status: 400 });
    if (newTeacherName !== oldTeacherName) {
      if (session.role !== "admin") {
        return NextResponse.json({ error: "강사 이름은 관리자만 바꿀 수 있습니다." }, { status: 403 });
      }
      patch.teacherName = newTeacherName;
    }
  }
  if (typeof body?.department === "string") patch.department = body.department.trim();

  if (Object.keys(patch).length === 0) return NextResponse.json({ ok: true, updated: 0 });

  const updated = await updateTeacherClasses(oldTeacherName, patch);
  if (updated === 0) return NextResponse.json({ error: "해당 강사의 반이 없습니다." }, { status: 404 });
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
