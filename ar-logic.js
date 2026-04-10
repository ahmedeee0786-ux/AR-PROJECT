// Students Juice - Markerless World AR Logic
const menuData = [
  { name: "Apple + Banana Shake", color: "#FFFAD7", prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Strawberry Shake", color: "#FFD1DC", prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Chocolate Shake", color: "#5D4037", prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Banana + Khajoor Shake", color: "#BCAAA4", prices: { Small: 100, Medium: 150, Large: 200 } },
  { name: "Mint Margarita", color: "#B9F6CA", prices: { Small: 80, Large: 120 } },
  { name: "Limka", color: "#E0F2F1", prices: { Small: 50, Large: 100 } },
  { name: "Doodh Soda", color: "#FFFFFF", prices: { Small: 50, Large: 100 } },
  { name: "Ice Cream Soda", color: "#F3E5F5", prices: { Small: 50, Large: 100 } }
];

// Register the Walking Component
AFRAME.registerComponent('glass-character', {
  schema: {
    drinkName: { type: 'string' },
    color: { type: 'string' },
    offset: { type: 'number' }
  },
  init: function () {
    this.time = this.data.offset;
    this.state = 'walking'; // walking, dancing, idling
    
    // Create the Body
    const body = document.createElement('a-cylinder');
    body.setAttribute('height', '0.6');
    body.setAttribute('radius', '0.2');
    body.setAttribute('color', this.data.color);
    body.setAttribute('opacity', '0.9');
    this.el.appendChild(body);

    // Create the Face
    const face = document.createElement('a-entity');
    face.setAttribute('position', '0 0.1 0.21');
    
    // Eyes
    for (let side of [-1, 1]) {
        const eye = document.createElement('a-circle');
        eye.setAttribute('radius', '0.04');
        eye.setAttribute('color', 'white');
        eye.setAttribute('position', `${side * 0.08} 0.1 0`);
        
        const pupil = document.createElement('a-circle');
        pupil.setAttribute('radius', '0.015');
        pupil.setAttribute('color', 'black');
        pupil.setAttribute('position', '0 0 0.005');
        eye.appendChild(pupil);
        face.appendChild(eye);
    }
    
    // Smile
    const smile = document.createElement('a-ring');
    smile.setAttribute('radius-inner', '0.04');
    smile.setAttribute('radius-outer', '0.05');
    smile.setAttribute('theta-start', '180');
    smile.setAttribute('theta-length', '180');
    smile.setAttribute('color', 'black');
    smile.setAttribute('position', '0 -0.05 0');
    face.appendChild(smile);
    
    this.el.appendChild(face);

    // Create the Arms
    this.arms = [];
    for (let side of [-1, 1]) {
        const armPivot = document.createElement('a-entity');
        armPivot.setAttribute('position', `${side * 0.22} 0.1 0`);
        
        const arm = document.createElement('a-cylinder');
        arm.setAttribute('radius', '0.015');
        arm.setAttribute('height', '0.35');
        arm.setAttribute('color', this.data.color);
        arm.setAttribute('rotation', `0 0 ${side * 70}`);
        armPivot.appendChild(arm);
        
        this.el.appendChild(armPivot);
        this.arms.push(armPivot);
    }

    // Name Tag
    const tag = document.createElement('a-text');
    tag.setAttribute('value', this.data.drinkName);
    tag.setAttribute('align', 'center');
    tag.setAttribute('position', '0 0.8 0');
    tag.setAttribute('scale', '0.4 0.4 0.4');
    tag.setAttribute('color', '#333');
    tag.setAttribute('wrap-count', '15');
    this.el.appendChild(tag);
  },
  tick: function (t, dt) {
    this.time += dt / 1000;
    
    // Character Physics (Bouncing / Walking)
    const bounce = Math.abs(Math.sin(this.time * 4)) * 0.15;
    const sway = Math.sin(this.time * 4) * 8;
    
    this.el.object3D.position.y = bounce;
    this.el.object3D.rotation.z = THREE.MathUtils.degToRad(sway);
    
    // Random Movement on the table
    if (this.state === 'walking') {
        this.el.object3D.position.x += Math.sin(this.time * 0.5) * 0.002;
        this.el.object3D.position.z += Math.cos(this.time * 0.5) * 0.002;
    }

    // Arm waving
    this.arms.forEach((arm, i) => {
        const armRot = Math.sin(this.time * 5 + i) * 20;
        arm.setAttribute('rotation', `0 0 ${armRot}`);
    });
  }
});

// AR State & Placement
const sceneEl = document.querySelector('a-scene');
const glassWorld = document.querySelector('#glasses-world');
const reticle = document.querySelector('#reticle');
let worldPlaced = false;

sceneEl.addEventListener('enter-vr', () => {
    document.querySelector('#ar-hint').classList.remove('hidden');
});

// Handle Placement Tap
window.addEventListener('click', (event) => {
    // Check if we tapped on a glass first
    if (event.target.closest('[glass-character]')) return;

    // If markerless tracking has a hit, place the world
    if (reticle.getAttribute('visible') && !worldPlaced) {
        placeWorld(reticle.getAttribute('position'));
    }
});

// PC Fallback: Auto-place if not in AR mode after 3 seconds
setTimeout(() => {
    if (!worldPlaced && !sceneEl.is('ar-mode')) {
        console.log("Desktop detected. Auto-placing glasses...");
        placeWorld({x: 0, y: 0, z: -2}); // Place in front of camera
        document.querySelector('#ar-hint').innerText = "3D Preview Mode (Open on Phone for AR!)";
    }
}, 3000);

function placeWorld(position) {
    if (worldPlaced) return;
    
    glassWorld.setAttribute('position', position);
    glassWorld.setAttribute('visible', 'true');
    
    // Populate the world with our menu characters
    menuData.forEach((data, i) => {
        const angle = (i / menuData.length) * Math.PI * 2;
        const radius = 0.6;
        const glass = document.createElement('a-entity');
        
        glass.setAttribute('position', {
            x: Math.cos(angle) * radius,
            y: 0,
            z: Math.sin(angle) * radius
        });
        
        glass.setAttribute('glass-character', {
            drinkName: data.name,
            color: data.color,
            offset: i * 0.5
        });
        
        glass.addEventListener('click', () => openMenu(data));
        glassWorld.appendChild(glass);
    });

    worldPlaced = true;
    document.querySelector('#ar-hint').innerText = "Tap a glass to see prices!";
    setTimeout(() => document.querySelector('#ar-hint').classList.add('hidden'), 5000);
}

// UI Overlay Logic
const modal = document.querySelector('#price-modal');
const drinkNameEl = document.querySelector('#drink-name');
const sizeOptionsContainer = document.querySelector('#size-options-container');
const orderBtn = document.querySelector('#order-btn');

function openMenu(data) {
    drinkNameEl.innerText = data.name;
    sizeOptionsContainer.innerHTML = '';
    
    Object.entries(data.prices).forEach(([size, price]) => {
        const btn = document.createElement('button');
        btn.className = 'size-btn';
        btn.innerHTML = `<span>${size}</span> <span>Rs. ${price}</span>`;
        btn.onclick = (e) => {
            e.stopPropagation();
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            const message = `ORDER: ${size} ${data.name} (Rs. ${price})`;
            orderBtn.href = `https://wa.me/923704489180?text=${encodeURIComponent(message)}`;
        };
        sizeOptionsContainer.appendChild(btn);
    });

    modal.classList.add('visible');
    modal.classList.remove('hidden');
}

document.querySelector('#close-modal').onclick = () => {
    modal.classList.remove('visible');
    setTimeout(() => modal.classList.add('hidden'), 600);
};

// Start Button / Loader
const startBtn = document.querySelector('#start-ar-btn');
const loader = document.querySelector('#ar-loader');

setTimeout(() => {
    startBtn.classList.remove('hidden');
    document.querySelector('#ar-loader p').innerText = "Ready to launch!";
}, 2000);

startBtn.onclick = () => {
    loader.style.opacity = '0';
    setTimeout(() => loader.style.display = 'none', 1000);
    // In actual WebXR, this would trigger the AR session request
};
