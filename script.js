import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// PLANETARY SYSTEM // 001
// ==========================================

// HTML elements

const container = document.getElementById('globe-container');

const latitudeOutput = document.getElementById('latitude');
const longitudeOutput = document.getElementById('longitude');
const trackingStatus = document.getElementById('tracking-status');
const renderStatus = document.getElementById('render-status');

// Scene

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030914);

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 5.5);

// Renderer

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

container.appendChild(renderer.domElement);

// ==========================================
// GLOBE SETTINGS
// ==========================================

const earthRadius = 1.5;

const earthGroup = new THREE.Group();
scene.add(earthGroup);

// ==========================================
// EARTH SURFACE
// ==========================================

const earthGeometry = new THREE.SphereGeometry(
    earthRadius,
    128,
    128
);

const earthMaterial = new THREE.MeshBasicMaterial({
    color: 0x087ca8,
    transparent: true,
    opacity: 0.065,
    side: THREE.DoubleSide,
    depthWrite: false
});

const earth = new THREE.Mesh(
    earthGeometry,
    earthMaterial
);

earthGroup.add(earth);

// ==========================================
// LATITUDE GRID
// ==========================================

const gridMaterial = new THREE.LineBasicMaterial({
    color: 0x13bde8,
    transparent: true,
    opacity: 0.48
});

function createLatitude(latitude) {

    const points = [];

    const angle = THREE.MathUtils.degToRad(latitude);

    const radius = earthRadius * Math.cos(angle);
    const y = earthRadius * Math.sin(angle);

    for (let i = 0; i <= 180; i++) {

        const theta = (i / 180) * Math.PI * 2;

        points.push(
            new THREE.Vector3(
                radius * Math.cos(theta),
                y,
                radius * Math.sin(theta)
            )
        );
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const line = new THREE.Line(geometry, gridMaterial);

    earthGroup.add(line);
}

for (let latitude = -75; latitude <= 75; latitude += 15) {
    createLatitude(latitude);
}

// ==========================================
// LONGITUDE GRID
// ==========================================

function createLongitude(longitude) {

    const points = [];

    const angle = THREE.MathUtils.degToRad(longitude);

    for (let i = 0; i <= 180; i++) {

        const latitude = -Math.PI / 2 + (i / 180) * Math.PI;

        const x =
            -earthRadius *
            Math.cos(latitude) *
            Math.cos(angle);

        const y = earthRadius * Math.sin(latitude);

        const z =
            earthRadius *
            Math.cos(latitude) *
            Math.sin(angle);

        points.push(new THREE.Vector3(x, y, z));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const line = new THREE.Line(geometry, gridMaterial);

    earthGroup.add(line);
}

for (let longitude = 0; longitude < 180; longitude += 15) {
    createLongitude(longitude);
}

// ==========================================
// CONTINENT OUTLINES
// Simplified geographic reference outlines
// ==========================================

const continentMaterial = new THREE.LineBasicMaterial({
    color: 0x42eaff,
    transparent: true,
    opacity: 0.9
});

function latLonToVector3(latitude, longitude, radius) {

    const lat = THREE.MathUtils.degToRad(latitude);
    const lon = THREE.MathUtils.degToRad(longitude);

    return new THREE.Vector3(
        -radius * Math.cos(lat) * Math.cos(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.sin(lon)
    );
}

const continents = [

    // North America
    [
        [72, -150], [68, -135], [60, -130],
        [55, -125], [48, -124], [40, -120],
        [32, -115], [25, -110], [20, -105],
        [15, -95], [18, -85], [25, -80],
        [30, -82], [35, -75], [42, -70],
        [48, -60], [55, -65], [60, -80],
        [65, -95], [70, -115], [72, -150]
    ],

    // South America
    [
        [12, -80], [8, -77], [0, -80],
        [-10, -78], [-20, -70], [-30, -72],
        [-40, -72], [-50, -75], [-55, -68],
        [-50, -60], [-40, -55], [-30, -50],
        [-20, -45], [-10, -38], [0, -50],
        [8, -60], [12, -70], [12, -80]
    ],

    // Europe and Asia
    [
        [70, -10], [65, 0], [60, 10],
        [55, 20], [50, 30], [45, 40],
        [40, 50], [35, 60], [30, 70],
        [20, 80], [10, 90], [5, 105],
        [10, 120], [20, 130], [35, 140],
        [45, 145], [55, 140], [60, 130],
        [65, 120], [70, 100], [75, 80],
        [75, 50], [70, 30], [70, 10],
        [70, -10]
    ],

    // Africa
    [
        [35, -10], [30, 0], [25, 10],
        [15, 15], [5, 10], [-5, 15],
        [-15, 12], [-25, 15], [-35, 20],
        [-30, 30], [-20, 35], [-10, 40],
        [0, 42], [10, 45], [20, 40],
        [30, 30], [35, 20], [35, -10]
    ],

    // Australia
    [
        [-12, 130], [-15, 120], [-25, 115],
        [-35, 120], [-40, 140], [-35, 150],
        [-25, 155], [-15, 150], [-12, 130]
    ],

    // Greenland
    [
        [60, -45], [65, -55], [72, -55],
        [80, -40], [75, -20], [65, -25],
        [60, -45]
    ],

    // Japan
    [
        [45, 140], [40, 142], [35, 138],
        [32, 132], [35, 135], [40, 140],
        [45, 140]
    ]
];

for (const continent of continents) {

    const points = continent.map(([lat, lon]) =>
        latLonToVector3(lat, lon, earthRadius + 0.012)
    );

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const outline = new THREE.Line(geometry, continentMaterial);

    earthGroup.add(outline);
}

// ==========================================
// GEOGRAPHIC LABELS
// ==========================================

function createLabel(text, latitude, longitude) {

    const canvas = document.createElement('canvas');

    canvas.width = 256;
    canvas.height = 64;

    const context = canvas.getContext('2d');

    context.font = 'bold 25px monospace';
    context.fillStyle = '#7ceeff';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.fillText(text, 128, 32);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false
    });

    const sprite = new THREE.Sprite(material);

    sprite.position.copy(
        latLonToVector3(
            latitude,
            longitude,
            earthRadius + 0.045
        )
    );

    sprite.scale.set(0.35, 0.09, 1);

    earthGroup.add(sprite);
}

for (let latitude = -60; latitude <= 60; latitude += 30) {

    if (latitude === 0) continue;

    const direction = latitude > 0 ? 'N' : 'S';

    createLabel(
        `${Math.abs(latitude)}°${direction}`,
        latitude,
        -5
    );
}

for (let longitude = -150; longitude <= 180; longitude += 30) {

    if (longitude === 0) continue;

    const direction = longitude > 0 ? 'E' : 'W';

    createLabel(
        `${Math.abs(longitude)}°${direction}`,
        0,
        longitude
    );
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
    opacity: 0.045,
    side: THREE.BackSide,
    depthWrite: false
});

const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
);

earthGroup.add(atmosphere);

// ==========================================
// ORBITAL RINGS
// ==========================================

const orbitMaterial = new THREE.MeshBasicMaterial({
    color: 0x0789c9,
    transparent: true,
    opacity: 0.25
});

const orbitGeometry = new THREE.TorusGeometry(
    1.95,
    0.002,
    4,
    180
);

const orbit = new THREE.Mesh(
    orbitGeometry,
    orbitMaterial
);

orbit.rotation.x = Math.PI / 2.6;
orbit.rotation.y = 0.3;

earthGroup.add(orbit);

// ==========================================
// CENTRAL AXIS
// ==========================================

const axisMaterial = new THREE.LineBasicMaterial({
    color: 0x0789c9,
    transparent: true,
    opacity: 0.35
});

const axisGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1.9, 0),
    new THREE.Vector3(0, 1.9, 0)
]);

const axis = new THREE.Line(axisGeometry, axisMaterial);

earthGroup.add(axis);

// ==========================================
// STARFIELD
// ==========================================

const starPositions = [];

for (let i = 0; i < 2200; i++) {

    starPositions.push(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 80
    );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
    color: 0x4e9dbb,
    size: 0.014,
    transparent: true,
    opacity: 0.65
});

const stars = new THREE.Points(starGeometry, starMaterial);

scene.add(stars);

// ==========================================
// LIGHTING
// ==========================================

scene.add(
    new THREE.AmbientLight(0x4488ff, 0.5)
);

const directionalLight = new THREE.DirectionalLight(
    0x00ccff,
    1
);

directionalLight.position.set(3, 2, 5);

scene.add(directionalLight);

// ==========================================
// INITIAL POSITION
// ==========================================

earthGroup.rotation.x = 0.12;
earthGroup.rotation.y = 0.3;

// ==========================================
// MOUSE AND ROTATION CONTROLS
// ==========================================

let isDragging = false;

let previousMouseX = 0;
let previousMouseY = 0;

let mouseInside = false;

const mouse = new THREE.Vector2();

const raycaster = new THREE.Raycaster();

renderer.domElement.addEventListener('pointerenter', () => {
    mouseInside = true;
});

renderer.domElement.addEventListener('pointerleave', () => {

    if (!isDragging) {
        mouseInside = false;
        trackingStatus.textContent = 'STANDBY';
    }
});

renderer.domElement.addEventListener('pointerdown', (event) => {

    isDragging = true;

    previousMouseX = event.clientX;
    previousMouseY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener('pointermove', (event) => {

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;

    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    if (isDragging) {

        const deltaX = event.clientX - previousMouseX;
        const deltaY = event.clientY - previousMouseY;

        earthGroup.rotation.y += deltaX * 0.005;
        earthGroup.rotation.x += deltaY * 0.005;

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;

        earthGroup.rotation.x = THREE.MathUtils.clamp(
            earthGroup.rotation.x,
            -Math.PI,
            Math.PI
        );
    }
});

function stopDragging() {
    isDragging = false;
}

renderer.domElement.addEventListener('pointerup', stopDragging);
renderer.domElement.addEventListener('pointercancel', stopDragging);

// ==========================================
// ZOOM
// ==========================================

renderer.domElement.addEventListener('wheel', (event) => {

    event.preventDefault();

    camera.position.z += event.deltaY * 0.003;

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z,
        3.2,
        9
    );

}, { passive: false });

// ==========================================
// LIVE COORDINATE TRACKING
// ==========================================

function updateCoordinates() {

    if (!mouseInside) return;

    raycaster.setFromCamera(mouse, camera);

    const intersections = raycaster.intersectObject(earth);

    if (intersections.length > 0) {

        const localPosition = earthGroup.worldToLocal(
            intersections[0].point.clone()
        );

        const latitude = THREE.MathUtils.radToDeg(
            Math.asin(
                THREE.MathUtils.clamp(
                    localPosition.y / earthRadius,
                    -1,
                    1
                )
            )
        );

        const longitude = THREE.MathUtils.radToDeg(
            Math.atan2(
                localPosition.z,
                -localPosition.x
            )
        );

        const latDirection = latitude >= 0 ? 'N' : 'S';
        const lonDirection = longitude >= 0 ? 'E' : 'W';

        latitudeOutput.textContent =
            `${Math.abs(latitude).toFixed(2)}° ${latDirection}`;

        longitudeOutput.textContent =
            `${Math.abs(longitude).toFixed(2)}° ${lonDirection}`;

        trackingStatus.textContent = 'LOCKED';

    } else {

        latitudeOutput.textContent = '--';
        longitudeOutput.textContent = '--';

        trackingStatus.textContent = 'NO TARGET';
    }
}

// ==========================================
// RESPONSIVE RESIZING
// ==========================================

function resizeScene() {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
}

window.addEventListener('resize', resizeScene);

// ==========================================
// ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    if (!isDragging) {
        earthGroup.rotation.y += 0.0012;
    }

    orbit.rotation.z = elapsed * 0.08;

    stars.rotation.y += 0.00008;

    updateCoordinates();

    renderer.render(scene, camera);
}

// ==========================================
// START SYSTEM
// ==========================================

renderStatus.textContent = 'VISUALIZATION ACTIVE';

animate();
