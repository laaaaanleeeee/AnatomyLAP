import styles from "./Prose.module.css";

/** Khung cho trang văn bản (độ tin cậy, điều khoản): độ rộng dòng dễ đọc, khoảng cách tiêu đề đều. */
export default function Prose({ children }: { children: React.ReactNode }) {
  return <main className={styles.prose}>{children}</main>;
}
