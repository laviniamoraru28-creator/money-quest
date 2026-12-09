import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { UniversalHelp } from "@/components/UniversalHelp";

interface LayoutProps {
  params: Promise<{ locale: string }>;
}

/**
 * Leadership Quest is an interactive app section, not static content to
 * rank in search — same treatment as Entrepreneur Quest (see
 * entrepreneur-quest/layout.tsx, copied here unchanged). AccessibilityMenu/
 * SoundToggle are the same persistent, floating controls every quest
 * section already gets — reused here rather than reimplemented.
 */
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "leadershipQuest" });
  return {
    title: t("hubTitle"),
    description: t("hubTagline"),
    robots: { index: false, follow: true },
  };
}

export default function LeadershipQuestLayout({ children }: LayoutProps & { children: ReactNode }) {
  return (
    <div className="mq-cinematic mq-learning" data-quest="leadership">
      {children}
      <UniversalHelp />
    </div>
  );
}
