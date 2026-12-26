import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maberi",
  description: "Lebih banyak, lebih baik, lebih cepat.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
