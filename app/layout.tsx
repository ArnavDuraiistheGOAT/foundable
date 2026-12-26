import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Foundable Agent Hub",
  description: "Connect your own AI agents and let Ted delegate work to the right specialist."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}