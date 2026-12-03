import { prisma } from "@/lib/db/prisma";
import { requireSession } from "@/lib/auth/session";
import { getSystemSettings } from "@/lib/actions/settingsActions";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { isSmtpConfigured } from "@/lib/email";
import SettingsClient from "@/components/dashboard/SettingsClient";

export const revalidate = 0;

export default async function SettingsPage() {
  await requireSession("MANAGE_SETTINGS");

  const [settings, pricingRules, branches] = await Promise.all([
    getSystemSettings(),
    prisma.pricingRule.findMany({
      include: { branch: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.branch.findMany({
      orderBy: { code: "asc" },
    }),
  ]);

  return (
    <SettingsClient
      initialSettings={settings}
      pricingRules={pricingRules}
      branches={branches}
      firebaseConfigured={isFirebaseAdminConfigured()}
      smtpConfigured={isSmtpConfigured()}
    />
  );
}
