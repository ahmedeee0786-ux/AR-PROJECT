import * as THREE from 'three';
import { gsap } from 'gsap';

// Menu data from current cards
const menuData = [
  { name: "Apple + Banana Shake", id: "apple_banana", color: 0xFFFAD7, prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Strawberry Shake", id: "strawberry", color: 0xFFD1DC, prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Chocolate Shake", id: "chocolate", color: 0x5D4037, prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Banana + Khajoor Shake", id: "khajoor", color: 0xBCAAA4, prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Mint Margarita", id: "mint", color: 0xB9F6CA, prices: { Small: 80, Large: 120 } },
  { name: "Limka", id: "limka", color: 0xE0F2F1, prices: { Small: 50, Large: 100 } },
  { name: "Doodh Soda", id: "doodh", color: 0xFFFFFF, prices: { Small: 50, Large: 100 } },
  { name: "Ice Cream Soda", id: "icecream", color: 0xF3E5F5, prices: { Small: 50, Large: 100 } }
];

// Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#three-canvas'),
  antialias: true,
  alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 10, 7);
dirLight.castShadow = true;
scene.add(dirLight);

// Table
const textureLoader = new THREE.TextureLoader();
const tableTexture = textureLoader.load('/table.png');
const tableGeometry = new THREE.PlaneGeometry(20, 20);
const tableMaterial = new THREE.MeshStandardMaterial({ 
  map: tableTexture,
  roughness: 0.8 
});
const table = new THREE.Mesh(tableGeometry, tableMaterial);
table.rotation.x = -Math.PI / 2;
table.receiveShadow = true;
scene.add(table);

camera.position.set(0, 5, 8);
camera.lookAt(0, 0, 0);

// Classes
class WalkingGlass {
  constructor(data, index) {
    this.data = data;
    this.group = new THREE.Group();
    
    // Glass Body (Cartoonic)
    const geometry = new THREE.CylinderGeometry(0.5, 0.4, 1.2, 32);
    const material = new THREE.MeshStandardMaterial({ 
      color: data.color, 
      transparent: true, 
      opacity: 0.9,
      roughness: 0.2
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.y = 0.6;
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    // Liquid Top (lighter shade)
    const topGeo = new THREE.CircleGeometry(0.5, 32);
    const topMat = new THREE.MeshBasicMaterial({ color: data.color });
    const top = new THREE.Mesh(topGeo, topMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 1.21;
    this.group.add(top);

    // Legs (Simple Spheres for "Cartoonic" look)
    const legGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    
    this.leftLeg = new THREE.Mesh(legGeo, legMat);
    this.leftLeg.position.set(-0.2, 0.1, 0);
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, legMat);
    this.rightLeg.position.set(0.2, 0.1, 0);
    this.group.add(this.rightLeg);

    // Floating Label (Canvas Texture)
    this.label = this.createLabel(data.name);
    this.label.position.y = 1.8;
    this.group.add(this.label);

    // Animation state
    this.walkSpeed = 0.5 + Math.random() * 0.5;
    this.offset = index * 2;
    this.group.position.x = (index - menuData.length / 2) * 2.5;
    this.group.position.z = -2 + Math.random() * 2;
    
    scene.add(this.group);
  }

  createLabel(text) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 128;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.roundRect(0, 0, 512, 128, 20);
    ctx.fill();
    
    ctx.fillStyle = '#333';
    ctx.font = 'bold 40px Outfit';
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 80);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(2, 0.5, 1);
    return sprite;
  }

  update(time) {
    // Walking Move (gentle bounce and sway)
    const t = time * this.walkSpeed + this.offset;
    this.group.position.y = Math.abs(Math.sin(t * 4)) * 0.2;
    this.group.rotation.z = Math.sin(t * 4) * 0.1;
    
    // Legs move
    this.leftLeg.position.y = 0.1 + Math.sin(t * 4) * 0.1;
    this.rightLeg.position.y = 0.1 + Math.cos(t * 4) * 0.1;

    // Gentle movement across the table
    this.group.position.x += Math.sin(t * 0.5) * 0.005;
  }
}

const glasses = menuData.map((data, i) => new WalkingGlass(data, i));

// Raycaster for Interactions
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(scene.children, true);

  if (intersects.length > 0) {
    // Find the parent group (the glass group)
    let target = intersects[0].object;
    while (target.parent && !target.userData.isGlass) {
      if (target.type === 'Group') break;
      target = target.parent;
    }
    
    // Check which glass was clicked
    const clickedGlass = glasses.find(g => g.group === target || g.mesh === intersects[0].object);
    if (clickedGlass) {
      openMenu(clickedGlass.data);
    }
  }
});

// UI Logic
const modal = document.querySelector('#price-modal');
const drinkNameEl = document.querySelector('#drink-name');
const sizeOptionsContainer = document.querySelector('.size-options');
const orderBtn = document.querySelector('#order-btn');

function openMenu(data) {
  drinkNameEl.innerText = data.name;
  
  // Clear and update size buttons
  sizeOptionsContainer.innerHTML = '';
  Object.entries(data.prices).forEach(([size, price]) => {
    const btn = document.createElement('button');
    btn.className = 'size-btn';
    btn.innerHTML = `
      <span class="size-label">${size}</span>
      <span class="price-value">Rs. ${price}</span>
    `;
    btn.onclick = () => selectSize(size, price, data.name);
    sizeOptionsContainer.appendChild(btn);
  });

  modal.classList.remove('hidden');
  gsap.to(modal, { y: 0, duration: 0.6, ease: "power3.out" });
  
  // Zoom camera
  gsap.to(camera.position, { y: 2, z: 4, duration: 1 });
}

function selectSize(size, price, name) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
  event.currentTarget.classList.add('selected');
  
  const message = `Hello Students Juice! I want to order a ${size} ${name} for Rs. ${price}.`;
  orderBtn.href = `https://wa.me/923704489180?text=${encodeURIComponent(message)}`;
}

document.querySelector('#close-modal').onclick = () => {
  gsap.to(modal, { y: '100vh', duration: 0.5, ease: "power3.in", onComplete: () => {
    modal.classList.add('hidden');
  }});
  gsap.to(camera.position, { y: 5, z: 8, duration: 1 });
};

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  
  glasses.forEach(g => g.update(time));
  
  renderer.render(scene, camera);
}

// Entrance Animation
window.addEventListener('load', () => {
  setTimeout(() => {
    gsap.to('#loading-screen', { opacity: 0, duration: 1, onComplete: () => {
      document.querySelector('#loading-screen').style.display = 'none';
    }});
    animate();
  }, 1500);
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
