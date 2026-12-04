import { describe, expect, it } from "vitest";
import { CONFIDENCE_HINT, CONFIDENCE_LABEL } from "./confidence";

describe("nhãn độ tin cậy", () => {
  it("mỗi mức đều có nhãn và lời giải thích", () => {
    const levels = ["verified", "vendor", "reference", "unverified"] as const;
    for (const level of levels) {
      expect(CONFIDENCE_LABEL[level]).toBeTruthy();
      expect(CONFIDENCE_HINT[level]).toBeTruthy();
    }
  });
});
