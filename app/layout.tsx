import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import FeedbackLink from "@/components/FeedbackLink";
import { REPORT_FORM, REQUEST_MODEL_FORM } from "@/lib/feedback";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: { template: "%s | AnatomyLAP", default: "AnatomyLAP: laptop gaming nâng cấp được gì" },
  description:
    "Tra cứu laptop gaming nâng cấp được RAM, SSD M.2, card Wi-Fi nào, kèm nguồn và nhãn độ tin cậy cho từng thông số.",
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
            <p className={styles.note}>Bản thử nghiệm. Sơ đồ mang tính minh họa.</p>
          </header>
          {children}
          <footer className={styles.footer}>
            <p className={styles.disclaimer}>
              Thông tin chỉ để tham khảo. Sơ đồ là minh họa, không phải bản vẽ kỹ thuật; kết quả kiểm tra
              tương thích không phải lời bảo đảm. AnatomyLAP không liên kết với các hãng laptop được nhắc tới.
            </p>
            <ul className={styles.links}>
              <li>
                <Link href="/do-tin-cay">Về độ tin cậy dữ liệu</Link>
              </li>
              <li>
                <Link href="/dieu-khoan">Điều khoản và miễn trừ trách nhiệm</Link>
              </li>
              <li>
                <FeedbackLink
                  form={REPORT_FORM}
                  track={{ event: "report_click", props: { model: "", place: "footer" } }}
                >
                  Báo thông tin sai / thiếu
                </FeedbackLink>
              </li>
              <li>
                <FeedbackLink
                  form={REQUEST_MODEL_FORM}
                  track={{ event: "model_request_click", props: { place: "footer" } }}
                >
                  Muốn thêm model
                </FeedbackLink>
              </li>
            </ul>
          </footer>
        </div>
        {/* Vercel Web Analytics: không dùng cookie; chỉ gửi dữ liệu khi chạy trên Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
