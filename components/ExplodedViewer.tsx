"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import type { ComponentData } from "@/lib/types";
import ComponentPanel from "./ComponentPanel";
import styles from "./ExplodedViewer.module.css";

const LAYER_GAP = 0.9;

function Block({
  item,
  explode,
  selected,
  onSelect,
}: {
  item: ComponentData;
  explode: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const [x, z] = item.placeholderPosition;
  const y = item.layerOrder * LAYER_GAP * explode;
  return (
    <mesh
      position={[x, y, z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <boxGeometry args={item.placeholderSize} />
      <meshStandardMaterial
        color={selected ? "#0f6b7a" : "#8fa3a8"}
        transparent
        opacity={item.type === "back-cover" ? 0.35 : 0.95}
      />
    </mesh>
  );
}

export default function ExplodedViewer({ components }: { components: ComponentData[] }) {
  const [explode, setExplode] = useState(0.6);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => components.find((c) => c.id === selectedId) ?? null,
    [components, selectedId]
  );

  return (
    <div className={styles.viewer}>
      <div className={styles.stage}>
        <Canvas camera={{ position: [4, 3.5, 5], fov: 45 }} onPointerMissed={() => setSelectedId(null)}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 8, 4]} intensity={1.1} />
          {components.map((c) => (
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

      <ComponentPanel component={selected} />
    </div>
  );
}
