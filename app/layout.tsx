import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Painel Jurídico Institucional · BMR Advogados",
  description: "Slide operacional jurídico para exibição contínua em televisão sem intervenção.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-theme="dark">
      <body>
        {children}
      </body>
    </html>
  );
}
