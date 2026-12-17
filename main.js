import * as THREE from 'three';
import gsap from 'gsap';
import * as CANNON from 'cannon-es';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('desk-canvas');
const loaderOverlay = document.getElementById('loader-overlay');
const loaderStatus = document.getElementById('loader-status');
const hoverTooltip = document.getElementById('hover-tooltip');
const tooltipLabel = document.getElementById('tooltip-label');
const introCard = document.getElementById('intro-card');
const detailDrawer = document.getElementById('detail-drawer');
const drawerKicker = document.getElementById('drawer-kicker');
const drawerBody = document.getElementById('drawer-body');
const closeDrawerBtn = document.getElementById('close-drawer-btn');
const resetViewBtn = document.getElementById('reset-view-btn');
const dockButtons = Array.from(document.querySelectorAll('.dock-btn'));
const toast = document.getElementById('toast');

// ---------------------------------------------------------------------------
// Resume Content for Interactive Stations
// ---------------------------------------------------------------------------
const STATIONS = {
  overview: {
    camPos: new THREE.Vector3(1.22, 1.52, 1.62),
    target: new THREE.Vector3(0, 0.74, -0.02),
  },
  experience: {
    kicker: '01 // ACER NITRO 5 · EXPERIENCE',
    label: 'Acer Nitro 5 — Work Experience',
    camPos: new THREE.Vector3(0.18, 1.15, 0.85),
    target: new THREE.Vector3(0, 0.86, -0.05),
    html: `
      <h2 class="drawer-h2">Professional Experience</h2>
      <p class="drawer-lead">
        1 year and 5 months of hands-on experience across Rossum invoice verification, DBR form processing, and financial customer support.
      </p>

      <div class="entry-card">
        <div class="entry-role">Data Analyst — Datagain</div>
        <div class="entry-meta">Managed Services · Data Extraction | Oct 2025 – Present (1 yr 2 mos)</div>
        <ul class="entry-list">
          <li>Review invoice batches in <strong>Rossum</strong> and compare extracted values against corresponding fields on source invoices.</li>
          <li>Identify missing, incomplete, or mismatched values during verification and correct entries based on source documents.</li>
          <li>Transfer verified invoice information accurately into corresponding fields on <strong>DBR forms</strong>.</li>
          <li>Cross-check completed DBR forms against verified invoice data for completeness, accuracy, and SLA adherence.</li>
        </ul>
      </div>

      <div class="entry-card">
        <div class="entry-role">Personal Loan Sales Support — EOSGlobe (Eureka)</div>
        <div class="entry-meta">Aditya Birla Capital Process · Thane | 3 Months</div>
        <ul class="entry-list">
          <li>Assisted customers with personal loan inquiries, explaining eligibility criteria, loan features, and KYC/documentation requirements.</li>
          <li>Generated qualified leads and converted inquiries into loan applications while following strict data-handling guidelines.</li>
        </ul>
      </div>
    `,
  },
  skills: {
    kicker: '02 // IPAD PRO · SKILLS',
    label: 'iPad Pro — Skills & Workflow',
    camPos: new THREE.Vector3(-0.82, 1.24, 0.78),
    target: new THREE.Vector3(-0.46, 0.78, 0.08),
    html: `
      <h2 class="drawer-h2">Skills &amp; Workflow</h2>
      <p class="drawer-lead">
        Specialized in structured document verification, exception handling, and operational quality assurance.
      </p>

      <div class="entry-card">
        <div class="entry-role">Data &amp; Extraction</div>
        <div class="chip-row">
          <span class="chip">Rossum</span>
          <span class="chip">Invoice Processing</span>
          <span class="chip">Data Extraction</span>
          <span class="chip">Data Validation</span>
          <span class="chip">DBR Form Completion</span>
        </div>
      </div>

      <div class="entry-card">
        <div class="entry-role">Tools &amp; Process</div>
        <div class="chip-row">
          <span class="chip">Microsoft Excel</span>
          <span class="chip">CRM Basics</span>
          <span class="chip">KYC Basics</span>
          <span class="chip">Quality Assurance</span>
        </div>
      </div>

      <div class="entry-card">
        <div class="entry-role">Communication &amp; Languages</div>
        <div class="chip-row">
          <span class="chip">Customer Communication</span>
          <span class="chip">Attention to Detail</span>
          <span class="chip">Lead Generation</span>
          <span class="chip sage">English</span>
          <span class="chip sage">Hindi</span>
          <span class="chip sage">Marathi</span>
        </div>
      </div>
    `,
  },
  education: {
    kicker: '03 // BOOKS · EDUCATION',
    label: 'Books — Education',
    camPos: new THREE.Vector3(0.95, 1.28, 0.82),
    target: new THREE.Vector3(0.55, 0.86, -0.18),
    html: `
      <h2 class="drawer-h2">Education</h2>
      <p class="drawer-lead">
        Computer Applications graduate with strong final-semester performance in Data Analytics and IT Infrastructure.
      </p>

      <div class="entry-card">
        <div class="entry-role">Bachelor of Computer Applications (BCA)</div>
        <div class="entry-meta">Chhatrapati Shivaji Maharaj University, Panvel · 2022 – May 2025</div>
        <div class="chip-row" style="margin-bottom: 10px;">
          <span class="chip">Dept. of CS &amp; IT</span>
          <span class="chip">CGPA: 6.25</span>
          <span class="chip sage">Final Sem SGPA: 8.05</span>
        </div>
        <ul class="entry-list">
          <li><strong>Relevant Coursework:</strong> Data Analytics, IT Infrastructure Management, Capstone Project Work.</li>
        </ul>
      </div>

      <div class="entry-card">
        <div class="entry-role">Higher Secondary Certificate (HSC)</div>
        <div class="entry-meta">Karmaveer Hire Arts, Science, Commerce &amp; Education College, Kolhapur · 2019 – 2021</div>
        <div class="chip-row">
          <span class="chip">Score: 64.17%</span>
        </div>
      </div>
    `,
  },
  contact: {
    kicker: '04 // IPHONE 17 PRO · CONTACT',
    label: 'iPhone 17 Pro — Contact & Resume',
    camPos: new THREE.Vector3(0.76, 1.12, 0.86),
    target: new THREE.Vector3(0.36, 0.8, 0.16),
    html: `
      <h2 class="drawer-h2">Let’s Connect</h2>
      <p class="drawer-lead">
        Available for Data Analyst, Data Extraction, and Managed Services roles in Thane / Mumbai or Remote.
      </p>

      <div class="contact-item">
        <div>
          <span class="contact-item-label">EMAIL</span>
          <a href="mailto:siddofficial107@gmail.com" class="contact-item-val">siddofficial107@gmail.com</a>
        </div>
        <button id="drawer-copy-email" type="button" class="mini-btn">Copy</button>
      </div>

      <div class="contact-item">
        <div>
          <span class="contact-item-label">PHONE</span>
          <a href="tel:+917887663731" class="contact-item-val">+91 78876 63731</a>
        </div>
      </div>

      <div class="contact-item">
        <div>
          <span class="contact-item-label">LINKEDIN</span>
          <a href="https://www.linkedin.com/in/siddhant-ranoshe-251339322" target="_blank" rel="noopener noreferrer" class="contact-item-val">
            linkedin.com/in/siddhant-ranoshe-251339322
          </a>
        </div>
      </div>

      <div class="contact-item">
        <div>
          <span class="contact-item-label">LOCATION</span>
          <span class="contact-item-val">Thane West, Maharashtra, India</span>
        </div>
      </div>

      <div style="margin-top: 16px;">
        <a href="Siddhant_Ranoshe_Resume.pdf" download class="pill-btn pill-primary" style="width: 100%; justify-content: center;">
          Download Full Resume (PDF) ↓
        </a>
      </div>
    `,
  },
};

// ---------------------------------------------------------------------------
// Live Animated Screen Texture for Acer Nitro 5
// ---------------------------------------------------------------------------
const nitroScreenCanvas = document.createElement('canvas');
nitroScreenCanvas.width = 1280;
nitroScreenCanvas.height = 720;
const nitroCtx = nitroScreenCanvas.getContext('2d');
const nitroScreenTex = new THREE.CanvasTexture(nitroScreenCanvas);
nitroScreenTex.colorSpace = THREE.SRGBColorSpace;
nitroScreenTex.anisotropy = 8;

function drawNitroScreen(timeSec = 0) {
  const ctx = nitroCtx;
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, 1280, 720);

  // Header bar with Acer Nitro crimson accent
  ctx.fillStyle = '#151820';
  ctx.fillRect(0, 0, 1280, 66);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(0, 64, 1280, 3);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('ROSSUM  →  DBR VERIFICATION CONSOLE', 44, 41);

  // Blinking live indicator
  const pulseOn = Math.sin(timeSec * 4) > -0.3;
  ctx.fillStyle = pulseOn ? '#34d399' : '#10b981';
  ctx.beginPath();
  ctx.arc(1028, 34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '18px monospace';
  ctx.fillText('DATAGAIN · LIVE', 1046, 41);

  // Left: Source Invoice with animated scan line
  ctx.fillStyle = '#faf8f4';
  ctx.fillRect(42, 96, 550, 582);
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('SOURCE INVOICE #INV-4092', 74, 146);
  ctx.fillStyle = '#71717a';
  ctx.font = '17px monospace';
  ctx.fillText('VENDOR: ACME LOGISTICS PVT LTD', 74, 182);

  const activeRow = Math.floor(timeSec * 1.4) % 6;
  for (let i = 0; i < 6; i++) {
    const y = 226 + i * 62;
    ctx.fillStyle = i === activeRow ? '#fde8e8' : '#e7e1d6';
    ctx.fillRect(74, y, 486, 36);
    ctx.fillStyle = i === activeRow ? '#e11d48' : '#2d6a4f';
    ctx.fillRect(74, y, 130, 36);
  }
  ctx.fillStyle = '#e11d48';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('TOTAL: INR 1,48,250.00', 74, 640);

  // Right: DBR Fields with live verification highlight
  ctx.fillStyle = '#161a24';
  ctx.fillRect(628, 96, 610, 582);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('DBR FORM FIELDS (VERIFIED)', 660, 146);

  ['Invoice Number', 'Vendor Name', 'Tax / GSTIN', 'Invoice Date', 'Line Items', 'Net Payable'].forEach((lbl, idx) => {
    const y = 186 + idx * 74;
    const isActive = idx === activeRow;
    ctx.fillStyle = isActive ? '#2a2230' : '#212736';
    ctx.fillRect(660, y, 546, 54);
    if (isActive) {
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2;
      ctx.strokeRect(660, y, 546, 54);
    }
    ctx.fillStyle = isActive ? '#f8fafc' : '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText(lbl, 682, y + 33);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(isActive ? '⟳ SYNCING' : '✓ MATCHED', 1070, y + 33);
  });

  nitroScreenTex.needsUpdate = true;
}

function createNitroScreenTexture() {
  drawNitroScreen(0);
  return nitroScreenTex;
}

// ---------------------------------------------------------------------------
// Acer Nitro 5 Gaming Laptop Builder (Crimson Backlit Keyboard + Angular Lid)
// ---------------------------------------------------------------------------
function createAcerNitro5() {
  const nitro = new THREE.Group();
  const carbonTex = createBrushedCarbonTextures();

  const bodyMat = new THREE.MeshStandardMaterial({
    map: carbonTex.map,
    bumpMap: carbonTex.bumpMap,
    bumpScale: 0.003,
    roughness: 0.32,
    metalness: 0.62,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xdc143c,
    roughness: 0.3,
    metalness: 0.4,
    emissive: 0x990f2b,
    emissiveIntensity: 0.25,
  });
  const redBacklightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });

  // Base Deck (0.39m x 0.27m)
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.39, 0.02, 0.27, 3, 0.006), bodyMat);
  base.position.y = 0.01;
  nitro.add(base);

  // Crimson-red rear exhaust accent bar & hinge trim
  const rearBar = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.014, 0.018, 2, 0.004), crimsonMat);
  rearBar.position.set(0, 0.012, -0.132);
  nitro.add(rearBar);

  // Red backlit keyboard under-glow plate
  const kbGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.115), redBacklightMat);
  kbGlow.rotation.x = -Math.PI / 2;
  kbGlow.position.set(-0.005, 0.0205, -0.025);
  nitro.add(kbGlow);

  // Instanced Chiclet keys (1 draw call for 71 regular keys + 4 crimson WASD keys)
  const keyGeo = new RoundedBoxGeometry(0.018, 0.004, 0.018, 1, 0.002);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.5 });
  const wasdMat = new THREE.MeshStandardMaterial({
    color: 0x260c12,
    roughness: 0.4,
    emissive: 0xb91c3b,
    emissiveIntensity: 0.55,
  });

  const regularMatrices = [];
  const dummy = new THREE.Object3D();
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 15; c++) {
      const isWasd = (r === 1 && c === 2) || (r === 2 && (c === 1 || c === 2 || c === 3));
      const kx = -0.15 + c * 0.021;
      const ky = 0.022;
      const kz = -0.072 + r * 0.022;
      if (isWasd) {
        const key = new THREE.Mesh(keyGeo, wasdMat);
        key.position.set(kx, ky, kz);
        nitro.add(key);
      } else {
        dummy.position.set(kx, ky, kz);
        dummy.updateMatrix();
        regularMatrices.push(dummy.matrix.clone());
      }
    }
  }
  const instancedKeys = new THREE.InstancedMesh(keyGeo, keyMat, regularMatrices.length);
  regularMatrices.forEach((mat, idx) => instancedKeys.setMatrixAt(idx, mat));
  instancedKeys.instanceMatrix.needsUpdate = true;
  nitro.add(instancedKeys);

  // Trackpad with subtle red border
  const padBorder = new THREE.Mesh(new THREE.PlaneGeometry(0.108, 0.068), crimsonMat);
  padBorder.rotation.x = -Math.PI / 2;
  padBorder.position.set(-0.02, 0.0204, 0.082);
  nitro.add(padBorder);

  const trackpad = new THREE.Mesh(new RoundedBoxGeometry(0.102, 0.003, 0.062, 1, 0.001), bodyMat);
  trackpad.position.set(-0.02, 0.0208, 0.082);
  nitro.add(trackpad);

  // Hinged 15.6" Display Lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.02, -0.125);
  lidPivot.rotation.x = -0.26;

  const lidShell = new THREE.Mesh(new RoundedBoxGeometry(0.39, 0.255, 0.009, 3, 0.004), bodyMat);
  lidShell.position.set(0, 0.128, 0);
  lidPivot.add(lidShell);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.362, 0.212),
    new THREE.MeshPhysicalMaterial({
      map: createNitroScreenTexture(),
      emissiveMap: createNitroScreenTexture(),
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.35,
      roughness: 0.1,
      clearcoat: 1.0,
    })
  );
  screen.position.set(0, 0.132, 0.0052);
  lidPivot.add(screen);

  // Subtle crimson NITRO chin bar
  const nitroChin = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.006), crimsonMat);
  nitroChin.position.set(0, 0.015, 0.0052);
  lidPivot.add(nitroChin);

  nitro.add(lidPivot);
  return nitro;
}

// ---------------------------------------------------------------------------
// Racing-Style Gaming Chair Builder (Black & Crimson Bolsters + 5-Star Base)
// ---------------------------------------------------------------------------
function createGamingChair() {
  const chair = new THREE.Group();

  const blackLeather = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.45, metalness: 0.1 });
  const crimsonLeather = new THREE.MeshStandardMaterial({ color: 0xb91c3b, roughness: 0.42, metalness: 0.1 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.28, metalness: 0.85 });

  // 5-Star Base + Casters
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 20), metalMat);
  hub.position.y = 0.08;
  chair.add(hub);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.028, 0.30, 2, 0.008), metalMat);
    arm.position.set(Math.sin(a) * 0.15, 0.065, Math.cos(a) * 0.15);
    arm.rotation.y = a;
    chair.add(arm);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 16), metalMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.rotation.y = a;
    wheel.position.set(Math.sin(a) * 0.28, 0.028, Math.cos(a) * 0.28);
    chair.add(wheel);
  }

  // Gas Lift Piston
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.34, 16), metalMat);
  piston.position.y = 0.26;
  chair.add(piston);

  // Seat Cushion + Crimson Side Bolsters
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.09, 0.46, 4, 0.025), blackLeather);
  seat.position.set(0, 0.44, 0);
  chair.add(seat);

  [-0.22, 0.22].forEach((x) => {
    const bolster = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.11, 0.44, 3, 0.02), crimsonLeather);
    bolster.position.set(x, 0.46, 0);
    chair.add(bolster);
  });

  // High Racing Backrest + Crimson Wing Bolsters + Pillows
  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.48, 0.20);
  backGroup.rotation.x = 0.12;

  const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.72, 0.085, 4, 0.025), blackLeather);
  backrest.position.set(0, 0.36, 0);
  backGroup.add(backrest);

  [-0.21, 0.21].forEach((x) => {
    const sideWing = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.66, 0.11, 3, 0.02), crimsonLeather);
    sideWing.position.set(x, 0.35, -0.02);
    backGroup.add(sideWing);
  });

  const lumbarPillow = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.14, 0.07, 3, 0.025), crimsonLeather);
  lumbarPillow.position.set(0, 0.15, -0.05);
  backGroup.add(lumbarPillow);

  const headPillow = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.12, 0.065, 3, 0.025), crimsonLeather);
  headPillow.position.set(0, 0.64, -0.05);
  backGroup.add(headPillow);

  chair.add(backGroup);

  // Armrests
  [-0.27, 0.27].forEach((x) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.20, 0.04, 2, 0.008), metalMat);
    post.position.set(x, 0.52, 0.02);
    chair.add(post);

    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.03, 0.26, 3, 0.01), blackLeather);
    pad.position.set(x, 0.62, -0.01);
    chair.add(pad);
  });

  return chair;
}

// ---------------------------------------------------------------------------
// Lighting & Rendering Pipeline (Post-Processing + Adaptive DPR)
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
const isMobileViewport = () => window.innerWidth < 720;
const getTargetDPR = () => Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.5 : 2);

renderer.setPixelRatio(getTargetDPR());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd8d0c3);
scene.fog = new THREE.Fog(0xd8d0c3, 6.5, 14);

const camera = new THREE.PerspectiveCamera(
  isMobileViewport() ? 48 : 38,
  window.innerWidth / window.innerHeight,
  0.05,
  30
);
camera.position.copy(STATIONS.overview.camPos);
if (isMobileViewport()) {
  camera.position.multiplyScalar(1.38);
}

// Post-Processing Composer: RenderPass -> Subtle UnrealBloomPass -> OutputPass
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.22, // subtle bloom strength
  0.35, // radius
  0.90  // high threshold so only LEDs, lamp, & sunlit window bloom
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(STATIONS.overview.target);
controls.minDistance = 0.55;
controls.maxDistance = 2.85;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minPolarAngle = Math.PI * 0.12;
controls.minAzimuthAngle = -Math.PI * 0.28;
controls.maxAzimuthAngle = Math.PI * 0.38;

// Studio Lighting + Dedicated Lamp SpotLight + Rim Light
const shadowRes = isMobileViewport() ? 1024 : 2048;
const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
sunLight.position.set(-2.5, 4.2, 2.8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(shadowRes, shadowRes);
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 12;
sunLight.shadow.camera.left = -2.5;
sunLight.shadow.camera.right = 2.5;
sunLight.shadow.camera.top = 2.5;
sunLight.shadow.camera.bottom = -2.5;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.01;
scene.add(sunLight);

const fillLight = new THREE.HemisphereLight(0xfffaf0, 0x9c8f7d, 0.5);
scene.add(fillLight);

const lampSpot = new THREE.SpotLight(0xffcb85, 6.5, 3.0, Math.PI * 0.28, 0.55, 1.2);
lampSpot.castShadow = true;
lampSpot.shadow.mapSize.set(1024, 1024);
scene.add(lampSpot);
scene.add(lampSpot.target);

// ---------------------------------------------------------------------------
// High-Detail Procedural PBR Textures (Wood, Leather, Plaster, Art)
// ---------------------------------------------------------------------------
function createChairFabricTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = '#202329';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  // Woven mesh / ergonomic fabric cross-hatch
  for (let y = 0; y < 512; y += 6) {
    for (let x = 0; x < 512; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0;
      ctx.fillStyle = alt ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, y, 4, 4);
      btx.fillStyle = alt ? 'rgba(185,185,185,0.45)' : 'rgba(75,75,75,0.45)';
      btx.fillRect(x, y, 4, 4);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createBrushedCarbonTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = '#17191e';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  // Fine brushed anodized grain + subtle carbon weave
  for (let i = 0; i < 600; i++) {
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, y, 512, 1.5);
    btx.fillStyle = i % 2 === 0 ? 'rgba(155,155,155,0.28)' : 'rgba(95,95,95,0.28)';
    btx.fillRect(0, y, 512, 1.5);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createBrushedMetalTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, 256, 256);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 320; i++) {
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, 256, 1);
    btx.fillStyle = i % 2 === 0 ? 'rgba(165,165,165,0.35)' : 'rgba(90,90,90,0.35)';
    btx.fillRect(0, y, 256, 1);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

function createWalnutSlatTexture() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = '#6f482c';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512;
    const w = 1 + Math.random() * 3.5;
    const dark = Math.random() > 0.45;
    ctx.fillStyle = dark ? 'rgba(38, 22, 11, 0.22)' : 'rgba(155, 108, 70, 0.16)';
    ctx.fillRect(x, 0, w, 512);
    btx.fillStyle = dark ? 'rgba(70,70,70,0.4)' : 'rgba(180,180,180,0.3)';
    btx.fillRect(x, 0, w, 512);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createPlasterTexture(baseHex) {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 2.5;
    const light = Math.random() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, y, r, r);
    btx.fillStyle = light ? 'rgba(155,155,155,0.22)' : 'rgba(105,105,105,0.22)';
    btx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  return { map, bumpMap };
}

function createLeatherMatTextures() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 512;
  c.height = b.height = 512;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');

  ctx.fillStyle = '#181a20';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  // Pebbled leather grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, y, s, s);
    btx.fillStyle = i % 2 === 0 ? 'rgba(170,170,170,0.35)' : 'rgba(85,85,85,0.35)';
    btx.fillRect(x, y, s, s);
  }

  // Subtle stitched border
  ctx.strokeStyle = 'rgba(217, 78, 40, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(14, 14, 484, 484);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createEditorialPosterTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 680;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 0, 512, 680);

  // Minimalist Swiss geometric composition
  ctx.fillStyle = '#18181b';
  ctx.fillRect(48, 56, 416, 4);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('SIDDHANT // STUDIO 26', 48, 94);

  ctx.fillStyle = '#d94e28';
  ctx.beginPath();
  ctx.arc(256, 290, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(110, 340, 292, 95);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Precision in Data.', 48, 530);
  ctx.fillStyle = '#52525b';
  ctx.font = '18px monospace';
  ctx.fillText('EXTRACTION · VALIDATION · QA', 48, 568);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(48, 610, 416, 3);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createOakFloorTexture() {
  const c = document.createElement('canvas');
  const b = document.createElement('canvas');
  c.width = b.width = 1024;
  c.height = b.height = 1024;
  const ctx = c.getContext('2d');
  const btx = b.getContext('2d');
  ctx.fillStyle = '#b99974';
  ctx.fillRect(0, 0, 1024, 1024);
  btx.fillStyle = '#909090';
  btx.fillRect(0, 0, 1024, 1024);

  const plankH = 128;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const shade = (row % 3 === 0) ? 'rgba(130, 95, 62, 0.14)' : (row % 3 === 1 ? 'rgba(215, 185, 145, 0.12)' : 'rgba(105, 75, 48, 0.08)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, y, 1024, plankH);

    for (let g = 0; g < 22; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(92, 64, 40, 0.09)' : 'rgba(230, 204, 170, 0.07)';
      ctx.fillRect(0, y + 5 + g * 5.5, 1024, 2);
      btx.fillStyle = g % 2 === 0 ? 'rgba(110,110,110,0.25)' : 'rgba(155,155,155,0.2)';
      btx.fillRect(0, y + 5 + g * 5.5, 1024, 2);
    }

    ctx.fillStyle = 'rgba(68, 46, 28, 0.38)';
    ctx.fillRect(0, y, 1024, 3);
    btx.fillStyle = '#303030';
    btx.fillRect(0, y, 1024, 4);
    const splitX = (row * 347 + 210) % 1024;
    ctx.fillRect(splitX, y, 3, plankH);
    btx.fillRect(splitX, y, 4, plankH);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

// ---------------------------------------------------------------------------
// Physics Simulation System (cannon-es Rigid Bodies + Chair Momentum)
// ---------------------------------------------------------------------------
const physicsWorld = new CANNON.World({
  gravity: new CANNON.Vec3(0, -9.82, 0),
});
physicsWorld.broadphase = new CANNON.SAPBroadphase(physicsWorld);
physicsWorld.allowSleep = true;

const defaultPhysMat = new CANNON.Material('default');
const bouncyPhysMat = new CANNON.Material('bouncy');
physicsWorld.addContactMaterial(
  new CANNON.ContactMaterial(defaultPhysMat, defaultPhysMat, { friction: 0.45, restitution: 0.25 })
);
physicsWorld.addContactMaterial(
  new CANNON.ContactMaterial(defaultPhysMat, bouncyPhysMat, { friction: 0.3, restitution: 0.62 })
);

// Static Floor Plane (y = 0)
const floorBody = new CANNON.Body({ mass: 0, material: defaultPhysMat });
floorBody.addShape(new CANNON.Plane());
floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
physicsWorld.addBody(floorBody);

// Static Back & Left Walls
const backWallBody = new CANNON.Body({ mass: 0, material: defaultPhysMat });
backWallBody.addShape(new CANNON.Box(new CANNON.Vec3(5, 3, 0.06)));
backWallBody.position.set(0.4, 2.5, -0.92);
physicsWorld.addBody(backWallBody);

const leftWallBody = new CANNON.Body({ mass: 0, material: defaultPhysMat });
leftWallBody.addShape(new CANNON.Box(new CANNON.Vec3(0.06, 3, 5)));
leftWallBody.position.set(-1.95, 2.5, 1.5);
physicsWorld.addBody(leftWallBody);

const physicsPairs = []; // { mesh, body }
const physicsMeshes = [];
const chairVel = new THREE.Vector2(0, 0);

// ---------------------------------------------------------------------------
// Architectural Studio Room (Hardwood Floor, Accent Wall, Wood Slats, Window)
// ---------------------------------------------------------------------------
const roomGroup = new THREE.Group();
scene.add(roomGroup);

// Warm Oak Plank Floor with Bump
const oakTex = createOakFloorTexture();
const floorMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 14),
  new THREE.MeshStandardMaterial({
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.52,
    metalness: 0.04,
  })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
roomGroup.add(floorMesh);

// Sage-Charcoal Accent Back Wall (Micro-Plaster)
const sagePlaster = createPlasterTexture('#3b4440');
const backWallMat = new THREE.MeshStandardMaterial({
  map: sagePlaster.map,
  bumpMap: sagePlaster.bumpMap,
  bumpScale: 0.004,
  roughness: 0.88,
});
const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.12), backWallMat);
backWall.position.set(0.4, 2.6, -0.92);
backWall.receiveShadow = true;
roomGroup.add(backWall);

// Warm Alabaster Left Wall with Sunlit Window (Micro-Plaster)
const alabasterPlaster = createPlasterTexture('#e6dfd3');
const leftWallMat = new THREE.MeshStandardMaterial({
  map: alabasterPlaster.map,
  bumpMap: alabasterPlaster.bumpMap,
  bumpScale: 0.003,
  roughness: 0.9,
});
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.2, 10), leftWallMat);
leftWall.position.set(-1.95, 2.6, 1.5);
leftWall.receiveShadow = true;
roomGroup.add(leftWall);

// Crisp Cream Baseboard Trim along Back & Left Walls
const trimMat = new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.6 });
const backTrim = new THREE.Mesh(new THREE.BoxGeometry(10, 0.11, 0.15), trimMat);
backTrim.position.set(0.4, 0.055, -0.90);
backTrim.receiveShadow = true;
roomGroup.add(backTrim);

const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 10), trimMat);
leftTrim.position.set(-1.93, 0.055, 1.5);
leftTrim.receiveShadow = true;
roomGroup.add(leftTrim);

// Architectural Window on Left Wall (Warm Daylight Glow)
const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.35, metalness: 0.5 });
const winFrame = new THREE.Mesh(new RoundedBoxGeometry(0.05, 1.65, 1.35, 2, 0.01), winFrameMat);
winFrame.position.set(-1.88, 1.45, 0.15);
roomGroup.add(winFrame);

const winGlass = new THREE.Mesh(
  new THREE.PlaneGeometry(1.22, 1.52),
  new THREE.MeshBasicMaterial({ color: 0xfff8eb })
);
winGlass.rotation.y = Math.PI / 2;
winGlass.position.set(-1.85, 1.45, 0.15);
roomGroup.add(winGlass);

// Window Cross Mullions
const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.56, 0.03), winFrameMat);
mullionV.position.set(-1.87, 1.45, 0.15);
roomGroup.add(mullionV);
const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 1.26), winFrameMat);
mullionH.position.set(-1.87, 1.45, 0.15);
roomGroup.add(mullionH);

// Walnut Acoustic Wood Slat Panel behind Desk
const slatBacking = new THREE.Mesh(
  new THREE.BoxGeometry(1.75, 2.25, 0.02),
  new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.9 })
);
slatBacking.position.set(0, 1.15, -0.85);
slatBacking.receiveShadow = true;
roomGroup.add(slatBacking);

const walnutTex = createWalnutSlatTexture();
const slatWoodMat = new THREE.MeshStandardMaterial({
  map: walnutTex.map,
  bumpMap: walnutTex.bumpMap,
  bumpScale: 0.007,
  roughness: 0.45,
  metalness: 0.05,
});
const slatGeo = new RoundedBoxGeometry(0.045, 2.22, 0.026, 2, 0.005);
const slatInstanced = new THREE.InstancedMesh(slatGeo, slatWoodMat, 18);
const slatDummy = new THREE.Object3D();
for (let i = 0; i < 18; i++) {
  slatDummy.position.set(-0.81 + i * 0.095, 1.15, -0.835);
  slatDummy.updateMatrix();
  slatInstanced.setMatrixAt(i, slatDummy.matrix);
}
slatInstanced.instanceMatrix.needsUpdate = true;
slatInstanced.castShadow = true;
slatInstanced.receiveShadow = true;
roomGroup.add(slatInstanced);

// Floating Walnut Shelf + Ceramic Vase & Leaning Mini-Frame
const wallShelf = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.035, 0.20, 2, 0.008), slatWoodMat);
wallShelf.position.set(-0.15, 1.68, -0.74);
wallShelf.castShadow = true;
wallShelf.receiveShadow = true;
roomGroup.add(wallShelf);

const vasePts = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.045, 0),
  new THREE.Vector2(0.065, 0.07),
  new THREE.Vector2(0.032, 0.16),
  new THREE.Vector2(0.038, 0.19),
];
const shelfVase = new THREE.Mesh(
  new THREE.LatheGeometry(vasePts, 24),
  new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: 0.35, clearcoat: 0.5 })
);
shelfVase.position.set(-0.42, 1.698, -0.74);
shelfVase.castShadow = true;
roomGroup.add(shelfVase);

const miniFrame = new THREE.Mesh(
  new RoundedBoxGeometry(0.18, 0.22, 0.018, 2, 0.004),
  winFrameMat
);
miniFrame.position.set(0.12, 1.80, -0.75);
miniFrame.rotation.x = -0.14;
miniFrame.rotation.y = -0.18;
miniFrame.castShadow = true;
roomGroup.add(miniFrame);

const artFrame = new THREE.Mesh(
  new RoundedBoxGeometry(0.46, 0.60, 0.025, 2, 0.006),
  winFrameMat
);
artFrame.position.set(1.25, 1.52, -0.84);
artFrame.castShadow = true;
roomGroup.add(artFrame);

const artMatte = new THREE.Mesh(
  new THREE.PlaneGeometry(0.39, 0.52),
  new THREE.MeshStandardMaterial({ map: createEditorialPosterTexture(), roughness: 0.82 })
);
artMatte.position.set(1.25, 1.52, -0.825);
roomGroup.add(artMatte);

// Subtle Sunlight Dust Motes
const dustCount = 90;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = -1.6 + Math.random() * 2.8;
  dustPos[i * 3 + 1] = 0.5 + Math.random() * 1.7;
  dustPos[i * 3 + 2] = -0.6 + Math.random() * 1.5;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMotes = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({ color: 0xfff5e0, size: 0.012, transparent: true, opacity: 0.45 })
);
roomGroup.add(dustMotes);

// ---------------------------------------------------------------------------
// Loading Manager + GLTF / HDRI Loaders
// ---------------------------------------------------------------------------
const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => {
  const pct = Math.round((loaded / total) * 100);
  if (loaderStatus) loaderStatus.textContent = `Loading real 3D studio… ${pct}%`;
};
manager.onLoad = () => {
  if (loaderOverlay) loaderOverlay.classList.add('done');
  playIntroAnimation();
};

const pmremGenerator = new THREE.PMREMGenerator(renderer);
new RGBELoader(manager).load('assets/studio.hdr', (hdrTexture) => {
  hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = pmremGenerator.fromEquirectangular(hdrTexture).texture;
  scene.environmentIntensity = 0.85;
  hdrTexture.dispose();
  pmremGenerator.dispose();
});

const gltfLoader = new GLTFLoader(manager);
const interactiveGroups = [];

function registerInteractive(group, stationKey) {
  group.userData.station = stationKey;
  group.userData.baseY = group.position.y;
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.station = stationKey;
    }
  });
  interactiveGroups.push(group);
}

function normalizeAndPlace(model, { targetSize, axis = 'max', x = 0, y = 0, z = 0, rotX = 0, rotY = 0, rotZ = 0, station = null }) {
  const wrapper = new THREE.Group();
  wrapper.add(model);

  if (rotX) model.rotation.x = rotX;
  if (rotZ) model.rotation.z = rotZ;

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);

  const refDim = axis === 'x' ? size.x : axis === 'y' ? size.y : Math.max(size.x, size.y, size.z);
  const scale = targetSize / Math.max(refDim, 0.0001);
  model.scale.setScalar(scale);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y;

  wrapper.position.set(x, y, z);
  wrapper.rotation.y = rotY;
  wrapper.userData.baseY = y;

  wrapper.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (station) child.userData.station = station;
    }
  });

  if (station) {
    wrapper.userData.station = station;
    interactiveGroups.push(wrapper);
  }

  scene.add(wrapper);
  return { wrapper, box: new THREE.Box3().setFromObject(wrapper) };
}

// Build Sleek Modern Walnut & Matte-Black Steel Studio Desk
(() => {
  const deskGroup = new THREE.Group();
  const deskW = 1.72;
  const deskD = 0.84;
  const deskH = 0.75;
  const topThick = 0.042;

  const steelTex = createBrushedMetalTextures();
  const topMat = new THREE.MeshStandardMaterial({
    map: walnutTex.map,
    bumpMap: walnutTex.bumpMap,
    bumpScale: 0.009,
    roughness: 0.36,
    metalness: 0.06,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    map: steelTex.map,
    bumpMap: steelTex.bumpMap,
    bumpScale: 0.003,
    roughness: 0.28,
    metalness: 0.86,
  });

  // Beveled Walnut Tabletop
  const topMesh = new THREE.Mesh(
    new RoundedBoxGeometry(deskW, topThick, deskD, 4, 0.012),
    topMat
  );
  topMesh.position.y = deskH - topThick / 2;
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  deskGroup.add(topMesh);

  // Matte-Black Steel T-Frame Legs + Crossbar
  const legH = deskH - topThick;
  [-0.72, 0.72].forEach((lx) => {
    const col = new THREE.Mesh(new RoundedBoxGeometry(0.055, legH, 0.075, 2, 0.008), frameMat);
    col.position.set(lx, legH / 2, -0.02);
    col.castShadow = true;
    deskGroup.add(col);

    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.032, 0.68, 2, 0.008), frameMat);
    foot.position.set(lx, 0.016, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    deskGroup.add(foot);

    const bracket = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.025, 0.56, 2, 0.006), frameMat);
    bracket.position.set(lx, legH - 0.012, 0);
    deskGroup.add(bracket);
  });

  const crossbar = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.04, 0.04, 2, 0.006), frameMat);
  crossbar.position.set(0, legH - 0.06, -0.18);
  crossbar.castShadow = true;
  deskGroup.add(crossbar);

  scene.add(deskGroup);

  const deskY = deskH;

  // Static Physics Collider for Modern Walnut Desk Surface + Invisible Low Edge Rails
  const deskBody = new CANNON.Body({ mass: 0, material: defaultPhysMat });
  deskBody.addShape(new CANNON.Box(new CANNON.Vec3(deskW / 2, topThick / 2, deskD / 2)));
  deskBody.position.set(0, deskH - topThick / 2, 0);
  physicsWorld.addBody(deskBody);

  // Subtle physical desk props (2 Data Cubes + 1 Brass Sphere) with real gravity & bounce
  const physCubeGeo = new RoundedBoxGeometry(0.048, 0.048, 0.048, 2, 0.008);
  const physSpecs = [
    { pos: [-0.66, deskY + 0.14, 0.24], color: 0xd94e28, type: 'box' },
    { pos: [-0.59, deskY + 0.22, 0.20], color: 0x1e3a5f, type: 'box' },
    { pos: [0.68, deskY + 0.18, 0.24], color: 0xd4a64a, type: 'sphere' },
  ];

  physSpecs.forEach((spec, idx) => {
    const isSphere = spec.type === 'sphere';
    const mesh = new THREE.Mesh(
      isSphere ? new THREE.SphereGeometry(0.026, 24, 24) : physCubeGeo,
      new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: isSphere ? 0.22 : 0.38,
        metalness: isSphere ? 0.88 : 0.15,
      })
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.physicsIndex = idx;
    scene.add(mesh);

    const body = new CANNON.Body({
      mass: 0.25,
      material: bouncyPhysMat,
      linearDamping: 0.18,
      angularDamping: 0.25,
    });
    body.addShape(isSphere ? new CANNON.Sphere(0.026) : new CANNON.Box(new CANNON.Vec3(0.024, 0.024, 0.024)));
    body.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    physicsWorld.addBody(body);

    physicsPairs.push({ mesh, body });
    physicsMeshes.push(mesh);
  });

  // Update camera focus targets to exact desk height
  STATIONS.overview.target.set(0, deskY + 0.06, -0.02);
  STATIONS.experience.target.set(0, deskY + 0.12, -0.05);
  STATIONS.skills.target.set(-0.46, deskY + 0.04, 0.08);
  STATIONS.education.target.set(0.55, deskY + 0.12, -0.18);
  STATIONS.contact.target.set(0.36, deskY + 0.04, 0.16);
  controls.target.copy(STATIONS.overview.target);

  // Textured Pebbled Leather Desk Mat with Crimson Stitched Trim
  const leatherTex = createLeatherMatTextures();
  const deskMat = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.005, 0.38, 2, 0.002),
    new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  deskMat.position.set(0, deskY + 0.0025, -0.02);
  deskMat.receiveShadow = true;
  scene.add(deskMat);

  // 1. HERO: Acer Nitro 5 Gaming Laptop (Center, Interactive: Experience)
  const nitro = createAcerNitro5();
  nitro.position.set(0, deskY + 0.004, -0.05);
  registerInteractive(nitro, 'experience');
  scene.add(nitro);

  // 2. Desk Lamp aimed directly onto the Acer Nitro 5 Laptop!
  gltfLoader.load('assets/desk_lamp_arm_01/desk_lamp_arm_01_1k.gltf', (g) => {
    normalizeAndPlace(g.scene, {
      targetSize: 0.50,
      axis: 'y',
      x: -0.44,
      y: deskY,
      z: -0.22,
      rotY: -2.15, // Rotated further toward the Acer Nitro 5 laptop center
    });
    lampSpot.position.set(-0.28, deskY + 0.44, -0.14);
    lampSpot.target.position.set(0, deskY + 0.06, -0.04);
  });

  // 3. REAL APPLE: iPad Pro (Upright on left-front, Interactive: Skills)
  gltfLoader.load('assets/apple/ipad-pro-m5.glb', (g) => {
    normalizeAndPlace(g.scene, {
      targetSize: 0.28,
      axis: 'max',
      x: -0.48,
      y: deskY,
      z: 0.08,
      rotX: 0,
      rotY: 0.32,
      station: 'skills',
    });
  });

  // 4. REAL APPLE: iPhone 17 Pro (Neatly organized right-front, Interactive: Contact)
  gltfLoader.load('assets/apple/iphone-17-pro.glb', (g) => {
    normalizeAndPlace(g.scene, {
      targetSize: 0.16,
      axis: 'max',
      x: 0.36,
      y: deskY,
      z: 0.18,
      rotX: -Math.PI / 2,
      rotY: -0.22,
      station: 'contact',
    });
  });

  // 5. REAL APPLE: AirPods Max (Neatly resting flat on right side of desk)
  gltfLoader.load('assets/apple/airpods-max.glb', (g) => {
    normalizeAndPlace(g.scene, {
      targetSize: 0.21,
      axis: 'max',
      x: 0.52,
      y: deskY,
      z: 0.08,
      rotX: -Math.PI / 2,
      rotY: -0.45,
    });
  });

  // 7. Encyclopedia Book Set (Back-right corner, Interactive: Education)
  gltfLoader.load('assets/book_encyclopedia_set_01/book_encyclopedia_set_01_1k.gltf', (g) => {
    normalizeAndPlace(g.scene, {
      targetSize: 0.34,
      axis: 'max',
      x: 0.56,
      y: deskY,
      z: -0.18,
      rotY: -0.15,
      station: 'education',
    });
  });

  // 8. Compact Potted Plant (Right side of desk on floor, clear of desk & walls)
  gltfLoader.load('assets/potted_plant.glb', (g) => {
    const { wrapper } = normalizeAndPlace(g.scene, {
      targetSize: 0.72,
      axis: 'y',
      x: 1.12,
      y: 0,
      z: 0.08,
      rotY: -0.4,
    });
    plantWrapper = wrapper;
  });

  // 9. Real Ergonomic / Gaming Chair GLB (Woven Charcoal Fabric + Brushed Steel Base + Draggable)
  const chairFabric = createChairFabricTextures();
  const chairSteel = createBrushedMetalTextures();
  gltfLoader.load('assets/ergonomic_chair.glb', (g) => {
    g.scene.traverse((c) => {
      if (c.isMesh) {
        const name = (c.name || '').toLowerCase();
        const isBase = name.includes('leg') || name.includes('base') || name.includes('wheel') || name.includes('metal');
        c.material = isBase
          ? new THREE.MeshStandardMaterial({
              map: chairSteel.map,
              bumpMap: chairSteel.bumpMap,
              bumpScale: 0.003,
              roughness: 0.26,
              metalness: 0.88,
            })
          : new THREE.MeshStandardMaterial({
              map: chairFabric.map,
              bumpMap: chairFabric.bumpMap,
              bumpScale: 0.006,
              roughness: 0.72,
              metalness: 0.08,
            });
        c.userData.draggable = 'chair';
      }
    });
    const { wrapper } = normalizeAndPlace(g.scene, {
      targetSize: 1.12,
      axis: 'y',
      x: -0.18,
      y: 0,
      z: 0.64,
      rotY: Math.PI + 0.38,
    });
    chairWrapper = wrapper;
  });
})();

// ---------------------------------------------------------------------------
// Camera Transition, Raycasting & UI Wiring
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragIntersect = new THREE.Vector3();
const chairDragOffset = new THREE.Vector3();
let chairWrapper = null;
let plantWrapper = null;
let isDraggingChair = false;
let hoveredStation = null;
let isTransitioning = false;
let targetCamPos = STATIONS.overview.camPos.clone();
let targetLookAt = STATIONS.overview.target.clone();

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

let activeCamTween = null;

function playIntroAnimation() {
  const endPos = STATIONS.overview.camPos.clone();
  if (isMobileViewport()) endPos.multiplyScalar(1.38);

  camera.position.set(endPos.x + 0.75, endPos.y + 0.55, endPos.z + 0.75);
  if (activeCamTween) activeCamTween.kill();
  activeCamTween = gsap.to(camera.position, {
    x: endPos.x,
    y: endPos.y,
    z: endPos.z,
    duration: 1.65,
    ease: 'power3.out',
  });

  gsap.from('.topbar, .intro-card, .station-dock', {
    y: 18,
    opacity: 0,
    duration: 0.85,
    stagger: 0.1,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });
}

function selectStation(stationKey) {
  const st = STATIONS[stationKey];
  if (!st) return;

  const endPos = st.camPos.clone();
  if (isMobileViewport() && stationKey === 'overview') {
    endPos.multiplyScalar(1.38);
  }

  if (activeCamTween) activeCamTween.kill();
  activeCamTween = gsap.timeline()
    .to(camera.position, {
      x: endPos.x,
      y: endPos.y,
      z: endPos.z,
      duration: 1.1,
      ease: 'power3.inOut',
    }, 0)
    .to(controls.target, {
      x: st.target.x,
      y: st.target.y,
      z: st.target.z,
      duration: 1.1,
      ease: 'power3.inOut',
    }, 0);

  // Subtle tactile pop on clicked 3D object
  const targetGroup = interactiveGroups.find((g) => g.userData.station === stationKey);
  if (targetGroup) {
    gsap.fromTo(
      targetGroup.scale,
      { x: 1, y: 1, z: 1 },
      { x: 1.035, y: 1.035, z: 1.035, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }
    );
  }

  dockButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.station === stationKey);
  });

  if (stationKey === 'overview') {
    detailDrawer.classList.remove('open');
    detailDrawer.setAttribute('aria-hidden', 'true');
    introCard.classList.remove('hidden');
  } else {
    introCard.classList.add('hidden');
    drawerKicker.textContent = st.kicker;
    drawerBody.innerHTML = st.html;
    detailDrawer.classList.add('open');
    detailDrawer.setAttribute('aria-hidden', 'false');

    const copyBtn = document.getElementById('drawer-copy-email');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText('siddofficial107@gmail.com');
        } catch {
          // ignore
        }
        showToast('Email copied: siddofficial107@gmail.com');
      });
    }
  }
}

dockButtons.forEach((btn) => {
  btn.addEventListener('click', () => selectStation(btn.dataset.station));
});
closeDrawerBtn.addEventListener('click', () => selectStation('overview'));
resetViewBtn.addEventListener('click', () => selectStation('overview'));

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') selectStation('overview');
});

controls.addEventListener('start', () => {
  isTransitioning = false;
  if (activeCamTween) activeCamTween.kill();
});

let pointerDownPos = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (chairWrapper) {
    raycaster.setFromCamera(pointer, camera);
    const chairHits = raycaster.intersectObject(chairWrapper, true);
    if (chairHits.length > 0 && raycaster.ray.intersectPlane(floorPlane, dragIntersect)) {
      isDraggingChair = true;
      controls.enabled = false;
      chairDragOffset.copy(chairWrapper.position).sub(dragIntersect);
      canvas.style.cursor = 'grabbing';
    }
  }
});

canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  if (isDraggingChair && chairWrapper && raycaster.ray.intersectPlane(floorPlane, dragIntersect)) {
    const prevX = chairWrapper.position.x;
    const prevZ = chairWrapper.position.z;
    const nextX = THREE.MathUtils.clamp(dragIntersect.x + chairDragOffset.x, -1.35, 1.45);
    const nextZ = THREE.MathUtils.clamp(dragIntersect.z + chairDragOffset.z, 0.50, 1.65);
    chairVel.set(nextX - prevX, nextZ - prevZ);
    chairWrapper.position.x = nextX;
    chairWrapper.position.z = nextZ;
    chairWrapper.rotation.y += (nextX - prevX) * 0.45;
    hoverTooltip.classList.remove('visible');
    return;
  }

  const physHits = raycaster.intersectObjects(physicsMeshes, false);
  if (physHits.length > 0) {
    hoveredStation = null;
    canvas.style.cursor = 'pointer';
    tooltipLabel.textContent = 'Click to Impulse (Physics)';
    hoverTooltip.style.left = `${e.clientX}px`;
    hoverTooltip.style.top = `${e.clientY}px`;
    hoverTooltip.classList.add('visible');
    return;
  }

  const hits = raycaster.intersectObjects(interactiveGroups, true);

  if (hits.length > 0) {
    const station = hits[0].object.userData.station;
    hoveredStation = station;
    canvas.style.cursor = 'pointer';
    tooltipLabel.textContent = STATIONS[station].label;
    hoverTooltip.style.left = `${e.clientX}px`;
    hoverTooltip.style.top = `${e.clientY}px`;
    hoverTooltip.classList.add('visible');
    return;
  }

  if (chairWrapper) {
    const chairHits = raycaster.intersectObject(chairWrapper, true);
    if (chairHits.length > 0) {
      hoveredStation = null;
      canvas.style.cursor = 'grab';
      tooltipLabel.textContent = 'Drag to Move & Swivel Chair';
      hoverTooltip.style.left = `${e.clientX}px`;
      hoverTooltip.style.top = `${e.clientY}px`;
      hoverTooltip.classList.add('visible');
      return;
    }
  }

  hoveredStation = null;
  canvas.style.cursor = 'grab';
  hoverTooltip.classList.remove('visible');
});

canvas.addEventListener('pointerup', (e) => {
  if (isDraggingChair) {
    isDraggingChair = false;
    controls.enabled = true;
    canvas.style.cursor = 'grab';
    return;
  }
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist < 6) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const physHits = raycaster.intersectObjects(physicsMeshes, false);
    if (physHits.length > 0) {
      const idx = physHits[0].object.userData.physicsIndex;
      const body = physicsPairs[idx]?.body;
      if (body) {
        body.wakeUp();
        body.applyImpulse(new CANNON.Vec3((Math.random() - 0.5) * 0.5, 1.15, (Math.random() - 0.5) * 0.5));
      }
      return;
    }
    if (hoveredStation) {
      selectStation(hoveredStation);
    }
  }
});

window.addEventListener('resize', () => {
  camera.fov = isMobileViewport() ? 48 : 38;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(getTargetDPR());
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
});

// Freeze static room matrices for zero per-frame transform overhead
roomGroup.traverse((obj) => {
  if (obj.isMesh && obj !== dustMotes) {
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
  }
});

// ---------------------------------------------------------------------------
// Animation Loop
// ---------------------------------------------------------------------------
let lastScreenDraw = 0;
let lastPhysTime = performance.now();

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastPhysTime) * 0.001, 0.05);
  lastPhysTime = now;
  const sec = now * 0.001;
  const t = now * 0.0002;

  // Step cannon-es physics world & sync meshes
  physicsWorld.step(1 / 60, dt, 3);
  for (let i = 0; i < physicsPairs.length; i++) {
    const { mesh, body } = physicsPairs[i];
    mesh.position.copy(body.position);
    mesh.quaternion.copy(body.quaternion);
    // Reset onto desk if knocked off edge
    if (body.position.y < 0.1) {
      body.position.set(i === 2 ? 0.68 : -0.64, 0.95, 0.22);
      body.velocity.set(0, 0, 0);
      body.angularVelocity.set(0, 0, 0);
    }
  }

  // Chair momentum coasting & damping after release
  if (!isDraggingChair && chairWrapper && chairVel.lengthSq() > 0.000001) {
    chairWrapper.position.x = THREE.MathUtils.clamp(chairWrapper.position.x + chairVel.x, -1.35, 1.45);
    chairWrapper.position.z = THREE.MathUtils.clamp(chairWrapper.position.z + chairVel.y, 0.50, 1.65);
    chairWrapper.rotation.y += chairVel.x * 0.35;
    chairVel.multiplyScalar(0.90);
  }

  // Live animated Rossum -> DBR verification console on Acer Nitro 5 (~8 FPS)
  if (now - lastScreenDraw > 125) {
    drawNitroScreen(sec);
    lastScreenDraw = now;
  }

  // Gentle breeze sway on potted plant & subtle lamp warmth pulse
  if (plantWrapper) {
    plantWrapper.rotation.z = Math.sin(sec * 1.1) * 0.015;
    plantWrapper.rotation.x = Math.cos(sec * 0.85) * 0.01;
  }
  lampSpot.intensity = 6.5 + Math.sin(sec * 2.4) * 0.35;

  dustMotes.rotation.y = Math.sin(t) * 0.06;
  dustMotes.position.y = Math.sin(t * 2.1) * 0.02;

  interactiveGroups.forEach((grp) => {
    const isHovered = grp.userData.station === hoveredStation;
    const targetY = grp.userData.baseY + (isHovered ? 0.025 : 0);
    grp.position.y += (targetY - grp.position.y) * 0.14;
  });

  controls.update();

  // Keep camera strictly inside room walls and above floor
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -1.65, 3.2);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -0.55, 3.4);
  camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.35, 3.2);

  composer.render();
  window.__PORTFOLIO_STATS__ = {
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  };
}

animate();
