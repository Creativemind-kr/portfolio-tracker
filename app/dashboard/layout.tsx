import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3">
        <Link href="/dashboard" className="text-lg font-semibold text-zinc-900">
          포폴반 작업관리
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-500">
            {session.name ? `${session.name} · ` : ""}
            {session.role === "admin" ? "관리자" : "작성자"}
          </span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
