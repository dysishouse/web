/**
 * Dysis House — Pannellum 360° panorama viewers
 */
(function () {
  'use strict';

  const MAX_TEXTURE_WIDTH = 4096;

  function t(key) {
    const lang = window.DysisHouse?.getLang?.() || document.documentElement.lang || 'en';
    return window.I18N?.[lang]?.[key] ?? window.I18N?.en?.[key] ?? key;
  }

  function resolvePanoramaUrl(path) {
    if (!path) return path;
    if (/^(https?:|data:|blob:)/.test(path)) return path;

    const pageHref = window.location.href.split('#')[0].split('?')[0];

    if (path.startsWith('/') && window.location.protocol !== 'file:') {
      return path;
    }

    const baseDir = pageHref.endsWith('/')
      ? pageHref
      : pageHref.replace(/[^/]*$/, '');
    const relativePath = path.startsWith('/') ? path.slice(1) : path;
    return baseDir + relativePath;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load: ${src}`));
      img.src = src;
    });
  }

  function imageToBlobUrl(img) {
    return new Promise((resolve, reject) => {
      let width = img.naturalWidth;
      let height = img.naturalHeight;

      if (!width || !height) {
        reject(new Error('Invalid image dimensions'));
        return;
      }

      if (width > MAX_TEXTURE_WIDTH) {
        height = Math.round(height * (MAX_TEXTURE_WIDTH / width));
        width = MAX_TEXTURE_WIDTH;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (blob) resolve(URL.createObjectURL(blob));
        else reject(new Error('Could not process image'));
      }, 'image/jpeg', 0.88);
    });
  }

  function loadPanoramaSource(path) {
    const url = resolvePanoramaUrl(path);

    return loadImage(url)
      .then((img) =>
        imageToBlobUrl(img)
          .then((blobUrl) => ({ mode: 'url', value: blobUrl }))
          .catch(() => ({ mode: 'image', value: img }))
      );
  }

  function showPanoramaError(el, message) {
    el.innerHTML = `<div class="panorama-viewer__error">${message}</div>`;
  }

  function waitForSize(el, callback) {
    const check = () => {
      if (el.offsetWidth > 0 && el.offsetHeight > 0) {
        callback();
        return;
      }
      requestAnimationFrame(check);
    };
    check();
  }

  function createViewer(el, source) {
    const config = {
      type: 'equirectangular',
      panorama: source.value,
      autoLoad: true,
      showControls: true,
      compass: false,
      hfov: 100,
      minHfov: 50,
      maxHfov: 120,
      mouseZoom: true,
      draggable: true,
      friction: 0.15,
    };

    if (source.mode === 'image') {
      config.dynamic = true;
      config.dynamicUpdate = true;
    }

    const viewer = pannellum.viewer(el.id, config);
    el.dataset.panoramaReady = 'true';

    viewer.on('error', (err) => {
      console.error('Pannellum error:', err);
      showPanoramaError(el, t('home.gallery.360.loadError'));
    });
  }

  function initPanorama(el) {
    if (!el.id || el.dataset.panoramaReady === 'true') return;

    const panoramaPath = el.dataset.panorama;
    if (!panoramaPath) return;

    waitForSize(el, () => {
      loadPanoramaSource(panoramaPath)
        .then((source) => createViewer(el, source))
        .catch((err) => {
          console.error('Panorama load failed:', err.message, resolvePanoramaUrl(panoramaPath));
          showPanoramaError(el, t('home.gallery.360.loadError'));
        });
    });
  }

  function initPanoramas() {
    if (typeof pannellum === 'undefined') return;

    document.querySelectorAll('[data-panorama]').forEach((el) => {
      const start = () => initPanorama(el);

      if (el.closest('.fade-in')) {
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            start();
            observer.disconnect();
          }
        }, { threshold: 0.01, rootMargin: '200px' });
        observer.observe(el);
      } else {
        start();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPanoramas);
  } else {
    initPanoramas();
  }
})();
