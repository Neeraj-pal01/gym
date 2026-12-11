import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "./globals.css";
import { LanguageProvider } from "../components/LanguageProvider";

export const metadata: Metadata = {
  title: {
    default: "GymBuzz — Your kind of strong.",
    template: "%s · GymBuzz",
  },
  description:
    "Your everyday fitness space. Explore gym training, home workouts, yoga, running and familiar Indian food. Interactive design preview.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f6f3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
