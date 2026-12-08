import { describe, expect, it } from "vitest";
import { prefilledFormUrl, REPORT_FORM, REQUEST_MODEL_FORM, type FormConfig } from "./feedback";

const form: FormConfig = {
  url: "https://docs.google.com/forms/d/e/FORM_ID/viewform",
  fields: { model: "entry.111", page: "entry.222" },
};

describe("prefilledFormUrl", () => {
  it("chưa cấu hình form thì trả null, không tạo link hỏng", () => {
    expect(prefilledFormUrl(null, { model: "MSI Katana GF66 11UC" })).toBeNull();
  });

  it("điền sẵn tên model và trang, mã hóa ký tự tiếng Việt", () => {
    const url = new URL(prefilledFormUrl(form, { model: "MSI Katana GF66 11UC", page: "/models/x" })!);
    expect(url.searchParams.get("entry.111")).toBe("MSI Katana GF66 11UC");
    expect(url.searchParams.get("entry.222")).toBe("/models/x");
    expect(url.searchParams.get("usp")).toBe("pp_url");
    expect(prefilledFormUrl(form, { model: "Máy đời cũ" })).toContain("M%C3%A1y");
  });

  it("không có giá trị nào để điền thì trả link form gốc", () => {
    expect(prefilledFormUrl(form)).toBe(form.url);
  });

  it("bỏ qua giá trị không có id câu hỏi tương ứng", () => {
    const onlyModel: FormConfig = { url: form.url, fields: { model: "entry.111" } };
    const url = new URL(prefilledFormUrl(onlyModel, { model: "A", page: "/b" })!);
    expect(url.searchParams.get("entry.111")).toBe("A");
    expect([...url.searchParams.keys()].sort()).toEqual(["entry.111", "usp"]);
  });

  it("giữ tham số có sẵn trong link form", () => {
    const withQuery: FormConfig = { url: `${form.url}?hl=vi`, fields: form.fields };
    const url = new URL(prefilledFormUrl(withQuery, { model: "A" })!);
    expect(url.searchParams.get("hl")).toBe("vi");
  });
});

describe("cấu hình form", () => {
  it("form đã cấu hình phải là link https", () => {
    for (const f of [REPORT_FORM, REQUEST_MODEL_FORM] as (FormConfig | null)[]) {
      if (f) expect(new URL(f.url).protocol).toBe("https:");
    }
  });
});
