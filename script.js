// THREE is provided globally via CDN script in index.html

// Mobile menu toggle
const menuButton = document.getElementById('menuButton');
const mobileMenu = document.getElementById('mobileMenu');
menuButton?.addEventListener('click', () => {
  mobileMenu?.classList.toggle('hidden');
});

// Active link highlighting using IntersectionObserver
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const linkById = new Map(
  Array.from(navLinks).map(a => [a.getAttribute('href')?.replace('#',''), a])
);

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const id = entry.target.getAttribute('id');
    const link = linkById.get(id || '');
    if (!link) return;
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('text-white'));
      link.classList.add('text-white');
    }
  });
}, { root: null, rootMargin: '0px 0px -65% 0px', threshold: 0.25 });

sections.forEach(sec => observer.observe(sec));

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Contact form (optional progressive enhancement)
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
form?.addEventListener('submit', async (e) => {
  if (!form.action || form.action.includes('your-id')) return; // skip if not configured
  e.preventDefault();
  statusEl.textContent = 'Sending...';
  try {
    const data = new FormData(form);
    const res = await fetch(form.action, { method: 'POST', body: data, headers: { 'Accept': 'application/json' }});
    if (res.ok) {
      statusEl.textContent = 'Thanks! Your message has been sent.';
      form.reset();
    } else {
      statusEl.textContent = 'Something went wrong. Please try again.';
    }
  } catch (err) {
    statusEl.textContent = 'Network error. Please try again.';
  }
});

// ---- 3D Particle Background (Three.js) ----
const canvas = document.getElementById('particles-canvas');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  // Particles
  const PARTICLE_COUNT = 1200;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    positions[i3 + 0] = (Math.random() - 0.5) * 14; // x
    positions[i3 + 1] = (Math.random() - 0.5) * 10; // y
    positions[i3 + 2] = (Math.random() - 0.5) * 12; // z

    // Soft indigo/cyan mix
    const c = new THREE.Color().setHSL(0.62 + Math.random() * 0.12, 0.7, 0.6);
    colors[i3 + 0] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.035,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // Animation
  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();
    points.rotation.y = t * 0.03;
    points.rotation.x = Math.sin(t * 0.2) * 0.05;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // Resize handling
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // Subtle parallax with mouse
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    targetX = x * 0.2;
    targetY = -y * 0.15;
  });
  setInterval(() => {
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
  }, 16);
}

// ---- Typing effect for role ----
const typedEl = document.getElementById('typed-role');
if (typedEl) {
  const text = 'Web Developer';
  let i = 0;
  function type() {
    if (i <= text.length) {
      typedEl.textContent = text.slice(0, i);
      i++;
      setTimeout(type, 90);
    } else {
      // pause then loop typing effect
      setTimeout(() => {
        i = 0;
        type();
      }, 1200);
    }
  }
  type();
}

// ---- Current Status slider ----
const sliderModal = document.getElementById('sliderModal');
const sliderImg = document.getElementById('sliderImage');
const sliderTitle = document.getElementById('sliderTitle');
const sliderCaption = document.getElementById('sliderCaption');
const btnPrev = document.getElementById('sliderPrev');
const btnNext = document.getElementById('sliderNext');
const btnClose = document.getElementById('sliderClose');
const statusRow = document.getElementById('statusRow');
// note: statusLeft/statusRight buttons were removed from HTML by request

// PDF modal elements
const pdfModal = document.getElementById('pdfModal');
const pdfClose = document.getElementById('pdfClose');
const pdfTitle = document.getElementById('pdfTitle');
const pdfList = document.getElementById('pdfList');

let slides = [];
let idx = 0;

function showSlide(i){
  if (!slides.length || !sliderImg) return;
  idx = (i + slides.length) % slides.length;
  const src = slides[idx];
  sliderImg.src = src;
  sliderCaption.textContent = `Image ${idx+1} of ${slides.length}`;
}

function openSlider(title, images){
  if (!sliderModal) return;
  sliderTitle.textContent = title || 'Current Status';
  slides = images.filter(Boolean).map(s => s.trim());
  idx = 0;
  showSlide(idx);
  sliderModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeSlider(){
  if (!sliderModal) return;
  sliderModal.classList.add('hidden');
  document.body.style.overflow = '';
}

// Open slider from any status card
statusRow?.addEventListener('click', (e) => {
  const el = e.target instanceof Element ? e.target.closest('.status-card') : null;
  if (!el) return;
  const title = el.getAttribute('data-title') || 'Current Status';
  const imageList = (el.getAttribute('data-images') || '').split(',').map(s => s.trim()).filter(Boolean);
  const pdfs = (el.getAttribute('data-pdfs') || '').split(',').map(s => s.trim()).filter(Boolean);
  if (imageList.length) { openSlider(title, imageList); return; }
  if (pdfs.length) {
    // populate PDF modal
    if (pdfList) {
      pdfList.innerHTML = '';
      pdfs.forEach((file) => {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = file;
        const actions = document.createElement('span');
        actions.style.display = 'inline-flex';
        actions.style.gap = '.5rem';
        actions.style.marginLeft = '.5rem';

        const openBtn = document.createElement('a');
        openBtn.href = file;
        openBtn.target = '_blank';
        openBtn.rel = 'noopener';
        openBtn.textContent = 'Open';
        openBtn.className = 'btn-link';

        const dlBtn = document.createElement('a');
        dlBtn.href = file;
        dlBtn.download = '';
        dlBtn.textContent = 'Download';
        dlBtn.className = 'btn-link';

        actions.appendChild(openBtn);
        actions.appendChild(dlBtn);
        li.appendChild(name);
        li.appendChild(actions);
        pdfList.appendChild(li);
      });
    }
    if (pdfTitle) pdfTitle.textContent = title || 'Documents';
    pdfModal?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    return;
  }
});

btnPrev?.addEventListener('click', () => showSlide(idx-1));
btnNext?.addEventListener('click', () => showSlide(idx+1));
btnClose?.addEventListener('click', closeSlider);
sliderModal?.addEventListener('click', (e) => { if (e.target === sliderModal) closeSlider(); });
pdfModal?.addEventListener('click', (e) => { if (e.target === pdfModal) { pdfModal.classList.add('hidden'); document.body.style.overflow=''; } });
pdfClose?.addEventListener('click', () => { pdfModal?.classList.add('hidden'); document.body.style.overflow=''; });
window.addEventListener('keydown', (e) => {
  if (sliderModal?.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeSlider();
  if (e.key === 'ArrowLeft') showSlide(idx-1);
  if (e.key === 'ArrowRight') showSlide(idx+1);
});

// No explicit left/right buttons per latest spec; users can swipe/drag or use wheel to scroll horizontally

// Contact: toggle details and social icons on click
const phoneBlinkBtn = document.getElementById('phoneBlink');
const contactDetails = document.getElementById('contactDetails');
const contactIcons = document.getElementById('contactIcons');
const toggleContact = () => {
  contactDetails?.classList.toggle('hidden');
  contactIcons?.classList.toggle('hidden');
};
phoneBlinkBtn?.addEventListener('click', toggleContact);
contactDetails?.addEventListener('click', toggleContact);
contactIcons?.addEventListener('click', toggleContact);
