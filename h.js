// 1. Scene, Camera, and Renderer Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 350;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// 2. Read Heart Path from SVG
const path = document.querySelector("#heart-path");
const length = path.getTotalLength();
const vertices = [];

const step = 1.5; 
const centerX = 150; 
const centerY = 150; 
const scale = 1.2;   

for (let i = 0; i < length; i += step) {
    const point = path.getPointAtLength(i);
    
    const targetX = (point.x - centerX) * scale;
    const targetY = -(point.y - centerY) * scale; 
    const targetZ = 0;

    const vector = new THREE.Vector3(targetX, targetY, targetZ);
    
    vector.x += (Math.random() - 0.5) * 20;
    vector.y += (Math.random() - 0.5) * 20;
    vector.z += (Math.random() - 0.5) * 50;

    vertices.push(vector);
}

// 3. Create Geometry and Material
const geometry = new THREE.BufferGeometry().setFromPoints(vertices);

const material = new THREE.PointsMaterial({
    color: 0xff3377, 
    size: 2.5,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particleSystem = new THREE.Points(geometry, material);
scene.add(particleSystem);

// 4. GSAP Timeline
const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1.5 });

vertices.forEach((vector, index) => {
    tl.from(vector, {
        x: 0,
        y: 0,
        z: 0,
        ease: "power2.inOut",
        duration: gsap.utils.random(2, 5),
    }, index * 0.0015); 
});

// 5. Render Loop
function animate() {
    requestAnimationFrame(animate);

    const positions = geometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i++) {
        positions[i * 3]     = vertices[i].x;
        positions[i * 3 + 1] = vertices[i].y;
        positions[i * 3 + 2] = vertices[i].z;
    }
    geometry.attributes.position.needsUpdate = true;

    particleSystem.rotation.y = Math.sin(Date.now() * 0.0005) * 0.25;
    particleSystem.rotation.x = Math.cos(Date.now() * 0.0005) * 0.1;

    renderer.render(scene, camera);
}

animate();

// 6. Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});