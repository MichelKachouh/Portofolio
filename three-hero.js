import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// The work itself, fanned out in space. Point at a screen to pull it forward, click to go to it.
const canvas = document.getElementById('hero-scene');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const work = ['culina', 'clausewise', 'open-pdf-studio', 'ultron', 'urban-trail'];

if (canvas) init(canvas);

function init(canvas) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        canvas.parentElement.hidden = true;
        return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const stack = new THREE.Group();
    scene.add(stack);

    const loader = new THREE.TextureLoader();
    const shape = new THREE.PlaneGeometry(3.2, 2);
    const screens = work.map((slug, i) => {
        const texture = loader.load(`assets/work/${slug}.webp`, () => wake());
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map: texture }));
        // Culina in front, each later project higher, further right and deeper.
        mesh.userData = { slug, home: new THREE.Vector3(-0.8 + i * 0.5, -0.9 + i * 0.45, 1.6 - i * 0.8) };
        mesh.position.copy(mesh.userData.home);
        if (!reduceMotion) mesh.position.add(new THREE.Vector3(4 + i, 0, -i));
        stack.add(mesh);
        return mesh;
    });
    stack.rotation.set(0.04, -0.34, 0);

    const pointer = new THREE.Vector2(9, 9);
    const ray = new THREE.Raycaster();
    let hovered;
    let frame;

    function draw() {
        frame = undefined;
        ray.setFromCamera(pointer, camera);
        hovered = ray.intersectObjects(screens)[0]?.object;
        const inside = pointer.x < 9;
        // Scrolling away spreads the screens out and swings them round.
        const room = window.innerWidth < 900 ? 0 : 1;
        const spread = reduceMotion ? 0 : room * Math.min(Math.max(window.scrollY / (window.innerHeight * 0.8), 0), 1);
        const turnY = -0.34 + spread * 0.8 + (inside ? pointer.x * 0.12 : 0);
        const turnX = 0.04 - (inside ? pointer.y * 0.08 : 0);
        let moving = Math.abs(turnY - stack.rotation.y) + Math.abs(turnX - stack.rotation.x);
        const ease = reduceMotion ? 1 : 0.08;
        stack.rotation.y += (turnY - stack.rotation.y) * ease;
        stack.rotation.x += (turnX - stack.rotation.x) * ease;
        screens.forEach((screen) => {
            const target = screen.userData.home.clone();
            const place = screens.indexOf(screen) - 2;
            target.x += place * spread * 1.3;
            target.z += spread * (2 - Math.abs(place)) * 0.6;
            if (screen === hovered) target.add(new THREE.Vector3(-0.35, 0.15, 0.7));
            moving += screen.position.distanceTo(target);
            screen.position.lerp(target, ease);
        });
        renderer.render(scene, camera);
        // Stops drawing once everything has settled.
        if (moving > 0.002) wake();
    }
    function wake() {
        frame ??= requestAnimationFrame(draw);
    }

    function aim(event) {
        const box = canvas.getBoundingClientRect();
        pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
        wake();
    }
    canvas.addEventListener('pointermove', aim);
    canvas.addEventListener('pointerleave', () => { pointer.set(9, 9); wake(); });
    canvas.addEventListener('click', (event) => {
        aim(event);
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(screens)[0]?.object;
        if (hit) show(document.getElementById(`work-${hit.userData.slug}`));
    });

    // Stacked cards move while stuck, so add up the ones above to find where one starts.
    function show(card) {
        const list = card.parentElement;
        let top = list.getBoundingClientRect().top + window.scrollY;
        for (let other = list.firstElementChild; other !== card; other = other.nextElementSibling) {
            top += other.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
        }
        window.scrollTo({ top: top - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    window.addEventListener('scroll', wake, { passive: true });

    new ResizeObserver(() => {
        const { clientWidth, clientHeight } = canvas;
        if (!clientWidth || !clientHeight) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = clientWidth / clientHeight;
        // Far enough back for the whole fan, whatever shape the frame is.
        camera.position.z = Math.max(9.2, 11 / camera.aspect);
        camera.updateProjectionMatrix();
        wake();
    }).observe(canvas);
}
