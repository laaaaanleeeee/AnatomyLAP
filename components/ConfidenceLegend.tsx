import { CONFIDENCE_HINT } from "@/lib/confidence";
import { CONFIDENCE_LEVELS } from "@/lib/schema";
import ConfidenceBadge from "./ConfidenceBadge";
import styles from "./ConfidenceLegend.module.css";

/** Chú giải 4 nhãn độ tin cậy, dùng chung với ConfidenceBadge. */
export default function ConfidenceLegend() {
  return (
    <section className={styles.legend} aria-labelledby="confidence-legend">
      <h2 id="confidence-legend">Nhãn độ tin cậy</h2>
      <dl>
        {CONFIDENCE_LEVELS.map((level) => (
          <div key={level} className={styles.item}>
            <dt>
              <ConfidenceBadge level={level} />
            </dt>
            <dd>{CONFIDENCE_HINT[level]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
