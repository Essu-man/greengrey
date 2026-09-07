import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { prisma } from "@/lib/db/prisma";

export const revalidate = 0;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("gg_session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  let session: {
    id: string;
    name: string;
    email: string;
    role: "FRONT_DESK" | "BRANCH_MANAGER" | "ADMIN";
    branchId?: string | null;
    branchName?: string;
  };

  try {
    session = JSON.parse(sessionCookie);
  } catch (e) {
    redirect("/login");
  }

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true, code: true },
    orderBy: { code: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F] flex">
      {/* Sidebar Navigation */}
      <Sidebar userRole={session.role} userName={session.name} />

      {/* Main Content Area */}
      <div className="flex-1 ml-20 sm:ml-64 flex flex-col min-h-screen transition-all">
        <DashboardHeader
          userRole={session.role}
          userName={session.name}
          userBranchName={session.branchName}
          branches={branches}
        />

        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
