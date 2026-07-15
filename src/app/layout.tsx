import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SearchSmith — Lint, Fix, and Perfect Your Boolean Search Strings",
  description:
    "Catch unbalanced parentheses, expand synonyms, and get clean Boolean for LinkedIn or Google X-ray. No signup, no tracking.",
  icons: {
    icon: "/app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--surface-page)] text-[var(--text-body)] font-[family-name:var(--font-body)]">
        {children}
      </body>
    </html>
  );
}
