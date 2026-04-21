import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Persönliches Dashboard",
  description: "Wetter, Aufgaben und wichtige Links in einem responsiven Dashboard.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
