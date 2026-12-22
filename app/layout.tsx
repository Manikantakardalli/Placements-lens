import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlacementLens — Resume & Interview Coach",
  description: "Tailor your resume to a role and practice a more confident interview.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
