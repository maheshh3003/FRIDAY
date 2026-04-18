"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const BrainNetwork = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  
  // Mathematically simulate two neural hemispheres
  const count = 2200;
  const { positions, linePositions } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const points: THREE.Vector3[] = [];
    
    const halfCount = Math.floor(count / 2);
    for (let i = 0; i < halfCount; i++) {
        // Spherical distribution restricted to one hemisphere (x > 0)
        const u = Math.random();
        const v = Math.random();
        // Lock theta from -PI/2 to PI/2 to force positive X
        const theta = -Math.PI / 2 + Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        
        let x = Math.sin(phi) * Math.cos(theta); // always positive
        const y = Math.sin(phi) * Math.sin(theta);
        const z = Math.cos(phi);
        
        // Add symmetrical hemisphere gap
        x += 0.15;
        
        // Mold into brain shape: flatten bottom, elongate back
        const scale = 2.0 + Math.random() * 0.8;
        const px = x * scale;
        const py = Math.max(y * scale * 0.8, y * scale * 0.3 - 0.5); // flatten bottom lobe
        const pz = z * scale * 1.1; 
        
        // Right Hemisphere Node
        points.push(new THREE.Vector3(px, py, pz));
        // Perfect Mirror Left Hemisphere Node
        points.push(new THREE.Vector3(-px, py, pz));
    }
    
    // Assign exactly mirrored points back to geometry array
    for (let i = 0; i < count; i++) {
        pos[i * 3] = points[i].x;
        pos[i * 3 + 1] = points[i].y;
        pos[i * 3 + 2] = points[i].z;
    }

    // Connect close points to create a neural web
    const maxDist = 0.55;
    const lines: number[] = [];
    for(let i = 0; i < count; i++) {
        let connections = 0;
        for(let j = i + 1; j < count; j++) {
            if(points[i].distanceTo(points[j]) < maxDist) {
                lines.push(points[i].x, points[i].y, points[i].z);
                lines.push(points[j].x, points[j].y, points[j].z);
                connections++;
            }
            if(connections > 3) break; // Medium density
        }
    }
    const linePos = new Float32Array(lines);

    return { positions: pos, linePositions: linePos };
  }, []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (pointsRef.current) {
        pointsRef.current.rotation.y = time * 0.1;
        pointsRef.current.rotation.x = Math.sin(time * 0.5) * 0.05;
        
        // Gentle pulsing scale
        const scale = 1 + Math.sin(time * 2) * 0.02;
        pointsRef.current.scale.set(scale, scale, scale);
    }
    if (linesRef.current) {
        linesRef.current.rotation.y = time * 0.1;
        linesRef.current.rotation.x = Math.sin(time * 0.5) * 0.05;
        
        const scale = 1 + Math.sin(time * 2) * 0.02;
        linesRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group position={[5, -0.8, -4.5]} scale={[1.4, 1.4, 1.4]}>
      {/* Neural Nodes */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={count}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#d8b4fe" 
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      
      {/* Neural Synapses (Lines) */}
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
            count={linePositions.length / 3}
          />
        </bufferGeometry>
        <lineBasicMaterial 
            color="#f472b6" 
            transparent 
            opacity={0.15} /* Medium visibility */
            blending={THREE.AdditiveBlending} 
            depthWrite={false} 
        />
      </lineSegments>
    </group>
  );
};

export default function AgentBrain() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none mix-blend-screen opacity-100">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <BrainNetwork />
      </Canvas>
    </div>
  );
}
