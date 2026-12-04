import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "AnatomyLAP",
  description: "Xem cấu tạo bên trong laptop gaming và kiểm tra tương thích linh kiện.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <div className={styles.shell}>
          <header className={styles.header}>
            <Link href="/" className={styles.title}>
              AnatomyLAP
            </Link>
            <p className={styles.note}>Bản thử nghiệm. Mô hình mang tính minh họa.</p>
          </header>
          {children}
        </div>
        {/* Vercel Web Analytics: không dùng cookie; chỉ gửi dữ liệu khi chạy trên Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
