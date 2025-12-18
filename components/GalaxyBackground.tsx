
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface GalaxyBackgroundProps {
  theme: 'dark' | 'light';
}

const GalaxyBackground: React.FC<GalaxyBackgroundProps> = ({ theme }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.PointsMaterial | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const transitionRef = useRef({ factor: theme === 'dark' ? 0 : 1, target: theme === 'dark' ? 0 : 1 });

  // 颜色定义
  const colors = {
    dark: {
      inner: new THREE.Color('#4f46e5'),
      outer: new THREE.Color('#db2777'),
    },
    light: {
      inner: new THREE.Color('#ffd8a8'),
      outer: new THREE.Color('#b2f2bb'),
    }
  };

  useEffect(() => {
    transitionRef.current.target = theme === 'dark' ? 0 : 1;
  }, [theme]);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. 初始化场景
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    rendererRef.current = renderer;
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // 2. 粒子几何体
    const particlesCount = 4000;
    const positions = new Float32Array(particlesCount * 3);
    const colorData = new Float32Array(particlesCount * 3);
    const radiusData = new Float32Array(particlesCount); // 存储每个粒子的半径以便插值

    for (let i = 0; i < particlesCount; i++) {
      const i3 = i * 3;
      const radius = Math.random() * 5 + 0.5;
      radiusData[i] = radius;
      const spinAngle = radius * 5;
      const branchAngle = (i % 3) * ((Math.PI * 2) / 3);

      const randomX = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3) * radius;
      const randomY = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3) * radius;
      const randomZ = (Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.3) * radius;

      positions[i3 + 0] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;
    }

    const geometry = new THREE.BufferGeometry();
    geometryRef.current = geometry;
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colorAttribute = new THREE.BufferAttribute(colorData, 3);
    geometry.setAttribute('color', colorAttribute);

    const material = new THREE.PointsMaterial({
      size: 0.025,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    });
    materialRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    camera.position.z = 6;
    camera.position.y = 1.2;
    camera.rotation.x = -0.15;

    // 3. 动画循环
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // 平滑插值转换因子 (模拟 CSS 0.5s transition)
      transitionRef.current.factor += (transitionRef.current.target - transitionRef.current.factor) * 0.05;

      // 更新粒子颜色
      const colorsAttr = geometry.attributes.color;
      for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        const r = radiusData[i] / 5;

        // 计算当前深色系颜色
        const darkColor = colors.dark.inner.clone().lerp(colors.dark.outer, r);
        // 计算当前浅色系颜色
        const lightColor = colors.light.inner.clone().lerp(colors.light.outer, r);
        
        // 根据 factor 在深浅之间插值
        const finalColor = darkColor.lerp(lightColor, transitionRef.current.factor);

        colorsAttr.array[i3 + 0] = finalColor.r;
        colorsAttr.array[i3 + 1] = finalColor.g;
        colorsAttr.array[i3 + 2] = finalColor.b;
      }
      colorsAttr.needsUpdate = true;

      points.rotation.y += 0.0008;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      containerRef.current?.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []); // 仅挂载时运行一次

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-1000"
      style={{ opacity: theme === 'dark' ? 0.6 : 0.4 }} 
    />
  );
};

export default GalaxyBackground;
