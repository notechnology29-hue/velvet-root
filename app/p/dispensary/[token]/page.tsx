import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PitchPage from "@/components/pitch/PitchPage";
import { checkPitchAccess } from "@/lib/pitch-access";
import { getPitchContent } from "@/lib/pitch-content";
import { recordPitchView } from "@/lib/pitch-views";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "The Velvetyn Gala | Dispensary Partnership",
  robots: { index: false, follow: false, nocache: true }
};

export default async function Page({ params }: { params: { token: string } }) {
  const access = checkPitchAccess("dispensary", params.token);
  if (!access.ok) notFound();

  const content = await getPitchContent("dispensary");
  if (!content) notFound();

  await recordPitchView("dispensary", access.recipient);
  return <PitchPage content={content} />;
}
