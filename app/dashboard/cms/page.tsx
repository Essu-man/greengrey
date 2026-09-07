import { prisma } from "@/lib/db/prisma";
import CmsClient from "@/components/dashboard/CmsClient";

export const revalidate = 0;

export default async function CmsPage() {
  const cmsItems = await prisma.cmsContent.findMany();

  return <CmsClient cmsItems={cmsItems} />;
}
