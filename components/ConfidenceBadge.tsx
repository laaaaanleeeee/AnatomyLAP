import type { Confidence } from "@/lib/types";
import { CONFIDENCE_HINT, CONFIDENCE_LABEL } from "@/lib/confidence";
import styles from "./ConfidenceBadge.module.css";

/** Nhãn độ tin cậy: luôn có chữ (không chỉ dựa vào màu), giải thích trong tooltip. */
export default function ConfidenceBadge({ level }: { level: Confidence }) {
  return (
    <span className={`${styles.badge} ${styles[level]}`} title={CONFIDENCE_HINT[level]}>
      {CONFIDENCE_LABEL[level]}
    </span>
  );
}
