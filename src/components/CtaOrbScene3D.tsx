import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface CtaOrbScene3DProps {
  reducedMotion: boolean;
}

export function CtaOrbScene3D({ reducedMotion }: CtaOrbScene3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !ref.current || window.innerWidth < 640) return;
    const host = ref.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = host.clientWidth || 800;
    const height = host.clientHeight || 360;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0, 9);

    scene.add(new THREE.AmbientLight(0xede8f5, 1.1));
    const key = new THREE.DirectionalLight(0x7091e6, 2.2);
    key.position.set(6, 5, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xede8f5, 1.2);
    rim.position.set(-6, -3, 5);
    scene.add(rim);

    const group = new THREE.Group();
    group.position.set(3.2, 0, 0);
    scene.add(group);

    const torusGeo = new THREE.TorusGeometry(2.05, 0.24, 18, 60);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0x7091e6,
      roughness: 0.3,
      metalness: 0.25,
    });
    const ring1 = new THREE.Mesh(torusGeo, torusMat);
    ring1.rotation.set(0.7, 0.4, 0.1);
    group.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.35, 0.12, 16, 48);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xadbbda,
      roughness: 0.35,
      metalness: 0.2,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-0.5, 0.9, 0.3);
    group.add(ring2);

    const coreGeo = new THREE.OctahedronGeometry(0.75, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xede8f5,
      roughness: 0.22,
      metalness: 0.15,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || 800;
      const h = host.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        ring1.rotation.y = t * 0.22 + 0.4;
        ring1.rotation.x = 0.7 + Math.sin(t * 0.3) * 0.15;
        ring2.rotation.z = -t * 0.32;
        core.rotation.y = t * 0.55;
        core.rotation.x = t * 0.35;
      }
      renderer.render(scene, camera);
      if (!reducedMotion) rafId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      torusGeo.dispose();
      ring2Geo.dispose();
      coreGeo.dispose();
      torusMat.dispose();
      ring2Mat.dispose();
      coreMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [inView, reducedMotion]);

  return <div ref={ref} className="cta-orb-canvas" aria-hidden="true" />;
}
