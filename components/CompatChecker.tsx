"use client";

import { useId, useState } from "react";
import type { LaptopModel } from "@/lib/types";
import { checkPart, PartSchema, type CheckStatus, type CompatResult, type CompatStatus } from "@/lib/compat";
import { trackEvent } from "@/lib/analytics";
import ConfidenceBadge from "./ConfidenceBadge";
import styles from "./CompatChecker.module.css";

type Kind = "ram" | "ssd" | "wifi";

const STATUS_LABEL: Record<CompatStatus, string> = {
  compatible: "Lắp được",
  caution: "Lắp được, có lưu ý",
  incompatible: "Không lắp được",
  unknown: "Chưa đủ dữ liệu",
};

const CHECK_LABEL: Record<CheckStatus, string> = {
  pass: "Đạt",
  caution: "Lưu ý",
  fail: "Không đạt",
  unknown: "Thiếu dữ liệu",
};

const CHECK_TONE: Record<CheckStatus, CompatStatus> = {
  pass: "compatible",
  caution: "caution",
  fail: "incompatible",
  unknown: "unknown",
};

/** Giá trị mặc định của form; mọi ô là chuỗi để dùng trực tiếp với <select>/<input>. */
const DEFAULTS = {
  ram: {
    generation: "DDR4",
    formFactor: "SODIMM",
    capacityGB: "16",
    speedMTs: "3200",
    moduleCount: "1",
    keepCount: "0",
    keepGB: "0",
  },
  ssd: { size: "2280", protocol: "NVMe", pcieGen: "3", doubleSided: "false", slotId: "" },
  wifi: { size: "2230", interface: "PCIe", antennaCount: "2" },
};

type FormState = { [K in Kind]: Record<string, string> };

function toPartInput(kind: Kind, f: Record<string, string>): unknown {
  switch (kind) {
    case "ram":
      return {
        kind,
        generation: f.generation,
        formFactor: f.formFactor,
        capacityGB: Number(f.capacityGB),
        speedMTs: Number(f.speedMTs),
        moduleCount: Number(f.moduleCount),
        keepInstalled: { count: Number(f.keepCount), totalGB: Number(f.keepGB) },
      };
    case "ssd":
      return {
        kind,
        size: f.size,
        protocol: f.protocol,
        pcieGen: f.protocol === "NVMe" ? Number(f.pcieGen) : undefined,
        doubleSided: f.doubleSided === "true",
        slotId: f.slotId || undefined,
      };
    case "wifi":
      return { kind, size: f.size, interface: f.interface, antennaCount: Number(f.antennaCount) };
  }
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

const opts = (values: (string | number)[], suffix = ""): [string, string][] =>
  values.map((v) => [String(v), `${v}${suffix}`]);

export default function CompatChecker({ model }: { model: LaptopModel }) {
  const [kind, setKind] = useState<Kind>("ram");
  const [form, setForm] = useState<FormState>(DEFAULTS);
  const [result, setResult] = useState<CompatResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const keepGBId = useId();

  const f = form[kind];
  const set = (key: string) => (value: string) => {
    setForm((prev) => ({ ...prev, [kind]: { ...prev[kind], [key]: value } }));
    setResult(null);
  };
  const sourceById = new Map(model.sources.map((s) => [s.id, s]));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = PartSchema.safeParse(toPartInput(kind, f));
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((i) => i.message));
      setResult(null);
      return;
    }
    setErrors([]);
    const next = checkPart(model, parsed.data);
    setResult(next);
    trackEvent("compat_check", { model: model.slug, part: kind, status: next.status });
  }

  return (
    <section className={styles.checker} aria-labelledby="compat-title">
      <h2 id="compat-title">Kiểm tra linh kiện có lắp được không</h2>
      <p className={styles.intro}>
        Nhập thông số linh kiện định mua. Kết quả do bộ quy tắc so khớp với dữ liệu của máy; thông số chưa xác
        minh sẽ không bao giờ cho kết quả &ldquo;lắp được&rdquo;.
      </p>

      <form onSubmit={onSubmit} className={styles.form}>
        <Select
          label="Loại linh kiện"
          value={kind}
          onChange={(v) => {
            setKind(v as Kind);
            setResult(null);
            setErrors([]);
          }}
          options={[
            ["ram", "RAM"],
            ["ssd", "SSD M.2"],
            ["wifi", "Card Wi-Fi"],
          ]}
        />

        {kind === "ram" && (
          <>
            <Select
              label="Thế hệ"
              value={f.generation}
              onChange={set("generation")}
              options={opts(["DDR4", "DDR5"])}
            />
            <Select
              label="Chuẩn"
              value={f.formFactor}
              onChange={set("formFactor")}
              options={[
                ["SODIMM", "SODIMM (laptop)"],
                ["DIMM", "DIMM (máy bàn)"],
              ]}
            />
            <Select
              label="Dung lượng mỗi thanh"
              value={f.capacityGB}
              onChange={set("capacityGB")}
              options={opts([4, 8, 16, 32, 48, 64], " GB")}
            />
            <Select
              label="Tốc độ"
              value={f.speedMTs}
              onChange={set("speedMTs")}
              options={opts([2400, 2666, 2933, 3200, 3600, 4800, 5200, 5600, 6400], " MT/s")}
            />
            <Select
              label="Số thanh định mua"
              value={f.moduleCount}
              onChange={set("moduleCount")}
              options={opts([1, 2, 3, 4])}
            />
            <Select
              label="Số thanh đang lắp giữ lại"
              value={f.keepCount}
              onChange={set("keepCount")}
              options={opts([0, 1, 2, 3])}
            />
            {f.keepCount !== "0" && (
              <div className={styles.field}>
                <label htmlFor={keepGBId}>Tổng dung lượng giữ lại (GB)</label>
                <input
                  id={keepGBId}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={f.keepGB}
                  onChange={(e) => set("keepGB")(e.target.value)}
                />
              </div>
            )}
          </>
        )}

        {kind === "ssd" && (
          <>
            <Select
              label="Kích thước"
              value={f.size}
              onChange={set("size")}
              options={opts(["2230", "2242", "2260", "2280", "22110"])}
            />
            <Select
              label="Giao thức"
              value={f.protocol}
              onChange={set("protocol")}
              options={opts(["NVMe", "SATA"])}
            />
            {f.protocol === "NVMe" && (
              <Select
                label="Thế hệ PCIe"
                value={f.pcieGen}
                onChange={set("pcieGen")}
                options={[3, 4, 5].map((g) => [String(g), `Gen ${g}`])}
              />
            )}
            <Select
              label="Chip nhớ"
              value={f.doubleSided}
              onChange={set("doubleSided")}
              options={[
                ["false", "Một mặt"],
                ["true", "Hai mặt"],
              ]}
            />
            <Select
              label="Khe muốn lắp"
              value={f.slotId}
              onChange={set("slotId")}
              options={[
                ["", "Tự chọn khe phù hợp nhất"],
                ...model.storage.slots.map((s): [string, string] => [s.id, s.id]),
              ]}
            />
          </>
        )}

        {kind === "wifi" && (
          <>
            <Select
              label="Kích thước"
              value={f.size}
              onChange={set("size")}
              options={opts(["2230", "1216"])}
            />
            <Select
              label="Giao tiếp"
              value={f.interface}
              onChange={set("interface")}
              options={opts(["PCIe", "CNVi"])}
            />
            <Select
              label="Số antenna của card"
              value={f.antennaCount}
              onChange={set("antennaCount")}
              options={opts([1, 2, 3, 4])}
            />
          </>
        )}

        <button type="submit" className={styles.submit}>
          Kiểm tra
        </button>
      </form>

      {errors.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      {result && (
        <div className={styles.result} aria-live="polite">
          <div className={`${styles.verdict} ${styles[result.status]}`}>
            <strong>{STATUS_LABEL[result.status]}</strong>
            {result.slotId && <span> (khe {result.slotId})</span>}
            <p>{result.reason}</p>
            <p className={styles.meta}>
              Độ tin cậy thấp nhất trong các thông số đã dùng: <ConfidenceBadge level={result.confidence} />
            </p>
          </div>

          <h3>Các điều kiện đã kiểm tra</h3>
          <ul className={styles.checks}>
            {result.checks.map((c) => (
              <li key={c.id} className={styles.check}>
                <div className={styles.checkHead}>
                  <span>{c.label}</span>
                  <span className={`${styles.tag} ${styles[CHECK_TONE[c.status]]}`}>
                    {CHECK_LABEL[c.status]}
                  </span>
                </div>
                <p>{c.reason}</p>
                {c.facts.length > 0 && (
                  <ul className={styles.facts}>
                    {c.facts.map((fact) => (
                      <li key={fact.key}>
                        {fact.label}: <strong>{fact.display}</strong>{" "}
                        <ConfidenceBadge level={fact.confidence} />
                        {fact.sourceIds.length > 0 && (
                          <span className={styles.sources}>
                            {" "}
                            Nguồn:{" "}
                            {fact.sourceIds.map((sid, i) => {
                              const s = sourceById.get(sid);
                              return (
                                <span key={sid}>
                                  {i > 0 && ", "}
                                  {s?.url ? (
                                    <a href={s.url} target="_blank" rel="noreferrer">
                                      {s.title}
                                    </a>
                                  ) : (
                                    (s?.title ?? sid)
                                  )}
                                </span>
                              );
                            })}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {c.hints.length > 0 && (
                  <p className={styles.hint}>Tự kiểm tra thêm: {[...new Set(c.hints)].join(" ")}</p>
                )}
              </li>
            ))}
          </ul>
          <p className={styles.disclaimer}>
            Kết quả chỉ mang tính tham khảo, dựa trên dữ liệu hiện có của model này. Tự mở máy có thể ảnh
            hưởng bảo hành.
          </p>
        </div>
      )}
    </section>
  );
}
