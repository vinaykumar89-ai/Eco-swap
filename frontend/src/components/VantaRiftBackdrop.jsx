import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VantaRiftBackdrop = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.set(0, 0, 11);

    const ambient = new THREE.AmbientLight(0xa7f3d0, 0.6);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x10b981, 1.8);
    keyLight.position.set(6, 5, 6);
    scene.add(keyLight);

    const warmLight = new THREE.PointLight(0xf59e0b, 1.6, 25);
    warmLight.position.set(-5, -4, 4);
    scene.add(warmLight);

    const riftShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uScroll;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(pos.x * 0.45 + uTime * 0.55 + uScroll * 0.8) * 0.38;
          float ripple = cos(pos.y * 0.55 - uTime * 0.4 + uMouse.x * 1.4) * 0.28;
          pos.z += wave + ripple;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec2 uMouse;
        void main() {
          vec2 p = vUv - 0.5;
          float dist = length(p - uMouse * 0.12);
          float band = smoothstep(0.55, 0.0, abs(p.y * 1.2 + sin(p.x * 4.0 + uTime * 0.35) * 0.14));
          vec3 emerald = vec3(0.063, 0.725, 0.506);
          vec3 teal = vec3(0.078, 0.722, 0.651);
          vec3 amber = vec3(0.961, 0.620, 0.043);
          vec3 col = mix(emerald, teal, vUv.x);
          col = mix(col, amber, smoothstep(0.65, 1.0, vUv.x) * 0.32);
          float alpha = (band * 0.16 + smoothstep(0.6, 0.0, dist) * 0.08);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const riftPlaneGeo = new THREE.PlaneGeometry(24, 14, 48, 32);
    const riftPlane = new THREE.Mesh(riftPlaneGeo, riftShaderMat);
    riftPlane.position.set(0, 0, -4);
    scene.add(riftPlane);

    const knotGeo = new THREE.TorusKnotGeometry(3.1, 0.42, 128, 20);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.5,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
      roughness: 0.3,
      metalness: 0.7,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.set(3.2, -0.4, -2.5);
    scene.add(knotMesh);

    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x10b981),
      new THREE.Color(0x14b8a6),
      new THREE.Color(0xf59e0b),
      new THREE.Color(0x94a3b8),
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 2;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let targetScroll = 0;

    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetPointer.x = nx;
      targetPointer.y = ny;
      document.documentElement.style.setProperty('--rift-px', `${e.clientX}px`);
      document.documentElement.style.setProperty('--rift-py', `${e.clientY}px`);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = window.scrollY / maxScroll;
    };

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextW, nextH);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;

      riftShaderMat.uniforms.uTime.value = t;
      riftShaderMat.uniforms.uMouse.value.set(currentPointer.x, currentPointer.y);
      riftShaderMat.uniforms.uScroll.value += (targetScroll - riftShaderMat.uniforms.uScroll.value) * 0.06;

      knotMesh.rotation.y = t * 0.08 + currentPointer.x * 0.25;
      knotMesh.rotation.x = Math.sin(t * 0.1) * 0.2 + currentPointer.y * 0.18;
      knotMesh.position.y = -0.4 - targetScroll * 1.4;

      particles.rotation.y = t * 0.025 + currentPointer.x * 0.08;
      particles.rotation.x = currentPointer.y * 0.06 - targetScroll * 0.25;

      camera.position.x = currentPointer.x * 0.35;
      camera.position.y = currentPointer.y * 0.22;
      camera.lookAt(0, 0, -2);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (mat.map) mat.map.dispose();
            mat.dispose();
          });
        }
      });

      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#070b10]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.18),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(20,184,166,0.14),transparent_52%),radial-gradient(ellipse_at_center,rgba(245,158,11,0.06),transparent_65%)]" />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(520px circle at var(--rift-px, 50%) var(--rift-py, 30%), rgba(16, 185, 129, 0.10), transparent 60%)',
        }}
      />
      <div ref={mountRef} className="absolute inset-0" />
    </div>
  );
};

export default VantaRiftBackdrop;
