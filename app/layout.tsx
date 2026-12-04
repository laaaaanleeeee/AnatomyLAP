import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AnatomyLAP",
  description: "Xem cấu tạo bên trong laptop gaming và kiểm tra tương thích linh kiện.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <div className="shell">
          <header className="site-header">
            <Link href="/" className="site-title">
              AnatomyLAP
            </Link>
            <p className="site-note">Bản thử nghiệm. Mô hình mang tính minh họa.</p>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
