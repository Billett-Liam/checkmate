import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Checkmate: check your draft before you submit", template: "%s | Checkmate" },
  description:
    "See which sentences in your essay may be flagged as AI-written, with an independent estimate of your Turnitin AI score.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${schibsted.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
