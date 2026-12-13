import type {Metadata} from "next";
import type {ReactNode} from "react";
import {getTranslations} from "next-intl/server";
import {getMission} from "@/lib/agency/missions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string; missionId: string}>;
}): Promise<Metadata> {
  const {locale, missionId} = await params;
  const mission = getMission(missionId);
  if (!mission) return {title: "Money Quest Education"};

  const t = await getTranslations({locale});
  return {title: t(`agency.missions.${mission.id}.title`)};
}

export default function AgencyMissionLayout({children}: {children: ReactNode}) {
  return children;
}
