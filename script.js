import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Create our 3D scene
const scene = new THREE.Scene();

// Create our camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

// Create our renderer
const renderer = new THREE.WebGLRenderer();
renderer.setPixelRatio(window.devicePixelRatio);

// Set renderer size
renderer.setSize(window.innerWidth, window.innerHeight);

// Add renderer to webpage
document.body.appendChild(renderer.domElement);

// Move camera backwards
camera.position.z = 5;

// Create a cube
const geometry = new THREE.BoxGeometry(1, 1, 1);

// Create material (appearance)
const material = new THREE.MeshPhongMaterial({
    color: 0x00aaff,
    shininess: 100
});
});

// Combine geometry and material
const cube = new THREE.Mesh(geometry, material);

// Add cube to scene
scene.add(cube);

// Add ambient lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Add directional lighting
const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(3, 3, 5);
scene.add(directionalLight);

// Render scene
renderer.render(scene, camera);

function animate() {
    requestAnimationFrame(animate);

    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    renderer.render(scene, camera);
}

animate();
