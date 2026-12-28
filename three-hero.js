import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// A living system behind the page: scrolling flies through it, each project lights up
// its own cluster, and bugs crawl the connections until they are caught.
const canvas = document.getElementById('hero-scene');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas) init(canvas);

function init(canvas) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    const small = window.innerWidth < 700;
    const depth = 70;

    const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const accent = new THREE.Color();
    const fog = new THREE.Fog(0x000000, 6, 24);
    scene.fog = fog;
    const tinted = [];
    const material = (Type, options) => {
        const made = new Type({ transparent: true, ...options });
        tinted.push(made);
        return made;
    };

    const random = (min, max) => min + Math.random() * (max - min);

    // Points joined to their near neighbours. Returns the group and its connections.
    function network(points, reach, size, opacity) {
        const edges = [];
        const positions = [];
        for (let a = 0; a < points.length; a++) {
            for (let b = a + 1; b < points.length; b++) {
                if (points[a].distanceTo(points[b]) < reach) {
                    edges.push([points[a], points[b]]);
                    positions.push(...points[a].toArray(), ...points[b].toArray());
                }
            }
        }
        const lines = new THREE.BufferGeometry();
        lines.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const group = new THREE.Group();
        group.add(
            new THREE.LineSegments(lines, material(THREE.LineBasicMaterial, { opacity: opacity * 0.4 })),
            new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), material(THREE.PointsMaterial, { size, opacity })),
        );
        scene.add(group);
        return { group, edges };
    }

    const sphere = (count, radius) => Array.from({ length: count }, (_, i) => {
        const y = 1 - (i / (count - 1)) * 2;
        const ring = Math.sqrt(1 - y * y);
        const theta = i * Math.PI * (3 - Math.sqrt(5));
        return new THREE.Vector3(Math.cos(theta) * ring, y, Math.sin(theta) * ring).multiplyScalar(radius + Math.sin(i * 12.9898) * radius * 0.14);
    });

    // The first screen: the round network with its core and orbit.
    const hub = network(sphere(72, 2.4), 1.45, 0.11, 0.95);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), material(THREE.MeshBasicMaterial, { wireframe: true, opacity: 0.6 }));
    hub.group.add(core);
    const orbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, 3.7, 1.5, 0, Math.PI * 2).getPoints(160)),
        material(THREE.LineBasicMaterial, { opacity: 0.5 }),
    );
    orbit.rotation.set(1.15, 0.2, 0.45);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), material(THREE.MeshBasicMaterial, {}));
    orbit.add(moon);
    hub.group.add(orbit);

    // The rest of the system: a long tunnel around the flight path.
    const tunnel = network(Array.from({ length: small ? 260 : 520 }, () => {
        const angle = random(0, Math.PI * 2);
        const radius = random(3.2, 9);
        return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.7, random(-depth, 2));
    }), 2.6, 0.08, 0.7);

    // One cluster per project.
    const cases = [...document.querySelectorAll('.case')];
    const clusters = cases.map((element) => ({ element, ...network(sphere(34, 1.5), 1.1, 0.12, 0.25) }));

    // Signals travelling along the connections.
    const signals = Array.from({ length: small ? 30 : 70 }, () => ({ edge: tunnel.edges[Math.floor(random(0, tunnel.edges.length))], t: Math.random(), speed: random(0.3, 1) }));
    const signalGeometry = new THREE.BufferGeometry();
    signalGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(signals.length * 3), 3));
    const signalPoints = new THREE.Points(signalGeometry, new THREE.PointsMaterial({ size: 0.14, transparent: true }));
    signalPoints.frustumCulled = false;
    scene.add(signalPoints);

    // Bugs: amber while loose, green once caught.
    const bugShape = new THREE.OctahedronGeometry(0.11);
    const haloShape = new THREE.RingGeometry(0.2, 0.22, 32);
    const bugs = Array.from({ length: reduceMotion ? 0 : small ? 2 : 3 }, () => {
        const paint = new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, side: THREE.DoubleSide, fog: false });
        const mesh = new THREE.Mesh(bugShape, paint);
        const halo = new THREE.Mesh(haloShape, paint);
        mesh.add(halo);
        scene.add(mesh);
        return { mesh, halo, paint, home: new THREE.Vector3(), phase: random(0, 9), caughtAt: 0 };
    });
    // Puts a bug somewhere on screen, a little way ahead of the camera.
    function release(bug) {
        const ahead = random(8, 13);
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * ahead;
        const side = camera.aspect > 1.2 ? random(0.25, 0.85) : random(-0.8, 0.8);
        bug.home.set(camera.position.x + side * half * camera.aspect, camera.position.y + random(-0.7, 0.7) * half, camera.position.z - ahead);
        bug.caughtAt = 0;
        bug.paint.color.set(0xffb020);
        bug.paint.opacity = 1;
    }

    const counter = document.querySelector('.caught');
    let caught = 0;
    function fix(bug, now, byVisitor) {
        bug.caughtAt = now;
        bug.paint.color.set(0x5fd394);
        if (!byVisitor || !counter) return;
        caught += 1;
        counter.hidden = false;
        counter.querySelector('strong').textContent = caught;
        counter.classList.remove('pop');
        void counter.offsetWidth;
        counter.classList.add('pop');
    }

    const screen = new THREE.Vector3();
    window.addEventListener('pointerdown', (event) => {
        if (event.target.closest('a, button, input, textarea, label')) return;
        bugs.forEach((bug) => {
            if (bug.caughtAt) return;
            screen.copy(bug.mesh.position).project(camera);
            const x = (screen.x + 1) / 2 * window.innerWidth;
            const y = (1 - screen.y) / 2 * window.innerHeight;
            if (screen.z < 1 && Math.hypot(x - event.clientX, y - event.clientY) < 44) fix(bug, performance.now(), true);
        });
    });

    function theme() {
        accent.set(css('--accent') || '#ff4d6a');
        fog.color.set(css('--bg') || '#0a0809');
        tinted.forEach((m) => m.color.copy(accent));
        signalPoints.material.color.set(css('--ink') || '#f6eeef');
    }

    // Where the camera is when the page is scrolled so far.
    const flight = () => window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const cameraZ = (progress) => 9 - progress * (depth - 14);

    function layout() {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        const wide = camera.aspect > 1.1;
        hub.group.position.set(wide ? 3.6 : 1.6, wide ? 0 : -0.5, wide ? 0 : -3);
        const range = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        clusters.forEach((cluster, i) => {
            const box = cluster.element.getBoundingClientRect();
            const progress = (box.top + window.scrollY + box.height / 2 - window.innerHeight / 2) / range;
            const side = i % 2 ? -1 : 1;
            const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 8 * camera.aspect;
            cluster.group.position.set(side * halfWidth * (wide ? 0.72 : 0.5), wide ? 0.2 : 1.8, cameraZ(progress) - 8);
        });
    }

    const pointer = { x: 0, y: 0 };
    window.addEventListener('pointermove', (event) => {
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    let last = performance.now();
    let clock = 0;
    let z = cameraZ(flight());
    let nextSweep = 6;

    function render(now) {
        const step = Math.min((now - last) / 1000, 0.05);
        last = now;
        const paused = document.body.classList.contains('paused');
        if (!paused) clock += step;

        z += (cameraZ(flight()) - z) * (reduceMotion ? 1 : 0.07);
        camera.position.set(pointer.x * 1.4, -pointer.y * 0.9, z);
        camera.lookAt(pointer.x * 0.3, 0, z - 10);

        hub.group.rotation.set(0.3 + pointer.y * 0.3, clock * 0.15 + pointer.x * 0.4, 0);
        core.rotation.y = -clock * 0.4;
        moon.position.set(Math.cos(clock * 0.7) * 3.7, Math.sin(clock * 0.7) * 1.5, 0);
        tunnel.group.rotation.z = Math.sin(clock * 0.05) * 0.15;

        clusters.forEach((cluster) => {
            const box = cluster.element.getBoundingClientRect();
            const live = box.top < window.innerHeight * 0.65 && box.bottom > window.innerHeight * 0.35;
            const [lines, dots] = cluster.group.children;
            dots.material.opacity += ((live ? 1 : 0.2) - dots.material.opacity) * 0.08;
            lines.material.opacity = dots.material.opacity * 0.5;
            cluster.group.rotation.y += (live ? 0.9 : 0.15) * (paused ? 0 : step);
            const scale = cluster.group.scale.x + ((live ? 1.25 : 0.8) - cluster.group.scale.x) * 0.06;
            cluster.group.scale.setScalar(scale);
        });

        const at = signalGeometry.attributes.position;
        const spot = new THREE.Vector3();
        signals.forEach((signal, i) => {
            if (!paused) signal.t += step * signal.speed;
            if (signal.t > 1) {
                signal.t = 0;
                signal.edge = tunnel.edges[Math.floor(random(0, tunnel.edges.length))];
            }
            spot.lerpVectors(signal.edge[0], signal.edge[1], signal.t).applyEuler(tunnel.group.rotation);
            at.setXYZ(i, spot.x, spot.y, spot.z);
        });
        at.needsUpdate = true;

        // Every few seconds one gets caught without any help.
        if (clock > nextSweep) {
            nextSweep = clock + random(3, 6);
            const loose = bugs.find((bug) => !bug.caughtAt);
            if (loose) fix(loose, now, false);
        }
        bugs.forEach((bug) => {
            const behind = bug.home.z > camera.position.z - 6 || bug.home.z < camera.position.z - 17;
            if (behind || (bug.caughtAt && now - bug.caughtAt > 1400)) release(bug);
            const t = clock * 1.6 + bug.phase;
            const jitter = bug.caughtAt ? 0 : 1;
            bug.mesh.position.set(bug.home.x + Math.sin(t * 2.3) * 0.25 * jitter, bug.home.y + Math.cos(t * 3.1) * 0.2 * jitter, bug.home.z);
            bug.mesh.rotation.set(t, t * 1.3, 0);
            bug.halo.lookAt(camera.position);
            const since = bug.caughtAt ? (now - bug.caughtAt) / 1400 : 0;
            bug.halo.scale.setScalar(bug.caughtAt ? 1 + since * 2.2 : 1 + Math.sin(t * 4) * 0.18);
            bug.paint.opacity = 1 - since;
        });

        renderer.render(scene, camera);
    }

    theme();
    layout();
    new ResizeObserver(layout).observe(document.body);
    window.addEventListener('resize', layout);

    if (reduceMotion) {
        const still = () => render(performance.now());
        still();
        window.addEventListener('scroll', still, { passive: true });
        window.addEventListener('themechange', () => { theme(); still(); });
        return;
    }
    window.addEventListener('themechange', theme);
    renderer.setAnimationLoop(render);
}
