import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureQueue, trackEvent } from "./analytics";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@vercel/analytics", () => ({ track }));

beforeEach(() => {
  track.mockClear();
  track.mockImplementation(() => {});
});

describe("trackEvent", () => {
  it("gửi đúng tên sự kiện và thuộc tính", () => {
    trackEvent("compat_check", { model: "msi-katana-gf66-11uc", part: "ram", status: "unknown" });
    expect(track).toHaveBeenCalledWith("compat_check", {
      model: "msi-katana-gf66-11uc",
      part: "ram",
      status: "unknown",
    });
  });

  it("lỗi từ analytics không làm hỏng thao tác của người dùng", () => {
    track.mockImplementation(() => {
      throw new Error("blocked");
    });
    let threw = false;
    try {
      trackEvent("model_view", { model: "x" });
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("thuộc tính chỉ là giá trị đơn giản, không lồng nhau", () => {
    trackEvent("diagram_select", { model: "x", kind: "ssd", from: "table" });
    const props = track.mock.calls[0][1] as Record<string, unknown>;
    for (const v of Object.values(props)) expect(["string", "number", "boolean"]).toContain(typeof v);
  });
});

describe("ensureQueue", () => {
  it("tạo hàng đợi khi chưa có, sự kiện được giữ lại cho script của Vercel", () => {
    const w: { va?: (...p: unknown[]) => void; vaq?: unknown[][] } = {};
    ensureQueue(w);
    w.va!("event", { name: "model_view" });
    expect(w.vaq).toEqual([["event", { name: "model_view" }]]);
  });

  it("không ghi đè hàng đợi đã có", () => {
    const existing = vi.fn();
    const w = { va: existing };
    ensureQueue(w);
    expect(w.va).toBe(existing);
  });
});
