/**
 * Dysis House — About page video tour modal
 */
(function () {
  'use strict';

  const modal = document.getElementById('video-modal');
  const player = document.getElementById('video-modal-player');
  const caption = document.getElementById('video-modal-caption');
  if (!modal || !player) return;

  let lastFocus = null;

  function openModal(src, title) {
    lastFocus = document.activeElement;
    player.src = src;
    if (caption) caption.textContent = title || '';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    player.play().catch(() => {});
    modal.querySelector('.video-modal__close')?.focus();
  }

  function closeModal() {
    player.pause();
    player.removeAttribute('src');
    player.load();
    modal.hidden = true;
    document.body.style.overflow = '';
    lastFocus?.focus?.();
    lastFocus = null;
  }

  document.querySelectorAll('.video-thumb[data-video]').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const title = thumb.querySelector('.video-thumb__caption')?.textContent.trim() || '';
      openModal(thumb.dataset.video, title);
    });
  });

  modal.querySelectorAll('[data-close-video-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
})();
