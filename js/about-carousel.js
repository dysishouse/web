/**
 * Dysis House — About page "The Space" image carousel
 * Shows 3 images at a time with prev/next navigation.
 * Loads image list from data/about-images.json (run: npm run update-about-images)
 */
(function () {
  'use strict';

  const CAROUSEL_ID = 'about-space-carousel';
  const IMAGE_BASE = 'images/about/';

  function t(key) {
    const lang = window.DysisHouse?.getLang?.() || document.documentElement.lang || 'en';
    return window.I18N?.[lang]?.[key] ?? window.I18N?.en?.[key] ?? key;
  }

  function getVisibleCount() {
    if (window.matchMedia('(max-width: 575.98px)').matches) return 1;
    if (window.matchMedia('(max-width: 991.98px)').matches) return 2;
    return 3;
  }

  function buildCarousel(container, images) {
    const track = document.createElement('div');
    track.className = 'space-carousel__track';

    images.forEach((filename, index) => {
      const slide = document.createElement('div');
      slide.className = 'space-carousel__slide';

      const img = document.createElement('img');
      img.src = `${IMAGE_BASE}${filename}`;
      img.alt = `${t('about.space.title')} — ${index + 1}`;
      img.loading = index < 3 ? 'eager' : 'lazy';

      slide.appendChild(img);
      track.appendChild(slide);
    });

    const viewport = document.createElement('div');
    viewport.className = 'space-carousel__viewport';
    viewport.appendChild(track);

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'space-carousel__btn space-carousel__btn--prev';
    prev.setAttribute('aria-label', t('about.carousel.prev'));
    prev.innerHTML = '&#10094;';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'space-carousel__btn space-carousel__btn--next';
    next.setAttribute('aria-label', t('about.carousel.next'));
    next.innerHTML = '&#10095;';

    container.innerHTML = '';
    container.appendChild(prev);
    container.appendChild(viewport);
    container.appendChild(next);

    let current = 0;

    function maxIndex() {
      return Math.max(0, images.length - getVisibleCount());
    }

    function updatePosition() {
      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      const slide = track.querySelector('.space-carousel__slide');
      if (!slide) return;

      const step = slide.offsetWidth + gap;
      track.style.transform = `translateX(-${current * step}px)`;

      const atStart = current <= 0;
      const atEnd = current >= maxIndex();

      prev.disabled = atStart;
      next.disabled = atEnd;
      prev.classList.toggle('space-carousel__btn--hidden', atStart && atEnd);
      next.classList.toggle('space-carousel__btn--hidden', atStart && atEnd);
    }

    function goTo(index) {
      current = Math.max(0, Math.min(index, maxIndex()));
      updatePosition();
    }

    prev.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current + 1));

    let touchStartX = 0;
    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) goTo(current + (diff < 0 ? 1 : -1));
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (current > maxIndex()) current = maxIndex();
      updatePosition();
    });

    updatePosition();
  }

  function init() {
    const container = document.getElementById(CAROUSEL_ID);
    if (!container) return;

    fetch('data/about-images.json')
      .then((r) => {
        if (!r.ok) throw new Error('Manifest not found');
        return r.json();
      })
      .then((images) => {
        if (!Array.isArray(images) || !images.length) {
          container.innerHTML = `<p class="space-carousel__empty">${t('about.carousel.empty')}</p>`;
          return;
        }
        buildCarousel(container, images);
      })
      .catch(() => {
        container.innerHTML = `<p class="space-carousel__empty">${t('about.carousel.empty')}</p>`;
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  document.querySelectorAll('.lang-switcher__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        document.querySelectorAll('#about-space-carousel img').forEach((img, index) => {
          img.alt = `${t('about.space.title')} — ${index + 1}`;
        });
        document.querySelectorAll('#about-space-carousel .space-carousel__btn--prev').forEach((el) => {
          el.setAttribute('aria-label', t('about.carousel.prev'));
        });
        document.querySelectorAll('#about-space-carousel .space-carousel__btn--next').forEach((el) => {
          el.setAttribute('aria-label', t('about.carousel.next'));
        });
      }, 0);
    });
  });
})();
