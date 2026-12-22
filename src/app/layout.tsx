import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import LeadPopup from "@/components/ui/LeadPopup";
import WhatsAppWidget from "@/components/ui/WhatsAppWidget";
import PublicOnly from "@/components/PublicOnly";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import { ThemeProvider } from "next-themes";
import CookieConsentBanner from "@/components/CookieConsent";
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ASF Coaching | Personal Training On-Demand",
  description:
    "Personal Training On-Demand. Our services- Personal Training, C-Suite Coaching, VIP Training, Semi Private / Couple Training, Mental Health, Yoga, Nutrition.",
  icons: {
    icon: "/100X100-ASF.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <meta
          name="facebook-domain-verification"
          content="h61h8jhyyajfsrb3b6zyqnjw6rvvra"
        />
      </head>
      <body
        className={`${playfair.variable} ${montserrat.variable} font-sans antialiased text-dark bg-white`}
      >
        <LenisProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {children}
          </ThemeProvider>

          <PublicOnly hideOn={["/reset-challenge"]}>
            <LeadPopup />
          </PublicOnly>
          <PublicOnly>
            <WhatsAppWidget />
          </PublicOnly>
          <CookieConsentBanner />
          <GoogleAnalytics />
          <MetaPixel />
        </LenisProvider>
      </body>
    </html>
  );
}
