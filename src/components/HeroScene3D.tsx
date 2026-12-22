import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const PALETTE = {
  deep: 0x3d52a0,
  blue: 0x7091e6,
  slate: 0x8697c4,
  mist: 0xadbbda,
  cloud: 0xede8f5,
};

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function HeroScene3D({ scrollProgressRef, reducedMotion }: HeroScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (!canUseWebGL()) {
      setFallback(true);
      return;
    }

    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'hero-3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(PALETTE.cloud, 12, 34);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);
    const baseCamPos = new THREE.Vector3(isMobile ? 4.5 : 6.2, isMobile ? 5.6 : 5.2, isMobile ? 18.5 : 15.8);
    camera.position.copy(baseCamPos);
    camera.lookAt(isMobile ? 0.5 : 1.4, 0.6, 0);

    // Strictly 5-color studio lighting
    const hemi = new THREE.HemisphereLight(PALETTE.cloud, PALETTE.mist, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(PALETTE.cloud, 1.85);
    keyLight.position.set(10, 14, 9);
    if (!isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      const d = 12;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(PALETTE.blue, 0.85);
    fillLight.position.set(-9, 6, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(PALETTE.slate, 0.65);
    rimLight.position.set(-2, 4, -10);
    scene.add(rimLight);

    // Root architectural group
    const worldGroup = new THREE.Group();
    worldGroup.position.set(isMobile ? 0.8 : 2.3, -2.5, -1.2);
    scene.add(worldGroup);

    // Shared materials (strictly 5 exact hex colors)
    const matCloud = new THREE.MeshStandardMaterial({
      color: PALETTE.cloud,
      roughness: 0.42,
      metalness: 0.04,
    });
    const matMist = new THREE.MeshStandardMaterial({
      color: PALETTE.mist,
      roughness: 0.38,
      metalness: 0.08,
    });
    const matSlate = new THREE.MeshStandardMaterial({
      color: PALETTE.slate,
      roughness: 0.34,
      metalness: 0.14,
    });
    const matBlue = new THREE.MeshStandardMaterial({
      color: PALETTE.blue,
      roughness: 0.28,
      metalness: 0.22,
    });
    const matDeep = new THREE.MeshStandardMaterial({
      color: PALETTE.deep,
      roughness: 0.25,
      metalness: 0.28,
    });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: PALETTE.cloud,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.78,
      ior: 1.35,
      thickness: 0.5,
    });

    const geometries: THREE.BufferGeometry[] = [];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };

    // Stepped architectural plinths inspired by reference image
    const plinthSpecs: Array<[number, number, number, number, number, number, THREE.Material]> = [
      // [x, z, w, h, d, phase, material]
      [-4.2, -1.6, 2.2, 2.4, 2.2, 0.0, matCloud],
      [-2.1, -0.4, 2.3, 3.6, 2.3, 0.4, matMist],
      [-1.0, -2.5, 2.6, 5.2, 2.4, 0.8, matSlate],
      [0.4, 0.4, 2.4, 4.4, 2.4, 1.1, matCloud],
      [1.8, -1.4, 2.5, 6.2, 2.5, 1.5, matMist],
      [2.8, 1.2, 2.0, 2.9, 2.0, 1.9, matBlue],
      [3.9, -0.8, 2.4, 5.1, 2.2, 2.2, matSlate],
      [4.9, -2.9, 2.8, 7.2, 2.6, 2.5, matBlue],
      [6.1, -0.4, 2.1, 3.8, 2.1, 2.8, matDeep],
      [0.1, 2.4, 2.0, 2.1, 1.9, 0.6, matMist],
      [-2.9, 1.8, 2.1, 1.7, 2.1, 1.3, matCloud],
      [2.4, 3.1, 1.8, 1.8, 1.8, 2.0, matCloud],
      [4.3, 2.2, 1.9, 2.7, 1.9, 2.4, matMist],
      [-0.8, -4.4, 3.0, 4.2, 2.2, 1.7, matBlue],
    ];

    const plinths: Array<{ mesh: THREE.Mesh; targetH: number; phase: number; baseY: number }> = [];
    const boxGeo = registerGeo(new THREE.BoxGeometry(1, 1, 1));
    const edgeMat = new THREE.LineBasicMaterial({
      color: PALETTE.cloud,
      transparent: true,
      opacity: 0.45,
    });
    const edgeGeo = registerGeo(new THREE.EdgesGeometry(boxGeo));

    const visiblePlinths = isMobile ? plinthSpecs.slice(0, 9) : plinthSpecs;
    for (const [x, z, w, h, d, phase, mat] of visiblePlinths) {
      const mesh = new THREE.Mesh(boxGeo, mat);
      mesh.scale.set(w, h, d);
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = !isMobile;
      mesh.receiveShadow = !isMobile;

      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      mesh.add(edges);

      worldGroup.add(mesh);
      plinths.push({ mesh, targetH: h, phase, baseY: h / 2 });
    }

    // Floating tactile financial coin stack (inspired by reference image)
    const coinGroup = new THREE.Group();
    coinGroup.position.set(3.9, 5.9, -0.8);
    const coinGeo = registerGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 32));
    for (let i = 0; i < 6; i++) {
      const coin = new THREE.Mesh(coinGeo, i % 2 === 0 ? matMist : matBlue);
      coin.position.y = i * 0.21;
      coin.castShadow = !isMobile;
      coinGroup.add(coin);
    }
    worldGroup.add(coinGroup);

    // Floating rotating acrylic token ring
    const torusGeo = registerGeo(new THREE.TorusGeometry(0.76, 0.2, 20, 48));
    const heroRing = new THREE.Mesh(torusGeo, matDeep);
    heroRing.position.set(1.8, 7.6, -1.3);
    heroRing.rotation.set(0.55, 0.35, 0.1);
    worldGroup.add(heroRing);

    // Floating frosted acrylic ledger slab
    const slabGeo = registerGeo(new THREE.BoxGeometry(2.1, 1.45, 0.12));
    const heroSlab = new THREE.Mesh(slabGeo, isMobile ? matCloud : matGlass);
    heroSlab.position.set(-1.0, 6.45, -2.2);
    heroSlab.rotation.set(-0.08, 0.32, 0.04);
    worldGroup.add(heroSlab);

    // Floating diamond spark accents
    const octGeo = registerGeo(new THREE.OctahedronGeometry(0.36, 0));
    const spark1 = new THREE.Mesh(octGeo, matBlue);
    spark1.position.set(-2.3, 5.1, -0.1);
    const spark2 = new THREE.Mesh(octGeo, matDeep);
    spark2.scale.setScalar(0.7);
    spark2.position.set(0.5, 6.1, 0.8);
    const spark3 = new THREE.Mesh(octGeo, matCloud);
    spark3.scale.setScalar(0.85);
    spark3.position.set(4.9, 8.3, -2.5);
    worldGroup.add(spark1, spark2, spark3);

    // Subtle pointer parallax (desktop only)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || isMobile) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();
    const introStart = performance.now();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const introT = reducedMotion ? 1 : Math.min((performance.now() - introStart) / 1100, 1);
      const introEase = 1 - Math.pow(1 - introT, 3);
      const scrollP = scrollProgressRef.current;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Controlled cinematic camera glide with scroll & pointer
      camera.position.x = baseCamPos.x + pointer.x * 0.85 - scrollP * 1.4;
      camera.position.y = baseCamPos.y - pointer.y * 0.55 + scrollP * 2.2;
      camera.position.z = baseCamPos.z - scrollP * 1.9 + (1 - introEase) * 2.5;
      camera.lookAt(
        (isMobile ? 0.5 : 1.4) + pointer.x * 0.25,
        0.6 + scrollP * 0.65,
        0
      );

      // Architectural plinths breathe delicately
      for (const p of plinths) {
        const wave = reducedMotion ? 0 : Math.sin(elapsed * 0.8 + p.phase) * 0.09;
        const rise = 0.2 + 0.8 * introEase;
        p.mesh.position.y = p.baseY * rise + wave - scrollP * (0.25 + p.phase * 0.08);
      }

      if (!reducedMotion) {
        coinGroup.rotation.y = elapsed * 0.4;
        coinGroup.position.y = 5.9 + Math.sin(elapsed * 1.1) * 0.14;

        heroRing.rotation.y = elapsed * 0.5 + 0.35;
        heroRing.rotation.z = Math.sin(elapsed * 0.7) * 0.18 + 0.1;
        heroRing.position.y = 7.6 + Math.cos(elapsed * 0.9) * 0.18;

        heroSlab.position.y = 6.45 + Math.sin(elapsed * 0.85 + 1) * 0.16;
        heroSlab.rotation.y = 0.32 + Math.sin(elapsed * 0.45) * 0.08;

        spark1.rotation.y = elapsed * 0.9;
        spark1.position.y = 5.1 + Math.sin(elapsed * 1.4) * 0.18;
        spark2.rotation.x = elapsed * 0.8;
        spark2.position.y = 6.1 + Math.cos(elapsed * 1.2) * 0.15;
        spark3.rotation.y = -elapsed * 0.7;
        spark3.position.y = 8.3 + Math.sin(elapsed * 1.0 + 2) * 0.2;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    // If reduced motion is on, re-render occasionally on resize/scroll without continuous loop
    const onScrollStatic = () => {
      if (reducedMotion) animate();
    };
    window.addEventListener('scroll', onScrollStatic, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScrollStatic);
      resizeObserver.disconnect();
      geometries.forEach((g) => g.dispose());
      matCloud.dispose();
      matMist.dispose();
      matSlate.dispose();
      matBlue.dispose();
      matDeep.dispose();
      matGlass.dispose();
      edgeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, scrollProgressRef]);

  if (fallback) {
    return (
      <div className="hero-3d-stage" aria-hidden="true">
        <div className="hero-3d-fallback">
          <div className="fallback-plinth" style={{ height: '34%', background: '#EDE8F5' }} />
          <div className="fallback-plinth" style={{ height: '52%', background: '#ADBBDA' }} />
          <div className="fallback-plinth" style={{ height: '68%', background: '#8697C4' }} />
          <div className="fallback-plinth" style={{ height: '82%', background: '#7091E6' }} />
          <div className="fallback-plinth" style={{ height: '48%', background: '#3D52A0' }} />
        </div>
      </div>
    );
  }

  return <div ref={hostRef} className="hero-3d-stage" aria-hidden="true" />;
}
