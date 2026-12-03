import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

// Uma família só; a largura (wdth) separa títulos largos, texto normal e a placa estreita.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: {
    default: "Área do cliente | Tukanos",
    template: "%s | Tukanos",
  },
  description: "Acompanhe sua locação, seus pagamentos e a sua moto.",
};

export const viewport: Viewport = {
  themeColor: "#ECEEED",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
