import { Bricolage_Grotesque, Geist } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { ThemeScript } from "@/components/theme/theme-script";
import { site } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const metadata = {
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  openGraph: { type: "website", siteName: site.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// suppressHydrationWarning: before React starts, ThemeScript changes data-theme on <html>
// and some browser extensions add their own attributes to <body>.
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${bricolage.variable}`}
    >
      <head>
        <ThemeScript />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}[data-letter]{animation:none!important}`}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
