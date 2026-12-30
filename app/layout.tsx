import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "Başvurdum, Kabul Edildim mi? · Kıyıda",
  description:
    "Moda sahilinde bir yer, iki gönüllü. Aynı başvuruyu gönüllünün ve derneğin gözünden izle.",
  icons: { icon: "/kiyida/mark.svg" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
