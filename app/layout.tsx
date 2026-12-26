import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Maël / 2026 — Un parcours en construction",
  description: "Prototype privé d'une expérience rétrospective immersive.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="fr"><body>{children}</body></html>;
}
