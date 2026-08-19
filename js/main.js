/**
 * Consultoria de Investigação Privada - JavaScript
 * Funcionalidades: Menu mobile, Formulário, Animações, Toast
 */

// ========================================
// UTILITIES
// ========================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const debounce = (fn, delay) => {
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
};

const throttle = (fn, limit) => {
  let inThrottle; return (...args) => { if (!inThrottle) { fn(...args); inThrottle = true; setTimeout(() => inThrottle = false, limit); } };
};

// ========================================
// TOAST NOTIFICATIONS
// ========================================
const toast = {
  el: $('#toast'),
  show(message, type = 'success') {
    this.el.querySelector('.toast-icon').innerHTML = type === 'success'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
    this.el.querySelector('.toast-message').textContent = message;
    this.el.className = `toast show ${type}`;
    this.el.hidden = false;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), 5000);
  },
  hide() {
    this.el.classList.remove('show');
    setTimeout(() => { this.el.hidden = true; }, 300);
  },
  timer: null
};

// ========================================
// MOBILE NAVIGATION
// ========================================
function initMobileNav() {
  const toggle = $('.nav-toggle');
  const menu = $('.nav-menu');
  const links = $$('.nav-link', menu);

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    menu.classList.toggle('active');
    document.body.style.overflow = expanded ? '' : 'hidden';
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('active')) {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('active');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });
}

// ========================================
// HEADER SCROLL EFFECT
// ========================================
function initHeaderScroll() {
  const header = $('.header');
  if (!header) return;

  const handleScroll = throttle(() => {
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }, 50);

  window.addEventListener('scroll', handleScroll, { passive: true });
}

// ========================================
// INTERSECTION OBSERVER ANIMATIONS
// ========================================
function initScrollAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  // Elements with fadeUp animation
  $$('.hero-badge, .hero-title, .hero-subtitle, .hero-actions, .hero-trust, .service-card, .credential-card, .process-step, .contact-method').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

  // Counter animation for stats
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  $$('.stat-number[data-count]').forEach(el => statObserver.observe(el));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

// ========================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ========================================
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerHeight = $('.header')?.offsetHeight || 72;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({ top: targetPos, behavior: 'smooth' });
      target.focus({ preventScroll: true });
    });
  });
}

// ========================================
// FORM VALIDATION & SUBMISSION
// ========================================
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  const validators = {
    nome: (v) => v.trim().length >= 2 || 'Nome deve ter pelo menos 2 caracteres',
    telefone: (v) => /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/.test(v.replace(/\s/g, '')) || 'Telefone inválido. Use: (11) 99999-9999',
    email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'E-mail inválido',
    servico: (v) => v !== '' || 'Selecione um serviço',
    mensagem: (v) => v.trim().length >= 20 || 'Descreva o caso com pelo menos 20 caracteres',
    lgpd: (v) => v === 'on' || 'Você deve aceitar os termos da LGPD'
  };

  const showError = (input, message) => {
    const group = input.closest('.form-group');
    const errorEl = group?.querySelector('.form-error');
    input.classList.add('error');
    input.setAttribute('aria-invalid', 'true');
    if (errorEl) { errorEl.textContent = message; errorEl.style.display = 'block'; }
  };

  const clearError = (input) => {
    const group = input.closest('.form-group');
    const errorEl = group?.querySelector('.form-error');
    input.classList.remove('error');
    input.removeAttribute('aria-invalid');
    if (errorEl) { errorEl.textContent = ''; errorEl.style.display = 'none'; }
  };

  // Real-time validation on blur
  $$('input, select, textarea', form).forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => { if (input.classList.contains('error')) validateField(input); });
  });

  function validateField(input) {
    const name = input.name;
    const validator = validators[name];
    if (!validator) return true;

    const value = input.type === 'checkbox' ? (input.checked ? 'on' : '') : input.value;
    const error = validator(value);

    if (error !== true) { showError(input, error); return false; }
    clearError(input);
    return true;
  }

  function validateForm() {
    let valid = true;
    $$('input, select, textarea', form).forEach(input => {
      if (!validateField(input)) valid = false;
    });
    return valid;
  }

  // Submit handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.show('Por favor, corrija os erros no formulário.', 'error');
      const firstError = $('.form-group input.error, .form-group select.error, .form-group textarea.error');
      firstError?.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;animation:spin 1s linear infinite"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10" stroke-opacity="1"/></svg> Enviando...';

    // Simulate API call - replace with real endpoint
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Success simulation (90% success rate for demo)
    const success = Math.random() > 0.1;

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;

    if (success) {
      toast.show('Solicitação enviada com sucesso! Entraremos em contato em até 2 horas.', 'success');
      form.reset();
      $$('.form-group input, .form-group select, .form-group textarea', form).forEach(clearError);
    } else {
      toast.show('Erro ao enviar. Tente novamente ou chame direto no WhatsApp.', 'error');
    }
  });

  // Phone mask
  const phoneInput = $('#telefone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      if (v.length > 10) v = `${v.slice(0, 10)}-${v.slice(10)}`;
      e.target.value = v;
    });
  }
}

// Add spinner animation
const style = document.createElement('style');
style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(style);

// ========================================
// SERVICE CARD HOVER ENHANCEMENT
// ========================================
function initServiceCards() {
  $$('.service-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-8px)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeaderScroll();
  initScrollAnimations();
  initSmoothScroll();
  initContactForm();
  initServiceCards();

  // Ensure hero animations run immediately
  $$('.hero-badge, .hero-title, .hero-subtitle, .hero-actions, .hero-trust').forEach(el => {
    el.style.animationPlayState = 'running';
  });

  console.log('🔍 Consultoria de Investigação Privada - Landing page carregada');
});

// ========================================
// SERVICE WORKER REGISTRATION (PWA ready)
// ========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {}); // Silently fail if no SW
  });
}