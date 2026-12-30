import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { MODELS, GOALS, BOOK, GAME, HANGAR, BIO, TAXI, BOOK_STEP, GAME_STEP, LAST } from './config';

const SKY = '#b7bdbc', X = Math.PI / 2;

export class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
function GLB({ url }) { const { scene } = useGLTF(url); return <primitive object={scene} />; }
const Swap = ({ url, children }) => url
  ? <Safe fallback={children}><Suspense fallback={children}><GLB url={url} /></Suspense></Safe>
  : children;

const Box = ({ p, s, c = '#4a5466', r, glow }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} />
    <meshStandardMaterial color={c} flatShading roughness={0.75} emissive={glow ? c : '#000'} emissiveIntensity={glow ? 1.5 : 0} />
  </mesh>
);
const Cyl = ({ p, a, c = '#8d98a5', r }) => (
  <mesh position={p} rotation={r}><cylinderGeometry args={a} /><meshStandardMaterial color={c} flatShading roughness={0.6} /></mesh>
);

// Text drawn onto a canvas, used on banners and painted on the ground
function useText(text, bg, fg, w, h, size) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [w, h]);
  useEffect(() => {
    const paint = () => {
      const g = tex.image.getContext('2d');
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.font = `${size}px Nasalization, sans-serif`; g.fillStyle = fg;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = [''];
      text.split(' ').forEach((word) => {
        const next = `${lines.at(-1)} ${word}`.trim();
        if (g.measureText(next).width > w * 0.9 && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = next;
      });
      lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
      tex.needsUpdate = true;
    };
    paint();
    document.fonts.load(`${size}px Nasalization`).then(paint, () => {});
  }, [tex, text, bg, fg, w, h, size]);
  return tex;
}

function Cloth({ p, w, h, text = '', bg = '#003F87', size = 150 }) {
  const map = useText(text, bg, '#ffffff', 1024, Math.round((1024 * h) / w), size);
  const geo = useRef();
  useFrame(({ clock }) => {
    const a = geo.current.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const hang = 0.5 - a.getY(i) / h; // top edge stays still
      a.setZ(i, Math.sin(a.getX(i) * 0.9 + clock.elapsedTime * 1.5) * 0.25 * hang);
    }
    a.needsUpdate = true;
  });
  return (<mesh position={p}><planeGeometry ref={geo} args={[w, h, 30, 8]} />
    <meshBasicMaterial map={map} side={THREE.DoubleSide} /></mesh>);
}

function Jet() {
  return (<>
    <Cyl p={[0, 1.4, 0]} r={[X, 0, 0]} a={[0.55, 0.65, 5, 8]} />
    <Cyl p={[0, 1.4, 3.5]} r={[X, 0, 0]} a={[0, 0.55, 2, 8]} />
    <mesh position={[0, 1.9, 1.4]} scale={[0.4, 0.4, 1.2]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#007AC8" roughness={0.2} flatShading /></mesh>
    {[-1, 1].map((d) => (<group key={d}>
      <Box p={[d * 1.9, 1.3, -0.8]} s={[3.2, 0.14, 1.5]} r={[0, d * 0.4, 0]} c="#003F87" />
      <Box p={[d * 1.1, 1.4, -2.6]} s={[1.4, 0.1, 0.7]} r={[0, d * 0.4, 0]} c="#003F87" />
      <Box p={[d * 0.6, 2.4, -2.2]} s={[0.1, 1.5, 0.9]} r={[-0.4, 0, -d * 0.3]} c="#003F87" />
      <Cyl p={[d * 0.75, 1.25, 0.9]} r={[X, 0, 0]} a={[0.32, 0.32, 1.4, 8]} c="#333c49" />
      <Cyl p={[d * 0.9, 0.3, -0.6]} r={[0, 0, X]} a={[0.3, 0.3, 0.2, 10]} c="#111" />
      <Box p={[d * 0.75, 0.75, -0.6]} s={[0.1, 0.9, 0.1]} />
      <Box p={[d * 3.4, 1.35, -1.4]} s={[0.18, 0.18, 0.18]} c={d < 0 ? '#ff3030' : '#30ff60'} glow />
    </group>))}
    <Cyl p={[0, 0.3, 2.4]} r={[0, 0, X]} a={[0.3, 0.3, 0.2, 10]} c="#111" />
    <Box p={[0, 0.7, 2.4]} s={[0.1, 0.8, 0.1]} />
  </>);
}

const Tree = ({ p, c }) => (<group position={p}>
  <Cyl p={[0, 1, 0]} a={[0.25, 0.35, 2, 5]} c="#4b382a" />
  <mesh position={[0, 3.6, 0]}><coneGeometry args={[1.8, 4.5, 6]} /><meshStandardMaterial color={c} flatShading /></mesh>
</group>);
const LEAVES = ['#b5561f', '#c98a22', '#8c3b24', '#55603a'];
const Trees = ({ x, from, gap }) => Array.from({ length: 28 }, (_, i) => (
  <Tree key={i} c={LEAVES[i % 4]} p={[(i % 2 ? 1 : -1) * (x + (i % 3) * 2), 0, from - Math.floor(i / 2) * gap]} />
));

function Hangar({ step, dur }) {
  const jet = useRef(), left = useRef(), right = useRef();
  useEffect(() => {
    const open = step === 0 ? 9 : step === HANGAR ? 20.5 : 34;
    gsap.to(left.current.position, { x: -open, duration: dur });
    gsap.to(right.current.position, { x: open, duration: dur });
    gsap.to(jet.current.position, { z: step >= BIO ? 9 : 0, duration: dur });
  }, [step, dur]);
  return (<>
    <Box p={[0, -0.1, 0]} s={[90, 0.2, 90]} c="#6f7472" />
    <Box p={[0, 8, -10]} s={[44, 16, 0.5]} c="#8b9293" />
    {[-18, -9, 9, 18].map((x) => <Box key={x} p={[x, 8, -9.6]} s={[0.5, 16, 0.4]} />)}
    <Box p={[0, 14.2, -2]} s={[45, 0.4, 16]} c="#5d666d" />
    {[-7, -2, 3].map((z) => <Box key={z} p={[0, 13.7, z]} s={[44, 0.5, 0.4]} c="#3d454d" />)}
    {[-12, 0, 12].map((x) => <Box key={x} p={[x, 13.3, -2]} s={[2.5, 0.2, 0.8]} c="#fff1cf" glow />)}
    {[-1, 1].map((d) => (<group key={d}>
      <Box p={[d * 22, 7, -2]} s={[0.5, 14, 16]} c="#7d8587" />
      {[-8, -5, -2, 1, 4].map((z) => <Box key={z} p={[d * 21.6, 7, z]} s={[0.3, 14, 0.5]} c="#666f73" />)}
    </group>))}
    <Swap url={MODELS.banner}><Cloth p={[0, 7.6, -7]} w={24} h={6} text="COLE VANDERKOLK" /></Swap>
    <Cloth p={[-10, 11, 1]} w={2.5} h={5} bg="#007AC8" />
    <Cloth p={[10, 11, 1]} w={2.5} h={5} bg="#BAD80A" />
    {/* workbench with tools */}
    <group position={[-10, 0, -4]}>
      <Box p={[0, 1.4, 0]} s={[5, 0.25, 1.6]} c="#8a6138" />
      {[-2.3, 2.3].map((x) => <Box key={x} p={[x, 0.7, 0]} s={[0.25, 1.4, 1.4]} />)}
      <Box p={[0, 3, -0.8]} s={[5, 2.4, 0.15]} c="#6b5237" />
      {[-1.8, -0.9, 0, 0.9, 1.8].map((x, i) => <Box key={x} p={[x, 3, -0.65]} s={[0.18, 1.2 - (i % 3) * 0.25, 0.1]} c="#c9d0d4" />)}
      <Box p={[1.4, 1.8, 0]} s={[1.1, 0.55, 0.7]} c="#a8321f" />
      <Cyl p={[-1.5, 1.75, 0]} a={[0.2, 0.2, 0.45, 8]} c="#007AC8" />
    </group>
    {/* tool chest, drums, crates */}
    <Box p={[10.5, 1.2, -5]} s={[2.6, 2.4, 1.4]} c="#a8321f" />
    {[0.7, 1.4, 2].map((y) => <Box key={y} p={[10.5, y, -4.25]} s={[2.2, 0.08, 0.1]} c="#d6dade" />)}
    {[7.5, 9].map((x) => <Cyl key={x} p={[x, 0.9, -1]} a={[0.65, 0.65, 1.8, 10]} c="#49602f" />)}
    <Box p={[-8, 0.8, 1]} s={[1.6, 1.6, 1.6]} c="#9a7444" r={[0, 0.3, 0]} />
    <Box p={[-8, 2.1, 1]} s={[1, 1, 1]} c="#8a6138" />
    {[left, right].map((ref, i) => (
      <group key={i} ref={ref} position={[i ? 9 : -9, 8, 6]}>
        <Box p={[0, 0, 0]} s={[18, 16, 0.3]} c="#56606b" />
        {Array.from({ length: 18 }, (_, n) => <Box key={n} p={[n - 8.5, 0, 0.22]} s={[0.4, 16, 0.15]} c="#6b7682" />)}
      </group>
    ))}
    <group ref={jet}><Swap url={MODELS.jet}><Jet /></Swap></group>
    <Trees x={25} from={25} gap={3} />
  </>);
}

function Goal({ text, i }) {
  const map = useText(text, '#3b4040', i < 6 ? '#ffffff' : '#d7f23a', 1024, 512, 76);
  return (<mesh position={[i % 2 ? 11 : -11, 0.03, -8 - i * 12]} rotation={[-X, 0, 0]}>
    <planeGeometry args={[14, 7]} /><meshBasicMaterial map={map} /></mesh>);
}

function Field({ taxi }) {
  const jet = useRef(), at = useRef(taxi.current);
  useFrame(({ camera, scene }, dt) => {
    at.current += (taxi.current - at.current) * Math.min(1, dt * 6);
    const z = -at.current * 130;
    jet.current.position.z = z;
    const k = THREE.MathUtils.smoothstep(at.current, 0.84, 1); // descent
    const mix = (a, b) => a + (b - a) * k;
    camera.position.set(0, mix(27, 2.5), z + mix(9, -1.3));
    camera.lookAt(0, mix(0, 2.3), z + mix(-4, -12));
    scene.fog.near = mix(28, 6); scene.fog.far = mix(75, 60);
  });
  return (<>
    <Box p={[0, -0.2, -60]} s={[90, 0.2, 220]} c="#77704f" />
    <Box p={[0, -0.08, -55]} s={[7, 0.1, 140]} c="#3b4040" />
    {Array.from({ length: 35 }, (_, n) => <Box key={n} p={[0, 0, 10 - n * 4]} s={[0.2, 0.02, 2]} c="#e0b423" />)}
    <Box p={[0, -0.06, -136]} s={[60, 0.1, 22]} c="#2d3132" />
    {[-9, -6, -3, 0, 3, 6, 9].map((x) => <Box key={x} p={[x, 0.02, -129]} s={[1.2, 0.02, 6]} c="#eee" />)}
    {GOALS.map((g, i) => <Goal key={g.text} text={g.text} i={i} />)}
    <group ref={jet} rotation={[0, Math.PI, 0]}><Swap url={MODELS.jet}><Jet /></Swap></group>
    <Trees x={23} from={10} gap={11} />
  </>);
}

// A canvas that is redrawn live and shown on a cockpit screen
function useScreen(draw, flipY) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = flipY;
    return t;
  }, [flipY]);
  const last = useRef(0);
  useFrame(({ clock }) => {
    if (clock.elapsedTime - last.current < 0.05) return;
    last.current = clock.elapsedTime;
    const g = tex.image.getContext('2d');
    g.fillStyle = '#0B0F17'; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = '#BAD80A'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 368);
    g.textAlign = 'center';
    draw(g, clock.elapsedTime, (text, y, size = 28, color = '#fff') => {
      g.font = `${size}px Nasalization, sans-serif`; g.fillStyle = color; g.fillText(text, 256, y, 470);
    });
    tex.needsUpdate = true;
  });
  return tex;
}

function useGauges(step, flipY) {
  const start = useRef(null), words = useRef(BOOK.current);
  const book = useScreen((g, now, write) => {
    if (step !== BOOK_STEP) start.current = null;
    else if (start.current === null) { start.current = now; words.current = 0; }
    const e = start.current === null ? 9 : now - start.current;
    const goal = BOOK.current * (e < 0.35 ? 0 : e < 0.75 ? 0.5 : 1); // two taps
    words.current += (goal - words.current) * 0.4;
    const a = Math.PI * (1 + words.current / BOOK.target);
    g.lineWidth = 18; g.strokeStyle = '#007AC8';
    g.beginPath(); g.arc(256, 240, 130, Math.PI, 2 * Math.PI); g.stroke();
    g.lineWidth = 8; g.strokeStyle = '#BAD80A';
    g.beginPath(); g.moveTo(256, 240); g.lineTo(256 + 115 * Math.cos(a), 240 + 115 * Math.sin(a)); g.stroke();
    write(BOOK.title, 65, 36);
    write(`${Math.round(words.current / 100) * 100} / ${BOOK.target} words`, 305, 34, '#BAD80A');
    write(`${BOOK.weekly} words per week`, 350, 24);
  }, flipY);
  const game = useScreen((g, now, write) => {
    write(GAME.title, 75, 38);
    write(`Target: ${GAME.target}`, 140, 34, '#BAD80A');
    write(`Phase: ${GAME.phase}`, 190, 30);
    g.lineWidth = 6; g.strokeStyle = '#007AC8';
    g.beginPath(); g.arc(256, 290, 68, 0, 2 * Math.PI); g.stroke();
    g.beginPath(); g.moveTo(256, 290); g.lineTo(256 + 58 * Math.sin(now), 290 - 58 * Math.cos(now)); g.stroke();
  }, flipY);
  return { ScreenBook: book, ScreenGame: game };
}

// Your cockpit model: meshes named ScreenBook and ScreenGame show the live gauges
function CockpitModel({ step }) {
  const { scene } = useGLTF(MODELS.cockpit);
  const screens = useGauges(step, false);
  useEffect(() => {
    Object.entries(screens).forEach(([name, map]) => {
      const mesh = scene.getObjectByName(name);
      if (mesh) mesh.material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
    });
  }, [scene, screens.ScreenBook, screens.ScreenGame]);
  return <primitive object={scene} />;
}

function Interior({ step }) {
  const screens = useGauges(step, true);
  return (<>
    <Box p={[0, -0.75, -1.5]} s={[2.2, 0.6, 0.3]} c="#2a3240" />
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <Cyl key={x} p={[x, -0.62, -1.33]} r={[X, 0, 0]} a={[0.14, 0.14, 0.03, 12]} c="#0B0F17" />)}
    {[-1, 1].map((d) => (<group key={d}>
      <Box p={[d * 1.35, -0.8, -0.7]} s={[0.6, 0.3, 1.8]} c="#2a3240" />
      {[0, 1, 2, 3].map((n) => <Box key={n} p={[d * 1.2, -0.63, -0.2 - n * 0.35]} s={[0.08, 0.03, 0.08]} c="#BAD80A" glow />)}
      <Box p={[d * 1.15, 0.2, -1.8]} s={[0.07, 1.7, 0.07]} r={[0, 0, d * 0.45]} c="#1A2230" />
      <group position={[d * 0.9, -0.4, -0.9]} onUpdate={(o) => o.lookAt(0, 0, 0)}>
        <Box p={[0, 0, -0.04]} s={[0.88, 0.68, 0.06]} c="#39424f" />
        <mesh><planeGeometry args={[0.8, 0.6]} />
          <meshBasicMaterial map={d < 0 ? screens.ScreenBook : screens.ScreenGame} toneMapped={false} fog={false} /></mesh>
      </group>
    </group>))}
    <Box p={[0, 0.98, -1.8]} s={[1.6, 0.07, 0.07]} c="#1A2230" />
    <Cyl p={[0, -0.75, -0.9]} a={[0.04, 0.05, 0.5, 8]} c="#111" />
  </>);
}

function Cockpit({ step, dur }) {
  const look = useRef({ x: 0, y: -0.1 }); // starts level, matching the taxi descent
  useEffect(() => {
    const [x, y] = step === BOOK_STEP ? [-2, -0.9] : step === GAME_STEP ? [2, -0.9] : step === LAST ? [0, -0.15] : [0, -1.4];
    gsap.to(look.current, { x, y, duration: dur, overwrite: true });
  }, [step, dur]);
  useFrame(({ camera, clock }) => {
    camera.position.set(0, step === LAST && dur ? Math.sin(clock.elapsedTime * 60) * 0.003 : 0, 0);
    camera.lookAt(look.current.x, look.current.y, -2);
  });
  const inside = <Interior step={step} />;
  return (<>
    {MODELS.cockpit
      ? <Safe fallback={inside}><Suspense fallback={inside}><CockpitModel step={step} /></Suspense></Safe>
      : inside}
    <Box p={[0, -2.7, -40]} s={[90, 0.1, 100]} c="#77704f" />
    <Box p={[0, -2.6, -40]} s={[9, 0.1, 100]} c="#3b4040" />
    {Array.from({ length: 16 }, (_, n) => <Box key={n} p={[0, -2.5, -4 - n * 5]} s={[0.15, 0.02, 2]} c="#fff" />)}
    <group position={[0, -2.6, 0]}><Trees x={11} from={-8} gap={5} /></group>
  </>);
}

// Camera for the hangar and bio shots
function HangarCam({ step, dur }) {
  const shot = (s) => (s === BIO ? [-8, 2.5, 22, 2, 2, 9] : [0, 3, 20, 0, 4, 0]);
  const v = useRef(shot(step));
  useEffect(() => { gsap.to(v.current, { endArray: shot(step), duration: dur, overwrite: true }); }, [step, dur]);
  useFrame(({ camera }) => {
    const c = v.current;
    camera.position.set(c[0], c[1], c[2]);
    camera.lookAt(c[3], c[4], c[5]);
  });
  return null;
}

export default function Scene({ step, taxi, dur, onReady }) {
  const hangar = step <= BIO;
  const fog = hangar ? [28, 85] : step === TAXI ? [28, 75] : [6, 60];
  return (
    <Canvas camera={{ fov: 55, near: 0.05 }} dpr={[1, 1.5]} onCreated={onReady}>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, ...fog]} />
      <hemisphereLight args={['#e8eef0', '#7a5a38', 1.8]} />
      <directionalLight position={[5, 10, 12]} intensity={1.2} color="#ffe2bd" />
      {hangar ? <><Hangar step={step} dur={dur} /><HangarCam step={step} dur={dur} /></>
        : step === TAXI ? <Field taxi={taxi} /> : <Cockpit step={step} dur={dur} />}
    </Canvas>
  );
}
