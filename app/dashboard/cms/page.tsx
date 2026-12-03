import { prisma } from "@/lib/db/prisma";
import CmsClient from "@/components/dashboard/CmsClient";
import { requireSession } from "@/lib/auth/session";

export const revalidate = 0;

export default async function CmsPage() {
  await requireSession("MANAGE_CMS");

  const cmsItems = await prisma.cmsContent.findMany({
    where: { section: { in: ["HERO", "ABOUT", "POLICIES"] } },
  });

  return <CmsClient cmsItems={cmsItems} />;
}
