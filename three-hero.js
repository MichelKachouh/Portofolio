import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// A calm network of connected points that turns slowly and follows the pointer.
const canvas = document.getElementById('hero-scene');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas) initHeroScene(canvas);

function initHeroScene(canvas) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    const accent = new THREE.Color();
    const syncColor = () => accent.set(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b3122f');
    syncColor();
    const group = new THREE.Group();
    scene.add(group);

    // Points spread evenly over a sphere (Fibonacci spiral), each pushed in or out a little.
    const count = 72;
    const points = [];
    for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const ring = Math.sqrt(1 - y * y);
        const theta = i * Math.PI * (3 - Math.sqrt(5));
        const radius = 2.4 + Math.sin(i * 12.9898) * 0.35;
        points.push(new THREE.Vector3(Math.cos(theta) * ring * radius, y * radius, Math.sin(theta) * ring * radius));
    }

    const linePositions = [];
    for (let a = 0; a < count; a++) {
        for (let b = a + 1; b < count; b++) {
            if (points[a].distanceTo(points[b]) < 1.45) linePositions.push(...points[a].toArray(), ...points[b].toArray());
        }
    }
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.3 });
    group.add(new THREE.LineSegments(lineGeometry, lineMaterial));

    const dotGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const dotMaterial = new THREE.PointsMaterial({ color: accent, size: 0.13, sizeAttenuation: true, transparent: true, opacity: 0.95 });
    group.add(new THREE.Points(dotGeometry, dotMaterial));

    // A small solid core so the shape has a centre of gravity.
    const coreGeometry = new THREE.IcosahedronGeometry(0.55, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.5 });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    // A thin orbit ring around the network with one small body travelling along it.
    const ringCurve = new THREE.EllipseCurve(0, 0, 3.7, 1.5, 0, Math.PI * 2);
    const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringCurve.getPoints(160));
    const ringMaterial = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.55 });
    const ring = new THREE.LineLoop(ringGeometry, ringMaterial);
    ring.rotation.set(1.15, 0.2, 0.45);
    scene.add(ring);
    const moonGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const moonMaterial = new THREE.MeshBasicMaterial({ color: accent });
    const moon = new THREE.Mesh(moonGeometry, moonMaterial);
    ring.add(moon);
    const placeMoon = (angle) => moon.position.set(Math.cos(angle) * 3.7, Math.sin(angle) * 1.5, 0);
    placeMoon(0.8);

    window.addEventListener('themechange', () => {
        syncColor();
        [lineMaterial, dotMaterial, coreMaterial, ringMaterial, moonMaterial].forEach((m) => m.color.copy(accent));
        if (reduceMotion) renderer.render(scene, camera);
    });

    let targetX = 0;
    let targetY = 0;
    if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('pointermove', (event) => {
            targetX = (event.clientX / window.innerWidth - 0.5) * 2;
            targetY = (event.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    function resize() {
        const { clientWidth, clientHeight } = canvas;
        if (!clientWidth || !clientHeight) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = clientWidth / clientHeight;
        // Keep the whole network in view on wide and tall frames.
        camera.position.z = camera.aspect < 1 ? 8 / camera.aspect : 8;
        camera.updateProjectionMatrix();
        if (reduceMotion) renderer.render(scene, camera);
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    if (reduceMotion) {
        group.rotation.set(0.35, 0.6, 0);
        renderer.render(scene, camera);
        return;
    }

    let running = true;
    document.addEventListener('visibilitychange', () => {
        running = document.visibilityState === 'visible';
        if (running) animate();
    });

    let spin = 0;
    let moonAngle = 0.8;
    let tiltX = 0;
    let tiltY = 0;
    let frameId = null;
    function animate() {
        if (!running) return;
        frameId = requestAnimationFrame(animate);
        spin += 0.0025;
        core.rotation.y -= 0.006;
        moonAngle += 0.012;
        placeMoon(moonAngle);
        tiltY += (targetX * 0.4 - tiltY) * 0.04;
        tiltX += (targetY * 0.3 - tiltX) * 0.04;
        group.rotation.y = spin + tiltY;
        group.rotation.x = 0.3 + tiltX;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('beforeunload', () => {
        if (frameId) cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        lineGeometry.dispose();
        lineMaterial.dispose();
        dotGeometry.dispose();
        dotMaterial.dispose();
        coreGeometry.dispose();
        coreMaterial.dispose();
        ringGeometry.dispose();
        ringMaterial.dispose();
        moonGeometry.dispose();
        moonMaterial.dispose();
        renderer.dispose();
    });
}
