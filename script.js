import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// SCENE SETUP
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x020712);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);

// ==========================================
// EARTH GROUP
// ==========================================

const earthGroup = new THREE.Group();
scene.add(earthGroup);

const earthRadius = 1.5;

// ==========================================
// TRANSPARENT HOLOGRAPHIC EARTH
// ==========================================

const earthGeometry = new THREE.SphereGeometry(
    earthRadius,
    96,
    96
);

const earthMaterial = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide
});

const earth = new THREE.Mesh(
    earthGeometry,
    earthMaterial
);

earthGroup.add(earth);

// ==========================================
// LATITUDE AND LONGITUDE GRID
// ==========================================

const gridMaterial = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
    transparent: true,
    opacity: 0.75
});

// LATITUDE LINES

for (let i = -6; i <= 6; i++) {

    const latitude = (i * Math.PI) / 14;

    const radius = earthRadius * Math.cos(latitude);

    const y = earthRadius * Math.sin(latitude);

    const ringGeometry = new THREE.TorusGeometry(
        radius,
        0.004,
        8,
        128
    );

    const ring = new THREE.Mesh(
        ringGeometry,
        gridMaterial
    );

    ring.rotation.x = Math.PI / 2;

    ring.position.y = y;

    earthGroup.add(ring);
}

// LONGITUDE LINES

for (let i = 0; i < 12; i++) {

    const longitudeGeometry = new THREE.TorusGeometry(
        earthRadius,
        0.004,
        8,
        128
    );

    const longitude = new THREE.Mesh(
        longitudeGeometry,
        gridMaterial
    );

    longitude.rotation.y = (i * Math.PI) / 12;

    earthGroup.add(longitude);
}

// ==========================================
// OUTER ATMOSPHERE
// ==========================================

const atmosphereGeometry = new THREE.SphereGeometry(
    1.56,
    64,
    64
);

const atmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0x008cff,
    transparent: true,
    opacity: 0.035,
    side: THREE.BackSide
});

const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
);

earthGroup.add(atmosphere);

// ==========================================
// CENTER AXIS
// ==========================================

const axisMaterial = new THREE.LineBasicMaterial({
    color: 0x00aaff,
    transparent: true,
    opacity: 0.35
});

const axisPoints = [
    new THREE.Vector3(0, -1.9, 0),
    new THREE.Vector3(0, 1.9, 0)
];

const axisGeometry = new THREE.BufferGeometry().setFromPoints(
    axisPoints
);

const axis = new THREE.Line(
    axisGeometry,
    axisMaterial
);

earthGroup.add(axis);

// ==========================================
// STARFIELD
// ==========================================

const starGeometry = new THREE.BufferGeometry();

const starPositions = [];

for (let i = 0; i < 1800; i++) {

    const x = (Math.random() - 0.5) * 80;
    const y = (Math.random() - 0.5) * 80;
    const z = (Math.random() - 0.5) * 80;

    starPositions.push(x, y, z);
}

starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
    color: 0x4488bb,
    size: 0.018,
    transparent: true,
    opacity: 0.7
});

const stars = new THREE.Points(
    starGeometry,
    starMaterial
);

scene.add(stars);

// ==========================================
// LIGHTING
// ==========================================

const ambientLight = new THREE.AmbientLight(
    0x4488ff,
    0.5
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0x00ccff,
    1
);

directionalLight.position.set(3, 2, 5);

scene.add(directionalLight);

// ==========================================
// INITIAL ROTATION
// ==========================================

earthGroup.rotation.x = 0.15;
earthGroup.rotation.y = 0.3;

// ==========================================
// MOUSE CONTROLS
// ==========================================

let isDragging = false;

let previousMouseX = 0;
let previousMouseY = 0;

renderer.domElement.addEventListener(
    'pointerdown',
    (event) => {

        isDragging = true;

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;

        renderer.domElement.setPointerCapture(event.pointerId);
    }
);

renderer.domElement.addEventListener(
    'pointermove',
    (event) => {

        if (!isDragging) return;

        const deltaX = event.clientX - previousMouseX;
        const deltaY = event.clientY - previousMouseY;

        earthGroup.rotation.y += deltaX * 0.005;
        earthGroup.rotation.x += deltaY * 0.005;

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;
    }
);

renderer.domElement.addEventListener(
    'pointerup',
    () => {
        isDragging = false;
    }
);

renderer.domElement.addEventListener(
    'pointercancel',
    () => {
        isDragging = false;
    }
);

// ==========================================
// ZOOM
// ==========================================

renderer.domElement.addEventListener(
    'wheel',
    (event) => {

        camera.position.z += event.deltaY * 0.003;

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z,
            2.5,
            10
        );
    }
);

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// ==========================================
// ANIMATION LOOP
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    if (!isDragging) {

        earthGroup.rotation.y += 0.0015;

    }

    stars.rotation.y += 0.0001;

    renderer.render(scene, camera);
}

animate();
