import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Painel Jurídico Institucional",
  description: "Painel interno integrado ao backend ADV.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
