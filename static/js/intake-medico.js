/* ==========================================================================
   RED ORIGEN - Design System 1.0 · Intake Médico · Interacciones, Validación y Confirmación
   ========================================================================== */

(() => {
  'use strict';

  // 1. Inicializar AOS respetando prefers-reduced-motion
  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      duration: 500,
      easing: 'ease-out',
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }

  // 2. Cerrar menú mobile al navegar a una sección y actualizar aria-label del botón
  const mobileNavEl = document.getElementById('mobileNavMenu');
  const mobileTogglerEl = document.querySelector('.ro-navbar__toggler');
  if (mobileNavEl && typeof bootstrap !== 'undefined') {
    mobileNavEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        const collapseInstance = bootstrap.Collapse.getInstance(mobileNavEl);
        if (collapseInstance) collapseInstance.hide();
      });
    });

    if (mobileTogglerEl) {
      mobileNavEl.addEventListener('show.bs.collapse', () => {
        mobileTogglerEl.setAttribute('aria-label', 'Cerrar menú de navegación');
      });
      mobileNavEl.addEventListener('hide.bs.collapse', () => {
        mobileTogglerEl.setAttribute('aria-label', 'Abrir menú de navegación');
      });
    }
  }

  // 2a. Ocultar navbar con animación al llegar al footer
  const navbarEl = document.querySelector('.ro-navbar');
  const footerEl = document.querySelector('.ro-footer');
  if (navbarEl && footerEl && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        const isFooterVisible = entries.some((entry) => entry.isIntersecting);
        navbarEl.classList.toggle('ro-navbar--hidden', isFooterVisible);
        navbarEl.toggleAttribute('inert', isFooterVisible);

        if (isFooterVisible) {
          navbarEl.setAttribute('aria-hidden', 'true');
          if (mobileNavEl && typeof bootstrap !== 'undefined') {
            const collapseInstance = bootstrap.Collapse.getInstance(mobileNavEl);
            if (collapseInstance) collapseInstance.hide();
          }
        } else {
          navbarEl.removeAttribute('aria-hidden');
        }
      },
      { threshold: 0.1 }
    );

    footerObserver.observe(footerEl);
  }

  // 2b. Selector de profesional sincronizado (Tarjetas <-> Horarios <-> Formulario)
  const PROFESIONALES_HORARIOS = {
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

    const isElementInvalid = (el) => {
      if (supportsUserInvalid) return el.matches(':user-invalid');
      const state = dirtyState.get(el);
      return Boolean(state?.hasBlurred && !el.validity.valid);
    };

    const syncField = (el, announce = false) => {
      if (!el?.matches?.('input, select, textarea')) return;
      const invalid = isElementInvalid(el);

      if (!supportsUserInvalid) {
        const state = dirtyState.get(el);
        if (state?.hasBlurred) {
          el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        }
      }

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
      syncField(target, false);
    });

    // 5. Envío del formulario -> Pantalla de Confirmación
    const landingContent = document.getElementById('landing-content');
    const confirmationScreen = document.getElementById('confirmation-screen');
    const confirmationHeading = document.getElementById('confirmation-heading');
    const btnTogglePayment = document.getElementById('btn-toggle-payment');
    const paymentPanel = document.getElementById('payment-details-panel');
    const btnBackHome = document.getElementById('btn-back-home');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      updateTutorVisibility();

      const fields = Array.from(form.querySelectorAll('input, select, textarea')).filter(
        (el) => !el.closest('[hidden]')
      );

      let firstInvalid = null;
      fields.forEach((field) => {
        dirtyState.set(field, { hasInteracted: true, hasBlurred: true });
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

      if (landingContent && confirmationScreen) {
        landingContent.hidden = true;
        confirmationScreen.hidden = false;
        window.scrollTo({ top: 0, behavior: 'instant' });
        confirmationHeading?.focus();
      }
    });

    if (btnTogglePayment && paymentPanel) {
      btnTogglePayment.addEventListener('click', () => {
        const willShow = paymentPanel.hidden;
        paymentPanel.hidden = !willShow;
        btnTogglePayment.setAttribute('aria-expanded', String(willShow));
      });
    }

    if (btnBackHome && landingContent && confirmationScreen) {
      btnBackHome.addEventListener('click', () => {
        form.reset();
        updateTutorVisibility();
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          dirtyState.delete(el);
          flagged.delete(el);
          announced.delete(el);
          el.classList.remove('user-invalid-fallback');
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        });
        if (paymentPanel && btnTogglePayment) {
          paymentPanel.hidden = true;
          btnTogglePayment.setAttribute('aria-expanded', 'false');
        }
        confirmationScreen.hidden = true;
        landingContent.hidden = false;
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    }
  }
})();
