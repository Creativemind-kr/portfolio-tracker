import { NextResponse } from "next/server";
import { requireAdmin, requireWriter } from "@/lib/auth";
import { deleteClass, updateClass } from "@/lib/firestore";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireWriter();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const patch: { name?: string; teacherName?: string; department?: string; order?: number } = {};
  if (typeof body?.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (typeof body?.teacherName === "string" && body.teacherName.trim()) patch.teacherName = body.teacherName.trim();
  // 학과는 빈칸으로 보내면 미분류로 되돌림
  if (typeof body?.department === "string") patch.department = body.department.trim();
  if (typeof body?.order === "number") patch.order = body.order;

  await updateClass(id, patch);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteClass(id);
  return NextResponse.json({ ok: true });
}
