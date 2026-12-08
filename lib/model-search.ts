/**
 * Tìm model theo tên ở trang chủ. Không phân biệt hoa thường và dấu tiếng Việt;
 * mọi từ trong truy vấn phải xuất hiện trong tên (hãng, dòng, mã model, SKU).
 */

export type SearchableModel = { brand: string; series: string; modelCode: string; sku?: string };

export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function modelDisplayName(m: SearchableModel): string {
  return `${m.brand} ${m.series} ${m.modelCode}`;
}

export function matchesQuery(m: SearchableModel, query: string): boolean {
  const tokens = normalizeSearchText(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeSearchText([m.brand, m.series, m.modelCode, m.sku ?? ""].join(" "));
  // So cả dạng có khoảng trắng và dạng viết liền, để "gf66" khớp "GF 66" và ngược lại.
  const compact = haystack.replace(/ /g, "");
  return tokens.every((t) => haystack.includes(t) || compact.includes(t));
}

export function searchModels<T extends SearchableModel>(models: T[], query: string): T[] {
  return models.filter((m) => matchesQuery(m, query));
}
