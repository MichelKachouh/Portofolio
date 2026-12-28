import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// A calm network of connected points behind the windows. It leans towards the pointer.
const canvas = document.getElementById('wallpaper');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { /* the flat background is enough */ }

if (renderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 14;
    const points = Array.from({ length: 130 }, () => new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10));
    const pairs = [];
    points.forEach((a, i) => points.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < 4) pairs.push(a, b); }));
    const dots = new THREE.PointsMaterial({ size: 0.11 });
    const lines = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.22 });
    const net = new THREE.Group();
    net.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), dots));
    net.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pairs), lines));
    scene.add(net);

    const pointer = new THREE.Vector2();
    const colour = () => {
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        dots.color.set(accent);
        lines.color.set(accent);
    };
    const draw = (time = 0) => {
        net.rotation.y += (Math.sin(time / 14000) * 0.18 + pointer.x * 0.12 - net.rotation.y) * 0.04;
        net.rotation.x += (-pointer.y * 0.08 - net.rotation.x) * 0.04;
        renderer.render(scene, camera);
    };
    const resize = () => {
        if (!canvas.clientWidth) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        draw();
    };
    colour();
    new ResizeObserver(resize).observe(canvas);
    window.addEventListener('themechange', () => { colour(); draw(); });
    if (!reduceMotion) {
        window.addEventListener('pointermove', (e) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), { passive: true });
        renderer.setAnimationLoop((time) => { if (canvas.clientWidth) draw(time); });
    }
}
