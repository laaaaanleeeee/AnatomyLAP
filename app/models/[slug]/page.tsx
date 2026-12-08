import { notFound } from "next/navigation";
import CompatChecker from "@/components/CompatChecker";
import ExplodedViewer from "@/components/ExplodedViewer";
import { getModel, listModels } from "@/lib/data";
import styles from "./page.module.css";

export async function generateStaticParams() {
  const models = await listModels();
  return models.map((m) => ({ slug: m.slug }));
}

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const model = await getModel(slug);
  if (!model) notFound();

  return (
    <main>
      <h1>
        {model.brand} {model.series} {model.modelCode}
      </h1>
      <p className={styles.notice}>
        Mô hình minh họa, chưa phải bản vẽ kỹ thuật. Thông tin gắn nhãn &ldquo;Chưa xác minh&rdquo; có thể sai
        hoặc thiếu. Tự mở máy có thể ảnh hưởng bảo hành.
      </p>
      <ExplodedViewer model={model} />
      <CompatChecker model={model} />
    </main>
  );
}
