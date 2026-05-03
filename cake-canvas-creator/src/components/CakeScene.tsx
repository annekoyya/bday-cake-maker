import { useRef, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text3D, Center, useGLTF, Environment } from "@react-three/drei";
import * as THREE from "three";
import type { CakeConfig, CakeTopping, ToppingId } from "@/lib/cake-types";
import { FLAVOR_COLORS, FLAVOR_FROSTING, TOPPING_OPTIONS } from "@/lib/cake-types";

function CakeLayer({
  position,
  radius,
  height,
  color,
  frostingColor,
}: {
  position: [number, number, number];
  radius: number;
  height: number;
  color: string;
  frostingColor: string;
}) {
  return (
    <group position={position}>
      {/* Cake body */}
      <mesh>
        <cylinderGeometry args={[radius, radius, height, 32]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {/* Frosting on top */}
      <mesh position={[0, height / 2 + 0.02, 0]}>
        <cylinderGeometry args={[radius + 0.05, radius + 0.05, 0.08, 32]} />
        <meshStandardMaterial color={frostingColor} roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Frosting drips */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const dripHeight = 0.15 + Math.random() * 0.2;
        return (
          <mesh key={i} position={[x, height / 2 - dripHeight / 2, z]}>
            <cylinderGeometry args={[0.06, 0.03, dripHeight, 8]} />
            <meshStandardMaterial color={frostingColor} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function Topping({ model, position }: { model: string; position: [number, number, number] }) {
  const { scene } = useGLTF(model);
  const cloned = scene.clone();
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.02;
    }
  });

  return (
    <group ref={ref} position={position} scale={[0.3, 0.3, 0.3]}>
      <primitive object={cloned} />
    </group>
  );
}

function CakeText({ message, yPos }: { message: string; yPos: number }) {
  if (!message) return null;
  return (
    <Center position={[0, yPos, 1.2]}>
      <Text3D
        font="https://threejs.org/examples/fonts/helvetiker_regular.typeface.json"
        size={0.15}
        height={0.03}
        curveSegments={12}
      >
        {message.slice(0, 20)}
        <meshStandardMaterial color="#e84393" />
      </Text3D>
    </Center>
  );
}

function CakeModel({
  config,
  selectedTopping,
  onPlaceTopping,
}: {
  config: CakeConfig;
  selectedTopping?: ToppingId;
  onPlaceTopping?: (position: [number, number, number]) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const cakeColor = FLAVOR_COLORS[config.flavor];
  const frostingColor = config.frostingColor || FLAVOR_FROSTING[config.flavor];

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  const layerHeight = 0.5;
  const baseRadius = 1.2;
  const topY = config.layers * layerHeight + 0.1;
  const topRadius = baseRadius - (config.layers - 1) * 0.15;
  const placementRadius = topRadius * 0.85;

  return (
    <group ref={groupRef}>
      {/* Plate */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[baseRadius + 0.4, 32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* Layers */}
      {Array.from({ length: config.layers }).map((_, i) => (
        <CakeLayer
          key={i}
          position={[0, i * layerHeight + layerHeight / 2, 0]}
          radius={baseRadius - i * 0.15}
          height={layerHeight}
          color={cakeColor}
          frostingColor={frostingColor}
        />
      ))}

      {/* Toppings */}
      <Suspense fallback={null}>
        {config.toppings.map((topping, i) => {
          const toppingDef = TOPPING_OPTIONS.find((t) => t.id === topping.id);
          if (!toppingDef) return null;
          return <Topping key={`${topping.id}-${i}`} model={toppingDef.model} position={topping.position} />;
        })}
      </Suspense>

      {/* Placement surface */}
      {selectedTopping && onPlaceTopping && (
        <mesh
          position={[0, topY + 0.025, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const x = e.point.x;
            const z = e.point.z;
            const distance = Math.sqrt(x * x + z * z);
            const scale = distance > placementRadius ? placementRadius / distance : 1;
            onPlaceTopping([x * scale, topY, z * scale]);
          }}
        >
          <circleGeometry args={[placementRadius, 32]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}

      {/* Text */}
      <CakeText message={config.message} yPos={config.layers * layerHeight * 0.5} />
    </group>
  );
}

export function CakeScene({
  config,
  className,
  selectedTopping,
  onPlaceTopping,
}: {
  config: CakeConfig;
  className?: string;
  selectedTopping?: ToppingId;
  onPlaceTopping?: (position: [number, number, number]) => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const containerClass = className ?? "w-full h-[400px] rounded-2xl overflow-hidden";

  return (
    <div className={containerClass}>
      {mounted ? (
        <Canvas camera={{ position: [3, 3, 3], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 5]} intensity={1} castShadow />
          <pointLight position={[-3, 5, -3]} intensity={0.5} color="#ffb6c1" />
          <Suspense fallback={null}>
            <CakeModel config={config} selectedTopping={selectedTopping} onPlaceTopping={onPlaceTopping} />
            <Environment preset="apartment" />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={3}
            maxDistance={8}
            minPolarAngle={0.3}
            maxPolarAngle={Math.PI / 2.1}
          />
        </Canvas>
      ) : null}
    </div>
  );
}
