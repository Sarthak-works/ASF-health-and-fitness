import type { Metadata } from "next";
import ResetChallenge from "@/components/reset-challenge/ResetChallenge";
import { SITE_URL } from "@/lib/seo-content";

const PATH = "/reset-challenge/";
const TITLE = "ASF 4 Weeks Reset Challenge | Dubai | 1 Jan – 6 Feb 2027";
const DESCRIPTION =
  "12 coached sessions, InBody scans and a live leaderboard. Finish in the top 3 and win up to 110% of your fee back. Early bird AED 1,999 for the first 10 spots.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: "ASF 4 Weeks Reset Challenge",
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    type: "website",
    locale: "en_AE",
  },
};

export default function ResetChallengePage() {
  return <ResetChallenge />;
}
