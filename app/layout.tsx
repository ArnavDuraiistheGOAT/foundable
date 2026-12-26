import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Foundable Business Intelligence",
  description: "An independent business intelligence prototype for customer insights, market research, and website reviews."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
