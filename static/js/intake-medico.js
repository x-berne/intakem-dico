/* ==========================================================================
   RED ORIGEN - Design System 1.0 · Intake Médico · Interacciones, Validación y Confirmación
   ========================================================================== */

(() => {
  'use strict';

  // 1. Scroll-reveal nativo (reemplaza AOS 2.3.4; usa CSS animation-timeline: view() cuando existe)
  const initScrollReveal = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || CSS.supports('animation-timeline: view()')) return;

    const revealEls = document.querySelectorAll('[data-aos]');
    if (!revealEls.length || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('ro-reveal-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.aosDelay || 0);
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  };
  initScrollReveal();

  // 2. Menú mobile nativo (sin Bootstrap JS) + ocultar navbar al llegar al footer
  const mobileNavEl = document.getElementById('mobileNavMenu');
  const mobileTogglerEl = document.querySelector('.ro-navbar__toggler');
  const navbarEl = document.querySelector('.ro-navbar');
  const footerEl = document.querySelector('.ro-footer');

  const isMobileNavOpen = () => Boolean(mobileNavEl?.classList.contains('show'));

  const setMobileNavState = (open, { returnFocus = false } = {}) => {
    if (!mobileNavEl) return;
    mobileNavEl.classList.toggle('show', open);
    if (mobileTogglerEl) {
      mobileTogglerEl.setAttribute('aria-expanded', String(open));
      mobileTogglerEl.setAttribute(
        'aria-label',
        open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
      if (!open && returnFocus) {
        mobileTogglerEl.focus();
      }
    }
  };

  if (mobileNavEl && mobileTogglerEl) {
    mobileTogglerEl.addEventListener('click', () => {
      setMobileNavState(!isMobileNavOpen());
    });

    mobileNavEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMobileNavState(false);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMobileNavOpen()) {
        setMobileNavState(false, { returnFocus: true });
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 992px)');
    const handleViewportChange = (e) => {
      if (e.matches && isMobileNavOpen()) {
        setMobileNavState(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  // 2a. Ocultar navbar con animación al llegar al footer
  if (navbarEl && footerEl && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        const isFooterVisible = entries.some((entry) => entry.isIntersecting);
        navbarEl.classList.toggle('ro-navbar--hidden', isFooterVisible);
        navbarEl.toggleAttribute('inert', isFooterVisible);

        if (isFooterVisible) {
          navbarEl.setAttribute('aria-hidden', 'true');
          setMobileNavState(false);
        } else {
          navbarEl.removeAttribute('aria-hidden');
        }
      },
      { threshold: 0.1 }
    );

    footerObserver.observe(footerEl);
  }

  // 2b. Selector de profesional sincronizado (Tarjetas <-> Horarios <-> Formulario)
  // Fallback inline para uso local (file://); se hidrata desde static/data/profesionales.json
  let PROFESIONALES_HORARIOS = {
    'florencia-ferrari': {
      vigencia: 'Desde el 14/12/26',
      days: [
        { day: 'Lunes', time: '9:00 a 13:00 hs' },
        { day: 'Martes', time: null },
        { day: 'Miércoles', time: null },
        { day: 'Jueves', time: null },
        { day: 'Viernes', time: null },
      ],
    },
    'martin-echeverria': {
      vigencia: 'Desde el 15/12/26',
      days: [
        { day: 'Lunes', time: null },
        { day: 'Martes', time: '14:00 a 18:00 hs' },
        { day: 'Miércoles', time: null },
        { day: 'Jueves', time: '10:00 a 14:00 hs' },
        { day: 'Viernes', time: null },
      ],
    },
    'lucia-benitez': {
      vigencia: 'Desde el 16/12/26',
      days: [
        { day: 'Lunes', time: null },
        { day: 'Martes', time: null },
        { day: 'Miércoles', time: '9:00 a 12:30 hs' },
        { day: 'Jueves', time: null },
        { day: 'Viernes', time: '15:00 a 19:00 hs' },
      ],
    },
  };

  const horariosSelect = document.getElementById('horarios-profesional');
  const horariosList = document.getElementById('horarios-schedule-list');
  const horariosVigenciaTag = document.getElementById('horarios-vigencia-tag');
  const formProfesionalSelect = document.getElementById('profesional');

  const renderSchedule = (proId) => {
    const data = PROFESIONALES_HORARIOS[proId];
    if (!data) return;

    if (horariosVigenciaTag) {
      horariosVigenciaTag.textContent = data.vigencia;
    }

    if (!horariosList) return;
    horariosList.innerHTML = data.days
      .map(({ day, time }) => {
        const available = Boolean(time);
        const mod = available ? 'ro-schedule-item--available' : 'ro-schedule-item--unavailable';
        const label = available ? time : 'Sin horarios';
        return `<div class="ro-schedule-item ${mod}">
          <span class="ro-schedule-item__day">${day}</span>
          <span class="ro-schedule-item__time">${label}</span>
        </div>`;
      })
      .join('');
  };

  if (horariosSelect) {
    horariosSelect.addEventListener('change', () => {
      const proId = horariosSelect.value;
      renderSchedule(proId);
      if (formProfesionalSelect && PROFESIONALES_HORARIOS[proId]) {
        formProfesionalSelect.value = proId;
      }
    });
    renderSchedule(horariosSelect.value);
  }

  if (formProfesionalSelect) {
    formProfesionalSelect.addEventListener('change', () => {
      const proId = formProfesionalSelect.value;
      if (horariosSelect && PROFESIONALES_HORARIOS[proId]) {
        horariosSelect.value = proId;
        renderSchedule(proId);
      }
    });
  }

  document
    .querySelectorAll('.pro__cta[data-profesional-id], .pro__hours-link[data-profesional-id]')
    .forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const proId = trigger.dataset.profesionalId;
        if (!proId || !PROFESIONALES_HORARIOS[proId]) return;
        if (formProfesionalSelect) formProfesionalSelect.value = proId;
        if (horariosSelect) {
          horariosSelect.value = proId;
          renderSchedule(proId);
        }
      });
    });

  // 3. Formulario: bloque condicional de Tutor (< 18 años)
  const form = document.getElementById('consulta-form');
  const edadInput = document.getElementById('edad');
  const edadHintWrap = document.getElementById('edad-hint-wrap');
  const tutorSection = document.getElementById('tutor-section');
  const telefonoHint = document.getElementById('telefono-hint');
  const tutorInputs = tutorSection
    ? Array.from(tutorSection.querySelectorAll('input'))
    : [];

  const updateTutorVisibility = () => {
    if (!edadInput || !tutorSection) return;
    const raw = edadInput.value.trim();
    const age = Number(raw);
    const isMinor = raw !== '' && !Number.isNaN(age) && age >= 0 && age < 18;

    tutorSection.hidden = !isMinor;
    if (edadHintWrap) edadHintWrap.hidden = isMinor;

    tutorInputs.forEach((input) => {
      input.required = isMinor;
      if (!isMinor) {
        input.value = '';
        input.setCustomValidity('');
        input.classList.remove('user-invalid-fallback');
        input.setAttribute('aria-invalid', 'false');
      }
    });

    if (telefonoHint) {
      telefonoHint.textContent = isMinor
        ? 'Teléfono del tutor o adulto responsable'
        : 'El que usaremos para contactarte';
    }
  };

  if (edadInput) {
    edadInput.addEventListener('blur', updateTutorVisibility);
    edadInput.addEventListener('change', updateTutorVisibility);
    edadInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        updateTutorVisibility();
      }
    });
    updateTutorVisibility();
  }

  // 4. Validación accesible tras interacción (:user-invalid + sincronización ARIA)
  if (form) {
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer;
    let announcedField;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const labelText = el.labels?.[0]?.textContent?.replace('*', '').trim() || '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = labelText
          ? `${labelText}: ${error.textContent.trim()}`
          : error.textContent.trim();
      }, 450);
    };

    const sanitizeDniField = (el) => {
      if (!el || (el.id !== 'dni' && el.id !== 'tutorDni')) return;
      const cleaned = el.value.replace(/\D/g, '').slice(0, 9);
      if (el.value !== cleaned) {
        el.value = cleaned;
      }
    };

    const applyCustomValidation = (el) => {
      if (!el?.matches?.('input, select, textarea')) return;

      if (el.id === 'dni' || el.id === 'tutorDni') {
        sanitizeDniField(el);
        el.setCustomValidity('');
        return;
      }

      if (el.id === 'telefono') {
        const raw = el.value.trim();
        if (!raw) {
          el.setCustomValidity('');
          return;
        }
        const allowedChars = /^[+\d\s().-]+$/.test(raw);
        const digitCount = raw.replace(/\D/g, '').length;
        if (!allowedChars || digitCount < 8 || digitCount > 15) {
          el.setCustomValidity('Ingresá un teléfono o WhatsApp válido (entre 8 y 15 dígitos).');
        } else {
          el.setCustomValidity('');
        }
        return;
      }

      if (el.matches('textarea, input[type="text"]')) {
        if (el.required && el.value.length > 0 && el.value.trim().length === 0) {
          el.setCustomValidity('Completá este campo sin dejar solo espacios.');
        } else {
          el.setCustomValidity('');
        }
      }
    };

    const isElementInvalid = (el) => {
      if (el.classList.contains('user-invalid-fallback')) {
        return !el.validity.valid;
      }
      if (supportsUserInvalid) return el.matches(':user-invalid');
      const state = dirtyState.get(el);
      return Boolean(state?.hasBlurred && state?.hasInteracted && !el.validity.valid);
    };

    const syncField = (el, announce = false) => {
      if (!el?.matches?.('input, select, textarea')) return;
      applyCustomValidation(el);
      if (el.validity.valid) {
        el.classList.remove('user-invalid-fallback');
      }
      const invalid = isElementInvalid(el);

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    form.addEventListener(
      'blur',
      (e) => {
        const target = e.target;
        if (!target?.matches?.('input, select, textarea')) return;
        const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(target, state);
        applyCustomValidation(target);
        if (!supportsUserInvalid && state.hasInteracted) {
          target.classList.toggle('user-invalid-fallback', !target.validity.valid);
        }
        syncField(target, true);
      },
      true
    );

    form.addEventListener('input', (e) => {
      const target = e.target;
      if (!target?.matches?.('input, select, textarea')) return;
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(target, state);
      target.classList.remove('user-invalid-fallback');
      syncField(target, false);
    });

    form.addEventListener('change', (e) => {
      const target = e.target;
      if (!target?.matches?.('input, select, textarea')) return;
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(target, state);
      target.classList.remove('user-invalid-fallback');
      syncField(target, true);
    });

    // 5. Envío del formulario -> Endpoint (si está configurado) + Pantalla de Confirmación
    const WHATSAPP_NUMBER = '5492477312071';
    const MIN_SUBMIT_DURATION_MS = 900;
    const EXIT_TRANSITION_MS = 240;

    let PROFESIONALES_PAGO = {
      'sin-preferencia': {
        monto: 40000,
        titular: 'RED ORIGEN Salud (Asociación Civil)',
        banco: 'Banco Galicia',
        alias: 'RED.ORIGEN.CONSULTAS',
        cbu: '0070000030004012345678',
      },
      'florencia-ferrari': {
        monto: 40000,
        titular: 'Florencia Ferrari',
        banco: 'Banco Provincia',
        alias: 'DRA.FLORENCIA.FERRARI',
        cbu: '0140342603681150987654',
      },
      'martin-echeverria': {
        monto: 40000,
        titular: 'Martín Echeverría',
        banco: 'Banco Santander',
        alias: 'DR.MARTIN.ECHEVERRIA',
        cbu: '0720194888000036543210',
      },
      'lucia-benitez': {
        monto: 40000,
        titular: 'Lucía Benítez',
        banco: 'Banco Nación',
        alias: 'DRA.LUCIA.BENITEZ',
        cbu: '0110599530059912345678',
      },
    };

    const landingContent = document.getElementById('landing-content');
    const formSection = document.getElementById('formulario');
    const confirmationScreen = document.getElementById('confirmation-screen');
    const confirmationHeading = document.getElementById('confirmation-heading');
    const confirmationWspLink = document.getElementById('confirmation-wsp-link');
    const btnEditRequest = document.getElementById('btn-edit-request');
    const btnBackHome = document.getElementById('btn-back-home');
    const formErrorEl = document.getElementById('consulta-form-error');
    const submitBtn =
      document.getElementById('consulta-submit-btn') ||
      form.querySelector('button[type="submit"]');
    const submitDefaultEl = submitBtn?.querySelector('.ro-btn__default');
    const submitLoadingEl = submitBtn?.querySelector('.ro-btn__loading');

    const confNombreEl = document.getElementById('conf-nombre');
    const confDniEl = document.getElementById('conf-dni');
    const confTelefonoEl = document.getElementById('conf-telefono');
    const confProfesionalEl = document.getElementById('conf-profesional');
    const confTutorRowEl = document.getElementById('conf-tutor-row');
    const confTutorEl = document.getElementById('conf-tutor');

    const confPaymentAmountEl = document.getElementById('conf-payment-amount');
    const confPaymentHolderEl = document.getElementById('conf-payment-holder');
    const confPaymentBankEl = document.getElementById('conf-payment-bank');
    const confPaymentAliasEl = document.getElementById('conf-payment-alias');
    const confPaymentCbuEl = document.getElementById('conf-payment-cbu');
    const copyButtons = confirmationScreen
      ? Array.from(confirmationScreen.querySelectorAll('.ro-copy-btn[data-copy-target]'))
      : [];

    let isSubmitting = false;

    const prefersReducedMotion = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const buildWhatsappUrl = (message) =>
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    const formatArsAmount = (amount) => `$${Number(amount || 0).toLocaleString('es-AR')}`;

    const syncCardFees = () => {
      document.querySelectorAll('.pro__fee-amount[data-profesional-id]').forEach((el) => {
        const proId = el.dataset.profesionalId;
        const data = getPaymentData(proId);
        if (data?.monto) {
          el.textContent = formatArsAmount(data.monto);
        }
      });
    };

    const loadExternalProfesionalesData = async () => {
      try {
        const res = await fetch('./static/data/profesionales.json', {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const json = await res.json();
        const section = json?.medico;
        if (!section) return;
        if (section.horarios && typeof section.horarios === 'object') {
          PROFESIONALES_HORARIOS = section.horarios;
          if (horariosSelect) renderSchedule(horariosSelect.value);
        }
        if (section.pagos && typeof section.pagos === 'object') {
          PROFESIONALES_PAGO = section.pagos;
          syncCardFees();
        }
      } catch (_err) {
        // Mantiene fallback inline (ej. file:// o sin conexión)
      }
    };

    // Formateo en vivo para DNI (con puntos) y Teléfono
    const formatDniLive = (input) => {
      if (!input) return;
      const digits = input.value.replace(/\D/g, '').slice(0, 8);
      input.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    const formatPhoneLive = (input) => {
      if (!input) return;
      const raw = input.value;
      const hasPlus = raw.trim().startsWith('+');
      const digits = raw.replace(/\D/g, '').slice(0, 15);
      if (!digits) {
        input.value = hasPlus ? '+' : '';
        return;
      }
      if (hasPlus) {
        input.value = `+${digits}`;
      } else if (digits.length > 6) {
        input.value = `${digits.slice(0, 4)} ${digits.slice(4, 6)}-${digits.slice(6)}`;
      } else if (digits.length > 4) {
        input.value = `${digits.slice(0, 4)} ${digits.slice(4)}`;
      } else {
        input.value = digits;
      }
    };

    ['dni', 'tutor-dni'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => formatDniLive(el));
    });

    const telefonoEl = document.getElementById('telefono');
    if (telefonoEl) {
      telefonoEl.addEventListener('input', () => formatPhoneLive(telefonoEl));
    }

    // Persistencia de borrador en sessionStorage
    const DRAFT_KEY = 'ro_intake_medico_draft_v1';
    const saveDraft = () => {
      try {
        const data = {};
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          if (el.name) data[el.name] = el.value;
        });
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } catch (_err) {
        // Ignorar si sessionStorage está restringido
      }
    };

    const clearDraft = () => {
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch (_err) {
        // noop
      }
    };

    const restoreDraft = () => {
      try {
        const raw = sessionStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object') return;
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          if (el.name && typeof data[el.name] === 'string') {
            el.value = data[el.name];
          }
        });
        if (horariosSelect && formProfesionalSelect && PROFESIONALES_HORARIOS[formProfesionalSelect.value]) {
          horariosSelect.value = formProfesionalSelect.value;
          renderSchedule(formProfesionalSelect.value);
        }
        updateTutorVisibility();
      } catch (_err) {
        // noop
      }
    };

    restoreDraft();
    form.addEventListener('input', saveDraft);
    form.addEventListener('change', saveDraft);

    const formatDni = (dni) => {
      const digits = String(dni || '').replace(/\D/g, '');
      if (!digits) return '—';
      return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    const getPaymentData = (proId) => {
      const overrides = window.RED_ORIGEN_CONFIG?.pagosProfesionales || {};
      return (
        overrides[proId] ||
        PROFESIONALES_PAGO[proId] ||
        overrides['sin-preferencia'] ||
        PROFESIONALES_PAGO['sin-preferencia']
      );
    };

    syncCardFees();
    loadExternalProfesionalesData();

    // 5. UX/UI: Scroll-Spy en navbar, Barra CTA flotante mobile y Mini-ficha de profesional
    const initNavbarScrollSpy = () => {
      if (!('IntersectionObserver' in window)) return;
      const sectionIds = ['inicio', 'como-funciona', 'profesionales', 'horarios', 'formulario'];
      const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
      const navLinks = Array.from(
        document.querySelectorAll('.ro-navbar__link[href^="#"], .ro-navbar__mobile-link[href^="#"]')
      );
      if (!sections.length || !navLinks.length) return;

      const setActive = (id) => {
        navLinks.forEach((link) => {
          const active = Boolean(id) && link.getAttribute('href') === `#${id}`;
          link.classList.toggle('is-active', active);
          if (active) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      const spyObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (visible?.target?.id === 'inicio') {
            setActive(null);
          } else if (visible?.target?.id) {
            setActive(visible.target.id);
          }
        },
        { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.25, 0.5] }
      );

      sections.forEach((sec) => spyObserver.observe(sec));
    };

    const proPreviewEl = document.getElementById('form-pro-preview');
    const proPreviewAvatar = document.getElementById('form-pro-preview-avatar');
    const proPreviewName = document.getElementById('form-pro-preview-name');
    const proPreviewMeta = document.getElementById('form-pro-preview-meta');
    const proPreviewFee = document.getElementById('form-pro-preview-fee');

    const getProCardInfo = (proId) => {
      const cta = document.querySelector(`.pro__cta[data-profesional-id="${proId}"]`);
      const card = cta?.closest('.pro');
      if (!card) return null;
      const img = card.querySelector('.pro__photo img');
      const name = card.querySelector('.pro__name')?.textContent?.trim() || '';
      const mp = card.querySelector('.pro__mp')?.textContent?.trim() || '';
      return { src: img?.getAttribute('src') || '', name, mp };
    };

    const updateProContextUI = () => {
      const proId = formProfesionalSelect?.value || 'sin-preferencia';
      const info = getProCardInfo(proId);

      if (!proPreviewEl) return;
      if (!info) {
        proPreviewEl.hidden = true;
        return;
      }

      const schedule = PROFESIONALES_HORARIOS[proId];
      const availableDays = (schedule?.days || [])
        .filter((d) => Boolean(d.time))
        .map((d) => d.day)
        .join(', ');
      const payment = getPaymentData(proId);

      if (proPreviewAvatar) {
        proPreviewAvatar.src = info.src;
        proPreviewAvatar.alt = info.name;
      }
      if (proPreviewName) proPreviewName.textContent = info.name;
      if (proPreviewMeta) {
        proPreviewMeta.textContent = [info.mp, availableDays ? `Atiende: ${availableDays}` : '']
          .filter(Boolean)
          .join(' · ');
      }
      if (proPreviewFee) {
        proPreviewFee.textContent = payment?.monto ? formatArsAmount(payment.monto) : '';
      }
      proPreviewEl.hidden = false;
    };

    if (formProfesionalSelect) {
      formProfesionalSelect.addEventListener('change', updateProContextUI);
    }
    if (horariosSelect) {
      horariosSelect.addEventListener('change', updateProContextUI);
    }
    document
      .querySelectorAll('.pro__cta[data-profesional-id], .pro__hours-link[data-profesional-id]')
      .forEach((el) => el.addEventListener('click', updateProContextUI));

    initNavbarScrollSpy();
    updateProContextUI();

    const setSubmitting = (loading) => {
      isSubmitting = loading;
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('is-loading', loading);
      submitBtn.setAttribute('aria-busy', String(loading));
      if (submitDefaultEl && submitLoadingEl) {
        submitDefaultEl.hidden = loading;
        submitLoadingEl.hidden = !loading;
      }
    };

    const resetCopyButtons = () => {
      copyButtons.forEach((btn) => {
        if (btn._copyTimer) {
          clearTimeout(btn._copyTimer);
          btn._copyTimer = null;
        }
        btn.classList.remove('is-copied');
        const labelEl = btn.querySelector('.ro-copy-btn__label');
        if (labelEl) labelEl.textContent = 'Copiar';
      });
    };

    const copyTextToClipboard = async (text) => {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (_err) {
          // Fallback abajo si el contexto no permite Clipboard API (ej. file://)
        }
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (_err) {
        copied = false;
      }
      textarea.remove();
      return copied;
    };

    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = btn.dataset.copyTarget;
        const targetEl = targetId ? document.getElementById(targetId) : null;
        const text = targetEl?.textContent?.trim();
        if (!text) return;

        const copied = await copyTextToClipboard(text);
        if (!copied) return;

        const labelEl = btn.querySelector('.ro-copy-btn__label');
        btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copiado';

        const fieldName = targetId === 'conf-payment-cbu' ? 'CBU' : 'Alias';
        announcer.textContent = `${fieldName} copiado al portapapeles.`;

        if (btn._copyTimer) clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = 'Copiar';
          btn._copyTimer = null;
        }, 2000);
      });
    });

    const hideFormError = () => {
      if (!formErrorEl) return;
      formErrorEl.hidden = true;
      formErrorEl.replaceChildren();
    };

    const showFormError = (fallbackWspHref) => {
      if (!formErrorEl) return;
      formErrorEl.replaceChildren(
        document.createTextNode(
          'No pudimos enviar tu solicitud en este momento. Intentá nuevamente o '
        )
      );
      const link = document.createElement('a');
      link.href = fallbackWspHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'escribinos por WhatsApp';
      formErrorEl.append(link, document.createTextNode(' con tus datos.'));
      formErrorEl.hidden = false;
      formErrorEl.setAttribute('tabindex', '-1');
      formErrorEl.focus();
    };

    const populateConfirmationScreen = (payload, paymentData, wspUrl) => {
      const fullName = `${payload.nombre} ${payload.apellido}`.trim();
      if (confNombreEl) confNombreEl.textContent = fullName || '—';
      if (confDniEl) confDniEl.textContent = formatDni(payload.dni);
      if (confTelefonoEl) confTelefonoEl.textContent = payload.telefono || '—';
      if (confProfesionalEl) confProfesionalEl.textContent = payload.profesionalLabel || '—';

      if (confTutorRowEl && confTutorEl) {
        if (payload.tutor) {
          const tutorName = `${payload.tutor.nombre} ${payload.tutor.apellido}`.trim();
          const tutorDetails = [
            payload.tutor.vinculo,
            payload.tutor.dni ? `DNI ${formatDni(payload.tutor.dni)}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          confTutorEl.textContent = tutorDetails ? `${tutorName} (${tutorDetails})` : tutorName;
          confTutorRowEl.hidden = false;
        } else {
          confTutorEl.textContent = '—';
          confTutorRowEl.hidden = true;
        }
      }

      if (confPaymentAmountEl) {
        confPaymentAmountEl.textContent = formatArsAmount(paymentData.monto);
      }
      if (confPaymentHolderEl) confPaymentHolderEl.textContent = paymentData.titular;
      if (confPaymentBankEl) confPaymentBankEl.textContent = paymentData.banco;
      if (confPaymentAliasEl) confPaymentAliasEl.textContent = paymentData.alias;
      if (confPaymentCbuEl) confPaymentCbuEl.textContent = paymentData.cbu;
      if (confirmationWspLink) confirmationWspLink.href = wspUrl;
      resetCopyButtons();
    };

    const transitionToConfirmation = async () => {
      if (!landingContent || !confirmationScreen) return;
      const reduced = prefersReducedMotion();

      const applyDomSwap = () => {
        landingContent.hidden = true;
        landingContent.classList.remove('is-exiting');
        if (navbarEl) navbarEl.hidden = true;
        if (footerEl) footerEl.hidden = true;
        setMobileNavState(false);

        confirmationScreen.classList.remove('is-entering');
        confirmationScreen.hidden = false;
      };

      if (!reduced && typeof document.startViewTransition === 'function') {
        const vt = document.startViewTransition(applyDomSwap);
        try {
          await vt.finished;
        } catch (_err) {
          // noop
        }
      } else {
        if (!reduced) {
          landingContent.classList.add('is-exiting');
          await wait(EXIT_TRANSITION_MS);
        }
        applyDomSwap();
        if (!reduced) {
          void confirmationScreen.offsetWidth;
          confirmationScreen.classList.add('is-entering');
        }
      }

      window.scrollTo({ top: 0, behavior: 'instant' });
      confirmationHeading?.focus();
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      updateTutorVisibility();
      hideFormError();

      const fields = Array.from(form.querySelectorAll('input, select, textarea')).filter(
        (el) => !el.closest('[hidden]')
      );

      let firstInvalid = null;
      fields.forEach((field) => {
        dirtyState.set(field, { hasInteracted: true, hasBlurred: true });
        applyCustomValidation(field);
        if (!field.checkValidity()) {
          field.classList.add('user-invalid-fallback');
          announced.add(field);
          syncField(field, false);
          if (!firstInvalid) firstInvalid = field;
        } else {
          field.classList.remove('user-invalid-fallback');
          syncField(field, false);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const isMinor = !tutorSection?.hidden;
      const proOption = formProfesionalSelect?.selectedOptions?.[0];
      const profesionalLabel = proOption?.textContent?.trim() || formProfesionalSelect?.value || '';

      const payload = {
        profesional: formProfesionalSelect?.value || 'sin-preferencia',
        profesionalLabel,
        nombre: form.elements.nombre?.value.trim() || '',
        apellido: form.elements.apellido?.value.trim() || '',
        dni: (form.elements.dni?.value || '').replace(/\D/g, ''),
        edad: Number(form.elements.edad?.value.trim()),
        telefono: form.elements.telefono?.value.trim() || '',
        motivo: form.elements.motivo?.value.trim() || '',
      };

      if (isMinor) {
        payload.tutor = {
          nombre: form.elements.tutorNombre?.value.trim() || '',
          apellido: form.elements.tutorApellido?.value.trim() || '',
          dni: (form.elements.tutorDni?.value || '').replace(/\D/g, ''),
          vinculo: form.elements.tutorVinculo?.value.trim() || '',
        };
      }

      const paymentData = getPaymentData(payload.profesional);
      const formattedAmount = `${formatArsAmount(paymentData.monto)} ARS`;
      const formattedDni = formatDni(payload.dni);

      const fallbackWspUrl = buildWhatsappUrl(
        `Hola RED ORIGEN, quiero solicitar una consulta médica para ${payload.nombre} ${payload.apellido} (DNI ${formattedDni}, ${payload.profesionalLabel}). Tel: ${payload.telefono}. Motivo: ${payload.motivo}`
      );
      const confirmationWspUrl = buildWhatsappUrl(
        `Hola RED ORIGEN, soy ${payload.nombre} ${payload.apellido} (DNI ${formattedDni}). Acabo de solicitar una consulta médica con ${payload.profesionalLabel} (${formattedAmount}) y envío el comprobante de pago.`
      );

      const endpoint = (
        form.dataset.submitEndpoint ||
        form.getAttribute('action') ||
        window.RED_ORIGEN_CONFIG?.consultaSubmitUrl ||
        ''
      ).trim();

      setSubmitting(true);
      const startedAt = performance.now();

      try {
        if (endpoint) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000);
          try {
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify(payload),
              signal: controller.signal,
            });
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }
          } finally {
            clearTimeout(timeoutId);
          }
        } else {
          window.dispatchEvent(new CustomEvent('ro:consulta-submit', { detail: payload }));
          console.warn(
            'RED ORIGEN: formulario validado sin endpoint configurado (data-submit-endpoint / RED_ORIGEN_CONFIG.consultaSubmitUrl).'
          );
        }

        const remaining = Math.max(0, MIN_SUBMIT_DURATION_MS - (performance.now() - startedAt));
        if (remaining > 0) {
          await wait(remaining);
        }

        clearDraft();
        populateConfirmationScreen(payload, paymentData, confirmationWspUrl);
        await transitionToConfirmation();
      } catch (_err) {
        showFormError(fallbackWspUrl);
      } finally {
        setSubmitting(false);
      }
    });

    if (btnEditRequest && landingContent && confirmationScreen) {
      btnEditRequest.addEventListener('click', () => {
        hideFormError();
        setSubmitting(false);
        resetCopyButtons();
        confirmationScreen.classList.remove('is-entering');
        confirmationScreen.hidden = true;
        landingContent.hidden = false;
        if (navbarEl) navbarEl.hidden = false;
        if (footerEl) footerEl.hidden = false;
        if (formSection) {
          formSection.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        form.elements.dni?.focus({ preventScroll: true });
      });
    }

    if (btnBackHome && landingContent && confirmationScreen) {
      btnBackHome.addEventListener('click', () => {
        clearDraft();
        form.reset();
        updateTutorVisibility();
        hideFormError();
        setSubmitting(false);
        resetCopyButtons();
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          dirtyState.delete(el);
          flagged.delete(el);
          announced.delete(el);
          el.setCustomValidity('');
          el.classList.remove('user-invalid-fallback');
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        });
        confirmationScreen.classList.remove('is-entering');
        confirmationScreen.hidden = true;
        landingContent.hidden = false;
        if (navbarEl) navbarEl.hidden = false;
        if (footerEl) footerEl.hidden = false;
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    }
  }
})();
