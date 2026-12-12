"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

type Layer = "bones" | "muscles" | "nerves" | "vessels";
type Structure = {
  id: string;
  name: string;
  layer: Layer;
  region: string;
  description: string;
  attachments?: string;
  action?: string;
  innervation?: string;
};

const structures: Structure[] = [
  { id: "clavicle", name: "Clavicle", layer: "bones", region: "Pectoral girdle", description: "An S-shaped long bone connecting the sternum to the scapula and acting as a strut for the upper limb." },
  { id: "scapula", name: "Scapula", layer: "bones", region: "Pectoral girdle", description: "A flat triangular bone on the posterolateral thoracic wall. Its glenoid cavity articulates with the head of the humerus." },
  { id: "humerus", name: "Humerus", layer: "bones", region: "Arm", description: "The long bone of the arm. Its head articulates with the glenoid cavity and its distal end contributes to the elbow joint." },
  { id: "radius", name: "Radius", layer: "bones", region: "Forearm", description: "The lateral forearm bone in anatomical position. It rotates around the ulna during pronation and supination." },
  { id: "ulna", name: "Ulna", layer: "bones", region: "Forearm", description: "The medial forearm bone in anatomical position. Its trochlear notch forms the major hinge articulation with the humerus." },
  { id: "scaphoid", name: "Scaphoid", layer: "bones", region: "Proximal carpal row", description: "A boat-shaped carpal bone on the lateral side of the proximal row." },
  { id: "lunate", name: "Lunate", layer: "bones", region: "Proximal carpal row", description: "A crescent-shaped carpal bone between the scaphoid and triquetrum." },
  { id: "triquetrum", name: "Triquetrum", layer: "bones", region: "Proximal carpal row", description: "A pyramidal carpal bone on the medial side of the proximal row." },
  { id: "pisiform", name: "Pisiform", layer: "bones", region: "Proximal carpal row", description: "A small sesamoid carpal bone situated anterior to the triquetrum." },
  { id: "trapezium", name: "Trapezium", layer: "bones", region: "Distal carpal row", description: "The distal-row carpal bone articulating with the first metacarpal at the thumb base." },
  { id: "trapezoid", name: "Trapezoid", layer: "bones", region: "Distal carpal row", description: "A small distal-row carpal bone that articulates mainly with the second metacarpal." },
  { id: "capitate", name: "Capitate", layer: "bones", region: "Distal carpal row", description: "The largest carpal bone, centrally positioned in the distal row." },
  { id: "hamate", name: "Hamate", layer: "bones", region: "Distal carpal row", description: "A distal-row carpal bone on the ulnar side, characterized by its hook in anatomical specimens." },
  { id: "index_metacarpal", name: "Index metacarpal", layer: "bones", region: "Hand", description: "The metacarpal supporting the index finger." },
  { id: "index_proximal_phalanx", name: "Index proximal phalanx", layer: "bones", region: "Hand", description: "The proximal phalanx of the index finger." },
  { id: "index_middle_phalanx", name: "Index middle phalanx", layer: "bones", region: "Hand", description: "The middle phalanx of the index finger." },
  { id: "index_distal_phalanx", name: "Index distal phalanx", layer: "bones", region: "Hand", description: "The distal phalanx at the tip of the index finger." },
  { id: "middle_metacarpal", name: "Middle metacarpal", layer: "bones", region: "Hand", description: "The metacarpal supporting the middle finger." },
  { id: "middle_proximal_phalanx", name: "Middle proximal phalanx", layer: "bones", region: "Hand", description: "The proximal phalanx of the middle finger." },
  { id: "middle_middle_phalanx", name: "Middle middle phalanx", layer: "bones", region: "Hand", description: "The middle phalanx of the middle finger." },
  { id: "middle_distal_phalanx", name: "Middle distal phalanx", layer: "bones", region: "Hand", description: "The distal phalanx at the tip of the middle finger." },
  { id: "ring_metacarpal", name: "Ring metacarpal", layer: "bones", region: "Hand", description: "The metacarpal supporting the ring finger." },
  { id: "ring_proximal_phalanx", name: "Ring proximal phalanx", layer: "bones", region: "Hand", description: "The proximal phalanx of the ring finger." },
  { id: "ring_middle_phalanx", name: "Ring middle phalanx", layer: "bones", region: "Hand", description: "The middle phalanx of the ring finger." },
  { id: "ring_distal_phalanx", name: "Ring distal phalanx", layer: "bones", region: "Hand", description: "The distal phalanx at the tip of the ring finger." },
  { id: "little_metacarpal", name: "Little metacarpal", layer: "bones", region: "Hand", description: "The metacarpal supporting the little finger." },
  { id: "little_proximal_phalanx", name: "Little proximal phalanx", layer: "bones", region: "Hand", description: "The proximal phalanx of the little finger." },
  { id: "little_middle_phalanx", name: "Little middle phalanx", layer: "bones", region: "Hand", description: "The middle phalanx of the little finger." },
  { id: "little_distal_phalanx", name: "Little distal phalanx", layer: "bones", region: "Hand", description: "The distal phalanx at the tip of the little finger." },
  { id: "thumb_metacarpal", name: "Thumb metacarpal", layer: "bones", region: "Hand", description: "The first metacarpal, supporting the opposable thumb." },
  { id: "thumb_proximal_phalanx", name: "Thumb proximal phalanx", layer: "bones", region: "Hand", description: "The proximal phalanx of the thumb." },
  { id: "thumb_distal_phalanx", name: "Thumb distal phalanx", layer: "bones", region: "Hand", description: "The distal phalanx at the tip of the thumb." },
  { id: "deltoid", name: "Deltoid", layer: "muscles", region: "Shoulder", description: "A thick triangular muscle covering the shoulder joint.", attachments: "Origin: lateral clavicle, acromion and spine of scapula. Insertion: deltoid tuberosity.", action: "Middle fibres abduct the arm; anterior fibres flex and medially rotate; posterior fibres extend and laterally rotate.", innervation: "Axillary nerve (C5–C6)." },
  { id: "biceps_brachii", name: "Biceps brachii", layer: "muscles", region: "Anterior arm", description: "A two-headed muscle in the anterior compartment of the arm.", attachments: "Long head: supraglenoid tubercle. Short head: coracoid process. Insertion: radial tuberosity and bicipital aponeurosis.", action: "Supinates the forearm and flexes the elbow; assists shoulder flexion.", innervation: "Musculocutaneous nerve (C5–C6)." },
  { id: "triceps_brachii", name: "Triceps brachii", layer: "muscles", region: "Posterior arm", description: "The principal muscle of the posterior compartment of the arm, with three heads.", attachments: "Long head: infraglenoid tubercle. Lateral and medial heads: posterior humerus. Insertion: olecranon of ulna.", action: "Extends the elbow; the long head also assists shoulder extension and adduction.", innervation: "Radial nerve (C6–C8)." },
  { id: "brachialis", name: "Brachialis", layer: "muscles", region: "Anterior arm", description: "A deep anterior arm muscle beneath biceps brachii and a powerful elbow flexor.", attachments: "Distal half of anterior humerus to coronoid process and ulnar tuberosity.", action: "Primary flexor of the elbow, regardless of forearm position.", innervation: "Musculocutaneous nerve (C5–C6), with a small radial contribution sometimes present." },
  { id: "brachioradialis", name: "Brachioradialis", layer: "muscles", region: "Lateral forearm", description: "A superficial muscle forming the lateral border of the cubital fossa.", attachments: "Lateral supracondylar ridge of humerus to distal radius near the styloid process.", action: "Flexes the elbow most effectively in the mid-prone position.", innervation: "Radial nerve (C5–C7)." },
  { id: "pronator_teres", name: "Pronator teres", layer: "muscles", region: "Anterior forearm", description: "A superficial muscle crossing the proximal forearm obliquely.", attachments: "Medial epicondyle and coronoid process to lateral midshaft of radius.", action: "Pronates the forearm and weakly assists elbow flexion.", innervation: "Median nerve (C6–C7)." },
  { id: "median_nerve", name: "Median nerve", layer: "nerves", region: "Arm and forearm", description: "Passes through the cubital fossa and enters the forearm between the heads of pronator teres. It supplies most anterior forearm flexors.", attachments: "Formed by lateral and medial roots of the brachial plexus (C5–T1)." },
  { id: "ulnar_nerve", name: "Ulnar nerve", layer: "nerves", region: "Medial arm and forearm", description: "Passes posterior to the medial epicondyle before entering the forearm between the heads of flexor carpi ulnaris.", attachments: "Mainly C8–T1, from the medial cord of the brachial plexus." },
  { id: "radial_nerve", name: "Radial nerve", layer: "nerves", region: "Posterior arm and forearm", description: "Travels in the radial groove of the humerus and supplies the extensor compartments of the arm and forearm.", attachments: "Posterior cord of brachial plexus (C5–T1)." },
  { id: "brachial_artery", name: "Brachial artery", layer: "vessels", region: "Arm", description: "The main arterial supply to the arm. It begins at the lower border of teres major and divides in the cubital fossa.", attachments: "Continuation of axillary artery; terminates as radial and ulnar arteries." },
  { id: "radial_artery", name: "Radial artery", layer: "vessels", region: "Forearm", description: "A terminal branch of the brachial artery that descends along the lateral forearm." },
  { id: "ulnar_artery", name: "Ulnar artery", layer: "vessels", region: "Forearm", description: "A terminal branch of the brachial artery that descends along the medial forearm." },
];

const layerConfig: { id: Layer; label: string; color: string }[] = [
  { id: "bones", label: "Bones", color: "#ded6c3" },
  { id: "muscles", label: "Muscles", color: "#bd7167" },
  { id: "nerves", label: "Nerves", color: "#e8c65a" },
  { id: "vessels", label: "Arteries", color: "#d85c68" },
];

function LoadedAnatomy({ selected, visible, onSelect, onModelRadius }: {
  selected: string;
  visible: Record<Layer, boolean>;
  onSelect: (id: string) => void;
  onModelRadius: (radius: number) => void;
}) {
  const { scene } = useGLTF("/models/upper-limb/upper-limb.glb");
  const camera = useThree((state) => state.camera);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const original = object.material;
      object.material = Array.isArray(original)
        ? original.map((material) => material.clone())
        : original.clone();
    });
    return clone;
  }, [scene]);

  const bounds = useMemo(() => {
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    return { center, radius: Math.max(sphere.radius, 0.1) };
  }, [model]);

  useEffect(() => {
    onModelRadius(bounds.radius);
  }, [bounds.radius, onModelRadius]);

  useEffect(() => {
    const distance = bounds.radius / Math.sin(THREE.MathUtils.degToRad(42 / 2)) * 1.12;
    const viewDirection = new THREE.Vector3(0.8, 0.42, 1).normalize();
    camera.position.copy(viewDirection.multiplyScalar(distance));
    camera.near = Math.max(bounds.radius / 500, 0.001);
    camera.far = bounds.radius * 10;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [bounds, camera]);

  const meshes = useMemo(() => {
    const result: THREE.Mesh[] = [];
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) result.push(object);
    });
    return result;
  }, [model]);

  useEffect(() => {
    for (const mesh of meshes) {
      const sourceLayer = mesh.userData.nyro_layer as Layer | undefined;
      const structure = structures.find((item) => item.id === mesh.name);
      mesh.visible = sourceLayer
        ? visible[sourceLayer]
        : Boolean(structure && visible[structure.layer]);
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissive.set(mesh.name === selected ? "#5b4518" : "#000000");
          material.emissiveIntensity = mesh.name === selected ? 0.42 : 0;
        }
      }
    }
  }, [meshes, selected, visible]);

  return (
    <group position={[-bounds.center.x, -bounds.center.y, -bounds.center.z]}>
      {meshes.map((mesh) => (
        <primitive
          key={mesh.uuid}
          object={mesh}
          onClick={(event: { stopPropagation: () => void }) => {
            event.stopPropagation();
            onSelect(mesh.name);
          }}
        />
      ))}
    </group>
  );
}

function ModelLoader({ selected, visible, onSelect, onModelRadius }: {
  selected: string;
  visible: Record<Layer, boolean>;
  onSelect: (id: string) => void;
  onModelRadius: (radius: number) => void;
}) {
  return <LoadedAnatomy selected={selected} visible={visible} onSelect={onSelect} onModelRadius={onModelRadius} />;
}

export default function AnatomyViewer() {
  const [selected, setSelected] = useState("Long head of biceps brachii.l");
  const [modelRadius, setModelRadius] = useState(1.5);
  const [sourceStructures, setSourceStructures] = useState<Structure[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/models/upper-limb/structure-map.json")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load the anatomical structure map.");
        return response.json();
      })
      .then((data: { structures?: Array<{ id: string; name: string; layer: Layer }> }) => {
        if (!active || !Array.isArray(data.structures)) return;
        const mapped = data.structures.map((item) => {
          const side = item.name.endsWith(".l") ? "Left" : item.name.endsWith(".r") ? "Right" : "";
          const cleanName = item.name.replace(/\\.(l|r)$/i, "");
          const region = item.layer === "bones"
            ? (/phalanx|metacarpal|carpal|capitate|hamate|lunate|pisiform|scaphoid|trapez|triquetrum/i.test(cleanName) ? "Hand" : /clavicle|scapula/i.test(cleanName) ? "Pectoral girdle" : /humerus/i.test(cleanName) ? "Arm" : "Forearm")
            : /hand|pollicis|digiti|minimi|lumbrical|interosse/i.test(cleanName) ? "Hand" : /deltoid|teres|supraspinatus|infraspinatus|subscapularis/i.test(cleanName) ? "Shoulder" : /triceps|biceps|brachialis|coracobrachialis/i.test(cleanName) ? "Arm" : "Forearm";
          return {
            id: item.id,
            name: side ? cleanName + " (" + side + ")" : cleanName,
            layer: item.layer,
            region,
            description: side
              ? cleanName + " — " + side.toLowerCase() + "-side anatomical structure from the Z-Anatomy atlas."
              : cleanName + " — anatomical structure from the Z-Anatomy atlas.",
          };
        });
        setSourceStructures(mapped);
        if (mapped.length) setSelected(mapped.find((item) => item.layer === "muscles")?.id ?? mapped[0].id);
      })
      .catch((error) => console.error(error));
    return () => { active = false; };
  }, []);
  const [visible, setVisible] = useState<Record<Layer, boolean>>({
    bones: true,
    muscles: true,
    nerves: false,
    vessels: false,
  });
  const availableStructures = sourceStructures.length ? sourceStructures : structures;
  const reportModelRadius = useMemo(() => (radius: number) => setModelRadius(radius), []);
  const active = availableStructures.find((item) => item.id === selected) ?? availableStructures[0];
  const grouped = layerConfig.map((layer) => ({
    ...layer,
    items: availableStructures.filter((item) => item.layer === layer.id),
  }));

  return (
    <main className="min-h-screen bg-[#0b1422] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
        <a href="/dashboard" className="text-sm font-bold text-[#55d6d0]">← Nyro Anatomy</a>
        <div className="text-right">
          <p className="text-[10px] font-bold tracking-[.22em] text-[#55d6d0]">INTERACTIVE LEARNING</p>
          <h1 className="text-lg font-extrabold">Upper Limb Anatomy Lab</h1>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1480px] gap-5 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">REGION 01 / PECTORAL GIRDLE TO HAND</p>
              <h2 className="mt-1 text-xl font-bold">Explore the upper limb</h2>
            </div>
            <button
              type="button"
              onClick={() => setVisible({ bones: true, muscles: true, nerves: false, vessels: false })}
              className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
            >
              Reset layers
            </button>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            {layerConfig.map((layer) => (
              <button
                key={layer.id}
                type="button"
                aria-pressed={visible[layer.id]}
                onClick={() => setVisible((current) => ({ ...current, [layer.id]: !current[layer.id] }))}
                className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${visible[layer.id] ? "border-[#55d6d0]/50 bg-[#16b8a6]/10 text-white" : "border-white/10 text-slate-400"}`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: layer.color }} />
                {layer.label}
                <span className="text-[10px]">{visible[layer.id] ? "ON" : "OFF"}</span>
              </button>
            ))}
          </div>

          <div className="relative h-[560px] overflow-hidden rounded-2xl border border-[#55d6d0]/20 bg-[radial-gradient(ellipse_at_50%_42%,#1b3b4a_0%,#101b2d_55%,#0b1422_100%)] sm:h-[680px]">
            <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[10px] tracking-widest text-[#9bded9]">
              DRAG TO ROTATE · SCROLL TO ZOOM
            </div>
            <Canvas
              shadows
              camera={{ position: [0, 0, 8], fov: 42 }}
              dpr={[1, 1.5]}
              gl={{ antialias: false, powerPreference: "low-power" }}
            >
              <Suspense fallback={null}>
                <ambientLight intensity={1.3} />
                <directionalLight position={[4, 7, 5]} intensity={2} castShadow />
                <pointLight position={[-4, 2, -3]} intensity={1.1} color="#55d6d0" />
                <ModelLoader selected={selected} visible={visible} onSelect={setSelected} onModelRadius={reportModelRadius} />
                <ContactShadows position={[0, 0, 0]} opacity={0.28} scale={4} blur={2.5} />
                <OrbitControls
                  makeDefault
                  enablePan={false}
                  minDistance={modelRadius * 1.15}
                  maxDistance={modelRadius * 5}
                  zoomSpeed={0.35}
                  target={[0, 0, 0]}
                  enableDamping
                  dampingFactor={0.1}
                />
              </Suspense>
            </Canvas>
            <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-300">
              Select a visible structure to study it
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-slate-500">
            Anatomical meshes derived from the Z-Anatomy atlas. Educational use only; consult course materials and qualified references for clinical decisions.
          </p>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
            <p className="text-[10px] font-bold tracking-[.2em] text-[#55d6d0]">
              {active.region.toUpperCase()} / {active.layer.toUpperCase()}
            </p>
            <h2 className="mt-2 text-xl font-extrabold">{active.name}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{active.description}</p>
            {active.attachments && (
              <div className="mt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Attachments / course notes</p>
                <p className="mt-1 text-sm leading-6 text-slate-200">{active.attachments}</p>
              </div>
            )}
            {active.action && (
              <div className="mt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Action</p>
                <p className="mt-1 text-sm leading-6 text-slate-200">{active.action}</p>
              </div>
            )}
            {active.innervation && (
              <div className="mt-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Innervation</p>
                <p className="mt-1 text-sm leading-6 text-slate-200">{active.innervation}</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#142438] p-5">
            <h2 className="font-bold">Structure index</h2>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Choose a structure here or select it directly on the model.
            </p>
            <div className="mt-4 space-y-4">
              {grouped.map((group) => (
                <div key={group.id}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{group.label}</span>
                    <span className="text-[10px] text-slate-500">{group.items.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!visible[item.layer]}
                        onClick={() => setSelected(item.id)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-35 ${selected === item.id ? "border-[#55d6d0]/60 bg-[#16b8a6]/10 text-white" : "border-white/10 bg-[#0e1a2a] text-slate-300 hover:border-white/25"}`}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

useGLTF.preload("/models/upper-limb/upper-limb.glb");
