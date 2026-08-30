import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('hero-scene');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmallViewport = window.matchMedia('(max-width: 850px)').matches;

if (canvas && !prefersReducedMotion && !isSmallViewport) {
    initHeroScene(canvas);
}

function initHeroScene(canvas) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        return;
    }

    document.querySelector('.hero')?.classList.add('has-3d-scene');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    function currentAccent() {
        return getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#8b101f';
    }

    const group = new THREE.Group();
    scene.add(group);

    const geometry = new THREE.IcosahedronGeometry(2, 1);
    const material = new THREE.MeshBasicMaterial({
        color: currentAccent(),
        wireframe: true,
        transparent: true,
        opacity: 0.32
    });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);

    const coreGeometry = new THREE.IcosahedronGeometry(0.9, 0);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: currentAccent(),
        wireframe: true,
        transparent: true,
        opacity: 0.18
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    function syncColor() {
        const color = new THREE.Color(currentAccent());
        material.color.copy(color);
        coreMaterial.color.copy(color);
    }

    const themeToggle = document.getElementById('dark-light-toggle');
    themeToggle?.addEventListener('click', () => requestAnimationFrame(syncColor));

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
        renderer.setSize(clientWidth, clientHeight, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let running = true;
    document.addEventListener('visibilitychange', () => {
        running = document.visibilityState === 'visible';
        if (running) animate();
    });

    let spinY = 0;
    let spinX = 0;
    let tiltX = 0;
    let tiltY = 0;

    let frameId = null;
    function animate() {
        if (!running) return;
        frameId = requestAnimationFrame(animate);

        spinY += 0.0028;
        spinX += 0.0012;
        core.rotation.y -= 0.004;

        tiltY += (targetX * 0.35 - tiltY) * 0.04;
        tiltX += (-targetY * 0.25 - tiltX) * 0.04;

        group.rotation.y = spinY + tiltY;
        group.rotation.x = spinX + tiltX;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('beforeunload', () => {
        if (frameId) cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        geometry.dispose();
        coreGeometry.dispose();
        material.dispose();
        coreMaterial.dispose();
        renderer.dispose();
    });
}
