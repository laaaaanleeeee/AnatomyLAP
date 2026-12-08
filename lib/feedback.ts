/**
 * Kênh phản hồi (F6): Google Form "báo thông tin sai / thiếu" và "muốn thêm model".
 *
 * Cách điền cấu hình: tạo form trên Google Forms, chọn "Lấy đường liên kết điền sẵn"
 * (Get pre-filled link), điền thử một câu trả lời rồi sao chép link. Phần trước dấu "?"
 * là `url`; tham số dạng `entry.123456789` là id của câu hỏi tương ứng.
 * Để `null` khi chưa có form: giao diện sẽ báo kênh phản hồi chưa mở, không hiện link hỏng.
 */

export type FormConfig = {
  /** Link form, dạng https://docs.google.com/forms/d/e/<id>/viewform */
  url: string;
  /** Id câu hỏi (ví dụ "entry.123456789") để điền sẵn; bỏ trống nếu form không có câu hỏi đó. */
  fields: Partial<Record<FeedbackField, string>>;
};

export type FeedbackField = "model" | "page";

export const REPORT_FORM: FormConfig | null = null;
export const REQUEST_MODEL_FORM: FormConfig | null = null;

/**
 * Tạo link form có điền sẵn câu trả lời. Trả `null` khi chưa cấu hình form.
 * Giá trị không có id câu hỏi tương ứng thì bỏ qua.
 */
export function prefilledFormUrl(
  form: FormConfig | null,
  values: Partial<Record<FeedbackField, string>> = {}
): string | null {
  if (!form) return null;
  const url = new URL(form.url);
  let prefilled = false;
  for (const [field, value] of Object.entries(values) as [FeedbackField, string | undefined][]) {
    const entryId = form.fields[field];
    if (entryId && value) {
      url.searchParams.set(entryId, value);
      prefilled = true;
    }
  }
  if (prefilled) url.searchParams.set("usp", "pp_url");
  return url.toString();
}
