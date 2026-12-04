/** Mức độ tin cậy của một thông tin. Xem docs/DATA_GUIDE.md. */
export type Confidence =
  | "verified" // đã đối chiếu với máy thật / người sở hữu xác nhận
  | "vendor" // lấy từ tài liệu chính thức của hãng
  | "reference" // tổng hợp từ ≥ 2 nguồn tham khảo độc lập
  | "unverified"; // thiếu nguồn hoặc nguồn mâu thuẫn

export type ComponentType =
  | "back-cover"
  | "battery"
  | "mainboard"
  | "ram"
  | "ssd"
  | "wifi"
  | "fan"
  | "heatpipe";

export interface Source {
  id: string;
  title: string;
  url?: string;
  kind: "vendor-doc" | "teardown" | "video" | "forum" | "own-reading" | "other";
  accessedAt?: string; // ISO date
}

export interface ComponentData {
  id: string;
  type: ComponentType;
  name: string;
  /** Tên node trong file GLB (sau này). Hiện dùng cho khối placeholder. */
  node3D: string;
  /** Thứ tự tầng khi xếp tầng: 0 là tầng dưới cùng. */
  layerOrder: number;
  /** Kích thước khối placeholder [x, y, z], đơn vị tùy ý. */
  placeholderSize: [number, number, number];
  /** Vị trí tương đối [x, z] trên mặt phẳng máy. */
  placeholderPosition: [number, number];
  upgradable: boolean | "unknown";
  /** Thông số tự do theo loại linh kiện. Null nghĩa là chưa có dữ liệu. */
  specs: Record<string, string | number | boolean | null>;
  confidence: Confidence;
  sourceIds: string[];
  /** Liên kết tài liệu chính thức / nguồn tham khảo cho người dùng. */
  referenceLinks: { label: string; url: string }[];
  notes?: string;
}

export interface LaptopModel {
  slug: string;
  brand: string;
  series: string;
  modelCode: string;
  sku?: string;
  releaseYear?: number | null;
  warrantyNotes: { text: string; confidence: Confidence; sourceIds: string[] };
  components: ComponentData[];
  sources: Source[];
  lastUpdated: string; // ISO date
}
