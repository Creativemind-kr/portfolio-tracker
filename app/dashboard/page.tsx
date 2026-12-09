import { listClasses, listStudents, listTasks } from "@/lib/firestore";
import NewClassForm from "@/components/NewClassForm";
import TeacherGrid, { type TeacherCardData } from "@/components/TeacherGrid";
import { colorForIndex } from "@/lib/colors";
import { UNASSIGNED_TEACHER, UNCATEGORIZED_DEPARTMENT, departmentOf } from "@/lib/types";
import { departmentCounts, departmentNames } from "@/lib/departments";
import DepartmentFilter from "@/components/DepartmentFilter";
import { describeRecency, lastModifiedOf } from "@/lib/recency";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ dept?: string | string[] }>;
}) {
  const { dept } = await searchParams;
  const [allClasses, students, tasks] = await Promise.all([
    listClasses(),
    listStudents(),
    listTasks({}),
  ]);

  // 학과 필터: 고른 학과의 반만 남기고 강사 카드 숫자도 그 반들로만 계산
  const departments = departmentCounts(allClasses);
  const selectedDept = typeof dept === "string" && departments.some((d) => d.name === dept) ? dept : null;
  const classes = selectedDept ? allClasses.filter((c) => departmentOf(c) === selectedDept) : allClasses;

  const today = new Date().toISOString().slice(0, 10);

  // 강사 색은 필터와 상관없이 전체 강사 가나다순 자리로 고정 (학과를 바꿔도 같은 강사는 같은 색)
  const allTeacherNames = [...new Set(allClasses.map((c) => c.teacherName || UNASSIGNED_TEACHER))].sort((a, b) =>
    a.localeCompare(b, "ko")
  );

  const teacherNames: string[] = [];
  const classesByTeacher = new Map<string, typeof classes>();
  for (const cls of classes) {
    const teacherName = cls.teacherName || UNASSIGNED_TEACHER;
    if (!classesByTeacher.has(teacherName)) {
      classesByTeacher.set(teacherName, []);
      teacherNames.push(teacherName);
    }
    classesByTeacher.get(teacherName)!.push(cls);
  }
  teacherNames.sort((a, b) => a.localeCompare(b, "ko"));

  const teacherCards: TeacherCardData[] = teacherNames.map((teacherName) => {
    const teacherClasses = classesByTeacher.get(teacherName)!;
    const classIds = new Set(teacherClasses.map((c) => c.id));
    const teacherStudents = students.filter((s) => classIds.has(s.classId));
    const teacherTasks = tasks.filter((t) => classIds.has(t.classId));
    const overdue = teacherTasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== "submitted" && t.status !== "feedback_done"
    ).length;
    const lastModifiedMs = lastModifiedOf(teacherTasks);

    return {
      teacherName,
      classCount: teacherClasses.length,
      studentCount: teacherStudents.length,
      taskCount: teacherTasks.length,
      overdue,
      lastModified: describeRecency(lastModifiedMs),
      lastModifiedMs,
      departments: departmentCounts(teacherClasses).map((d) => d.name),
      color: colorForIndex(allTeacherNames.indexOf(teacherName)),
    };
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">강사별 반 관리</h1>
        <NewClassForm
          teacherOptions={allTeacherNames}
          departmentOptions={departmentNames(allClasses)}
          defaultDepartment={selectedDept && selectedDept !== UNCATEGORIZED_DEPARTMENT ? selectedDept : ""}
          key={selectedDept ?? ""}
        />
      </div>

      {departments.length > 0 && (
        <DepartmentFilter departments={departments} selected={selectedDept} total={allClasses.length} />
      )}

      {teacherCards.length === 0 ? (
        <p className="text-sm text-zinc-500">아직 등록된 반이 없습니다. 위에서 강사명과 반 이름을 입력해 추가해보세요.</p>
      ) : (
        <TeacherGrid teachers={teacherCards} />
      )}
    </div>
  );
}
