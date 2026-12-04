"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import type { LaptopModel, LayoutItem } from "@/lib/types";
import ComponentPanel from "./ComponentPanel";
import styles from "./ExplodedViewer.module.css";

const LAYER_GAP = 0.9;

function Block({
  item,
  explode,
  selected,
  onSelect,
}: {
  item: LayoutItem;
  explode: number;
  selected: boolean;
  onSelect: () => void;
}) {
  // Chưa có vị trí thì đặt ở tâm; vị trí chưa xác minh hiển thị mờ hơn.
  const [x, z] = item.position.value ?? [0, 0];
  const y = item.layer * LAYER_GAP * explode;
  const opacity = item.kind === "back-cover" ? 0.35 : item.position.confidence === "unverified" ? 0.6 : 0.95;
  return (
    <mesh
      position={[x, y, z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <boxGeometry args={item.size} />
      <meshStandardMaterial color={selected ? "#0f6b7a" : "#8fa3a8"} transparent opacity={opacity} />
    </mesh>
  );
}

export default function ExplodedViewer({ model }: { model: LaptopModel }) {
  const items = model.layout;
  const [explode, setExplode] = useState(0.6);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => items.find((c) => c.id === selectedId) ?? null, [items, selectedId]);

  return (
    <div className={styles.viewer}>
      <div className={styles.stage}>
        <Canvas camera={{ position: [4, 3.5, 5], fov: 45 }} onPointerMissed={() => setSelectedId(null)}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 8, 4]} intensity={1.1} />
          {items.map((c) => (
            <Block
              key={c.id}
              item={c}
              explode={explode}
              selected={c.id === selectedId}
              onSelect={() => setSelectedId(c.id)}
            />
          ))}
          <OrbitControls makeDefault enableDamping />
        </Canvas>

        <label className={styles.control}>
          <span>Mức tách tầng</span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={explode}
            onChange={(e) => setExplode(Number(e.target.value))}
          />
        </label>
      </div>

      <ComponentPanel model={model} item={selected} />
    </div>
  );
}
