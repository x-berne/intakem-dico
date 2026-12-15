/* ==========================================================================
   RED ORIGEN - Design System 1.0 · Components / Stat Bento
   Renderizado escalable de Motivos de consulta (Telemedicina Red Origen)
   ========================================================================== */

(() => {
  'use strict';

  const DEFAULT_SOURCE = 'Fuente: Sistema de Telemedicina Red Origen ©';

  const DEFAULT_MOTIVOS_DATA = {
    source: DEFAULT_SOURCE,
    items: [
      { id: 'dolor-cronico', label: 'Dolor crónico', value: 31 },
      { id: 'oncologia', label: 'Oncología', value: 7 },
      { id: 'epilepsia', label: 'Epilepsia', value: 9 },
      { id: 'ansiedad', label: 'Ansiedad', value: 18 },
      { id: 'insomnio', label: 'Insomnio', value: 15 },
      { id: 'otros', label: 'Otros', value: 20, isOther: true },
    ],
  };

  // Slots fijos de la grilla 4x5 ordenados de mayor a menor peso + "Otros" al final
  const BENTO_SLOTS = [
    { area: 'area-1', size: 'lg' }, // col 1–3 / row 1–2
    { area: 'area-2', size: 'md' }, // col 1–2 / row 3–4
    { area: 'area-3', size: 'md' }, // col 3–4 / row 3–4
    { area: 'area-4', size: 'sm' }, // col 4 / row 2
    { area: 'area-5', size: 'sm' }, // col 4 / row 1
  ];

  const OTHER_SLOT = { area: 'area-other', size: 'other' }; // col 1–4 / row 5

  /**
   * Regla de tono calculada desde el dato:
   * - "Otros" siempre es outline (fuera de la escala)
   * - Alto: >= 18
   * - Medio: 10 a 17
   * - Bajo: < 10
   */
  const computeTone = (value, isOther = false) => {
    if (isOther) return 'outline';
    if (value >= 18) return 'high';
    if (value >= 10) return 'mid';
    return 'low';
  };

  const isOtherItem = (item) =>
    Boolean(
      item &&
        (item.isOther === true ||
          item.tone === 'outline' ||
          String(item.id || '').toLowerCase() === 'otros' ||
          String(item.label || '').trim().toLowerCase() === 'otros')
    );

  /**
   * Valida que el dataset cumpla el contrato estricto de la bento:
   * - Exactamente 6 motivos (5 regulares + 1 "Otros")
   * - Valores enteros >= 0 sin decimales
   * - Suma exacta igual a 100
   */
  const validateDataset = (items) => {
    if (!Array.isArray(items) || items.length !== 6) return null;

    const normalized = [];
    let otherItem = null;
    let sum = 0;

    for (const raw of items) {
      if (!raw || typeof raw.label !== 'string') return null;
      const label = raw.label.trim();
      if (!label) return null;

      const value = raw.value;
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100) {
        return null;
      }

      sum += value;
      const entry = {
        id: raw.id || label.toLowerCase(),
        label,
        value,
        isOther: isOtherItem(raw),
      };

      if (entry.isOther) {
        if (otherItem) return null; // Solo puede haber un "Otros"
        otherItem = entry;
      } else {
        normalized.push(entry);
      }
    }

    if (!otherItem || normalized.length !== 5 || sum !== 100) {
      return null;
    }

    // Orden de lectura descendente (mayor a menor) con "Otros" al final
    normalized.sort((a, b) => b.value - a.value);

    return [...normalized, otherItem];
  };

  /**
   * Componente StatCell: genera un <li> no interactivo con texto accesible
   * "<Motivo>: <N>%" y capa decorativa "%" fantasma oculta a lectores de pantalla.
   */
  const createStatCell = ({ label, value, tone, area, size }) => {
    const li = document.createElement('li');
    li.className = `ro-stat-cell ro-stat-cell--${tone} ro-stat-cell--${size} ro-stat-cell--${area}`;

    const labelEl = document.createElement('span');
    labelEl.className = 'ro-stat-cell__label';
    labelEl.textContent = label;

    const srColon = document.createElement('span');
    srColon.className = 'visually-hidden';
    srColon.textContent = ': ';

    const valueEl = document.createElement('span');
    valueEl.className = 'ro-stat-cell__value';
    valueEl.append(document.createTextNode(String(value)));

    const pctEl = document.createElement('span');
    pctEl.className = 'ro-stat-cell__pct';
    pctEl.textContent = '%';
    valueEl.append(pctEl);

    const ghostEl = document.createElement('span');
    ghostEl.className = 'ro-stat-cell__ghost';
    ghostEl.setAttribute('aria-hidden', 'true');
    ghostEl.textContent = '%';

    li.append(labelEl, srColon, valueEl, ghostEl);
    return li;
  };

  /**
   * Componente StatBento: renderiza la grilla <ul> y el pie de fuente.
   */
  const createStatBento = ({ items, source = DEFAULT_SOURCE }) => {
    const fragment = document.createDocumentFragment();

    const list = document.createElement('ul');
    list.className = 'ro-stat-bento__grid';
    list.setAttribute('aria-label', 'Distribución de motivos de consulta médica');

    items.forEach((item, index) => {
      const slot = item.isOther ? OTHER_SLOT : BENTO_SLOTS[index];
      const tone = computeTone(item.value, item.isOther);
      list.append(
        createStatCell({
          label: item.label,
          value: item.value,
          tone,
          area: slot.area,
          size: slot.size,
        })
      );
    });

    const caption = document.createElement('p');
    caption.className = 'ro-stat-bento__source';
    caption.textContent = source || DEFAULT_SOURCE;

    fragment.append(list, caption);
    return fragment;
  };

  /**
   * Estado de carga: skeleton con las mismas 6 celdas en --color-secondary-100,
   * sin números ni etiquetas.
   */
  const renderSkeleton = (rootEl) => {
    const target = rootEl || document.getElementById('motivos-bento-root');
    if (!target) return;

    target.setAttribute('aria-busy', 'true');
    target.replaceChildren();

    const list = document.createElement('ul');
    list.className = 'ro-stat-bento__grid';
    list.setAttribute('aria-label', 'Cargando motivos de consulta');

    const allSlots = [...BENTO_SLOTS, OTHER_SLOT];
    allSlots.forEach((slot) => {
      const li = document.createElement('li');
      li.className = `ro-stat-cell ro-stat-cell--skeleton ro-stat-cell--${slot.size} ro-stat-cell--${slot.area}`;
      li.setAttribute('aria-hidden', 'true');
      list.append(li);
    });

    target.append(list);
  };

  const hideSection = (sectionEl, rootEl) => {
    if (rootEl) {
      rootEl.removeAttribute('aria-busy');
      rootEl.replaceChildren();
    }
    if (sectionEl) {
      sectionEl.hidden = true;
    }
  };

  const showAndRender = (sectionEl, rootEl, items, source) => {
    const validated = validateDataset(items);
    if (!validated) {
      hideSection(sectionEl, rootEl);
      return false;
    }

    if (sectionEl) sectionEl.hidden = false;
    rootEl.removeAttribute('aria-busy');
    rootEl.replaceChildren(createStatBento({ items: validated, source }));
    return true;
  };

  /**
   * Monta la bento grid desde:
   * 1. `items` explícitos pasados por parámetro, o
   * 2. `endpoint` (parámetro, data-stats-endpoint o window.RED_ORIGEN_CONFIG.motivosStatsUrl), o
   * 3. Dataset por defecto 2026 cuando no hay endpoint configurado.
   */
  const mount = async (options = {}) => {
    const sectionEl = options.section || document.getElementById('motivos-consulta');
    const rootEl = options.root || document.getElementById('motivos-bento-root');
    if (!rootEl) return false;

    if (Array.isArray(options.items)) {
      return showAndRender(sectionEl, rootEl, options.items, options.source || DEFAULT_SOURCE);
    }

    const endpoint = (
      options.endpoint ||
      rootEl.dataset.statsEndpoint ||
      window.RED_ORIGEN_CONFIG?.motivosStatsUrl ||
      ''
    ).trim();

    if (endpoint) {
      if (sectionEl) sectionEl.hidden = false;
      renderSkeleton(rootEl);

      try {
        const response = await fetch(endpoint, {
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : payload?.items;
        const source = (!Array.isArray(payload) && payload?.source) || DEFAULT_SOURCE;
        return showAndRender(sectionEl, rootEl, items, source);
      } catch (_err) {
        hideSection(sectionEl, rootEl);
        return false;
      }
    }

    if (rootEl.querySelector('.ro-stat-bento__grid')) {
      if (sectionEl) sectionEl.hidden = false;
      rootEl.removeAttribute('aria-busy');
      return true;
    }

    return showAndRender(
      sectionEl,
      rootEl,
      DEFAULT_MOTIVOS_DATA.items,
      DEFAULT_MOTIVOS_DATA.source
    );
  };

  // API pública para integración con Telemedicina Red Origen y pruebas de estados
  window.RedOrigenStatBento = {
    mount,
    renderSkeleton,
    computeTone,
    validateDataset,
    DEFAULT_DATA: DEFAULT_MOTIVOS_DATA,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mount();
    });
  } else {
    mount();
  }
})();
