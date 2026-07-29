import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Painel Jurídico | Barros, Mariz e Rebouças Advogados",
  description:
    "Painel institucional do escritório Barros, Mariz e Rebouças Advogados: processos, audiências, prazos e pendências em um só lugar.",
};

export const viewport: Viewport = {
  themeColor: "#090d14",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${playfair.variable} bg-ink`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
