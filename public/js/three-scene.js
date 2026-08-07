import * as THREE from '/vendor/three/three.module.min.js';

const wrap = document.getElementById('hero-canvas-wrap');
const canvas = document.getElementById('hero-3d');

if (wrap && canvas && window.WebGLRenderingContext) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, wrap.clientWidth / wrap.clientHeight, 0.1, 100);
  camera.position.set(0, 0.3, 6.2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xe8541e, 55, 20);
  keyLight.position.set(3, 3, 4);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0xffffff, 35, 20);
  fillLight.position.set(-4, -2, 3);
  scene.add(fillLight);

  const hemi = new THREE.HemisphereLight(0xffcbb0, 0xffffff, 0.55);
  scene.add(hemi);

  const textureLoader = new THREE.TextureLoader();
  const logoTexture = textureLoader.load('/img/logo.jpg');
  logoTexture.colorSpace = THREE.SRGBColorSpace;

  const logoMaterial = new THREE.MeshStandardMaterial({ map: logoTexture, roughness: 0.4, metalness: 0.1 });
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0xe8541e, roughness: 0.45, metalness: 0.12 });

  const cardGeo = new THREE.BoxGeometry(2.6, 2.6, 0.22);
  const cardMaterials = [edgeMaterial, edgeMaterial, edgeMaterial, edgeMaterial, logoMaterial, logoMaterial];
  const logoCard = new THREE.Mesh(cardGeo, cardMaterials);
  scene.add(logoCard);

  const ringGeo = new THREE.TorusGeometry(1.85, 0.03, 12, 80);
  const ringMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.15 });
  const ring = new THREE.Mesh(ringGeo, ringMaterial);
  ring.rotation.x = Math.PI / 2.3;
  scene.add(ring);

  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  const orbColors = [0xe8541e, 0xffffff, 0xe8541e];
  const orbs = [];
  for (let i = 0; i < 3; i += 1) {
    const geo = new THREE.IcosahedronGeometry(0.15 - i * 0.02, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: orbColors[i],
      emissive: orbColors[i],
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    const mesh = new THREE.Mesh(geo, mat);
    const radius = 2.5 + i * 0.55;
    const speed = 0.35 + i * 0.15;
    const yOff = i * 1.3;
    orbs.push({ mesh, radius, speed, yOff });
    orbitGroup.add(mesh);
  }

  let mouseX = 0;
  let mouseY = 0;
  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  function onResize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();

  function animate() {
    const t = clock.getElapsedTime();

    logoCard.rotation.y = t * 0.5 + mouseX * 0.4;
    logoCard.rotation.x = mouseY * 0.15;
    logoCard.position.y = Math.sin(t * 0.9) * 0.12;

    ring.rotation.z = t * 0.2;

    orbs.forEach((o) => {
      o.mesh.position.x = Math.cos(t * o.speed + o.yOff) * o.radius;
      o.mesh.position.z = Math.sin(t * o.speed + o.yOff) * o.radius - 1;
      o.mesh.position.y = Math.sin(t * o.speed * 1.4 + o.yOff) * 0.6;
      o.mesh.rotation.x += 0.01;
      o.mesh.rotation.y += 0.015;
    });

    camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
}
