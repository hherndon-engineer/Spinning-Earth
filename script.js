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
renderer.domElement.style.touchAction = 'none';

document.body.appendChild(renderer.domElement);

// ==========================================
// LIVE COORDINATE DISPLAY
// ==========================================

const coordinateDisplay = document.createElement('div');

coordinateDisplay.style.position = 'fixed';
coordinateDisplay.style.top = '25px';
coordinateDisplay.style.left = '25px';
coordinateDisplay.style.padding = '14px 18px';
coordinateDisplay.style.background = 'rgba(0, 15, 35, 0.75)';
coordinateDisplay.style.border = '1px solid #00cfff';
coordinateDisplay.style.color = '#00dfff';
coordinateDisplay.style.fontFamily = 'monospace';
coordinateDisplay.style.fontSize = '14px';
coordinateDisplay.style.letterSpacing = '1px';
coordinateDisplay.style.lineHeight = '1.8';
coordinateDisplay.style.zIndex = '10';
coordinateDisplay.style.pointerEvents = 'none';
coordinateDisplay.style.boxShadow = '0 0 15px rgba(0, 200, 255, 0.2)';

coordinateDisplay.innerHTML = `
    <div style="font-size:11px; opacity:0.65;">
        GLOBAL POSITION TRACKER
    </div>
    LATITUDE: <span id="latitude">--</span><br>
    LONGITUDE: <span id="longitude">--</span>
`;

document.body.appendChild(coordinateDisplay);

// ==========================================
// EARTH GROUP
// ==========================================

const earthGroup = new THREE.Group();
scene.add(earthGroup);

const earthRadius = 1.5;

// Convert latitude and longitude into 3D positions

function latLonToVector3(lat, lon, radius) {

    const phi = THREE.MathUtils.degToRad(90 - lat);
    const theta = THREE.MathUtils.degToRad(lon);

    return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}

// ==========================================
// TRANSPARENT EARTH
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
// LATITUDE LINES
// ==========================================

const gridMaterial = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
    transparent: true,
    opacity: 0.65
});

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

// ==========================================
// LONGITUDE LINES
// ==========================================

for (let i = 0; i < 12; i++) {

    const geometry = new THREE.TorusGeometry(
        earthRadius,
        0.004,
        8,
        128
    );

    const line = new THREE.Mesh(
        geometry,
        gridMaterial
    );

    line.rotation.y = (i * Math.PI) / 12;

    earthGroup.add(line);
}

// ==========================================
// CONTINENT OUTLINES
// Simplified geographic outlines
// ==========================================

const continentMaterial = new THREE.LineBasicMaterial({
    color: 0x35e6ff,
    transparent: true,
    opacity: 0.95
});

const continents = [

    // North America
    [
        [72, -150], [65, -165], [58, -160],
        [55, -145], [50, -130], [48, -125],
        [40, -123], [32, -117], [25, -110],
        [20, -105], [15, -100], [10, -85],
        [18, -80], [25, -80], [30, -82],
        [35, -75], [42, -70], [48, -60],
        [55, -65], [60, -80], [65, -90],
        [70, -110], [72, -150]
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

    const outline = new THREE.Line(
        geometry,
        continentMaterial
    );

    earthGroup.add(outline);
}

// ==========================================
// GEOGRAPHIC COORDINATE LABELS
// ==========================================

function createLabel(text, position) {

    const canvas = document.createElement('canvas');

    canvas.width = 256;
    canvas.height = 64;

    const context = canvas.getContext('2d');

    context.font = 'bold 28px monospace';
    context.fillStyle = '#66edff';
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

    sprite.position.copy(position);
    sprite.scale.set(0.48, 0.12, 1);

    earthGroup.add(sprite);
}

// Latitude labels

for (let lat = -60; lat <= 60; lat += 30) {

    if (lat === 0) continue;

    const direction = lat > 0 ? 'N' : 'S';

    createLabel(
        `${Math.abs(lat)}°${direction}`,
        latLonToVector3(lat, -5, earthRadius + 0.08)
    );
}

// Longitude labels

for (let lon = -150; lon <= 180; lon += 30) {

    if (lon === 0) continue;

    const direction = lon > 0 ? 'E' : 'W';

    createLabel(
        `${Math.abs(lon)}°${direction}`,
        latLonToVector3(0, lon, earthRadius + 0.08)
    );
}

// Equator label

createLabel(
    'EQUATOR',
    latLonToVector3(0, -45, earthRadius + 0.08)
);

// ==========================================
// ATMOSPHERE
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

const axisGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1.9, 0),
    new THREE.Vector3(0, 1.9, 0)
]);

const axisMaterial = new THREE.LineBasicMaterial({
    color: 0x00aaff,
    transparent: true,
    opacity: 0.35
});

earthGroup.add(
    new THREE.Line(axisGeometry, axisMaterial)
);

// ==========================================
// STARFIELD
// ==========================================

const starPositions = [];

for (let i = 0; i < 1800; i++) {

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
// MOUSE CONTROLS
// ==========================================

let isDragging = false;

let previousMouseX = 0;
let previousMouseY = 0;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const latitudeOutput = document.getElementById('latitude');
const longitudeOutput = document.getElementById('longitude');

renderer.domElement.addEventListener('pointerdown', (event) => {

    isDragging = true;

    previousMouseX = event.clientX;
    previousMouseY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener('pointermove', (event) => {

    // Update mouse position for coordinate tracking

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Rotate globe while dragging

    if (isDragging) {

        const deltaX = event.clientX - previousMouseX;
        const deltaY = event.clientY - previousMouseY;

        earthGroup.rotation.y += deltaX * 0.005;
        earthGroup.rotation.x += deltaY * 0.005;

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;
    }
});

renderer.domElement.addEventListener('pointerup', () => {
    isDragging = false;
});

renderer.domElement.addEventListener('pointercancel', () => {
    isDragging = false;
});

// ==========================================
// LIVE LATITUDE / LONGITUDE TRACKING
// ==========================================

function updateCoordinates() {

    raycaster.setFromCamera(mouse, camera);

    const intersections = raycaster.intersectObject(earth);

    if (intersections.length > 0) {

        const localPosition = earthGroup.worldToLocal(
            intersections[0].point.clone()
        );

        const latitude = THREE.MathUtils.radToDeg(
            Math.asin(localPosition.y / earthRadius)
        );

        const longitude = THREE.MathUtils.radToDeg(
            Math.atan2(localPosition.z, -localPosition.x)
        );

        const latDirection = latitude >= 0 ? 'N' : 'S';
        const lonDirection = longitude >= 0 ? 'E' : 'W';

        latitudeOutput.textContent =
            `${Math.abs(latitude).toFixed(2)}° ${latDirection}`;

        longitudeOutput.textContent =
            `${Math.abs(longitude).toFixed(2)}° ${lonDirection}`;

    } else {

        latitudeOutput.textContent = '--';
        longitudeOutput.textContent = '--';
    }
}

// ==========================================
// ZOOM
// ==========================================

renderer.domElement.addEventListener('wheel', (event) => {

    camera.position.z += event.deltaY * 0.003;

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z,
        2.5,
        10
    );
});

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

    updateCoordinates();

    renderer.render(scene, camera);
}

animate();
