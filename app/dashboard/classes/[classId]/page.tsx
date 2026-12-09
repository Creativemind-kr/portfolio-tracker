import { notFound } from "next/navigation";
import { getClass, listClasses, listStudents, listTasks } from "@/lib/firestore";
import { departmentNames } from "@/lib/departments";
import AddStudentForm from "@/components/AddStudentForm";
import StudentList from "@/components/StudentList";
import RenameClassForm from "@/components/RenameClassForm";
import DeleteClassButton from "@/components/DeleteClassButton";
import TaskBoard from "@/components/TaskBoard";
import { getSession } from "@/lib/auth";
import { describeRecency, lastModifiedOf } from "@/lib/recency";
import { LastModifiedBanner } from "@/components/LastModified";

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  // 반·학생·작업을 한 번에 동시 조회 (차례로 기다리지 않음)
  const [cls, students, tasks, session, allClasses] = await Promise.all([
    getClass(classId),
    listStudents(classId),
    listTasks({ classId }),
    getSession(),
    listClasses(),
  ]);
  if (!cls) notFound();
  const canDelete = session?.role === "admin";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <RenameClassForm
          classId={cls.id}
          initialName={cls.name}
          teacherName={cls.teacherName}
          department={cls.department?.trim() ?? ""}
          departmentOptions={departmentNames(allClasses)}
        />
        {canDelete && <DeleteClassButton classId={cls.id} />}
      </div>

      <LastModifiedBanner recency={describeRecency(lastModifiedOf(tasks))} />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-zinc-700">학생 관리</h2>
        <AddStudentForm classId={cls.id} />
        <StudentList students={students} canDelete={canDelete} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-zinc-700">작업 (WBS)</h2>
        <TaskBoard classId={cls.id} students={students} initialTasks={tasks} canDelete={canDelete} />
      </section>
    </div>
  );
}
