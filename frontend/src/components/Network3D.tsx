import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Agent, AgentConnection, SimulationRound, AgentReaction } from '../types';
import {
  Play,
  Pause,
  RotateCcw,
  Compass,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
  Clock,
  Zap,
  Activity,
  Volume2,
  VolumeX,
  Film,
  Users,
  Eye,
  UserX,
  Maximize2,
  Minimize2,
  Search,
  AlertTriangle
} from 'lucide-react';

interface Network3DProps {
  agents: Agent[];
  connections: AgentConnection[];
  rounds: SimulationRound[];
  currentRoundIndex: number;
  onRoundChange: (index: number) => void;
  onSelectAgent: (agent: Agent) => void;
  selectedAgentCode?: string;
  reelTitle?: string;
  videoDuration?: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  onNavigateToReport?: () => void;
  viralScore?: number;
  performanceGrade?: string;
}

const AGENT_STATE_COLORS: Record<string, number> = {
  unreached: 0x383838,
  scrolling: 0x3ea6ff,
  watching: 0x3ea6ff,
  completed: 0x2ba640,
  liked: 0x00e676,
  commented: 0xff9800,
  shared: 0xff0033,
  skipped: 0xd32f2f,
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const Network3D: React.FC<Network3DProps> = ({
  agents,
  connections,
  rounds,
  currentRoundIndex,
  onRoundChange,
  onSelectAgent,
  selectedAgentCode,
  reelTitle,
  videoDuration = 30,
  videoUrl,
  thumbnailUrl,
  onNavigateToReport,
  viralScore,
  performanceGrade,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const effectiveDuration = Math.max(8, Math.round(videoDuration || 30));

  // Simulation Mode & Playback State
  const [simMode, setSimMode] = useState<'realtime' | 'stage'>('realtime');
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 2x, 4x, 10x
  const [videoSeconds, setVideoSeconds] = useState<number>(0);
  const [hoveredAgent, setHoveredAgent] = useState<Agent | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dismissCompletionBanner, setDismissCompletionBanner] = useState(false);

  // UI Panels
  const [showLiveLog, setShowLiveLog] = useState(false);
  const [showTimelinesPanel, setShowTimelinesPanel] = useState(false);
  const [timelinesFilter, setTimelinesFilter] = useState<'all' | 'watching' | 'skipped' | 'engaged'>('all');
  const [timelinesSearch, setTimelinesSearch] = useState('');
  const [isVideoExpanded, setIsVideoExpanded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [activeTooltipSkip, setActiveTooltipSkip] = useState<any | null>(null);

  // Three.js Refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const agentMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const centralReelMeshRef = useRef<THREE.Mesh | null>(null);
  const haloMeshRef = useRef<THREE.Mesh | null>(null);
  const pulseParticlesRef = useRef<THREE.Points | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const activePulsesRef = useRef<
    { start: THREE.Vector3; end: THREE.Vector3; progress: number; speed: number }[]
  >([]);

  // Orbit controls state
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraSphericalRef = useRef({ radius: 260, theta: Math.PI / 4, phi: Math.PI / 3 });
  const cameraTargetRef = useRef(new THREE.Vector3(0, 0, 0));

  const isAtFinalRound =
    simMode === 'realtime'
      ? videoSeconds >= effectiveDuration
      : rounds.length > 0 && currentRoundIndex >= rounds.length - 1;

  // Build lookup map of final reactions for all agents
  const allReactionsMap = useMemo(() => {
    const map = new Map<string, AgentReaction>();
    if (rounds && rounds.length > 0) {
      const lastRound = rounds[rounds.length - 1];
      (lastRound?.agent_reactions || []).forEach((r) => {
        map.set(r.agent_code, r);
      });
    }
    return map;
  }, [rounds]);

  // Compute live state of any agent at the current second
  const getAgentLiveStatus = (code: string, sec: number) => {
    const r = allReactionsMap.get(code);
    if (!r) {
      return {
        state: 'watching',
        watchTimeSec: effectiveDuration,
        isSkipped: false,
        skipSecond: undefined,
        skipReason: undefined,
        reaction: null,
      };
    }

    const wSec = r.watch_time_seconds ?? (r.watch_time_pct * effectiveDuration) / 100;
    const isSkipper = r.state === 'skipped' || (!r.completed && wSec < effectiveDuration * 0.92);

    // At second 0: ALL agents are in the audience actively WATCHING the video!
    if (sec <= 0.2) {
      return {
        state: 'watching',
        watchTimeSec: wSec,
        isSkipped: false,
        skipSecond: isSkipper ? wSec : undefined,
        skipReason: r.skip_reason,
        reaction: r,
      };
    }

    // While current playback second is less than the agent's watch time, they are WATCHING!
    if (sec < wSec) {
      return {
        state: 'watching',
        watchTimeSec: wSec,
        isSkipped: false,
        skipSecond: isSkipper ? wSec : undefined,
        skipReason: r.skip_reason,
        reaction: r,
      };
    }

    // Current playback second has reached or passed their watch threshold:
    if (isSkipper) {
      return {
        state: 'skipped',
        watchTimeSec: wSec,
        isSkipped: true,
        skipSecond: wSec,
        skipReason: r.skip_reason || (wSec <= 3.0 ? '0-2s Hook Drop' : 'Pacing / Retention Drop'),
        reaction: r,
      };
    }

    // Viewer completed the video:
    if (sec < effectiveDuration * 0.92) {
      return {
        state: 'watching',
        watchTimeSec: wSec,
        isSkipped: false,
        skipSecond: undefined,
        skipReason: undefined,
        reaction: r,
      };
    }

    // Reached conclusion: they activate their positive engagement!
    return {
      state: r.state || 'completed',
      watchTimeSec: wSec,
      isSkipped: false,
      skipSecond: undefined,
      skipReason: undefined,
      reaction: r,
    };
  };

  // Real-time aggregate audience statistics at current video second
  const liveStats = useMemo(() => {
    let watching = 0;
    let skipped = 0;
    let finished = 0;
    let liked = 0;
    let commented = 0;
    let shared = 0;

    agents.forEach((ag) => {
      const status = getAgentLiveStatus(ag.agent_code, videoSeconds);
      if (status.state === 'watching') {
        watching++;
      } else if (status.state === 'skipped') {
        skipped++;
      } else {
        finished++;
        if (status.state === 'liked') liked++;
        if (status.state === 'commented') commented++;
        if (status.state === 'shared') shared++;
      }
    });

    const retentionPct = agents.length > 0 ? Math.round((watching / agents.length) * 100) : 100;
    return { watching, skipped, finished, liked, commented, shared, retentionPct };
  }, [agents, allReactionsMap, videoSeconds, effectiveDuration]);

  // Collect all drop-off / skip timestamps to place interactive markers on the scrubber
  const skipMarkers = useMemo(() => {
    const list: {
      agentCode: string;
      name: string;
      avatar: string;
      second: number;
      reason: string;
      pct: number;
    }[] = [];

    agents.forEach((ag) => {
      const r = allReactionsMap.get(ag.agent_code);
      if (r) {
        const wSec = r.watch_time_seconds ?? (r.watch_time_pct * effectiveDuration) / 100;
        const isSkipper = r.state === 'skipped' || (!r.completed && wSec < effectiveDuration * 0.92);
        if (isSkipper && wSec > 0) {
          list.push({
            agentCode: ag.agent_code,
            name: r.name,
            avatar: r.avatar_emoji || ag.avatar_emoji || '👤',
            second: wSec,
            reason: r.skip_reason || (wSec <= 3.0 ? 'Opening Hook Drop' : 'Mid-video Pacing Drop'),
            pct: Math.min(100, Math.max(0, (wSec / effectiveDuration) * 100)),
          });
        }
      }
    });

    return list.sort((a, b) => a.second - b.second);
  }, [agents, allReactionsMap, effectiveDuration]);

  // Synchronize HTML5 video element with play/pause and speeds
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
      if (isPlaying) {
        videoRef.current.play().catch(() => {
          // Autoplay policy fallback: mute and play
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, playbackSpeed]);

  // Real-Time Video Timeline Clock Progression
  useEffect(() => {
    let timer: any;
    if (isPlaying && simMode === 'realtime') {
      if (videoSeconds >= effectiveDuration) {
        setVideoSeconds(0);
        if (videoRef.current) videoRef.current.currentTime = 0;
        onRoundChange(0);
        setDismissCompletionBanner(false);
        return;
      }

      const stepMs = 200;
      timer = setInterval(() => {
        setVideoSeconds((prev) => {
          // If video element is actively playing and valid, sync clock with video currentTime
          if (videoRef.current && !videoRef.current.paused && videoRef.current.currentTime > 0) {
            const vTime = videoRef.current.currentTime;
            if (vTime >= effectiveDuration) {
              setIsPlaying(false);
              onRoundChange(Math.max(0, rounds.length - 1));
              return effectiveDuration;
            }
            // Auto sync stage index with video progress
            if (rounds.length > 0) {
              const targetStage = Math.min(
                rounds.length - 1,
                Math.floor((vTime / effectiveDuration) * rounds.length)
              );
              if (targetStage !== currentRoundIndex) {
                onRoundChange(targetStage);
              }
            }
            return vTime;
          }

          const deltaSec = (stepMs / 1000) * playbackSpeed;
          const nextSec = prev + deltaSec;

          if (nextSec >= effectiveDuration) {
            setIsPlaying(false);
            onRoundChange(Math.max(0, rounds.length - 1));
            setDismissCompletionBanner(false);
            return effectiveDuration;
          }

          // Automatically sync stage index with video progress (0% -> 100%)
          if (rounds.length > 0) {
            const progressRatio = nextSec / effectiveDuration;
            const targetStage = Math.min(
              rounds.length - 1,
              Math.floor(progressRatio * rounds.length)
            );
            if (targetStage !== currentRoundIndex) {
              onRoundChange(targetStage);
            }
          }

          return nextSec;
        });
      }, stepMs);
    }
    return () => clearInterval(timer);
  }, [
    isPlaying,
    simMode,
    videoSeconds,
    effectiveDuration,
    playbackSpeed,
    rounds.length,
    currentRoundIndex,
    onRoundChange,
  ]);

  // Fast Stage-by-Stage Mode Interval
  useEffect(() => {
    let interval: any;
    if (isPlaying && simMode === 'stage') {
      if (currentRoundIndex >= rounds.length - 1) {
        onRoundChange(0);
        setDismissCompletionBanner(false);
        return;
      }

      interval = setInterval(() => {
        if (currentRoundIndex >= rounds.length - 1) {
          setIsPlaying(false);
        } else {
          const nextIndex = currentRoundIndex + 1;
          onRoundChange(nextIndex);
          if (nextIndex >= rounds.length - 1) {
            setIsPlaying(false);
            setDismissCompletionBanner(false);
          }
        }
      }, 2600 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, simMode, currentRoundIndex, rounds.length, playbackSpeed, onRoundChange]);

  // Three.js scene setup
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f0f0f);
    scene.fog = new THREE.FogExp2(0x0f0f0f, 0.0016);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 2000);
    cameraRef.current = camera;
    updateCameraPosition();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;
    container.replaceChildren(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x3ea6ff, 1.3);
    dirLight1.position.set(160, 220, 160);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xff0033, 1.0);
    dirLight2.position.set(-160, -120, -160);
    scene.add(dirLight2);

    // Central Content-Source Node: The Reel (Origin 0,0,0)
    const reelGeo = new THREE.OctahedronGeometry(6.5, 2);
    const reelMat = new THREE.MeshStandardMaterial({
      color: 0xff0033,
      emissive: 0xff0033,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8,
    });
    const reelMesh = new THREE.Mesh(reelGeo, reelMat);
    reelMesh.position.set(0, 0, 0);
    scene.add(reelMesh);
    centralReelMeshRef.current = reelMesh;

    // Outer wireframe orb
    const sphereWire = new THREE.Mesh(
      new THREE.SphereGeometry(150, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x242424,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      })
    );
    scene.add(sphereWire);

    // 3D Holographic Ground Grid Plane
    const gridHelper = new THREE.GridHelper(260, 26, 0x3ea6ff, 0x1f2330);
    gridHelper.position.y = -65;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.32;
    scene.add(gridHelper);

    // Central Reel Halo Ring
    const haloGeo = new THREE.RingGeometry(8.5, 9.2, 48);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xff0033,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = Math.PI / 2;
    scene.add(haloMesh);
    haloMeshRef.current = haloMesh;

    // Agent Nodes
    const agentMeshes = new Map<string, THREE.Mesh>();
    const agentGeo = new THREE.SphereGeometry(2.6, 16, 16);

    agents.forEach((ag) => {
      const isInfluential = ag.network_influence > 0.75;
      const mat = new THREE.MeshStandardMaterial({
        color: AGENT_STATE_COLORS.watching,
        roughness: 0.35,
        metalness: 0.35,
        emissive: 0x3ea6ff,
        emissiveIntensity: 0.3,
      });

      const mesh = new THREE.Mesh(agentGeo, mat);
      mesh.position.set(ag.position.x, ag.position.y, ag.position.z);
      mesh.scale.setScalar(isInfluential ? 1.6 : 1.0);
      mesh.userData = { agentCode: ag.agent_code, agent: ag };
      scene.add(mesh);
      agentMeshes.set(ag.agent_code, mesh);
    });
    agentMeshesRef.current = agentMeshes;

    // Synaptic Connection Edges
    const agentMap = new Map(agents.map((a) => [a.agent_code, a]));
    const linePositions: number[] = [];
    const lineColors: number[] = [];

    // Connect central reel to cluster centers
    agents.slice(0, 12).forEach((ag) => {
      linePositions.push(0, 0, 0);
      linePositions.push(ag.position.x, ag.position.y, ag.position.z);
      lineColors.push(0.9, 0.1, 0.2, 0.2, 0.2, 0.2);
    });

    connections.forEach((c) => {
      const a1 = agentMap.get(c.source);
      const a2 = agentMap.get(c.target);
      if (a1 && a2) {
        linePositions.push(a1.position.x, a1.position.y, a1.position.z);
        linePositions.push(a2.position.x, a2.position.y, a2.position.z);
        lineColors.push(0.18, 0.18, 0.18, 0.18, 0.18, 0.18);
      }
    });

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    linesGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
    const linesMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    });
    const edgeLines = new THREE.LineSegments(linesGeo, linesMat);
    scene.add(edgeLines);

    // Particle Pulses along active share connections
    const maxParticles = 350;
    const pulsePositions = new Float32Array(maxParticles * 3);
    const pulseColors = new Float32Array(maxParticles * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseColors, 3));

    const pulseMat = new THREE.PointsMaterial({
      size: 4.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    scene.add(pulsePoints);
    pulseParticlesRef.current = pulsePoints;

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Slow scene rotation
      if (!isDraggingRef.current && !isPanningRef.current) {
        cameraSphericalRef.current.theta += delta * 0.032;
        updateCameraPosition();
      }

      // Rotate central reel node & halo
      if (centralReelMeshRef.current) {
        centralReelMeshRef.current.rotation.x += delta * 0.8;
        centralReelMeshRef.current.rotation.y += delta * 1.0;
        const pulse = 1.0 + Math.sin(elapsed * 4) * 0.15;
        centralReelMeshRef.current.scale.setScalar(pulse);
      }
      if (haloMeshRef.current) {
        haloMeshRef.current.rotation.z += delta * 0.6;
        const s = 1.0 + Math.sin(elapsed * 2.5) * 0.08;
        haloMeshRef.current.scale.set(s, s, s);
      }

      // Update particle pulses
      const pulses = activePulsesRef.current;
      const posAttr = pulseGeo.attributes.position as THREE.BufferAttribute;
      const colAttr = pulseGeo.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < maxParticles; i++) {
        if (i < pulses.length) {
          const p = pulses[i];
          p.progress += delta * p.speed;
          if (p.progress > 1.0) p.progress = 0;
          const curPos = new THREE.Vector3().lerpVectors(p.start, p.end, p.progress);
          posAttr.setXYZ(i, curPos.x, curPos.y, curPos.z);
          colAttr.setXYZ(i, 1.0, 0.05, 0.2); // Glowing red spark
        } else {
          posAttr.setXYZ(i, 9999, 9999, 9999);
        }
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Pulse selected agent
      if (selectedAgentCode && agentMeshesRef.current.has(selectedAgentCode)) {
        const mesh = agentMeshesRef.current.get(selectedAgentCode)!;
        const s = 1.8 + Math.sin(elapsed * 6) * 0.4;
        mesh.scale.setScalar(s);
      }

      renderer.render(scene, camera);
      animationFrameIdRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
      renderer.dispose();
    };
  }, [agents, connections]);

  // LIVE DYNAMIC NODE UPDATES: ALL PERSONS WATCH AT ONCE & SKIP AT EXACT TIMESTAMPS
  useEffect(() => {
    if (!agentMeshesRef.current) return;

    agents.forEach((ag) => {
      const mesh = agentMeshesRef.current.get(ag.agent_code);
      if (!mesh) return;

      const status = getAgentLiveStatus(ag.agent_code, videoSeconds);
      const colorHex = AGENT_STATE_COLORS[status.state] ?? AGENT_STATE_COLORS.watching;
      const mat = mesh.material as THREE.MeshStandardMaterial;

      mat.color.setHex(colorHex);

      if (status.state === 'shared') {
        mat.emissive.setHex(0xff0033);
        mat.emissiveIntensity = 0.9;
      } else if (status.state === 'liked') {
        mat.emissive.setHex(0x00e676);
        mat.emissiveIntensity = 0.7;
      } else if (status.state === 'commented') {
        mat.emissive.setHex(0xff9800);
        mat.emissiveIntensity = 0.8;
      } else if (status.state === 'completed') {
        mat.emissive.setHex(0x2ba640);
        mat.emissiveIntensity = 0.6;
      } else if (status.state === 'watching') {
        mat.emissive.setHex(0x3ea6ff);
        mat.emissiveIntensity = 0.45;
      } else if (status.state === 'skipped') {
        mat.emissive.setHex(0xd32f2f);
        mat.emissiveIntensity = 0.35;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0.1;
      }
    });

    // Populate active share pulses when viewers share
    const curRound = rounds[currentRoundIndex] || rounds[0];
    const agentMap = new Map(agents.map((a) => [a.agent_code, a]));
    const pulses: { start: THREE.Vector3; end: THREE.Vector3; progress: number; speed: number }[] = [];

    // Stream pulses from reel to audience while video is playing
    if (videoSeconds < effectiveDuration) {
      agents.slice(0, 10).forEach((ag) => {
        pulses.push({
          start: new THREE.Vector3(0, 0, 0),
          end: new THREE.Vector3(ag.position.x, ag.position.y, ag.position.z),
          progress: Math.random(),
          speed: 1.0 + Math.random() * 0.5,
        });
      });
    }

    if (curRound) {
      (curRound.active_shares || []).forEach((sh) => {
        const fromA = agentMap.get(sh.from);
        const toA = agentMap.get(sh.to);
        if (fromA && toA) {
          pulses.push({
            start: new THREE.Vector3(fromA.position.x, fromA.position.y, fromA.position.z),
            end: new THREE.Vector3(toA.position.x, toA.position.y, toA.position.z),
            progress: Math.random(),
            speed: 0.8 + Math.random() * 0.8,
          });
        }
      });
    }

    activePulsesRef.current = pulses.slice(0, 120);
  }, [videoSeconds, agents, rounds, currentRoundIndex, effectiveDuration, allReactionsMap]);

  const updateCameraPosition = () => {
    if (!cameraRef.current) return;
    const { radius, theta, phi } = cameraSphericalRef.current;
    const x = cameraTargetRef.current.x + radius * Math.sin(phi) * Math.sin(theta);
    const y = cameraTargetRef.current.y + radius * Math.cos(phi);
    const z = cameraTargetRef.current.z + radius * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.position.set(x, y, z);
    cameraRef.current.lookAt(cameraTargetRef.current);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) isDraggingRef.current = true;
    if (e.button === 2) isPanningRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };

    if (isDraggingRef.current) {
      cameraSphericalRef.current.theta -= deltaX * 0.007;
      cameraSphericalRef.current.phi = Math.max(
        0.1,
        Math.min(Math.PI - 0.1, cameraSphericalRef.current.phi - deltaY * 0.007)
      );
      updateCameraPosition();
    } else if (isPanningRef.current && cameraRef.current) {
      const panSpeed = 0.3;
      cameraTargetRef.current.x -= deltaX * panSpeed;
      cameraTargetRef.current.y += deltaY * panSpeed;
      updateCameraPosition();
    }

    // Raycast hover
    if (containerRef.current && cameraRef.current && sceneRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
      const meshes = Array.from(agentMeshesRef.current.values());
      const intersects = raycaster.intersectObjects(meshes);

      if (intersects.length > 0) {
        const found = intersects[0].object.userData.agent as Agent;
        setHoveredAgent(found);
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      } else {
        setHoveredAgent(null);
      }
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    isPanningRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraSphericalRef.current.radius = Math.max(
      60,
      Math.min(500, cameraSphericalRef.current.radius + e.deltaY * 0.25)
    );
    updateCameraPosition();
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!containerRef.current || !cameraRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    const meshes = Array.from(agentMeshesRef.current.values());
    const intersects = raycaster.intersectObjects(meshes);

    if (intersects.length > 0) {
      const a = intersects[0].object.userData.agent as Agent;
      onSelectAgent(a);
    }
  };

  const handleSeek = (newSec: number) => {
    setVideoSeconds(newSec);
    if (videoRef.current) {
      videoRef.current.currentTime = newSec;
    }
    const stageIdx = Math.min(
      rounds.length - 1,
      Math.floor((newSec / effectiveDuration) * rounds.length)
    );
    onRoundChange(stageIdx);
  };

  const curRound = rounds[currentRoundIndex] || rounds[0];

  // Filtered viewers for the "Who is watching" Timelines panel
  const filteredViewers = useMemo(() => {
    return agents.filter((ag) => {
      const status = getAgentLiveStatus(ag.agent_code, videoSeconds);
      if (timelinesFilter === 'watching' && status.state !== 'watching') return false;
      if (timelinesFilter === 'skipped' && status.state !== 'skipped') return false;
      if (
        timelinesFilter === 'engaged' &&
        !['liked', 'commented', 'shared', 'completed'].includes(status.state)
      )
        return false;

      if (timelinesSearch.trim()) {
        const q = timelinesSearch.toLowerCase();
        const matchName = ag.name.toLowerCase().includes(q);
        const matchOcc = (ag.occupation || '').toLowerCase().includes(q);
        return matchName || matchOcc;
      }
      return true;
    });
  }, [agents, timelinesFilter, timelinesSearch, videoSeconds, allReactionsMap]);

  return (
    <div className="relative w-full h-[660px] bg-[#0F0F0F] rounded-2xl overflow-hidden border border-[#272727] select-none shadow-2xl flex flex-col">
      {/* 3D Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* TOP HUD: Status, Live Audience Counters & Actions */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none z-20">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {/* Real-time Status Badge */}
          {isPlaying ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#3EA6FF]/15 border border-[#3EA6FF]/50 text-[#3EA6FF] text-xs font-bold shadow-lg shadow-[#3EA6FF]/10 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3EA6FF] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3EA6FF]"></span>
              </span>
              <span>AUDIENCE WATCHING</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#3EA6FF]/20 text-white font-mono">
                {formatTime(videoSeconds)} / {formatTime(effectiveDuration)}
              </span>
            </div>
          ) : isAtFinalRound ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#2BA640]/20 border border-[#2BA640]/60 text-[#00E676] text-xs font-bold shadow-lg shadow-[#00E676]/15 backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676]" />
              <span>TEST RESOLVED</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00E676]/20 text-white font-mono">
                {formatTime(effectiveDuration)} COMPLETE
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FF9800]/15 border border-[#FF9800]/50 text-[#FF9800] text-xs font-bold shadow-lg backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#FF9800]"></span>
              <span>PAUSED</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FF9800]/20 text-white font-mono">
                AT {formatTime(videoSeconds)}
              </span>
            </div>
          )}

          {/* Real-Time Live Audience Status Counters */}
          <div className="flex items-center gap-2.5 bg-[#181818]/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[#303030] shadow-xl text-xs">
            <span className="flex items-center gap-1.5 font-bold text-[#3EA6FF]">
              <Eye className="w-3.5 h-3.5 text-[#3EA6FF]" />
              <span>Watching: {liveStats.watching}</span>
            </span>
            <span className="border-l border-[#303030] pl-2.5 flex items-center gap-1.5 font-bold text-[#FF4D4D]">
              <UserX className="w-3.5 h-3.5 text-[#FF4D4D]" />
              <span>Skipped: {liveStats.skipped}</span>
            </span>
            <span className="border-l border-[#303030] pl-2.5 flex items-center gap-1.5 font-bold text-[#00E676]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676]" />
              <span>Finished: {liveStats.finished}</span>
            </span>
            <span className="border-l border-[#303030] pl-2.5 text-gray-300 font-mono hidden lg:inline">
              Retention: <strong className="text-white">{liveStats.retentionPct}%</strong>
            </span>
          </div>

          {/* Mode Switcher */}
          <div className="bg-[#181818]/95 backdrop-blur-md p-1 rounded-xl border border-[#303030] flex items-center gap-1 text-xs">
            <button
              onClick={() => {
                setSimMode('realtime');
                setIsPlaying(true);
              }}
              className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                simMode === 'realtime'
                  ? 'bg-[#FF0033] text-white shadow-md'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
              title="Runs synchronously with actual video seconds"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Real-Time Watch</span>
            </button>
            <button
              onClick={() => {
                setSimMode('stage');
                setIsPlaying(true);
              }}
              className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                simMode === 'stage'
                  ? 'bg-[#3EA6FF] text-white shadow-md'
                  : 'text-[#AAAAAA] hover:text-white'
              }`}
              title="Fast step through distribution stages"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Accelerated</span>
            </button>
          </div>
        </div>

        {/* Top Right Controls: Timelines Drawer Toggle & View Reset */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Who is watching / Timelines Panel Toggle Button */}
          <button
            onClick={() => setShowTimelinesPanel(!showTimelinesPanel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all shadow-md cursor-pointer ${
              showTimelinesPanel
                ? 'bg-[#FF0033] border-[#FF0033] text-white'
                : 'bg-[#181818]/90 border-[#303030] text-[#AAAAAA] hover:text-white'
            }`}
            title="Open Live Audience Watch Timelines & Skips List"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Audience Timelines ({agents.length})</span>
          </button>

          {/* Activity Stream Toggle */}
          <button
            onClick={() => setShowLiveLog(!showLiveLog)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-md cursor-pointer ${
              showLiveLog
                ? 'bg-[#212121] border-[#3EA6FF] text-[#3EA6FF]'
                : 'bg-[#181818]/90 border-[#303030] text-[#AAAAAA] hover:text-white'
            }`}
            title="Toggle Live Event Stream"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Live Log</span>
          </button>

          {onNavigateToReport && isAtFinalRound && (
            <button
              onClick={onNavigateToReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF0033] hover:bg-[#e6002e] text-white text-xs font-bold transition-all shadow-lg shadow-[#FF0033]/20 cursor-pointer animate-pulse"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>View Creator Report</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          <button
            onClick={() => {
              cameraSphericalRef.current = { radius: 260, theta: Math.PI / 4, phi: Math.PI / 3 };
              cameraTargetRef.current.set(0, 0, 0);
              updateCameraPosition();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181818]/90 hover:bg-[#252525] border border-[#303030] text-xs text-[#AAAAAA] hover:text-white transition-all shadow-md cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#3EA6FF]" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* SYNCED IN-NETWORK VIDEO PLAYER (Floating Dock) */}
      <div
        className={`absolute z-30 transition-all duration-200 pointer-events-auto rounded-xl overflow-hidden border border-[#333333] shadow-2xl bg-[#121212]/95 backdrop-blur-xl ${
          isVideoExpanded
            ? 'top-16 left-4 w-80 md:w-96'
            : 'top-16 left-4 w-52 sm:w-60'
        }`}
      >
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#181818] border-b border-[#292929] text-[11px] font-semibold text-gray-300">
          <div className="flex items-center gap-1.5 truncate">
            <Film className="w-3 h-3 text-[#FF0033] shrink-0" />
            <span className="truncate">{reelTitle || 'Reel Preview'}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.muted = !isMuted;
                  setIsMuted(!isMuted);
                }
              }}
              className="p-1 text-gray-400 hover:text-white transition-all cursor-pointer rounded"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3 text-[#00E676]" />}
            </button>
            <button
              onClick={() => setIsVideoExpanded(!isVideoExpanded)}
              className="p-1 text-gray-400 hover:text-white transition-all cursor-pointer rounded"
              title={isVideoExpanded ? 'Minimize Video' : 'Expand Video'}
            >
              {isVideoExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            </button>
          </div>
        </div>

        <div className="relative aspect-[9/16] max-h-56 bg-black flex items-center justify-center overflow-hidden">
          {videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              playsInline
              muted={isMuted}
              preload="auto"
              className="w-full h-full object-contain"
              onEnded={() => {
                setIsPlaying(false);
                onRoundChange(Math.max(0, rounds.length - 1));
              }}
            />
          ) : thumbnailUrl ? (
            <img src={thumbnailUrl} alt="Video thumbnail" className="w-full h-full object-cover" />
          ) : (
            <div className="text-gray-500 text-xs flex flex-col items-center gap-1">
              <Film className="w-6 h-6 text-gray-600" />
              <span>Simulated Feed</span>
            </div>
          )}

          {/* Overlaid Playhead Badge */}
          <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF0033] animate-pulse"></span>
            <span>{formatTime(videoSeconds)}</span>
          </div>
        </div>
      </div>

      {/* AUDIENCE WATCHING TIMELINES DRAWER (Who is watching & Where video got skipped) */}
      {showTimelinesPanel && (
        <div className="absolute top-16 right-4 bottom-24 z-30 w-80 sm:w-96 bg-[#161616]/98 backdrop-blur-2xl border border-[#303030] rounded-2xl shadow-2xl flex flex-col pointer-events-auto animate-in slide-in-from-right-4 duration-200">
          <div className="p-3 border-b border-[#262626] flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#3EA6FF]" />
                <span>Audience Watch Timelines</span>
              </div>
              <div className="text-[10px] text-[#AAAAAA]">
                Live status for {agents.length} synthetic viewers at {formatTime(videoSeconds)}
              </div>
            </div>
            <button
              onClick={() => setShowTimelinesPanel(false)}
              className="p-1 rounded-lg hover:bg-[#252525] text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search & Status Filters */}
          <div className="p-2.5 border-b border-[#262626] space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={timelinesSearch}
                onChange={(e) => setTimelinesSearch(e.target.value)}
                placeholder="Search viewers by name or archetype..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#202020] border border-[#303030] text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#3EA6FF]"
              />
            </div>

            <div className="flex items-center gap-1 text-[11px]">
              <button
                onClick={() => setTimelinesFilter('all')}
                className={`flex-1 py-1 rounded-md text-center font-medium transition-all cursor-pointer ${
                  timelinesFilter === 'all'
                    ? 'bg-[#3EA6FF] text-black font-bold'
                    : 'bg-[#202020] text-gray-300 hover:bg-[#282828]'
                }`}
              >
                All ({agents.length})
              </button>
              <button
                onClick={() => setTimelinesFilter('watching')}
                className={`flex-1 py-1 rounded-md text-center font-medium transition-all cursor-pointer ${
                  timelinesFilter === 'watching'
                    ? 'bg-[#3EA6FF] text-black font-bold'
                    : 'bg-[#202020] text-gray-300 hover:bg-[#282828]'
                }`}
              >
                Watching ({liveStats.watching})
              </button>
              <button
                onClick={() => setTimelinesFilter('skipped')}
                className={`flex-1 py-1 rounded-md text-center font-medium transition-all cursor-pointer ${
                  timelinesFilter === 'skipped'
                    ? 'bg-[#FF4D4D] text-white font-bold'
                    : 'bg-[#202020] text-gray-300 hover:bg-[#282828]'
                }`}
              >
                Skipped ({liveStats.skipped})
              </button>
              <button
                onClick={() => setTimelinesFilter('engaged')}
                className={`flex-1 py-1 rounded-md text-center font-medium transition-all cursor-pointer ${
                  timelinesFilter === 'engaged'
                    ? 'bg-[#00E676] text-black font-bold'
                    : 'bg-[#202020] text-gray-300 hover:bg-[#282828]'
                }`}
              >
                Engaged ({liveStats.finished})
              </button>
            </div>
          </div>

          {/* Viewers Watch List */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredViewers.map((ag) => {
              const status = getAgentLiveStatus(ag.agent_code, videoSeconds);
              const isSelected = selectedAgentCode === ag.agent_code;
              const wSec = status.watchTimeSec;
              const progressPct = Math.min(100, (Math.min(videoSeconds, wSec) / effectiveDuration) * 100);

              return (
                <div
                  key={ag.agent_code}
                  onClick={() => onSelectAgent(ag)}
                  className={`p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#252525] border-[#3EA6FF] shadow-md shadow-[#3EA6FF]/10'
                      : 'bg-[#181818] border-[#292929] hover:border-[#383838]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-base">{ag.avatar_emoji || '👤'}</span>
                      <div className="truncate">
                        <div className="font-bold text-white truncate flex items-center gap-1">
                          <span>{ag.name}</span>
                          {ag.is_target_demographic && (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-purple-900/60 text-purple-200 border border-purple-700/50">
                              Target
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#AAAAAA] truncate">{ag.occupation}</div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="shrink-0">
                      {status.state === 'watching' ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#3EA6FF]/20 text-[#3EA6FF] font-semibold border border-[#3EA6FF]/40 flex items-center gap-1">
                          <Eye className="w-2.5 h-2.5" />
                          <span>Watching ({formatTime(videoSeconds)})</span>
                        </span>
                      ) : status.state === 'skipped' ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FF4D4D]/20 text-[#FF4D4D] font-semibold border border-[#FF4D4D]/40 flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          <span>Skipped at {formatTime(wSec)}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00E676]/20 text-[#00E676] font-semibold border border-[#00E676]/40">
                          {status.state.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Individual Timeline Scrubber Fill */}
                  <div className="space-y-1 mt-1">
                    <div className="w-full h-1.5 bg-[#252525] rounded-full overflow-hidden flex">
                      <div
                        className={`h-full transition-all duration-150 ${
                          status.state === 'skipped'
                            ? 'bg-[#FF4D4D]'
                            : status.state === 'watching'
                            ? 'bg-[#3EA6FF]'
                            : 'bg-[#00E676]'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-[#888888] font-mono">
                      <span>
                        {formatTime(Math.min(videoSeconds, wSec))} / {formatTime(effectiveDuration)}
                      </span>
                      {status.state === 'skipped' && status.skipReason && (
                        <span className="text-[#FF7777] truncate max-w-[170px]" title={status.skipReason}>
                          {status.skipReason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredViewers.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-xs">
                No simulated viewers match current filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Live Audience Activity Stream */}
      {showLiveLog && (
        <div className="absolute top-16 right-4 z-20 w-72 max-h-56 overflow-y-auto bg-[#181818]/95 backdrop-blur-xl border border-[#303030] rounded-xl p-3 shadow-2xl text-[11px] pointer-events-auto">
          <div className="flex items-center justify-between font-bold text-[#AAAAAA] uppercase tracking-wider text-[10px] pb-1.5 border-b border-[#292929] mb-2">
            <span className="flex items-center gap-1 text-[#3EA6FF]">
              <Activity className="w-3 h-3" />
              Live Virtual Viewers Feed
            </span>
            <span className="font-mono text-[#00E676]">{formatTime(videoSeconds)}</span>
          </div>

          <div className="space-y-1.5">
            {curRound?.agent_reactions
              ?.filter((r) => {
                const wSec = r.watch_time_seconds || (r.watch_time_pct * effectiveDuration) / 100;
                return (r.state === 'skipped' && videoSeconds >= wSec) || (wSec <= videoSeconds && r.state !== 'unreached');
              })
              .slice(-6)
              .reverse()
              .map((r, i) => (
                <div
                  key={i}
                  className="p-1.5 rounded-lg bg-[#121212] border border-[#222222] text-gray-300 flex items-start gap-1.5 animate-in fade-in"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${
                      r.state === 'shared'
                        ? 'bg-[#FF0033]'
                        : r.state === 'liked'
                        ? 'bg-[#00E676]'
                        : r.state === 'completed'
                        ? 'bg-[#2BA640]'
                        : r.state === 'skipped'
                        ? 'bg-[#FF4D4D]'
                        : 'bg-[#3EA6FF]'
                    }`}
                  />
                  <div>
                    <div className="font-medium text-white flex items-center justify-between">
                      <span>{r.name}</span>
                      <span className="text-[9px] font-mono text-[#AAAAAA]">
                        {r.state === 'skipped' ? 'swiped past' : r.state}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#888888] line-clamp-1">{r.decision_reason}</div>
                  </div>
                </div>
              ))}
            {(!curRound || !curRound.agent_reactions || curRound.agent_reactions.length === 0) && (
              <div className="text-gray-500 text-center py-4">Waiting for virtual audience feed...</div>
            )}
          </div>
        </div>
      )}

      {/* Completion Banner Modal */}
      {isAtFinalRound && !dismissCompletionBanner && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-lg bg-[#181818]/98 backdrop-blur-xl border border-[#2BA640]/50 rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2BA640]/20 border border-[#2BA640]/40 flex items-center justify-center text-[#00E676] shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-black text-white flex items-center gap-2">
                  <span>Simulation Complete</span>
                  {viralScore !== undefined && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#212121] text-[#3EA6FF] font-mono border border-[#303030]">
                      ViralScore: {viralScore}/100 {performanceGrade ? `(${performanceGrade})` : ''}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#AAAAAA] mt-0.5">
                  Content evaluated across all {rounds.length} stages. Audience reactions fully resolved.
                </p>
              </div>
            </div>
            <button
              onClick={() => setDismissCompletionBanner(true)}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-[#252525] transition-all cursor-pointer"
              title="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 my-3 p-2.5 rounded-xl bg-[#121212] border border-[#252525] text-center">
            <div>
              <div className="text-[10px] text-[#AAAAAA]">Reach</div>
              <div className="text-xs font-bold text-white">{curRound ? curRound.reach_pct : 0}%</div>
            </div>
            <div>
              <div className="text-[10px] text-[#AAAAAA]">Views</div>
              <div className="text-xs font-bold text-[#3EA6FF]">{curRound ? curRound.views : 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#AAAAAA]">Completions</div>
              <div className="text-xs font-bold text-[#2BA640]">{curRound ? curRound.completions : 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#AAAAAA]">Shares</div>
              <div className="text-xs font-bold text-[#FF0033]">{curRound ? curRound.shares : 0}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            {onNavigateToReport && (
              <button
                onClick={onNavigateToReport}
                className="flex-1 py-2 px-3 rounded-xl bg-[#FF0033] hover:bg-[#e6002e] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <span>Open Full Creator Report & AI Tips</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => {
                handleSeek(0);
                setIsPlaying(true);
                setDismissCompletionBanner(false);
              }}
              className="py-2 px-3 rounded-xl bg-[#252525] hover:bg-[#303030] text-gray-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>
        </div>
      )}

      {/* Hover Agent Tooltip */}
      {hoveredAgent && (
        <div
          className="absolute pointer-events-none z-30 bg-[#181818]/95 backdrop-blur-md border border-[#3EA6FF]/60 px-3.5 py-2.5 rounded-xl shadow-2xl text-xs max-w-[240px]"
          style={{
            left: `${mousePos.x + 15}px`,
            top: `${mousePos.y + 15}px`,
          }}
        >
          <div className="flex items-center justify-between font-bold text-white mb-1">
            <span className="flex items-center gap-1.5">
              <span>{hoveredAgent.avatar_emoji || '👤'}</span>
              <span>{hoveredAgent.name}</span>
            </span>
            <span className="text-[10px] text-[#3EA6FF] font-mono">{hoveredAgent.agent_code}</span>
          </div>
          <div className="text-[11px] text-[#AAAAAA] font-medium mb-1">
            {hoveredAgent.age} yrs • {hoveredAgent.occupation}
          </div>
          <div className="text-[11px] text-gray-300">
            Personality: <span className="text-white">{hoveredAgent.personality}</span>
          </div>
          <div className="text-[10px] text-[#00E676] mt-1 font-mono">
            Click to inspect decision reason
          </div>
        </div>
      )}

      {/* State Legend (Bottom Left) */}
      <div className="absolute bottom-32 md:bottom-24 left-4 bg-[#181818]/90 backdrop-blur-md px-3.5 py-2 rounded-lg border border-[#303030] text-[11px] flex flex-wrap items-center gap-3 shadow-lg pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF0033] shadow-sm shadow-[#FF0033]" />
          <span className="text-white font-bold">The Reel</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#3EA6FF]" />
          <span className="text-[#AAAAAA]">Watching ({liveStats.watching})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF4D4D]" />
          <span className="text-[#AAAAAA]">Skipped ({liveStats.skipped})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#2BA640]" />
          <span className="text-[#AAAAAA]">Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00E676]" />
          <span className="text-[#AAAAAA]">Liked ({liveStats.liked})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF9800]" />
          <span className="text-[#AAAAAA]">Commented ({liveStats.commented})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF0033]" />
          <span className="text-[#AAAAAA]">Shared ({liveStats.shared})</span>
        </div>
      </div>

      {/* PLAYBACK CONTROLS & TIMELINE WITH SKIP HEATMAP MARKERS */}
      <div className="absolute bottom-4 left-4 right-4 bg-[#181818]/95 backdrop-blur-md px-4 py-3 rounded-xl border border-[#303030] flex flex-col gap-2.5 shadow-2xl z-20 pointer-events-auto">
        {/* Stage Stepper Tabs */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px]">
          {rounds.map((r, idx) => {
            const isCurrent = idx === currentRoundIndex;
            const isPast = idx < currentRoundIndex;
            return (
              <button
                key={idx}
                onClick={() => {
                  onRoundChange(idx);
                  if (idx < rounds.length - 1) {
                    setIsPlaying(false);
                  }
                }}
                className={`flex-1 min-w-[110px] px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 font-medium transition-all cursor-pointer border ${
                  isCurrent
                    ? 'bg-[#FF0033]/20 border-[#FF0033] text-white font-bold'
                    : isPast
                    ? 'bg-[#2BA640]/10 border-[#2BA640]/40 text-[#2BA640]'
                    : 'bg-[#212121] border-[#303030] text-[#777777] hover:text-[#AAAAAA]'
                }`}
              >
                {isPast ? (
                  <CheckCircle2 className="w-3 h-3 text-[#2BA640]" />
                ) : (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCurrent ? 'bg-[#FF0033] animate-pulse' : 'bg-[#555555]'
                    }`}
                  />
                )}
                <span className="truncate">
                  {r.stage_name ? r.stage_name.replace('Stage ', 'S') : `Stage ${idx + 1}`}
                </span>
                <span className="text-[10px] font-mono opacity-80">{r.reach_pct}%</span>
              </button>
            );
          })}
        </div>

        {/* Playback Controls & Scrubber with Skip Markers */}
        <div className="flex items-center justify-between gap-4 pt-1 border-t border-[#262626]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isAtFinalRound) {
                  handleSeek(0);
                  setIsPlaying(true);
                  setDismissCompletionBanner(false);
                } else {
                  setIsPlaying(!isPlaying);
                }
              }}
              className="p-2 rounded-lg bg-[#FF0033] hover:bg-[#e6002e] text-white transition-all shadow-md cursor-pointer flex items-center justify-center"
              title={
                isAtFinalRound
                  ? 'Replay Simulation'
                  : isPlaying
                  ? 'Pause Live Watch'
                  : 'Play Live Watch'
              }
            >
              {isAtFinalRound ? (
                <RotateCcw className="w-4 h-4" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
            </button>
            <button
              onClick={() => {
                handleSeek(0);
                setIsPlaying(false);
                setDismissCompletionBanner(false);
              }}
              className="p-2 rounded-lg bg-[#272727] hover:bg-[#333333] text-[#AAAAAA] hover:text-white transition-all cursor-pointer"
              title="Reset Timeline to 00:00"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (simMode === 'realtime') {
                  setPlaybackSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : s === 4 ? 10 : 1));
                } else {
                  setPlaybackSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1));
                }
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#272727] hover:bg-[#333333] text-xs font-mono text-white transition-all cursor-pointer flex items-center gap-1"
              title={`Simulation Pace: ${playbackSpeed}x`}
            >
              <span>{playbackSpeed}x</span>
              <span className="text-[10px] text-[#AAAAAA] hidden sm:inline">
                ({formatTime(effectiveDuration / playbackSpeed)})
              </span>
            </button>
          </div>

          {/* Timeline Scrubber with Skip Drop-off Heatmap Track */}
          <div className="flex-1 max-w-xl flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#AAAAAA] whitespace-nowrap font-mono">
                {simMode === 'realtime' ? formatTime(videoSeconds) : `Stage ${curRound ? curRound.round_number : 1}`}
              </span>

              <div className="relative flex-1 flex items-center">
                {/* Visual Skip Markers on Timeline */}
                <div className="absolute inset-x-0 h-2 -top-2.5 pointer-events-none flex items-center">
                  {skipMarkers.map((sm, idx) => (
                    <div
                      key={idx}
                      className="absolute w-1 h-2 bg-[#FF4D4D] rounded-full opacity-80 hover:opacity-100 hover:scale-150 transition-all cursor-pointer pointer-events-auto"
                      style={{ left: `${sm.pct}%` }}
                      onMouseEnter={() => setActiveTooltipSkip(sm)}
                      onMouseLeave={() => setActiveTooltipSkip(null)}
                      onClick={() => handleSeek(sm.second)}
                      title={`🛑 ${sm.name} skipped at ${formatTime(sm.second)} (${sm.reason})`}
                    />
                  ))}
                </div>

                {/* Active Skip Marker Tooltip */}
                {activeTooltipSkip && (
                  <div
                    className="absolute -top-10 px-2 py-1 rounded bg-[#252525] border border-[#FF4D4D] text-[10px] text-white shadow-xl z-40 whitespace-nowrap pointer-events-none -translate-x-1/2"
                    style={{ left: `${activeTooltipSkip.pct}%` }}
                  >
                    🛑 {activeTooltipSkip.name} skipped at {formatTime(activeTooltipSkip.second)} ({activeTooltipSkip.reason})
                  </div>
                )}

                {simMode === 'realtime' ? (
                  <input
                    type="range"
                    min={0}
                    max={effectiveDuration}
                    step={0.2}
                    value={videoSeconds}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#333333] rounded-lg appearance-none cursor-pointer accent-[#FF0033]"
                  />
                ) : (
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, rounds.length - 1)}
                    value={currentRoundIndex}
                    onChange={(e) => {
                      onRoundChange(Number(e.target.value));
                      setIsPlaying(false);
                    }}
                    className="w-full h-1.5 bg-[#333333] rounded-lg appearance-none cursor-pointer accent-[#FF0033]"
                  />
                )}
              </div>

              <span className="text-xs text-[#AAAAAA] whitespace-nowrap font-mono">
                {simMode === 'realtime' ? formatTime(effectiveDuration) : `Stage ${rounds.length}`}
              </span>
            </div>

            {/* Skips Track Annotation */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono px-1">
              <span>0:00 (All Watching)</span>
              {skipMarkers.length > 0 && (
                <span className="text-[#FF7777] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D4D]"></span>
                  {skipMarkers.length} drop-off points marked on timeline
                </span>
              )}
              <span>{formatTime(effectiveDuration)} End</span>
            </div>
          </div>

          <div className="text-xs text-[#AAAAAA] hidden md:block">
            {simMode === 'realtime' ? (
              <span>
                Simulating:{' '}
                <strong className="text-white">
                  {Math.round(videoSeconds)}s / {effectiveDuration}s
                </strong>
              </span>
            ) : (
              <span>
                Avg Retention:{' '}
                <span className="text-[#3EA6FF] font-semibold">
                  {curRound ? curRound.avg_retention_pct : 0}%
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
