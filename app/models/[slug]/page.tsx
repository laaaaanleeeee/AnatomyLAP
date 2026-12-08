import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CompatChecker from "@/components/CompatChecker";
import FeedbackLink from "@/components/FeedbackLink";
import ConfidenceLegend from "@/components/ConfidenceLegend";
import LayoutDiagram from "@/components/LayoutDiagram";
import { LayoutSelectionProvider } from "@/components/LayoutSelection";
import SourceList from "@/components/SourceList";
import { TrackOnMount } from "@/components/TrackedLink";
import UpgradeTable from "@/components/UpgradeTable";
import WarrantyNotice from "@/components/WarrantyNotice";
import { getModel, listModels } from "@/lib/data";
import { REPORT_FORM } from "@/lib/feedback";
import { modelDisplayName } from "@/lib/model-search";
import { formatDateVi } from "@/lib/model-view";
import styles from "./page.module.css";

/** Chỉ có các trang sinh sẵn từ data/models; slug lạ trả 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const models = await listModels();
  return models.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/models/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const model = await getModel(slug);
  if (!model) return {};
  const name = modelDisplayName(model);
  // Mô tả không nêu giá trị thông số, để không quảng bá thông tin chưa xác minh như đã biết.
  const description = `${name} nâng cấp được RAM, SSD M.2, card Wi-Fi nào? Bảng thông số kèm nguồn và nhãn độ tin cậy cho từng dòng.`;
  const title = `${name}: nâng cấp RAM, SSD, Wi-Fi`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", locale: "vi_VN" },
  };
}

export default async function ModelPage({ params }: PageProps<"/models/[slug]">) {
  const { slug } = await params;
  const model = await getModel(slug);
  if (!model) notFound();
  const reportLabel = `${modelDisplayName(model)}${model.sku ? ` (SKU ${model.sku})` : ""}`;

  return (
    <main className={styles.page}>
      <TrackOnMount event="model_view" props={{ model: model.slug }} />
      <header>
        <h1>{modelDisplayName(model)}</h1>
        <p className={styles.meta}>
          {model.sku && <>SKU: {model.sku} · </>}Dữ liệu cập nhật ngày {formatDateVi(model.lastUpdated)} ·{" "}
          <a href="#sources">Xem nguồn</a> · <a href="#report">Báo thông tin sai</a>
        </p>
      </header>

      <LayoutSelectionProvider>
        <section aria-labelledby="upgrade">
          <h2 id="upgrade">Máy này nâng cấp được gì?</h2>
          <p className={styles.intro}>
            Thông tin gắn nhãn &ldquo;Chưa xác minh&rdquo; có thể sai hoặc thiếu; đừng dựa vào đó để mua linh
            kiện.
          </p>
          <div className={styles.stack}>
            <ConfidenceLegend />
            <UpgradeTable model={model} />
          </div>
        </section>

        <section id="diagram" aria-labelledby="diagram-title" className={styles.anchor}>
          <h2 id="diagram-title">Linh kiện nằm ở đâu?</h2>
          <LayoutDiagram model={model} />
        </section>
      </LayoutSelectionProvider>

      <WarrantyNotice model={model} />

      <CompatChecker model={model} />

      <SourceList model={model} />

      <section aria-labelledby="report" className={styles.report}>
        <h2 id="report">Thấy thông tin sai hoặc thiếu?</h2>
        <p className={styles.intro}>
          Báo cho chúng tôi kèm nguồn nếu có (link tài liệu hãng, ảnh chụp HWiNFO/CPU-Z). Thông số chỉ được
          sửa sau khi đối chiếu lại với nguồn.
        </p>
        <FeedbackLink
          form={REPORT_FORM}
          values={{ model: reportLabel, page: `/models/${model.slug}` }}
          variant="button"

          track={{ event: "report_click", props: { model: model.slug, place: "model-page" } }}
        >
          Báo thông tin sai / thiếu về máy này
        </FeedbackLink>
      </section>
    </main>
  );
}
