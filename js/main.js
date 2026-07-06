/**
 * Dysis House — Shared JavaScript
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '573142604345';
  const LANG_KEY = 'dyshouse-lang';
  const DEFAULT_LANG = 'en';

  let currentLang = DEFAULT_LANG;

  function getLang() {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored && window.I18N[stored]) return stored;
    const browser = (navigator.language || '').slice(0, 2);
    return window.I18N[browser] ? browser : DEFAULT_LANG;
  }

  function t(key) {
    return window.I18N[currentLang]?.[key] ?? window.I18N[DEFAULT_LANG]?.[key] ?? key;
  }

  function setLang(lang) {
    if (!window.I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    applyTranslations();
    updateLangButtons();
    updateWhatsApp();
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      document.title = t(el.dataset.i18nTitle);
    });

    document.querySelectorAll('[data-i18n-meta]').forEach((el) => {
      el.setAttribute('content', t(el.dataset.i18nMeta));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    document.querySelectorAll('select[data-i18n-options] option[data-i18n]').forEach((opt) => {
      opt.textContent = t(opt.dataset.i18n);
    });
  }

  function updateLangButtons() {
    document.querySelectorAll('.lang-switcher__btn').forEach((btn) => {
      btn.classList.toggle('lang-switcher__btn--active', btn.dataset.lang === currentLang);
    });
  }

  function updateWhatsApp() {
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (whatsappBtn) {
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('whatsapp.message'))}`;
      whatsappBtn.href = url;
      whatsappBtn.setAttribute('target', '_blank');
      whatsappBtn.setAttribute('rel', 'noopener noreferrer');
      whatsappBtn.setAttribute('aria-label', t('whatsapp.aria'));
    }
  }

  // ---- i18n init ----
  currentLang = getLang();
  document.documentElement.lang = currentLang;
  applyTranslations();
  updateLangButtons();
  updateWhatsApp();

  document.querySelectorAll('.lang-switcher__btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  // ---- Header scroll effect ----
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('header--scrolled', window.scrollY > 50);
    });
  }

  // ---- Mobile navigation ----
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('nav-toggle--active');
      nav.classList.toggle('nav--open');
    });

    nav.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('nav-toggle--active');
        nav.classList.remove('nav--open');
      });
    });
  }

  // ---- Lightbox ----
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox?.querySelector('img');
  const lightboxClose = lightbox?.querySelector('.lightbox__close');

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const src = trigger.dataset.lightbox || trigger.querySelector('img')?.src;
      if (lightbox && lightboxImg && src) {
        lightboxImg.src = src;
        lightboxImg.alt = trigger.dataset.alt || '';
        lightbox.classList.add('lightbox--open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('lightbox--open');
      document.body.style.overflow = '';
    }
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ---- Contact form (Formspree) ----
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('[type="submit"]');
      const successMsg = contactForm.querySelector('.form-success');
      const defaultLabel = submitBtn.textContent;

      submitBtn.disabled = true;
      submitBtn.textContent = t('contact.form.sending');

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          contactForm.reset();
          if (successMsg) {
            successMsg.classList.add('form-success--visible');
            setTimeout(() => successMsg.classList.remove('form-success--visible'), 5000);
          }
        } else {
          alert(t('contact.form.error'));
        }
      } catch {
        alert(t('contact.form.network'));
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultLabel;
      }
    });
  }

  // ---- Fade-in on scroll ----
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-in').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    fadeObserver.observe(el);
  });

  window.DysisHouse = { setLang, t, getLang: () => currentLang };
})();
