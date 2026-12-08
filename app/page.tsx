import FeedbackLink from "@/components/FeedbackLink";
import ModelSearch, { type ModelListItem } from "@/components/ModelSearch";
import { listModels } from "@/lib/data";
import { REQUEST_MODEL_FORM } from "@/lib/feedback";
import { modelDisplayName } from "@/lib/model-search";
import { formatDateVi } from "@/lib/model-view";
import styles from "./page.module.css";

export default async function HomePage() {
  const models: ModelListItem[] = (await listModels()).map((m) => ({
    slug: m.slug,
    brand: m.brand,
    series: m.series,
    modelCode: m.modelCode,
    sku: m.sku,
    name: modelDisplayName(m),
    updated: formatDateVi(m.lastUpdated),
  }));

  return (
    <main>
      <h1>Laptop của bạn nâng cấp được gì?</h1>
      <p className={styles.lede}>
        Chọn mẫu máy để xem máy nâng cấp được RAM, SSD M.2 và card Wi-Fi ra sao. Mỗi thông số đều ghi rõ lấy
        từ nguồn nào và tin cậy đến đâu.
      </p>
      <ModelSearch models={models} />
      <p className={styles.request}>
        Chưa có máy của bạn?{" "}
        <FeedbackLink
          form={REQUEST_MODEL_FORM}
          track={{ event: "model_request_click", props: { place: "home" } }}
        >
          Gửi yêu cầu thêm model
        </FeedbackLink>
      </p>
    </main>
  );
}
