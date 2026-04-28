// Lenis Setup
const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
gsap.registerPlugin(ScrollTrigger);

const frameCount = 75;
const images = [];
let loadedCount = 0;
const loadingEl = document.getElementById('loading');

// Preload Images
for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.onload = () => {
        loadedCount++;
        loadingEl.innerText = `Loading 360 Environment... ${Math.round((loadedCount / frameCount) * 100)}%`;
        if (loadedCount === frameCount) {
            init360();
        }
    };
    img.src = `Living_Room_360_Sequence/Image.FinalImage.${i.toString().padStart(4, '0')}.jpg`;
    images.push(img);
}

// Three.js Setup
let scene, camera, renderer, sphere, controls;
let baseTexture;

const seqData = { frame: 0 }; // Shared by scroll and button

function init360() {
    loadingEl.style.opacity = '0';
    setTimeout(() => loadingEl.style.display = 'none', 500);

    // Three.js Scene
    const container = document.getElementById('three-container');
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.1);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Texture & Sphere - Direct Image Map (Massive Performance Boost over CanvasTexture)
    baseTexture = new THREE.Texture(images[0]);
    baseTexture.minFilter = THREE.LinearFilter;
    baseTexture.magFilter = THREE.LinearFilter;
    baseTexture.needsUpdate = true;
    
    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);
    
    const material = new THREE.MeshBasicMaterial({ map: baseTexture });
    sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    window.addEventListener('resize', onWindowResize);

    setupGSAP();
    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function updateTexture() {
    const frameIdx = Math.round(seqData.frame);
    if(images[frameIdx] && images[frameIdx].complete) {
        baseTexture.image = images[frameIdx];
        baseTexture.needsUpdate = true;
    }
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

function setupGSAP() {
    // Scroll Sequence Timeline
    const seqTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#sequence",
            start: "top top",
            end: "+=600%", // Extended scroll distance for smoother scrub
            scrub: 1, // Reduced delay for more responsive scroll
            pin: true,
        }
    });

    seqTl.fromTo(".seq-center-text", { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 1 }, 0);

    seqTl.to(seqData, {
        frame: frameCount - 1,
        ease: "none",
        onUpdate: updateTexture,
        duration: 8
    }, 1);

    seqTl.fromTo("#opt-1", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 2);
    seqTl.fromTo("#opt-2", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 4);
    seqTl.fromTo("#opt-3", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 6);
    seqTl.fromTo("#opt-4", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 8);

    // Remote Section
    ScrollTrigger.create({
        trigger: "#remote",
        start: "top top",
        end: "+=100%",
        pin: true
    });

    const btnCurtain = document.getElementById("btn-curtain");
    let isCurtainOpen = false;

    // Soft reset when arriving at remote section
    ScrollTrigger.create({
        trigger: "#remote",
        start: "top center",
        onEnter: () => {
            if(!isCurtainOpen) {
                gsap.to(seqData, { frame: 0, ease: "power2.out", duration: 1.5, onUpdate: updateTexture });
            }
        }
    });

    btnCurtain.addEventListener("click", () => {
        if (!isCurtainOpen) {
            gsap.to(seqData, {
                frame: frameCount - 1,
                ease: "power2.inOut",
                duration: 2.5,
                onUpdate: updateTexture
            });
            isCurtainOpen = true;
        } else {
            gsap.to(seqData, {
                frame: 0,
                ease: "power2.inOut",
                duration: 2.5,
                onUpdate: updateTexture
            });
            isCurtainOpen = false;
        }
    });
}
