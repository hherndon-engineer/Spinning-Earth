
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";


// ==========================================
// 1. CREATE THE 3D SCENE
// ==========================================

const scene = new THREE.Scene();


// ==========================================
// 2. CREATE THE CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 5.2;


// ==========================================
// 3. CREATE THE RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

document.getElementById("scene").appendChild(
    renderer.domElement
);


// ==========================================
// 4. CREATE THE STAR BACKGROUND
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
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.045,
    transparent: true,
    opacity: 0.8
});

const stars = new THREE.Points(
    starGeometry,
    starMaterial
);

scene.add(stars);


// ==========================================
// 5. CREATE EARTH
// ==========================================

// Create a group to hold Earth and atmosphere

const earthGroup = new THREE.Group();

scene.add(earthGroup);


// Create sphere geometry

const geometry = new THREE.SphereGeometry(
    1.5,
    96,
    96
);


// Create Earth material

const material = new THREE.MeshPhongMaterial({
    color: 0x398dcc,
    shininess: 15
});


// Create Earth mesh

const earth = new THREE.Mesh(
    geometry,
    material
);

earthGroup.add(earth);


// ==========================================
// 6. LOAD EARTH TEXTURE
// ==========================================

const textureLoader = new THREE.TextureLoader();

const earthTexture = textureLoader.load(

    "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",

    function(texture) {

        texture.colorSpace = THREE.SRGBColorSpace;

        material.map = texture;
        material.color.set(0xffffff);

        material.needsUpdate = true;

        document.getElementById("loading").textContent =
            "EARTH TEXTURE LOADED";

        console.log("Earth texture loaded successfully!");

    },

    undefined,

    function(error) {

        console.error("Earth texture failed to load:", error);

        document.getElementById("loading").textContent =
            "TEXTURE FAILED TO LOAD — CHECK CONSOLE";

    }
);


// ==========================================
// 7. CREATE ATMOSPHERE
// ==========================================

const atmosphereGeometry = new THREE.SphereGeometry(
    1.58,
    96,
    96
);

const atmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0x168cff,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.28
});

const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
);

earthGroup.add(atmosphere);


// ==========================================
// 8. ADD LIGHTING
// ==========================================

// General light

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.65
);

scene.add(ambientLight);


// Directional sunlight

const sunlight = new THREE.DirectionalLight(
    0xffffff,
    2.2
);

sunlight.position.set(4, 2, 5);

scene.add(sunlight);


// ==========================================
// 9. INITIAL EARTH POSITION
// ==========================================

earthGroup.rotation.z = -0.12;
earth.rotation.y = -0.5;


// ==========================================
// 10. MOUSE CONTROLS
// ==========================================

let isDragging = false;

let previousMouseX = 0;
let previousMouseY = 0;


// Start dragging

renderer.domElement.addEventListener(
    "pointerdown",
    function(event) {

        isDragging = true;

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;

        renderer.domElement.setPointerCapture(
            event.pointerId
        );

    }
);


// Move Earth

renderer.domElement.addEventListener(
    "pointermove",
    function(event) {

        if (!isDragging) return;

        const deltaX = event.clientX - previousMouseX;
        const deltaY = event.clientY - previousMouseY;

        earthGroup.rotation.y += deltaX * 0.005;

        earthGroup.rotation.x += deltaY * 0.005;

        earthGroup.rotation.x = THREE.MathUtils.clamp(
            earthGroup.rotation.x,
            -1.2,
            1.2
        );

        previousMouseX = event.clientX;
        previousMouseY = event.clientY;

    }
);


// Stop dragging

function stopDragging() {
    isDragging = false;
}

renderer.domElement.addEventListener(
    "pointerup",
    stopDragging
);

renderer.domElement.addEventListener(
    "pointercancel",
    stopDragging
);


// Zoom controls

renderer.domElement.addEventListener(
    "wheel",
    function(event) {

        event.preventDefault();

        camera.position.z += event.deltaY * 0.003;

        camera.position.z = THREE.MathUtils.clamp(
            camera.position.z,
            3.2,
            9
        );

    },
    { passive: false }
);


// ==========================================
// 11. RESPONSIVE SCREEN SIZE
// ==========================================

window.addEventListener("resize", function() {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});


// ==========================================
// 12. ANIMATION LOOP
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    // Slowly rotate Earth automatically

    if (!isDragging) {

        earth.rotation.y += 0.002;

    }

    // Slowly move the stars

    stars.rotation.y += 0.0001;

    // Draw the scene

    renderer.render(scene, camera);

}


// Start animation

animate();
