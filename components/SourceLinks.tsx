import type { Source } from "@/lib/types";

/** Danh sách nguồn của một thông số: tên nguồn, có link nếu nguồn có URL. */
export default function SourceLinks({
  sourceIds,
  sources,
  emptyText = "Chưa có nguồn",
}: {
  sourceIds: string[];
  sources: Source[];
  emptyText?: string;
}) {
  if (sourceIds.length === 0) return <>{emptyText}</>;
  const sourceById = new Map(sources.map((s) => [s.id, s]));
  return (
    <>
      {sourceIds.map((sid, i) => {
        const source = sourceById.get(sid);
        const label = source?.title ?? sid;
        return (
          <span key={sid}>
            {i > 0 && "; "}
            {source?.url ? (
              <a href={source.url} target="_blank" rel="noreferrer">
                {label}
              </a>
            ) : (
              label
            )}
          </span>
        );
      })}
    </>
  );
}
