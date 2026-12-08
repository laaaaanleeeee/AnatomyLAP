import { prefilledFormUrl, type FeedbackField, type FormConfig } from "@/lib/feedback";
import styles from "./FeedbackLink.module.css";

/** Link tới Google Form phản hồi (điền sẵn nếu được). Chưa có form thì nói rõ, không hiện link hỏng. */
export default function FeedbackLink({
  form,
  values,
  children,
  variant = "link",
}: {
  form: FormConfig | null;
  values?: Partial<Record<FeedbackField, string>>;
  children: React.ReactNode;
  variant?: "link" | "button";
}) {
  const href = prefilledFormUrl(form, values);
  if (!href) {
    return (
      <span className={styles.unavailable}>
        {children} <span className={styles.note}>(kênh phản hồi chưa mở)</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={variant === "button" ? styles.button : undefined}
    >
      {children}
      <span className={styles.srOnly}> (mở trong thẻ mới)</span>
    </a>
  );
}
