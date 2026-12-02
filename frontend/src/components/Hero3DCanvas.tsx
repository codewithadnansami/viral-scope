import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Sparkles, Zap, Users, Play } from 'lucide-react';

interface Hero3DCanvasProps {
  onInteractiveClick?: () => void;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ onInteractiveClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activePersonaTag, setActivePersonaTag] = useState('Tech Early Adopter • Liked & Shared');
  const [pulseCount, setPulseCount] = useState(148);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    let width = container.clientWidth || 400;
    let height = container.clientHeight || 340;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 15, 60);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.replaceChildren(renderer.domElement);

    // Ambient and Point Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const redLight = new THREE.PointLight(0xff0033, 3.5, 90);
    redLight.position.set(0, 0, 0);
    scene.add(redLight);

    const blueLight = new THREE.PointLight(0x3ea6ff, 2, 70);
    blueLight.position.set(30, 20, 20);
    scene.add(blueLight);

    const greenLight = new THREE.PointLight(0x00e676, 2, 70);
    greenLight.position.set(-30, -20, -20);
    scene.add(greenLight);

    // Root rotation group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central Reel Gem (Icosahedron + Wireframe)
    const coreGeo = new THREE.IcosahedronGeometry(6.5, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xff0033,
      emissive: 0x990022,
      emissiveIntensity: 0.8,
      roughness: 0.15,
      metalness: 0.85,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(7.6, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xff4d6d,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 2. Orbital Rings
    const createRing = (radius: number, color: number, tiltX: number, tiltY: number) => {
      const ringGeo = new THREE.TorusGeometry(radius, 0.12, 16, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.35,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = tiltX;
      ringMesh.rotation.y = tiltY;
      rootGroup.add(ringMesh);
      return ringMesh;
    };

    const ring1 = createRing(16, 0xff0033, Math.PI / 3, 0.4);
    const ring2 = createRing(22, 0x3ea6ff, -Math.PI / 4, 0.6);
    const ring3 = createRing(28, 0x00e676, Math.PI / 6, -0.5);

    // 3. Orbiting Personas & Synapses
    const personaData = [
      { color: 0x00e676, radius: 16, speed: 0.015, angle: 0, tag: 'Tech Early Adopter • 94% Retention' },
      { color: 0xff0033, radius: 22, speed: -0.012, angle: 1.2, tag: 'Gen-Z Trend Spotter • Shared Reel' },
      { color: 0x3ea6ff, radius: 22, speed: 0.018, angle: 2.8, tag: 'Startup Founder • Commented' },
      { color: 0xfbc02d, radius: 28, speed: -0.009, angle: 4.1, tag: 'Digital Creator • Loop Replayed' },
      { color: 0x00e676, radius: 28, speed: 0.011, angle: 5.3, tag: 'Productivity Hacker • High Hook Power' },
      { color: 0xff0033, radius: 16, speed: -0.016, angle: 3.4, tag: 'Algorithm Amplifier • 88% Virality' },
    ];

    const personaMeshes: THREE.Mesh[] = [];
    personaData.forEach((p) => {
      const pGeo = new THREE.SphereGeometry(1.4, 16, 16);
      const pMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });
      const pMesh = new THREE.Mesh(pGeo, pMat);
      rootGroup.add(pMesh);
      personaMeshes.push(pMesh);
    });

    // 4. Subtle Synaptic connecting lines
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x3ea6ff,
      transparent: true,
      opacity: 0.25,
    });
    const lineGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(personaData.length * 2 * 3);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    rootGroup.add(lines);

    // 5. Starfield / Synapse Particles
    const particleCount = 120;
    const partGeo = new THREE.BufferGeometry();
    const partPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      partPositions[i] = (Math.random() - 0.5) * 90;
      partPositions[i + 1] = (Math.random() - 0.5) * 60;
      partPositions[i + 2] = (Math.random() - 0.5) * 60;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPositions, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.8,
      transparent: true,
      opacity: 0.35,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Mouse Interaction
    let targetRotX = 0;
    let targetRotY = 0;
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onPointerDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        targetRotY += deltaX * 0.006;
        targetRotX += deltaY * 0.006;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      } else {
        const rect = container.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / height - 0.5) * 2;
        targetRotY = normX * 0.4;
        targetRotX = normY * 0.3;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    // Cycle active persona tags periodically
    let tagIdx = 0;
    const tagInterval = setInterval(() => {
      tagIdx = (tagIdx + 1) % personaData.length;
      setActivePersonaTag(personaData[tagIdx].tag);
      setPulseCount((prev) => prev + Math.floor(Math.random() * 5 + 1));
    }, 2800);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Smooth camera / root rotation damping
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.05 + 0.003;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.05;

      // Pulse core mesh
      const scale = 1 + Math.sin(time * 3.5) * 0.05;
      coreMesh.scale.set(scale, scale, scale);
      wireMesh.rotation.y += 0.008;
      wireMesh.rotation.x -= 0.004;

      // Spin rings
      ring1.rotation.z += 0.005;
      ring2.rotation.z -= 0.004;
      ring3.rotation.z += 0.006;

      // Update persona positions & synaptic lines
      const linePositions = lineGeo.attributes.position.array as Float32Array;
      personaData.forEach((p, idx) => {
        p.angle += p.speed;
        const x = Math.cos(p.angle) * p.radius;
        const z = Math.sin(p.angle) * p.radius;
        const y = Math.sin(p.angle * 2 + time) * 4;

        personaMeshes[idx].position.set(x, y, z);

        // Line from core (0,0,0) to persona
        const lineIdx = idx * 6;
        linePositions[lineIdx] = 0;
        linePositions[lineIdx + 1] = 0;
        linePositions[lineIdx + 2] = 0;
        linePositions[lineIdx + 3] = x;
        linePositions[lineIdx + 4] = y;
        linePositions[lineIdx + 5] = z;
      });
      lineGeo.attributes.position.needsUpdate = true;

      // Slow drift for background particles
      particles.rotation.y = time * 0.015;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      width = containerRef.current.clientWidth || 400;
      height = containerRef.current.clientHeight || 340;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(tagInterval);
      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      partGeo.dispose();
      partMat.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[320px] lg:h-[350px] rounded-2xl overflow-hidden glass-panel border border-white/10 group select-none">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Futuristic 3D Corner Accents */}
      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none z-10">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E676]"></span>
        </span>
        <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-gray-300 bg-black/60 px-2 py-0.5 rounded-full border border-white/10 backdrop-blur-md">
          Live 3D Audience Universe
        </span>
      </div>

      <div className="absolute top-3 right-3 pointer-events-none z-10">
        <span className="text-[10px] font-mono text-[#3EA6FF] bg-[#3EA6FF]/10 px-2 py-0.5 rounded border border-[#3EA6FF]/20 font-bold">
          WebGL • 60 FPS
        </span>
      </div>

      {/* Floating 3D Micro-Status Overlay */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2 max-w-[80%]">
          <Users className="w-3.5 h-3.5 text-[#00E676] shrink-0" />
          <span className="text-xs text-gray-200 truncate font-medium">
            {activePersonaTag}
          </span>
        </div>

        <div className="bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10 text-right">
          <div className="text-[9px] text-gray-400 uppercase font-mono">Signals</div>
          <div className="text-xs font-mono font-bold text-[#FF0033]">+{pulseCount}</div>
        </div>
      </div>

      {/* Hint overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
        <span className="text-[11px] font-mono text-gray-400 bg-black/80 px-3 py-1 rounded-full border border-white/10">
          Click & Drag to Rotate 3D Space
        </span>
      </div>
    </div>
  );
};
