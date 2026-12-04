import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function StaticArchitecturalVisual({ theme }) {
    const strokePrimary = theme === 'dark' ? '#5BD3C7' : '#0E6B64';
    const strokeMuted = theme === 'dark' ? '#7D8884' : '#69716E';

    return (
        <div
            className="relative flex aspect-square w-full items-center justify-center rounded-[var(--radius-lg)] border p-6"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <svg
                viewBox="0 0 320 320"
                width="320"
                height="320"
                className="h-full w-full max-w-[280px]"
                fill="none"
                aria-hidden="true"
            >
                <rect x="44" y="44" width="232" height="232" rx="16" stroke={strokeMuted} strokeOpacity="0.45" strokeDasharray="6 6" />
                <polygon points="160,54 250,106 250,214 160,266 70,214 70,106" stroke={strokePrimary} strokeWidth="2" />
                <polygon points="160,92 218,125 218,195 160,228 102,195 102,125" stroke={strokeMuted} strokeWidth="1.5" />
                <path d="M160 54V266M70 106l180 108M250 106 70 214" stroke={strokePrimary} strokeOpacity="0.35" strokeWidth="1.2" />
                <circle cx="160" cy="160" r="10" fill={strokePrimary} />
            </svg>
        </div>
    );
}

export default function HeroCanvas3D({ theme }) {
    const containerRef = useRef(null);
    const [fallbackMode, setFallbackMode] = useState(false);

    useEffect(() => {
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
            setFallbackMode(true);
            return undefined;
        }

        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
        } catch {
            setFallbackMode(true);
            return undefined;
        }

        const width = container.clientWidth || 360;
        const height = container.clientHeight || 360;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        camera.position.set(0, 0.2, 5.2);

        const primaryHex = theme === 'dark' ? 0x5bd3c7 : 0x0e6b64;
        const outlineHex = theme === 'dark' ? 0x7d8884 : 0x69716e;
        const coreHex = theme === 'dark' ? 0x13433f : 0xd3efea;

        const ambientLight = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.9 : 1.1);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(primaryHex, 1.4);
        keyLight.position.set(3, 4, 5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.7);
        rimLight.position.set(-4, -2, 2);
        scene.add(rimLight);

        const group = new THREE.Group();
        scene.add(group);

        const coreGeo = new THREE.OctahedronGeometry(1.15, 0);
        const coreMat = new THREE.MeshStandardMaterial({
            color: coreHex,
            roughness: 0.35,
            metalness: 0.15,
            flatShading: true,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        group.add(coreMesh);

        const edgeGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.62, 0));
        const edgeMat = new THREE.LineBasicMaterial({
            color: primaryHex,
            transparent: true,
            opacity: 0.85,
        });
        const outerWire = new THREE.LineSegments(edgeGeo, edgeMat);
        group.add(outerWire);

        const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.75, 2.75, 2.75));
        const frameMat = new THREE.LineBasicMaterial({
            color: outlineHex,
            transparent: true,
            opacity: 0.32,
        });
        const frameMesh = new THREE.LineSegments(frameGeo, frameMat);
        group.add(frameMesh);

        let pointerX = 0;
        let pointerY = 0;
        const onPointerMove = (event) => {
            const rect = container.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                return;
            }
            pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
            pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.6;
        };
        container.addEventListener('pointermove', onPointerMove, { passive: true });

        const onResize = () => {
            if (!container) {
                return;
            }
            const w = container.clientWidth || 360;
            const h = container.clientHeight || 360;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize, { passive: true });

        let animationFrameId = null;
        let inViewport = true;

        const animate = () => {
            if (!inViewport) {
                animationFrameId = null;
                return;
            }

            coreMesh.rotation.y += 0.0045;
            coreMesh.rotation.x += 0.002;
            outerWire.rotation.y -= 0.003;
            outerWire.rotation.z += 0.0015;
            frameMesh.rotation.y += 0.0012;

            group.rotation.y += (pointerX - group.rotation.y) * 0.04;
            group.rotation.x += (pointerY - group.rotation.x) * 0.04;

            renderer.render(scene, camera);
            animationFrameId = requestAnimationFrame(animate);
        };

        let observer;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                (entries) => {
                    inViewport = entries[0]?.isIntersecting ?? true;
                    if (inViewport && animationFrameId === null) {
                        animate();
                    }
                },
                { threshold: 0.05 },
            );
            observer.observe(container);
        }

        animate();

        return () => {
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
            }
            observer?.disconnect();
            container.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('resize', onResize);

            coreGeo.dispose();
            coreMat.dispose();
            edgeGeo.dispose();
            edgeMat.dispose();
            frameGeo.dispose();
            frameMat.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [theme]);

    if (fallbackMode) {
        return <StaticArchitecturalVisual theme={theme} />;
    }

    return (
        <div
            className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-lg)] border"
            style={{
                backgroundColor: 'var(--md-surface-container-low)',
                borderColor: 'var(--md-outline-variant)',
            }}
        >
            <div
                ref={containerRef}
                className="h-full w-full"
                role="img"
                aria-label="Visual 3D poliedra arsitektural AyrusDev yang merespons pergerakan kursor"
            />
            <span
                className="pointer-events-none absolute bottom-3 left-3 rounded-[var(--radius-xs)] border px-2.5 py-1 font-mono text-xs"
                style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface-variant)',
                }}
            >
                Three.js WebGL
            </span>
        </div>
    );
}
