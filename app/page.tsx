import Link from "next/link";
import { listModels } from "@/lib/data";
import styles from "./page.module.css";

export default async function HomePage() {
  const models = await listModels();

  return (
    <main>
      <h1>Xem bên trong laptop của bạn</h1>
      <p className={styles.lede}>
        Chọn một mẫu máy để xem các linh kiện xếp tầng và biết máy nâng cấp được những gì.
      </p>

      <ul className={styles.list}>
        {models.map((m) => (
          <li key={m.slug}>
            <Link href={`/models/${m.slug}`}>
              {m.brand} {m.series} {m.modelCode}
              <small>Cập nhật {m.lastUpdated}</small>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
