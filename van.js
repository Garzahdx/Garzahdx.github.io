const slides = document.querySelectorAll('.slide');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    } else {
      entry.target.classList.remove('visible');
    }
  });
}, {
  threshold: 0.15
});

slides.forEach(slide => observer.observe(slide));

// Click a gallery photo to see it full size
// Photo viewer: tap a gallery photo, then swipe (or use arrows/keys)
// through the rest of that section's photos.
const lightbox = document.querySelector('.lightbox');
const lbTrack = lightbox.querySelector('.lb-track');
const lbCount = lightbox.querySelector('.lb-count');
const lbCaption = lightbox.querySelector('.lightbox-caption');
const lbPrev = lightbox.querySelector('.lb-prev');
const lbNext = lightbox.querySelector('.lb-next');
let lbPhotos = [];
let lbIndex = 0;

function lbCurrent() {
  const w = lbTrack.clientWidth || 1;
  return Math.min(lbPhotos.length - 1, Math.max(0, Math.round(lbTrack.scrollLeft / w)));
}

function lbUpdate() {
  lbIndex = lbCurrent();
  const photo = lbPhotos[lbIndex];
  if (!photo) return;
  lbCount.textContent = lbPhotos.length > 1 ? (lbIndex + 1) + ' / ' + lbPhotos.length : '';
  lbCaption.textContent = photo.alt;
  lbPrev.hidden = lbIndex === 0;
  lbNext.hidden = lbIndex === lbPhotos.length - 1;
}

function lbGo(i) {
  lbTrack.scrollTo({ left: i * lbTrack.clientWidth, behavior: 'smooth' });
}

function openLightbox(photos, start) {
  lbPhotos = photos;
  lbTrack.innerHTML = '';
  photos.forEach(p => {
    const slide = document.createElement('div');
    slide.className = 'lb-slide';
    const img = document.createElement('img');
    img.src = p.currentSrc || p.src;
    img.alt = p.alt;
    img.draggable = false;
    slide.appendChild(img);
    lbTrack.appendChild(slide);
  });
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lbTrack.scrollLeft = start * lbTrack.clientWidth;
  lbUpdate();
}

function closeLightbox() {
  lightbox.hidden = true;
  lbTrack.innerHTML = '';
  document.body.style.overflow = '';
}

document.querySelectorAll('.gallery').forEach(gallery => {
  const photos = Array.from(gallery.querySelectorAll('img'));
  photos.forEach((img, i) => {
    img.addEventListener('click', () => openLightbox(photos, i));
  });
});

let lbTick;
lbTrack.addEventListener('scroll', () => {
  cancelAnimationFrame(lbTick);
  lbTick = requestAnimationFrame(lbUpdate);
});

lbPrev.addEventListener('click', () => lbGo(lbCurrent() - 1));
lbNext.addEventListener('click', () => lbGo(lbCurrent() + 1));
lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);

// Tapping the dark space around a photo closes the viewer
lbTrack.addEventListener('click', e => {
  if (e.target.classList.contains('lb-slide')) closeLightbox();
});

window.addEventListener('resize', () => {
  if (!lightbox.hidden) lbTrack.scrollLeft = lbIndex * lbTrack.clientWidth;
});

document.addEventListener('keydown', e => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowRight') lbGo(lbCurrent() + 1);
  else if (e.key === 'ArrowLeft') lbGo(lbCurrent() - 1);
});
