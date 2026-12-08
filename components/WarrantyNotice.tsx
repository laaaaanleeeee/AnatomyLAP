import type { LaptopModel } from "@/lib/types";
import { formatFactValue } from "@/lib/model-view";
import Link from "next/link";
import ConfidenceBadge from "./ConfidenceBadge";
import SourceLinks from "./SourceLinks";
import styles from "./WarrantyNotice.module.css";

/**
 * Ghi chú bảo hành của model và cảnh báo chung khi tự mở máy.
 * Không hướng dẫn tháo lắp: chỉ dẫn tới tài liệu chính thức (nằm trong từng mục của bảng nâng cấp).
 */
export default function WarrantyNotice({ model }: { model: LaptopModel }) {
  const f = model.warrantyNotes;
  return (
    <section className={styles.wrap} aria-labelledby="warranty">
      <h2 id="warranty">Bảo hành và tự nâng cấp</h2>
      <p className={styles.warning}>
        Tự mở nắp lưng có thể làm mất bảo hành hoặc hỏng máy. AnatomyLAP không hướng dẫn tháo lắp. Trước khi
        nâng cấp, hãy đọc tài liệu chính thức của hãng (liên kết ở từng mục phía trên) hoặc hỏi trung tâm bảo
        hành. Xem thêm <Link href="/dieu-khoan">điều khoản sử dụng</Link>.
      </p>
      <dl className={styles.fact}>
        <dt>Ghi chú bảo hành của máy này</dt>
        <dd>
          <span className={f.value === null ? styles.missing : undefined}>{formatFactValue(f.value)}</span>{" "}
          <ConfidenceBadge level={f.confidence} />
          {f.note && <span className={styles.hint}>{f.note}</span>}
          <span className={styles.hint}>
            Nguồn: <SourceLinks sourceIds={f.sourceIds} sources={model.sources} />
          </span>
        </dd>
      </dl>
    </section>
  );
}
