import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const CARD_WIDTH = 2.15;
const CARD_HEIGHT = 3.22;
const CARD_DEPTH = 0.044;
const CARD_RADIUS = 0.14;
const REST_CENTER = new THREE.Vector3(0, -0.32, 0);
const ANCHOR_POS = new THREE.Vector3(0, 2.98, 0);
const ROPE_NODES = 9;
const ROPE_SEGMENTS = 24;
const STRAP_WIDTH = 0.36;

function createRoundedShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;

    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);

    return shape;
}

function normalizePlaneUVs(geometry, width, height) {
    const pos = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, (pos.getX(i) + width / 2) / width, (pos.getY(i) + height / 2) / height);
    }
    uv.needsUpdate = true;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function drawCoverImageTopBiased(ctx, img, dx, dy, dw, dh) {
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxRatio = dw / dh;

    let sx = 0;
    let sy = 0;
    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;

    if (imgRatio > boxRatio) {
        sWidth = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sWidth) * 0.5;
    } else {
        sHeight = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sHeight) * 0.16;
    }

    ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

function paintFrontCard(ctx, canvas, owner, portraitImg) {
    const w = canvas.width;
    const h = canvas.height;
    const nameUpper = (owner?.name || 'Surya Subekti').toUpperCase();
    const universityUpper = (owner?.university || 'Universitas Putra Bangsa').toUpperCase();

    ctx.fillStyle = '#F6F5F0';
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp border so the light badge separates clearly on light themes.
    ctx.strokeStyle = '#9EA4A0';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Subtle editorial paper ruling lines inside the badge surface.
    ctx.strokeStyle = 'rgba(23, 26, 25, 0.04)';
    ctx.lineWidth = 2;
    for (let gx = 64; gx < w; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h - 250);
        ctx.stroke();
    }

    // Lanyard punch slot visual at top center.
    ctx.fillStyle = '#D5D2C8';
    drawRoundedRectPath(ctx, w / 2 - 74, 54, 148, 30, 15);
    ctx.fill();
    ctx.strokeStyle = '#9EA4A0';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Top metadata row.
    ctx.fillStyle = '#0E6B64';
    drawRoundedRectPath(ctx, 84, 130, 212, 48, 10);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 23px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('FULL-STACK', 190, 155);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#171A19';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('UPB', w - 84, 143);
    ctx.fillStyle = '#4C5350';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(universityUpper, w - 84, 170);

    // Hero DEVELOPER header.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#171A19';
    ctx.font = '800 124px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DEVELOPER', 82, 304);

    // Portrait frame.
    const photoX = 84;
    const photoY = 344;
    const photoW = 742;
    const photoH = 856;

    ctx.save();
    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 24);
    ctx.clip();

    if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
        drawCoverImageTopBiased(ctx, portraitImg, photoX, photoY, photoW, photoH);
    } else {
        ctx.fillStyle = '#D3EFEA';
        ctx.fillRect(photoX, photoY, photoW, photoH);
        ctx.fillStyle = '#08403C';
        ctx.font = '700 120px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(owner?.initials || 'SS', photoX + photoW / 2, photoY + photoH / 2);
    }
    ctx.restore();

    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 24);
    ctx.strokeStyle = '#C9C5BA';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Name plate anchored at lower edge of portrait.
    ctx.fillStyle = '#141918';
    drawRoundedRectPath(ctx, photoX, photoY + photoH - 118, photoW, 118, 18);
    ctx.fill();

    ctx.fillStyle = '#0E6B64';
    ctx.fillRect(photoX, photoY + photoH - 118, 18, 118);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F7F6F2';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(nameUpper, photoX + 42, photoY + photoH - 70);

    ctx.fillStyle = '#5BD3C7';
    ctx.font = '500 21px "IBM Plex Mono", monospace';
    ctx.fillText('AYRUSDEV : S1 ILMU KOMPUTER', photoX + 42, photoY + photoH - 30);

    // Rotated vertical label along the right column.
    ctx.save();
    ctx.translate(916, 772);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#171A19';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ILMU KOMPUTER', 0, 0);
    ctx.restore();

    ctx.strokeStyle = '#0E6B64';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(916, 356);
    ctx.lineTo(916, 466);
    ctx.moveTo(916, 1080);
    ctx.lineTo(916, 1188);
    ctx.stroke();

    // Bottom dark strip.
    ctx.fillStyle = '#141918';
    ctx.fillRect(0, h - 256, w, 256);

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PORTFOLIO', 84, h - 132);

    ctx.fillStyle = '#B4BDB9';
    ctx.font = '500 24px "IBM Plex Mono", monospace';
    ctx.fillText('LARAVEL : REACT : THREE.JS : IOT', 84, h - 80);

    // Geometric barcode motif on bottom right.
    const barStartX = w - 310;
    const barY = h - 186;
    const barWidths = [6, 12, 4, 8, 14, 4, 10, 6, 4, 12, 8, 4, 10, 6, 12, 4, 8];
    let cursorX = barStartX;
    ctx.fillStyle = '#5BD3C7';
    barWidths.forEach((bw, idx) => {
        if (idx % 2 === 0) {
            ctx.fillRect(cursorX, barY, bw, 58);
        }
        cursorX += bw + 6;
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#5BD3C7';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText('AYRUSDEV.MY.ID', w - 84, h - 80);
}

function paintBackCard(ctx, canvas, owner) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#141918';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#2E3735';
    ctx.lineWidth = 4;
    drawRoundedRectPath(ctx, 42, 42, w - 84, h - 84, 34);
    ctx.stroke();

    // Punch slot visual.
    ctx.fillStyle = '#252C2B';
    drawRoundedRectPath(ctx, w / 2 - 74, 62, 148, 30, 15);
    ctx.fill();

    // Monogram mark.
    ctx.fillStyle = '#0E6B64';
    drawRoundedRectPath(ctx, 96, 160, 112, 112, 22);
    ctx.fill();

    ctx.fillStyle = '#F7F6F2';
    ctx.font = '800 60px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', 152, 218);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#F1F3F2';
    ctx.font = '800 62px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AyrusDev.', 236, 212);

    ctx.fillStyle = '#5BD3C7';
    ctx.font = '500 26px "IBM Plex Mono", monospace';
    ctx.fillText('ENGINEERING CREDENTIAL', 236, 256);

    ctx.strokeStyle = '#2E3735';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 336);
    ctx.lineTo(w - 96, 336);
    ctx.stroke();

    const rows = [
        ['PEMILIK', owner?.name || 'Surya Subekti'],
        ['PROGRAM STUDI', owner?.program || 'S1 Ilmu Komputer'],
        ['UNIVERSITAS', owner?.university || 'Universitas Putra Bangsa'],
        ['FOKUS UTAMA', 'Full-Stack Web, 3D & IoT ESP32'],
        ['GITHUB', '@Ayrus27 (github.com/Ayrus27)'],
    ];

    let rowY = 430;
    rows.forEach(([label, value]) => {
        ctx.fillStyle = '#5BD3C7';
        ctx.font = '500 22px "IBM Plex Mono", monospace';
        ctx.fillText(label, 96, rowY);

        ctx.fillStyle = '#F1F3F2';
        ctx.font = '600 36px "Instrument Sans", sans-serif';
        ctx.fillText(value, 96, rowY + 48);

        rowY += 144;
    });

    ctx.fillStyle = '#1C2221';
    drawRoundedRectPath(ctx, 96, h - 250, w - 192, 130, 20);
    ctx.fill();

    ctx.fillStyle = '#B4BDB9';
    ctx.font = '500 24px "IBM Plex Mono", monospace';
    ctx.fillText('STACK: LARAVEL 13 : REACT 19 : THREE.JS', 132, h - 194);
    ctx.fillStyle = '#5BD3C7';
    ctx.fillText('STATUS: TERBUKA UNTUK KOLABORASI', 132, h - 148);
}

function createLanyardTexture(maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181F1E';
    ctx.fillRect(0, 0, 256, 1024);

    // Subtle woven fabric border edges.
    ctx.fillStyle = '#252C2B';
    ctx.fillRect(0, 0, 14, 1024);
    ctx.fillRect(242, 0, 14, 1024);

    ctx.save();
    ctx.translate(128, 512);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';

    ctx.fillStyle = '#F1F3F2';
    ctx.fillText('AYRUSDEV', -240, 0);
    ctx.fillStyle = '#5BD3C7';
    ctx.fillText(':', -115, 0);
    ctx.fillStyle = '#F1F3F2';
    ctx.fillText('SURYA SUBEKTI', 75, 0);
    ctx.fillStyle = '#5BD3C7';
    ctx.fillText(':', 265, 0);
    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 2.2);
    texture.anisotropy = maxAnisotropy;
    return texture;
}

function StaticIdCardFallback({ owner }) {
    const [flipped, setFlipped] = useState(false);
    const ownerName = owner?.name || 'Surya Subekti';
    const ownerProgram = owner?.program || 'S1 Ilmu Komputer';
    const ownerUniversity = owner?.university || 'Universitas Putra Bangsa';

    return (
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-between pb-2">
            <div className="mb-2 h-10 w-10 border-x border-b" style={{ backgroundColor: '#181F1E', borderColor: 'var(--md-outline)' }} aria-hidden="true" />

            <div
                className="w-full max-w-[280px] overflow-hidden rounded-[var(--radius-md)] border"
                style={{
                    backgroundColor: flipped ? '#141918' : '#F6F5F0',
                    color: flipped ? '#F1F3F2' : '#171A19',
                    borderColor: 'var(--md-outline-variant)',
                    boxShadow: 'var(--md-shadow-overlay)',
                }}
            >
                {flipped ? (
                    <div className="space-y-4 p-5">
                        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: '#2E3735' }}>
                            <span className="font-display text-lg font-bold text-white">AyrusDev.</span>
                            <span className="font-mono text-xs" style={{ color: '#5BD3C7' }}>ID-2026</span>
                        </div>
                        <div className="space-y-2.5 text-sm">
                            <div>
                                <p className="font-mono text-[11px]" style={{ color: '#5BD3C7' }}>PEMILIK</p>
                                <p className="font-semibold text-white">{ownerName}</p>
                            </div>
                            <div>
                                <p className="font-mono text-[11px]" style={{ color: '#5BD3C7' }}>PROGRAM STUDI</p>
                                <p className="font-semibold text-white">{ownerProgram}</p>
                            </div>
                            <div>
                                <p className="font-mono text-[11px]" style={{ color: '#5BD3C7' }}>UNIVERSITAS</p>
                                <p className="font-semibold text-white">{ownerUniversity}</p>
                            </div>
                            <div>
                                <p className="font-mono text-[11px]" style={{ color: '#5BD3C7' }}>GITHUB</p>
                                <p className="font-semibold text-white">@Ayrus27</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="p-4">
                            <div className="flex items-center justify-between text-[11px] font-mono">
                                <span className="rounded px-2 py-0.5 font-semibold text-white" style={{ backgroundColor: '#0E6B64' }}>
                                    FULL-STACK
                                </span>
                                <span style={{ color: '#4C5350' }}>UPB</span>
                            </div>
                            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-[#171A19]">
                                DEVELOPER
                            </p>
                            <div className="relative mt-2 aspect-[4/4.4] overflow-hidden rounded-[var(--radius-sm)] border" style={{ borderColor: '#C9C5BA' }}>
                                <img
                                    src={owner?.avatar_url || '/images/surya-profile.jpg'}
                                    alt={`Foto identitas ${ownerName}`}
                                    width="240"
                                    height="264"
                                    className="h-full w-full object-cover object-top"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-[#141918] px-3 py-2 text-white">
                                    <p className="font-display text-sm font-bold">{ownerName.toUpperCase()}</p>
                                    <p className="font-mono text-[10px]" style={{ color: '#5BD3C7' }}>
                                        {ownerProgram.toUpperCase()}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between bg-[#141918] px-4 py-3 text-white">
                            <span className="font-display text-xs font-bold">PORTFOLIO</span>
                            <span className="font-mono text-[11px]" style={{ color: '#5BD3C7' }}>AYRUSDEV</span>
                        </div>
                    </div>
                )}
            </div>

            <button
                type="button"
                onClick={() => setFlipped((prev) => !prev)}
                aria-pressed={flipped}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-surface-container)]"
                style={{
                    backgroundColor: 'var(--md-surface-container-lowest)',
                    borderColor: 'var(--md-outline)',
                    color: 'var(--md-on-surface)',
                }}
            >
                {flipped ? 'Lihat Depan Kartu' : 'Balik Kartu'}
            </button>
        </div>
    );
}

export default function HeroCanvas3D({ theme, owner }) {
    const containerRef = useRef(null);
    const controlsRef = useRef(null);
    const [fallbackMode, setFallbackMode] = useState(false);
    const [isFlipped, setIsFlipped] = useState(false);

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
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            });
        } catch {
            setFallbackMode(true);
            return undefined;
        }

        const width = container.clientWidth || 380;
        const height = container.clientHeight || 480;
        const aspect = width / Math.max(1, height);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = theme === 'dark' ? 1.08 : 1.02;

        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 50);
        camera.position.set(0, 0.25, aspect < 0.72 ? 5.6 / aspect : 7.6);
        camera.lookAt(0, 0.05, 0);

        const hemiLight = new THREE.HemisphereLight(
            0xffffff,
            theme === 'dark' ? 0x161b1a : 0xd9d5ca,
            theme === 'dark' ? 1.15 : 1.35,
        );
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, theme === 'dark' ? 1.5 : 1.35);
        keyLight.position.set(4, 6, 7);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x5bd3c7, theme === 'dark' ? 1.1 : 0.65);
        rimLight.position.set(-5, 2, -4);
        scene.add(rimLight);

        // Card textures.
        const frontCanvas = document.createElement('canvas');
        frontCanvas.width = 1024;
        frontCanvas.height = 1536;
        const frontCtx = frontCanvas.getContext('2d');
        paintFrontCard(frontCtx, frontCanvas, owner, null);

        const frontTexture = new THREE.CanvasTexture(frontCanvas);
        frontTexture.colorSpace = THREE.SRGBColorSpace;
        frontTexture.anisotropy = maxAnisotropy;

        let portraitImg = null;
        if (owner?.avatar_url) {
            portraitImg = new Image();
            portraitImg.crossOrigin = 'anonymous';
            portraitImg.onload = () => {
                paintFrontCard(frontCtx, frontCanvas, owner, portraitImg);
                frontTexture.needsUpdate = true;
                controlsRef.current?.wake();
            };
            portraitImg.src = owner.avatar_url;
        }

        const backCanvas = document.createElement('canvas');
        backCanvas.width = 1024;
        backCanvas.height = 1536;
        const backCtx = backCanvas.getContext('2d');
        paintBackCard(backCtx, backCanvas, owner);

        const backTexture = new THREE.CanvasTexture(backCanvas);
        backTexture.colorSpace = THREE.SRGBColorSpace;
        backTexture.anisotropy = maxAnisotropy;

        const lanyardTexture = createLanyardTexture(maxAnisotropy);

        // Card 3D assembly.
        const cardGroup = new THREE.Group();
        scene.add(cardGroup);

        const bodyShape = createRoundedShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
        const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
            depth: CARD_DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.008,
            bevelSize: 0.008,
            bevelSegments: 3,
            curveSegments: 16,
        });
        bodyGeo.translate(0, 0, -CARD_DEPTH / 2);

        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x1b2120,
            roughness: 0.45,
            metalness: 0.25,
        });
        const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
        cardGroup.add(bodyMesh);

        const faceW = CARD_WIDTH - 0.014;
        const faceH = CARD_HEIGHT - 0.014;
        const faceShape = createRoundedShape(faceW, faceH, CARD_RADIUS - 0.006);

        const frontGeo = new THREE.ShapeGeometry(faceShape, 16);
        normalizePlaneUVs(frontGeo, faceW, faceH);
        const frontMat = new THREE.MeshPhysicalMaterial({
            map: frontTexture,
            roughness: 0.24,
            metalness: 0.03,
            clearcoat: 1.0,
            clearcoatRoughness: 0.14,
        });
        const frontMesh = new THREE.Mesh(frontGeo, frontMat);
        frontMesh.position.z = CARD_DEPTH / 2 + 0.009;
        cardGroup.add(frontMesh);

        const backGeo = new THREE.ShapeGeometry(faceShape, 16);
        normalizePlaneUVs(backGeo, faceW, faceH);
        const backMat = new THREE.MeshPhysicalMaterial({
            map: backTexture,
            roughness: 0.28,
            metalness: 0.04,
            clearcoat: 0.85,
            clearcoatRoughness: 0.18,
        });
        const backMesh = new THREE.Mesh(backGeo, backMat);
        backMesh.position.z = -(CARD_DEPTH / 2 + 0.009);
        backMesh.rotation.y = Math.PI;
        cardGroup.add(backMesh);

        // Metal clasp hardware attaching strap to top slot of badge.
        const metalMat = new THREE.MeshStandardMaterial({
            color: 0xd5dbd9,
            metalness: 0.88,
            roughness: 0.22,
        });

        const collarGeo = new THREE.BoxGeometry(0.46, 0.15, 0.11);
        const collarMesh = new THREE.Mesh(collarGeo, metalMat);
        collarMesh.position.set(0, CARD_HEIGHT / 2 + 0.02, 0);
        cardGroup.add(collarMesh);

        const ringGeo = new THREE.TorusGeometry(0.11, 0.026, 12, 24);
        const ringMesh = new THREE.Mesh(ringGeo, metalMat);
        ringMesh.position.set(0, CARD_HEIGHT / 2 + 0.17, 0);
        cardGroup.add(ringMesh);

        const clampGeo = new THREE.BoxGeometry(0.40, 0.11, 0.05);
        const clampMesh = new THREE.Mesh(clampGeo, metalMat);
        clampMesh.position.set(0, CARD_HEIGHT / 2 + 0.29, 0);
        cardGroup.add(clampMesh);

        const localClaspAnchor = new THREE.Vector3(0, CARD_HEIGHT / 2 + 0.33, 0);

        // Dynamic Verlet ribbon mesh for the lanyard strap.
        const ribbonGeo = new THREE.BufferGeometry();
        const vertexCount = (ROPE_SEGMENTS + 1) * 2;
        const ribbonPositions = new Float32Array(vertexCount * 3);
        const ribbonNormals = new Float32Array(vertexCount * 3);
        const ribbonUvs = new Float32Array(vertexCount * 2);
        const ribbonIndices = [];

        for (let i = 0; i <= ROPE_SEGMENTS; i++) {
            const v = i / ROPE_SEGMENTS;
            ribbonUvs[i * 4] = 0;
            ribbonUvs[i * 4 + 1] = 1 - v;
            ribbonUvs[i * 4 + 2] = 1;
            ribbonUvs[i * 4 + 3] = 1 - v;

            ribbonNormals[i * 6 + 2] = 1;
            ribbonNormals[i * 6 + 5] = 1;
        }

        for (let i = 0; i < ROPE_SEGMENTS; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;
            ribbonIndices.push(a, b, c, b, d, c);
        }

        ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPositions, 3));
        ribbonGeo.setAttribute('normal', new THREE.BufferAttribute(ribbonNormals, 3));
        ribbonGeo.setAttribute('uv', new THREE.BufferAttribute(ribbonUvs, 2));
        ribbonGeo.setIndex(ribbonIndices);

        const ribbonMat = new THREE.MeshStandardMaterial({
            map: lanyardTexture,
            roughness: 0.85,
            metalness: 0.05,
            side: THREE.DoubleSide,
        });
        const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
        ribbonMesh.frustumCulled = false;
        scene.add(ribbonMesh);

        // Physics state with natural initial drop-in swing.
        const cardPos = new THREE.Vector3(0.45, 0.35, 0);
        const cardVel = new THREE.Vector3(-0.9, -0.5, 0);
        let rotX = 0.08;
        let rotY = -0.38;
        let rotZ = -0.18;
        let velRotY = 1.4;
        let targetFlipY = 0;

        const nodes = [];
        const prevNodes = [];
        for (let i = 0; i < ROPE_NODES; i++) {
            const t = i / (ROPE_NODES - 1);
            const p = new THREE.Vector3().lerpVectors(ANCHOR_POS, REST_CENTER, t);
            nodes.push(p.clone());
            prevNodes.push(p.clone());
        }

        const claspWorld = new THREE.Vector3();
        const cardXAxis = new THREE.Vector3();
        const tangentVec = new THREE.Vector3();
        const sideVec = new THREE.Vector3();
        const worldRight = new THREE.Vector3(1, 0, 0);
        const defaultZ = new THREE.Vector3(0, 0, 1);

        let isDragging = false;
        let activePointerId = null;
        let isHovered = false;
        let isSleeping = false;
        let inViewport = true;
        let animationFrameId = null;

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();
        const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const dragTarget = new THREE.Vector3();
        const dragOffset = new THREE.Vector3();
        const hitTargets = [bodyMesh, frontMesh, backMesh, collarMesh];

        const updatePointerNdc = (clientX, clientY) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
            pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        };

        const wakePhysics = () => {
            isSleeping = false;
            if (inViewport && animationFrameId === null) {
                lastTime = performance.now();
                animate(lastTime);
            }
        };

        controlsRef.current = {
            wake: wakePhysics,
            swing: () => {
                const dir = cardPos.x >= 0 ? -1 : 1;
                cardVel.x += dir * 3.8;
                cardVel.y += 1.1;
                velRotY += dir * 4.5;
                wakePhysics();
            },
            toggleFlip: () => {
                targetFlipY = targetFlipY === 0 ? Math.PI : 0;
                setIsFlipped(targetFlipY !== 0);
                velRotY += (targetFlipY === 0 ? -1 : 1) * 1.2;
                wakePhysics();
            },
        };

        const onPointerDown = (event) => {
            updatePointerNdc(event.clientX, event.clientY);
            raycaster.setFromCamera(pointerNdc, camera);
            const hits = raycaster.intersectObjects(hitTargets, false);
            if (hits.length === 0) {
                return;
            }

            event.preventDefault();
            isDragging = true;
            activePointerId = event.pointerId;
            renderer.domElement.style.cursor = 'grabbing';

            try {
                renderer.domElement.setPointerCapture(event.pointerId);
            } catch {
                // Pointer capture may fail for synthetic pointer events.
            }

            if (raycaster.ray.intersectPlane(dragPlane, dragTarget)) {
                dragOffset.copy(cardPos).sub(dragTarget);
            }
            wakePhysics();
        };

        const onPointerMove = (event) => {
            updatePointerNdc(event.clientX, event.clientY);
            raycaster.setFromCamera(pointerNdc, camera);

            if (!isDragging) {
                const hits = raycaster.intersectObjects(hitTargets, false);
                const overCard = hits.length > 0;
                if (overCard !== isHovered) {
                    isHovered = overCard;
                    renderer.domElement.style.cursor = overCard ? 'grab' : 'default';
                }
                return;
            }

            if (event.pointerId !== activePointerId) {
                return;
            }

            if (raycaster.ray.intersectPlane(dragPlane, dragTarget)) {
                const nextPos = dragTarget.clone().add(dragOffset);
                nextPos.x = THREE.MathUtils.clamp(nextPos.x, -1.9, 1.9);
                nextPos.y = THREE.MathUtils.clamp(nextPos.y, -1.45, 1.05);
                cardVel.copy(nextPos).sub(cardPos).multiplyScalar(28);
                velRotY += THREE.MathUtils.clamp(cardVel.x * 0.14, -0.45, 0.45);
                cardPos.copy(nextPos);
            }
        };

        const endDrag = (event) => {
            if (!isDragging || event.pointerId !== activePointerId) {
                return;
            }
            isDragging = false;
            activePointerId = null;
            renderer.domElement.style.cursor = isHovered ? 'grab' : 'default';
            try {
                if (renderer.domElement.hasPointerCapture(event.pointerId)) {
                    renderer.domElement.releasePointerCapture(event.pointerId);
                }
            } catch {
                // Ignore release errors when pointer was canceled.
            }
            wakePhysics();
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);

        const onResize = () => {
            if (!container) {
                return;
            }
            const w = container.clientWidth || 380;
            const h = container.clientHeight || 480;
            const nextAspect = w / Math.max(1, h);
            camera.aspect = nextAspect;
            camera.position.z = nextAspect < 0.72 ? 5.6 / nextAspect : 7.6;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize, { passive: true });

        const maxAnchorDistance = ANCHOR_POS.distanceTo(
            new THREE.Vector3(REST_CENTER.x, REST_CENTER.y + localClaspAnchor.y, REST_CENTER.z),
        ) + 0.12;
        const segmentLength = maxAnchorDistance / (ROPE_NODES - 1);

        let lastTime = performance.now();

        const stepPhysics = (dt) => {
            if (!isDragging) {
                const springK = 14.5;
                const springY = 22.0;
                const ax = -springK * (cardPos.x - REST_CENTER.x);
                const ay = -springY * (cardPos.y - REST_CENTER.y);
                const az = -16.0 * (cardPos.z - REST_CENTER.z);

                cardVel.x = (cardVel.x + ax * dt) * Math.exp(-2.6 * dt);
                cardVel.y = (cardVel.y + ay * dt) * Math.exp(-3.4 * dt);
                cardVel.z = (cardVel.z + az * dt) * Math.exp(-3.2 * dt);

                cardPos.addScaledVector(cardVel, dt);
            }

            // Constrain card clasp to maximum lanyard tether length.
            const estClaspY = cardPos.y + localClaspAnchor.y;
            const dx = cardPos.x - ANCHOR_POS.x;
            const dy = estClaspY - ANCHOR_POS.y;
            const dz = cardPos.z - ANCHOR_POS.z;
            const dist = Math.hypot(dx, dy, dz);
            if (dist > maxAnchorDistance && dist > 0.0001) {
                const scale = maxAnchorDistance / dist;
                cardPos.x = ANCHOR_POS.x + dx * scale;
                cardPos.y = ANCHOR_POS.y + dy * scale - localClaspAnchor.y;
                cardPos.z = ANCHOR_POS.z + dz * scale;
            }

            // Tilt and rotational spring coupled to velocity and flip target.
            const targetRotZ = THREE.MathUtils.clamp(-(cardPos.x - REST_CENTER.x) * 0.24 - cardVel.x * 0.045, -0.52, 0.52);
            const targetRotX = THREE.MathUtils.clamp((cardPos.y - REST_CENTER.y) * 0.12 + cardVel.y * 0.03, -0.35, 0.35);

            rotZ += (targetRotZ - rotZ) * Math.min(1, dt * 11);
            rotX += (targetRotX - rotX) * Math.min(1, dt * 11);

            const rotYDiff = targetFlipY - rotY;
            velRotY = (velRotY + rotYDiff * 24 * dt) * Math.exp(-3.6 * dt);
            rotY += velRotY * dt;

            cardGroup.position.copy(cardPos);
            cardGroup.rotation.set(rotX, rotY, rotZ);
            cardGroup.updateMatrixWorld();

            claspWorld.copy(localClaspAnchor).applyMatrix4(cardGroup.matrixWorld);

            // Verlet integration for intermediate strap points.
            for (let i = 1; i < ROPE_NODES - 1; i++) {
                const curr = nodes[i];
                const prev = prevNodes[i];
                const vx = (curr.x - prev.x) * 0.90;
                const vy = (curr.y - prev.y) * 0.90;
                const vz = (curr.z - prev.z) * 0.90;
                prev.copy(curr);
                curr.x += vx;
                curr.y += vy - 4.5 * dt * dt;
                curr.z += vz;
            }

            nodes[0].copy(ANCHOR_POS);
            nodes[ROPE_NODES - 1].copy(claspWorld);

            for (let iter = 0; iter < 6; iter++) {
                nodes[0].copy(ANCHOR_POS);
                nodes[ROPE_NODES - 1].copy(claspWorld);
                for (let i = 0; i < ROPE_NODES - 1; i++) {
                    const p1 = nodes[i];
                    const p2 = nodes[i + 1];
                    const diffX = p2.x - p1.x;
                    const diffY = p2.y - p1.y;
                    const diffZ = p2.z - p1.z;
                    const d = Math.hypot(diffX, diffY, diffZ) || 0.0001;
                    const err = (d - segmentLength) / d;
                    if (i === 0) {
                        p2.x -= diffX * err;
                        p2.y -= diffY * err;
                        p2.z -= diffZ * err;
                    } else if (i + 1 === ROPE_NODES - 1) {
                        p1.x += diffX * err;
                        p1.y += diffY * err;
                        p1.z += diffZ * err;
                    } else {
                        p1.x += diffX * err * 0.5;
                        p1.y += diffY * err * 0.5;
                        p1.z += diffZ * err * 0.5;
                        p2.x -= diffX * err * 0.5;
                        p2.y -= diffY * err * 0.5;
                        p2.z -= diffZ * err * 0.5;
                    }
                }
            }

            // Rebuild ribbon strip vertices along Catmull-Rom curve.
            const curve = new THREE.CatmullRomCurve3(nodes);
            const curvePoints = curve.getPoints(ROPE_SEGMENTS);
            cardXAxis.set(1, 0, 0).applyEuler(cardGroup.rotation).normalize();

            const posAttr = ribbonGeo.attributes.position;
            const normAttr = ribbonGeo.attributes.normal;

            for (let i = 0; i <= ROPE_SEGMENTS; i++) {
                const t = i / ROPE_SEGMENTS;
                const pt = curvePoints[i];
                if (i < ROPE_SEGMENTS) {
                    tangentVec.copy(curvePoints[i + 1]).sub(pt).normalize();
                } else {
                    tangentVec.copy(pt).sub(curvePoints[i - 1]).normalize();
                }

                // Blend strap axis smoothly from fixed top anchor into card's current orientation.
                sideVec.lerpVectors(worldRight, cardXAxis, t * t);
                sideVec.addScaledVector(tangentVec, -sideVec.dot(tangentVec));
                if (sideVec.lengthSq() < 0.001) {
                    sideVec.set(1, 0, 0);
                } else {
                    sideVec.normalize();
                }

                const halfW = STRAP_WIDTH * 0.5;
                posAttr.setXYZ(i * 2, pt.x - sideVec.x * halfW, pt.y - sideVec.y * halfW, pt.z - sideVec.z * halfW);
                posAttr.setXYZ(i * 2 + 1, pt.x + sideVec.x * halfW, pt.y + sideVec.y * halfW, pt.z + sideVec.z * halfW);

                const normalVec = new THREE.Vector3().crossVectors(sideVec, tangentVec).normalize();
                if (normalVec.lengthSq() < 0.001) {
                    normalVec.copy(defaultZ);
                }
                normAttr.setXYZ(i * 2, normalVec.x, normalVec.y, normalVec.z);
                normAttr.setXYZ(i * 2 + 1, normalVec.x, normalVec.y, normalVec.z);
            }

            posAttr.needsUpdate = true;
            normAttr.needsUpdate = true;

            const energy =
                Math.abs(cardVel.x) +
                Math.abs(cardVel.y) +
                Math.abs(velRotY) +
                Math.abs(cardPos.x - REST_CENTER.x) +
                Math.abs(cardPos.y - REST_CENTER.y) +
                Math.abs(targetFlipY - rotY);

            if (!isDragging && energy < 0.004) {
                isSleeping = true;
            }
        };

        const animate = (now) => {
            if (!inViewport) {
                animationFrameId = null;
                return;
            }

            const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
            lastTime = now;

            if (!isSleeping) {
                stepPhysics(dt);
                renderer.render(scene, camera);
                animationFrameId = requestAnimationFrame(animate);
            } else {
                renderer.render(scene, camera);
                animationFrameId = null;
            }
        };

        let observer;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                (entries) => {
                    inViewport = entries[0]?.isIntersecting ?? true;
                    if (inViewport && animationFrameId === null && !isSleeping) {
                        lastTime = performance.now();
                        animate(lastTime);
                    }
                },
                { threshold: 0.05 },
            );
            observer.observe(container);
        }

        stepPhysics(0.016);
        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);

        return () => {
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
            }
            observer?.disconnect();
            renderer.domElement.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', endDrag);
            window.removeEventListener('pointercancel', endDrag);
            window.removeEventListener('resize', onResize);

            bodyGeo.dispose();
            bodyMat.dispose();
            frontGeo.dispose();
            frontMat.dispose();
            backGeo.dispose();
            backMat.dispose();
            collarGeo.dispose();
            ringGeo.dispose();
            clampGeo.dispose();
            metalMat.dispose();
            ribbonGeo.dispose();
            ribbonMat.dispose();
            frontTexture.dispose();
            backTexture.dispose();
            lanyardTexture.dispose();
            renderer.dispose();

            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [theme, owner]);

    const handleSwing = useCallback(() => {
        controlsRef.current?.swing();
    }, []);

    const handleFlip = useCallback(() => {
        controlsRef.current?.toggleFlip();
    }, []);

    if (fallbackMode) {
        return <StaticIdCardFallback owner={owner} />;
    }

    return (
        <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center">
            <div
                ref={containerRef}
                style={{ touchAction: 'pan-y' }}
                className="h-[350px] w-full sm:h-[410px] lg:h-[440px]"
                role="img"
                aria-label={`Kartu identitas pengembang 3D interaktif milik ${owner?.name || 'Surya Subekti'} yang tergantung pada tali lanyard dan dapat ditarik atau dibalik`}
            />

            <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button
                    type="button"
                    onClick={handleSwing}
                    className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-xs font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-95"
                    style={{
                        backgroundColor: 'var(--md-surface-container-low)',
                        borderColor: 'var(--md-outline-variant)',
                        color: 'var(--md-on-surface)',
                    }}
                >
                    Ayunkan Kartu
                </button>
                <button
                    type="button"
                    onClick={handleFlip}
                    aria-pressed={isFlipped}
                    className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-4 text-xs font-semibold transition-colors hover:bg-[var(--md-surface-container)] active:scale-95"
                    style={{
                        borderColor: 'var(--md-outline-variant)',
                        backgroundColor: isFlipped ? 'var(--md-primary-container)' : 'var(--md-surface-container-low)',
                        color: isFlipped ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                    }}
                >
                    {isFlipped ? 'Sisi Depan' : 'Balik Kartu'}
                </button>
            </div>
        </div>
    );
}
