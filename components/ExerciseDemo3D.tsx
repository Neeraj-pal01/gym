"use client";

import { useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import "./exercise-demo.css";

export type PressDemoKind =
  | "bench-press"
  | "dumbbell-press"
  | "incline-press"
  | "floor-press";

type Language = "en" | "hi" | "hinglish";
type View = "three-quarter" | "side" | "front";
type DemoController = {
  play: (active: boolean) => void;
  speed: (value: number) => void;
  view: (value: View) => void;
  reset: () => void;
};

const copy = {
  en: {
    label: "MOVEMENT, IN 3D",
    title: "See how the press moves.",
    simplified: "Simplified 3D movement demo",
    play: "Play movement",
    pause: "Pause movement",
    reset: "Reset",
    close: "Close 3D demo",
    speed: "Speed",
    angle: "View",
    threeQuarter: "3/4 view",
    side: "Side",
    front: "Front",
    drag: "Drag to rotate · or choose a view below",
    primary: "Chest · primary",
    secondary: "Triceps / front shoulders · assisting",
    paused: "Starts paused. Press play when you are ready.",
    reduced: "Reduced motion is on. Playback starts only when you choose Play.",
    anatomy: "Red shows the pectoralis major. A flat press trains the chest broadly; it does not isolate a separate “middle-chest” muscle.",
    inclineAnatomy: "Red shows the pectoralis major. An incline press changes the emphasis towards its upper region; the other chest fibres still contribute.",
    note: "An original, simplified visual guide—not a measurement of muscle activation or a personalised form assessment. Read the exercise steps and practise with a trainer if you are new to lifting.",
    unavailable: "3D cannot open on this device.",
    fallback: "You can still follow the written exercise steps. A browser with WebGL support is needed for this viewer.",
    loading: "Preparing the movement…",
    canvas: "Interactive three-dimensional mannequin performing a press, with chest highlighted red and assisting muscles amber.",
  },
  hi: {
    label: "व्यायाम को 3D में देखें",
    title: "प्रेस की गति समझें।",
    simplified: "सरल 3D व्यायाम प्रदर्शन",
    play: "व्यायाम चलाएँ",
    pause: "व्यायाम रोकें",
    reset: "फिर से शुरू करें",
    close: "3D प्रदर्शन बंद करें",
    speed: "गति",
    angle: "दृश्य",
    threeQuarter: "तिरछा दृश्य",
    side: "बगल से",
    front: "सामने से",
    drag: "घुमाने के लिए खींचें · या नीचे दृश्य चुनें",
    primary: "छाती · मुख्य मांसपेशी",
    secondary: "ट्राइसेप्स / आगे के कंधे · सहायक",
    paused: "अभी रुका हुआ है। तैयार होने पर चलाएँ।",
    reduced: "कम गति की सेटिंग चालू है। आपके चलाने पर ही प्रदर्शन चलेगा।",
    anatomy: "लाल रंग पेक्टोरालिस मेजर को दिखाता है। फ्लैट प्रेस पूरी छाती पर काम करता है; अलग से कोई ‘बीच की छाती’ की मांसपेशी अलग नहीं होती।",
    inclineAnatomy: "लाल रंग पेक्टोरालिस मेजर को दिखाता है। इन्क्लाइन प्रेस में उसके ऊपरी हिस्से पर अधिक ज़ोर पड़ता है; बाकी छाती भी मदद करती है।",
    note: "यह हमारा बनाया सरल दृश्य है—मांसपेशियों की सक्रियता का माप या आपकी तकनीक का व्यक्तिगत आकलन नहीं। व्यायाम के चरण पढ़ें और नए होने पर प्रशिक्षक की मदद लें।",
    unavailable: "इस डिवाइस पर 3D नहीं खुल पाया।",
    fallback: "आप लिखे हुए व्यायाम के चरण देख सकते हैं। इस दृश्य के लिए WebGL वाला ब्राउज़र चाहिए।",
    loading: "प्रदर्शन तैयार हो रहा है…",
    canvas: "प्रेस करता हुआ तीन आयामी मानव मॉडल। छाती लाल और सहायक मांसपेशियाँ नारंगी हैं।",
  },
  hinglish: {
    label: "MOVEMENT KO 3D MEIN DEKHO",
    title: "Press ka movement samjho.",
    simplified: "Simple 3D movement demo",
    play: "Movement chalao",
    pause: "Movement roko",
    reset: "Reset karo",
    close: "3D demo band karo",
    speed: "Speed",
    angle: "View",
    threeQuarter: "3/4 view",
    side: "Side se",
    front: "Saamne se",
    drag: "Ghumane ke liye drag karo · ya neeche view chuno",
    primary: "Chest · main muscle",
    secondary: "Triceps / front shoulders · help karte hain",
    paused: "Abhi paused hai. Ready ho toh Play dabao.",
    reduced: "Reduced motion on hai. Sirf aapke Play dabane par movement chalega.",
    anatomy: "Red mein pectoralis major dikh raha hai. Flat press poori chest par kaam karta hai; alag se “middle chest” muscle isolate nahi hota.",
    inclineAnatomy: "Red mein pectoralis major hai. Incline press upper region par zyada emphasis deta hai; baaki chest bhi help karti hai.",
    note: "Yeh hamara banaya simple visual guide hai—muscle activation ka measurement ya aapke form ka personal check nahi. Exercise steps padho; lifting mein naye ho toh trainer se practice karao.",
    unavailable: "Is device par 3D open nahi ho paaya.",
    fallback: "Written exercise steps abhi bhi available hain. Viewer ke liye WebGL support wala browser chahiye.",
    loading: "Movement ready ho raha hai…",
    canvas: "Press karta hua 3D human model. Chest red aur help karne wale muscles amber mein hain.",
  },
} as const;

/**
 * A small original procedural mannequin, not a scanned anatomical model.
 * This component deliberately covers only four press variations. The caller
 * must not reuse this animation for unrelated exercises.
 */
export default function ExerciseDemo3D({
  kind,
  language,
  onClose,
}: {
  kind: PressDemoKind;
  language: Language;
  onClose?: () => void;
}) {
  const text = copy[language];
  const headingId = useId();
  const descriptionId = useId();
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<DemoController | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState<View>("three-quarter");
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    setStatus("loading");
    setPlaying(false);
    setView("three-quarter");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      setStatus("unavailable");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0xf0f1ed, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const canvas = renderer.domElement;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", copy[language].canvas);
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    const target = new THREE.Vector3(0, kind === "floor-press" ? 0.6 : 0.9, 0.1);
    let yaw = 0.7;
    let elevation = 0.62;
    const radius = kind === "incline-press" ? 6.2 : 5.9;
    const hemisphere = new THREE.HemisphereLight(0xffffff, 0x858a91, 2.7);
    scene.add(hemisphere);
    const key = new THREE.DirectionalLight(0xffffff, 3.3);
    key.position.set(-3, 6, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdee5ff, 2);
    rim.position.set(3, 3, -4);
    scene.add(rim);

    const sphere = new THREE.SphereGeometry(1, 20, 14);
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, 18);
    const box = new THREE.BoxGeometry(1, 1, 1);
    const materials = {
      body: new THREE.MeshStandardMaterial({ color: 0xc3cbd1, roughness: 0.69, metalness: 0.02 }),
      soft: new THREE.MeshStandardMaterial({ color: 0xb1bbc2, roughness: 0.73 }),
      muscle: new THREE.MeshStandardMaterial({ color: 0xdd4b49, roughness: 0.64 }),
      assisting: new THREE.MeshStandardMaterial({ color: 0xd89b61, roughness: 0.68 }),
      shorts: new THREE.MeshStandardMaterial({ color: 0x263444, roughness: 0.78 }),
      bench: new THREE.MeshStandardMaterial({ color: 0x303740, roughness: 0.95 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x8f9ba6, metalness: 0.72, roughness: 0.3 }),
      plate: new THREE.MeshStandardMaterial({ color: 0x222a35, roughness: 0.74, metalness: 0.1 }),
      cobalt: new THREE.MeshStandardMaterial({ color: 0x3155e7, roughness: 0.55 }),
      floor: new THREE.MeshStandardMaterial({ color: 0xebede8, roughness: 1 }),
    };

    const ellipsoid = (
      parent: THREE.Object3D,
      position: [number, number, number],
      scale: [number, number, number],
      material: THREE.Material,
    ) => {
      const mesh = new THREE.Mesh(sphere, material);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      parent.add(mesh);
      return mesh;
    };
    const cuboid = (
      parent: THREE.Object3D,
      position: [number, number, number],
      scale: [number, number, number],
      material: THREE.Material,
    ) => {
      const mesh = new THREE.Mesh(box, material);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      parent.add(mesh);
      return mesh;
    };
    const segment = (parent: THREE.Object3D, material: THREE.Material) => {
      const mesh = new THREE.Mesh(sphere, material);
      parent.add(mesh);
      return mesh;
    };
    const yAxis = new THREE.Vector3(0, 1, 0);
    const placeSegment = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, width: number, depth = width) => {
      const direction = b.clone().sub(a);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.scale.set(width, direction.length() * 0.58, depth);
      mesh.quaternion.setFromUnitVectors(yAxis, direction.normalize());
    };

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), materials.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.015;
    scene.add(floor);
    // Static soft grounding; no shadow-map or post-processing render passes.
    for (let n = 0; n < 3; n += 1) {
      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(1, 48),
        new THREE.MeshBasicMaterial({ color: 0x414952, transparent: true, opacity: 0.025, depthWrite: false }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(0, 0.002 + n * 0.001, 0);
      shadow.scale.set(0.85 - n * 0.09, 1.65 - n * 0.1, 1);
      scene.add(shadow);
    }

    const floorPress = kind === "floor-press";
    const incline = kind === "incline-press";
    const barbell = kind === "bench-press";
    const hipHeight = floorPress ? 0.25 : 0.94;
    const hipZ = 0.47;
    const upper = new THREE.Group();
    upper.position.set(0, hipHeight, hipZ);
    upper.rotation.x = incline ? THREE.MathUtils.degToRad(30) : 0;
    scene.add(upper);

    if (floorPress) {
      cuboid(scene, [0, 0.025, 0], [0.85, 0.045, 2.8], materials.bench);
    } else {
      const backPad = cuboid(upper, [0, -0.23, -0.64], [0.53, 0.17, 1.65], materials.bench);
      // A narrow blue seam gives the bench a clear, restrained identity.
      cuboid(backPad, [0, 0.51, 0], [0.98, 0.035, 0.98], materials.cobalt);
      cuboid(scene, [0, 0.71, 0.64], [0.55, 0.16, 0.48], materials.bench);
      for (const z of [-0.61, 0.75]) {
        cuboid(scene, [0, 0.32, z], [0.1, 0.61, 0.1], materials.metal);
        cuboid(scene, [0, 0.055, z], [0.85, 0.09, 0.16], materials.plate);
      }
      cuboid(scene, [0, 0.57, 0.02], [0.1, 0.12, 1.4], materials.metal);
    }

    // Body volumes and independent pectoral surfaces form a neutral mannequin.
    ellipsoid(upper, [0, 0, -0.54], [0.325, 0.18, 0.44], materials.body);
    ellipsoid(upper, [0, -0.005, -0.14], [0.245, 0.15, 0.27], materials.body);
    ellipsoid(upper, [0, -0.015, 0.1], [0.285, 0.185, 0.25], materials.shorts);
    for (const side of [-1, 1]) {
      const chest = ellipsoid(upper, [side * 0.155, 0.164, -0.62], [0.163, 0.053, 0.24], materials.muscle);
      chest.rotation.y = side * -0.14;
      ellipsoid(upper, [side * 0.327, 0.025, -0.77], [0.145, 0.14, 0.15], materials.assisting);
      for (const z of [-0.33, -0.19, -0.055]) {
        ellipsoid(upper, [side * 0.085, 0.13, z], [0.073, 0.03, 0.065], materials.soft);
      }
    }
    ellipsoid(upper, [0, 0.015, -1.015], [0.105, 0.1, 0.17], materials.body);
    ellipsoid(upper, [0, 0.045, -1.235], [0.175, 0.205, 0.225], materials.body);
    ellipsoid(upper, [0, 0.172, -1.105], [0.115, 0.09, 0.105], materials.body);
    ellipsoid(upper, [0, 0.25, -1.24], [0.035, 0.045, 0.065], materials.soft);
    for (const side of [-1, 1]) {
      ellipsoid(upper, [side * 0.174, 0.04, -1.23], [0.032, 0.066, 0.041], materials.body);
      ellipsoid(upper, [side * 0.065, 0.225, -1.32], [0.034, 0.012, 0.011], materials.soft);
    }
    upper.updateMatrixWorld(true);

    // Feet stay planted; a floor press uses a shorter bent-knee position.
    for (const side of [-1, 1]) {
      const hip = new THREE.Vector3(side * 0.19, hipHeight - 0.015, hipZ + 0.12);
      const knee = new THREE.Vector3(side * 0.29, floorPress ? 0.54 : 0.62, floorPress ? 0.94 : 1.18);
      const ankle = new THREE.Vector3(side * 0.34, 0.13, floorPress ? 1.3 : 1.38);
      placeSegment(segment(scene, materials.body), hip, knee, 0.119, 0.13);
      const shortEnd = hip.clone().lerp(knee, 0.54);
      placeSegment(segment(scene, materials.shorts), hip, shortEnd, 0.14, 0.15);
      ellipsoid(scene, knee.toArray() as [number, number, number], [0.092, 0.095, 0.09], materials.body);
      placeSegment(segment(scene, materials.body), knee, ankle, 0.075, 0.092);
      ellipsoid(scene, [ankle.x, 0.08, ankle.z + 0.075], [0.11, 0.075, 0.22], materials.plate);
      cuboid(scene, [ankle.x, 0.028, ankle.z + 0.075], [0.2, 0.035, 0.35], materials.soft);
    }

    const makeWeight = (isBarbell: boolean) => {
      const group = new THREE.Group();
      const handle = new THREE.Mesh(cylinder, materials.metal);
      handle.rotation.z = Math.PI / 2;
      handle.scale.set(0.022, isBarbell ? 1.88 : 0.42, 0.022);
      group.add(handle);
      for (const side of [-1, 1]) {
        const plate = new THREE.Mesh(cylinder, materials.plate);
        plate.rotation.z = Math.PI / 2;
        plate.scale.set(isBarbell ? 0.23 : 0.115, isBarbell ? 0.09 : 0.095, isBarbell ? 0.23 : 0.115);
        plate.position.x = side * (isBarbell ? 0.77 : 0.16);
        group.add(plate);
        const hub = new THREE.Mesh(cylinder, materials.cobalt);
        hub.rotation.z = Math.PI / 2;
        hub.scale.set(isBarbell ? 0.065 : 0.042, 0.102, isBarbell ? 0.065 : 0.042);
        hub.position.copy(plate.position);
        group.add(hub);
      }
      scene.add(group);
      return group;
    };
    const weights = barbell ? [makeWeight(true)] : [makeWeight(false), makeWeight(false)];
    const arms = [-1, 1].map((side) => ({
      side,
      shoulder: upper.localToWorld(new THREE.Vector3(side * 0.34, 0.035, -0.77)),
      upper: segment(scene, materials.body),
      lower: segment(scene, materials.body),
      triceps: segment(scene, materials.assisting),
      elbow: ellipsoid(scene, [0, 0, 0], [0.075, 0.075, 0.075], materials.body),
      hand: ellipsoid(scene, [0, 0, 0], [0.073, 0.09, 0.08], materials.body),
    }));

    const updatePose = (progress: number) => {
      const wrists: THREE.Vector3[] = [];
      arms.forEach((arm) => {
        const extension = floorPress ? 0.26 + 0.52 * progress : 0.22 + 0.58 * progress;
        const spread = barbell ? 0.185 : 0.21 - 0.09 * progress;
        const wrist = arm.shoulder.clone().add(new THREE.Vector3(arm.side * spread, extension, (1 - progress) * 0.16));
        const axis = wrist.clone().sub(arm.shoulder);
        const distance = axis.length();
        axis.normalize();
        const upperLength = 0.43;
        const lowerLength = 0.42;
        const along = (upperLength * upperLength - lowerLength * lowerLength + distance * distance) / (2 * distance);
        const reach = Math.sqrt(Math.max(upperLength * upperLength - along * along, 0));
        const bend = new THREE.Vector3(arm.side * 0.8, -0.34, 0.66);
        bend.addScaledVector(axis, -bend.dot(axis)).normalize();
        const elbow = arm.shoulder.clone().addScaledVector(axis, along).addScaledVector(bend, reach);
        if (floorPress) elbow.y = Math.max(elbow.y, 0.105);
        placeSegment(arm.upper, arm.shoulder, elbow, 0.087, 0.095);
        placeSegment(arm.lower, elbow, wrist, 0.066, 0.073);
        const tricepsStart = arm.shoulder.clone().lerp(elbow, 0.18);
        const tricepsEnd = arm.shoulder.clone().lerp(elbow, 0.78);
        tricepsStart.y -= 0.045;
        tricepsEnd.y -= 0.045;
        placeSegment(arm.triceps, tricepsStart, tricepsEnd, 0.068, 0.073);
        arm.elbow.position.copy(elbow);
        arm.hand.position.copy(wrist);
        wrists.push(wrist);
      });
      if (barbell) weights[0].position.copy(wrists[0]).add(wrists[1]).multiplyScalar(0.5);
      else weights.forEach((weight, index) => weight.position.copy(wrists[index]));
    };

    let disposed = false;
    let active = false;
    let frame = 0;
    let previousTime = 0;
    let playbackSpeed = 1;
    let phase = Math.PI;
    const updateCamera = () => {
      camera.position.set(
        target.x + radius * Math.sin(yaw) * Math.cos(elevation),
        target.y + radius * Math.sin(elevation),
        target.z + radius * Math.cos(yaw) * Math.cos(elevation),
      );
      camera.lookAt(target);
    };
    const render = () => {
      if (!disposed) renderer.render(scene, camera);
    };
    const animate = (now: number) => {
      if (!active || disposed) return;
      const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
      previousTime = now;
      phase += delta * playbackSpeed * (Math.PI * 2 / 5.6);
      updatePose((1 - Math.cos(phase)) / 2);
      render();
      frame = window.requestAnimationFrame(animate);
    };
    const stop = () => {
      active = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    };
    const pauseFromEnvironment = () => {
      stop();
      setPlaying(false);
    };
    controllerRef.current = {
      play(value) {
        if (!value) { stop(); return; }
        if (!active && !disposed && !document.hidden) {
          active = true;
          previousTime = 0;
          frame = window.requestAnimationFrame(animate);
        }
      },
      speed(value) { playbackSpeed = value; },
      view(value) {
        yaw = value === "side" ? Math.PI / 2 : value === "front" ? 0 : 0.7;
        elevation = value === "side" ? 0.3 : value === "front" ? 0.64 : 0.62;
        updateCamera();
        render();
      },
      reset() {
        pauseFromEnvironment();
        phase = Math.PI;
        updatePose(1);
        render();
      },
    };

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    const visibilityObserver = new IntersectionObserver((entries) => {
      if (entries[0] && !entries[0].isIntersecting) pauseFromEnvironment();
    }, { threshold: 0.05 });
    visibilityObserver.observe(mount);
    const visibilityChange = () => { if (document.hidden) pauseFromEnvironment(); };
    document.addEventListener("visibilitychange", visibilityChange);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const motionChange = () => {
      setReducedMotion(motionQuery.matches);
      if (motionQuery.matches) pauseFromEnvironment();
    };
    motionQuery.addEventListener("change", motionChange);

    let drag: { id: number; x: number; y: number } | null = null;
    const pointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      yaw -= (event.clientX - drag.x) * 0.007;
      elevation = THREE.MathUtils.clamp(elevation + (event.clientY - drag.y) * 0.004, 0.12, 1.33);
      drag.x = event.clientX;
      drag.y = event.clientY;
      updateCamera();
      render();
    };
    const pointerUp = () => { drag = null; };
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("lostpointercapture", pointerUp);
    const contextLost = (event: Event) => {
      event.preventDefault();
      pauseFromEnvironment();
      setStatus("unavailable");
    };
    canvas.addEventListener("webglcontextlost", contextLost);
    updateCamera();
    updatePose(1);
    resize();
    setStatus("ready");

    return () => {
      disposed = true;
      stop();
      controllerRef.current = null;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", visibilityChange);
      motionQuery.removeEventListener("change", motionChange);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("lostpointercapture", pointerUp);
      canvas.removeEventListener("webglcontextlost", contextLost);
      const geometries = new Set<THREE.BufferGeometry>();
      const allocatedMaterials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach((material) => allocatedMaterials.add(material));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      allocatedMaterials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
    // Language text updates independently so changing locale doesn't rebuild WebGL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  useEffect(() => { controllerRef.current?.play(playing); }, [playing]);
  useEffect(() => { controllerRef.current?.speed(speed); }, [speed, kind]);
  useEffect(() => { controllerRef.current?.view(view); }, [view]);
  useEffect(() => {
    mountRef.current?.querySelector("canvas")?.setAttribute("aria-label", text.canvas);
  }, [text.canvas]);

  return (
    <section className="exercise-demo" aria-labelledby={headingId} aria-describedby={descriptionId}>
      <div className="exercise-demo-heading">
        <div>
          <p className="exercise-demo-eyebrow">{text.label}</p>
          <h3 id={headingId}>{text.title}</h3>
        </div>
        {onClose && <button type="button" className="exercise-demo-close" onClick={onClose} aria-label={text.close}>×</button>}
      </div>

      <div className="exercise-demo-stage">
        <span className="exercise-demo-badge">{text.simplified}</span>
        <div ref={mountRef} className="exercise-demo-canvas" aria-hidden={status === "unavailable"} />
        {status !== "ready" && (
          <div className="exercise-demo-fallback" role="status">
            <span aria-hidden="true">3D</span>
            <strong>{status === "loading" ? text.loading : text.unavailable}</strong>
            {status === "unavailable" && <p>{text.fallback}</p>}
          </div>
        )}
        {status === "ready" && <p className="exercise-demo-drag">{text.drag}</p>}
      </div>

      <div className="exercise-demo-controls">
        <div className="exercise-demo-playback">
          <button type="button" className="exercise-demo-play" disabled={status !== "ready"} onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
            <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span> {playing ? text.pause : text.play}
          </button>
          <button type="button" className="exercise-demo-reset" disabled={status !== "ready"} onClick={() => controllerRef.current?.reset()}>{text.reset}</button>
        </div>
        <label className="exercise-demo-speed">
          <span>{text.speed}</span>
          <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} disabled={status !== "ready"}>
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
          </select>
        </label>
      </div>

      <div className="exercise-demo-views" role="group" aria-label={text.angle}>
        {([
          ["three-quarter", text.threeQuarter],
          ["side", text.side],
          ["front", text.front],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={view === value} disabled={status !== "ready"} onClick={() => { setView(value); controllerRef.current?.view(value); }}>{label}</button>
        ))}
      </div>

      <div className="exercise-demo-legend">
        <span><i className="exercise-demo-primary" aria-hidden="true" />{text.primary}</span>
        <span><i className="exercise-demo-secondary" aria-hidden="true" />{text.secondary}</span>
      </div>
      <p className="exercise-demo-anatomy">{inclineKind(kind) ? text.inclineAnatomy : text.anatomy}</p>
      <p className="exercise-demo-motion-note">{reducedMotion ? text.reduced : text.paused}</p>
      <p className="exercise-demo-note" id={descriptionId}>{text.note}</p>
    </section>
  );
}

function inclineKind(kind: PressDemoKind) {
  return kind === "incline-press";
}
