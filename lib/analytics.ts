/**
 * Sự kiện analytics (F7), gửi qua Vercel Web Analytics: không cookie, không định danh người dùng.
 *
 * Mỗi sự kiện có danh sách thuộc tính cố định, chỉ gồm giá trị liệt kê được (slug model, loại linh kiện,
 * trạng thái...). Không bao giờ gửi chữ người dùng gõ hay thông tin cá nhân.
 *
 * Lưu ý: Vercel chỉ ghi nhận sự kiện tùy chỉnh ở gói Pro/Enterprise; gói Hobby chỉ có lượt xem trang.
 * Gói này cũng không gửi gì khi chạy ở chế độ development.
 */
import { track } from "@vercel/analytics";
import type { CompatStatus } from "./compat/index.ts";
import type { LayoutKind } from "./types.ts";

type Section = "ram" | "storage" | "wifi";
type PartKind = "ram" | "ssd" | "wifi";

/** Sự kiện và thuộc tính. Giả thuyết trong SPEC mục 1.5 mà sự kiện giúp đo ghi ở chú thích. */
export type AnalyticsEvents = {
  /** Mở trang model (lượt xem trang được ghi tự động; sự kiện này thêm slug để lọc theo model). */
  model_view: { model: string };
  /** Bấm "Kiểm tra" và nhận kết quả (H1). */
  compat_check: { model: string; part: PartKind; status: CompatStatus };
  /** Bấm link tài liệu chính thức trong bảng nâng cấp (H5). */
  official_doc_click: { model: string; section: Section };
  /** Chọn linh kiện trên sơ đồ hoặc từ nút trong bảng (H2). */
  diagram_select: { model: string; kind: LayoutKind; from: "diagram" | "picker" | "table" };
  /** Bấm "báo thông tin sai / thiếu". `model` rỗng khi bấm từ footer. */
  report_click: { model: string; place: "model-page" | "footer" | "content-page" };
  /** Bấm "muốn thêm model". */
  model_request_click: { place: "home" | "footer" };
};

export type AnalyticsEventName = keyof AnalyticsEvents;

type QueueWindow = { va?: (...params: unknown[]) => void; vaq?: unknown[][] };

/**
 * Tạo hàng đợi sự kiện nếu <Analytics /> chưa kịp tạo, giống `initQueue` trong @vercel/analytics.
 * Bản Next của <Analytics /> nằm trong Suspense nên có thể dựng sau khi trang đã gọi trackEvent;
 * thiếu hàng đợi thì `track()` bỏ sự kiện. Script của Vercel xử lý hàng đợi khi tải xong.
 */
export function ensureQueue(w: QueueWindow): void {
  if (w.va) return;
  w.va = (...params: unknown[]) => {
    (w.vaq ??= []).push(params);
  };
}

export function trackEvent<E extends AnalyticsEventName>(name: E, props: AnalyticsEvents[E]): void {
  try {
    if (typeof window !== "undefined") ensureQueue(window as unknown as QueueWindow);
    track(name, props);
  } catch {
    // Analytics không bao giờ được làm hỏng thao tác của người dùng.
  }
}
