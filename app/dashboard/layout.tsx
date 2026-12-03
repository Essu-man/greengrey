import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { prisma } from "@/lib/db/prisma";
import { requireSession } from "@/lib/auth/session";

export const revalidate = 0;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession("VIEW_DASHBOARD");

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
