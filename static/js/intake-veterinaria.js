/* ==========================================================================
   RED ORIGEN - Design System 1.0 · Intake Veterinario · Interacciones y Confirmación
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

  // 2b. Selector de profesional veterinario sincronizado (Tarjetas <-> Horarios <-> Formulario)
  // Fallback inline para uso local (file://); se hidrata desde static/data/profesionales.json
  let VETERINARIOS_HORARIOS = {
    'marina-vega': {
      vigencia: 'Desde el 14/12/26',
      days: [
        { day: 'Lunes', time: '10:00 a 14:00 hs' },
        { day: 'Martes', time: null },
        { day: 'Miércoles', time: '15:00 a 19:00 hs' },
        { day: 'Jueves', time: null },
        { day: 'Viernes', time: null },
      ],
    },
    'lucas-romero': {
      vigencia: 'Desde el 15/12/26',
      days: [
        { day: 'Lunes', time: null },
        { day: 'Martes', time: '9:00 a 13:00 hs' },
        { day: 'Miércoles', time: null },
        { day: 'Jueves', time: '14:00 a 18:00 hs' },
        { day: 'Viernes', time: null },
      ],
    },
    'sofia-benitez': {
      vigencia: 'Desde el 16/12/26',
      days: [
        { day: 'Lunes', time: null },
        { day: 'Martes', time: null },
        { day: 'Miércoles', time: '10:00 a 13:30 hs' },
        { day: 'Jueves', time: null },
        { day: 'Viernes', time: '14:30 a 18:30 hs' },
      ],
    },
  };

  const horariosSelect = document.getElementById('horarios-profesional');
  const horariosList = document.getElementById('horarios-schedule-list');
  const horariosVigenciaTag = document.getElementById('horarios-vigencia-tag');
  const formProfesionalSelect = document.getElementById('profesional');

  const renderSchedule = (proId) => {
    const data = VETERINARIOS_HORARIOS[proId];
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
      if (formProfesionalSelect && VETERINARIOS_HORARIOS[proId]) {
        formProfesionalSelect.value = proId;
      }
    });
    renderSchedule(horariosSelect.value);
  }

  if (formProfesionalSelect) {
    formProfesionalSelect.addEventListener('change', () => {
      const proId = formProfesionalSelect.value;
      if (horariosSelect && VETERINARIOS_HORARIOS[proId]) {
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
        if (!proId || !VETERINARIOS_HORARIOS[proId]) return;
        if (formProfesionalSelect) formProfesionalSelect.value = proId;
        if (horariosSelect) {
          horariosSelect.value = proId;
          renderSchedule(proId);
        }
      });
    });

  // 3. Validación accesible del formulario corto veterinario + Confirmación simulada
  const form = document.getElementById('consulta-vet-form');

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

    const applyCustomValidation = (el) => {
      if (!el?.matches?.('input, select, textarea')) return;

      if (el.id === 'tutorWhatsapp') {
        const raw = el.value.trim();
        if (!raw) {
          el.setCustomValidity('');
          return;
        }
        const allowedChars = /^[+\d\s().-]+$/.test(raw);
        const digitCount = raw.replace(/\D/g, '').length;
        if (!allowedChars || digitCount < 8 || digitCount > 15) {
          el.setCustomValidity('Ingresá un WhatsApp válido (entre 8 y 15 dígitos).');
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

    // 4. Datos de pago demo y transición a pantalla de confirmación
    const WHATSAPP_NUMBER = '5492477312071';
    const MIN_SUBMIT_DURATION_MS = 650;
    const EXIT_TRANSITION_MS = 240;

    let VETERINARIOS_PAGO = {
      'sin-preferencia': {
        monto: 35000,
        titular: 'RED ORIGEN Veterinaria (Demo)',
        banco: 'Banco Galicia',
        alias: 'RED.ORIGEN.VET.DEMO',
        cbu: '0070000030004099887766',
      },
      'marina-vega': {
        monto: 35000,
        titular: 'Marina Vega (Demo)',
        banco: 'Banco Provincia',
        alias: 'DRA.MARINA.VEGA.VET',
        cbu: '0140342603681150112233',
      },
      'lucas-romero': {
        monto: 35000,
        titular: 'Lucas Romero (Demo)',
        banco: 'Banco Santander',
        alias: 'DR.LUCAS.ROMERO.VET',
        cbu: '0720194888000036445566',
      },
      'sofia-benitez': {
        monto: 35000,
        titular: 'Sofía Benítez (Demo)',
        banco: 'Banco Nación',
        alias: 'DRA.SOFIA.BENITEZ.VET',
        cbu: '0110599530059977889900',
      },
    };

    const landingContent = document.getElementById('landing-content');
    const formSection = document.getElementById('formulario');
    const confirmationScreen = document.getElementById('confirmation-screen');
    const confirmationHeading = document.getElementById('confirmation-heading');
    const confirmationWspLink = document.getElementById('confirmation-wsp-link');
    const btnEditRequest = document.getElementById('btn-edit-request');
    const btnBackHome = document.getElementById('btn-back-home');
    const submitBtn =
      document.getElementById('consulta-submit-btn') ||
      form.querySelector('button[type="submit"]');
    const submitDefaultEl = submitBtn?.querySelector('.ro-btn__default');
    const submitLoadingEl = submitBtn?.querySelector('.ro-btn__loading');

    const confTutorEl = document.getElementById('conf-tutor');
    const confWhatsappEl = document.getElementById('conf-whatsapp');
    const confEmailEl = document.getElementById('conf-email');
    const confMascotaEl = document.getElementById('conf-mascota');
    const confProfesionalEl = document.getElementById('conf-profesional');
    const confMotivoEl = document.getElementById('conf-motivo');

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
        const section = json?.veterinaria;
        if (!section) return;
        if (section.horarios && typeof section.horarios === 'object') {
          VETERINARIOS_HORARIOS = section.horarios;
          if (horariosSelect) renderSchedule(horariosSelect.value);
        }
        if (section.pagos && typeof section.pagos === 'object') {
          VETERINARIOS_PAGO = section.pagos;
          syncCardFees();
        }
      } catch (_err) {
        // Mantiene fallback inline (ej. file:// o sin conexión)
      }
    };

    // Formateo en vivo para WhatsApp/Teléfono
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

    const whatsappInput = document.getElementById('tutor-whatsapp');
    if (whatsappInput) {
      whatsappInput.addEventListener('input', () => formatPhoneLive(whatsappInput));
    }

    // Persistencia de borrador en sessionStorage
    const DRAFT_KEY = 'ro_intake_vet_draft_v1';
    const saveDraft = () => {
      try {
        const data = {};
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          if (el.name) data[el.name] = el.value;
        });
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } catch (_err) {
        // noop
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
        if (horariosSelect && formProfesionalSelect && VETERINARIOS_HORARIOS[formProfesionalSelect.value]) {
          horariosSelect.value = formProfesionalSelect.value;
          renderSchedule(formProfesionalSelect.value);
        }
      } catch (_err) {
        // noop
      }
    };

    restoreDraft();
    form.addEventListener('input', saveDraft);
    form.addEventListener('change', saveDraft);

    const getPaymentData = (proId) =>
      VETERINARIOS_PAGO[proId] || VETERINARIOS_PAGO['sin-preferencia'];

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

      const schedule = VETERINARIOS_HORARIOS[proId];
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
          // Fallback si el contexto no permite Clipboard API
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

    const populateConfirmationScreen = (payload, paymentData, wspUrl) => {
      if (confTutorEl) confTutorEl.textContent = payload.tutorNombre || '—';
      if (confWhatsappEl) confWhatsappEl.textContent = payload.tutorWhatsapp || '—';
      if (confEmailEl) confEmailEl.textContent = payload.tutorEmail || '—';
      if (confMascotaEl) {
        confMascotaEl.textContent = `${payload.mascotaNombre} (${payload.mascotaEspecie})`;
      }
      if (confProfesionalEl) confProfesionalEl.textContent = payload.profesionalLabel || '—';
      if (confMotivoEl) confMotivoEl.textContent = payload.motivo || '—';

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

      const proOption = formProfesionalSelect?.selectedOptions?.[0];
      const profesionalLabel = proOption?.textContent?.trim() || formProfesionalSelect?.value || '';

      const payload = {
        profesional: formProfesionalSelect?.value || 'sin-preferencia',
        profesionalLabel,
        tutorNombre: form.elements.tutorNombre?.value.trim() || '',
        tutorWhatsapp: form.elements.tutorWhatsapp?.value.trim() || '',
        tutorEmail: form.elements.tutorEmail?.value.trim() || '',
        mascotaNombre: form.elements.mascotaNombre?.value.trim() || '',
        mascotaEspecie: form.elements.mascotaEspecie?.value || '',
        motivo: form.elements.motivo?.value.trim() || '',
      };

      const paymentData = getPaymentData(payload.profesional);
      const formattedAmount = `${formatArsAmount(paymentData.monto)} ARS`;

      const confirmationWspUrl = buildWhatsappUrl(
        `Hola RED ORIGEN, soy ${payload.tutorNombre}. Acabo de solicitar una consulta veterinaria para ${payload.mascotaNombre} (${payload.mascotaEspecie}) con ${payload.profesionalLabel} (${formattedAmount}) y envío el comprobante para coordinar el turno.`
      );

      const endpoint = (
        form.dataset.submitEndpoint ||
        form.getAttribute('action') ||
        window.RED_ORIGEN_CONFIG?.consultaVetSubmitUrl ||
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
          window.dispatchEvent(new CustomEvent('ro:consulta-vet-submit', { detail: payload }));
        }

        const remaining = Math.max(0, MIN_SUBMIT_DURATION_MS - (performance.now() - startedAt));
        if (remaining > 0) {
          await wait(remaining);
        }

        clearDraft();
        populateConfirmationScreen(payload, paymentData, confirmationWspUrl);
        await transitionToConfirmation();
      } finally {
        setSubmitting(false);
      }
    });

    if (btnEditRequest && landingContent && confirmationScreen) {
      btnEditRequest.addEventListener('click', () => {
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
        form.elements.tutorNombre?.focus({ preventScroll: true });
      });
    }

    if (btnBackHome && landingContent && confirmationScreen) {
      btnBackHome.addEventListener('click', () => {
        clearDraft();
        form.reset();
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
