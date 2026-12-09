import { NextResponse } from "next/server";
import { requireWriter } from "@/lib/auth";
import { createClass, listClasses } from "@/lib/firestore";

export async function GET() {
  const unauthorized = await requireWriter();
  if (unauthorized) return unauthorized;

  const classes = await listClasses();
  return NextResponse.json({ classes });
}

export async function POST(request: Request) {
  const unauthorized = await requireWriter();
  if (unauthorized) return unauthorized;

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const teacherName = typeof body?.teacherName === "string" ? body.teacherName.trim() : "";
  if (!name || !teacherName) {
    return NextResponse.json({ error: "name and teacherName are required" }, { status: 400 });
  }

  const department = typeof body?.department === "string" ? body.department.trim() : "";
  const created = await createClass(name, teacherName, department);
  return NextResponse.json({ class: created }, { status: 201 });
}
