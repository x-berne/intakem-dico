---
name: red-origen-landing
description: >-
  Use this skill whenever building, designing, styling, or updating landing pages,
  sections, or UI components for RED ORIGEN. Enforces the official RED ORIGEN -
  Design System 1.0 foundations (colors, Light/Dark & Primary/Secondary semantic tokens,
  modular CSS + Bootstrap 5.3 bridge, reusable components with local CSS custom properties,
  Space Grotesk font-display for uppercase Display/Headings/Subheadings,
  Geist Sans font-sans for Body/Label/Caption/Overline, Geist Mono font-mono for Numeric/Code,
  fluid clamp() semantic scale, and 300/400/500/700 font weights).
---

# RED ORIGEN - Design System 1.0 · Landing Page Skill

Esta skill establece las reglas de diseño, tipografía, color, espaciado, arquitectura CSS modular y componentes reutilizables para construir landing pages y páginas públicas de **RED ORIGEN** fieles a Figma ([RED ORIGEN - Design System 1.0](https://www.figma.com/design/y5CpjXn0ZALRIP2X16yVvA/RED-ORIGEN-%E2%80%94-Design-System)).

---

## 1. Arquitectura CSS y Recursos

El proyecto usa **Bootstrap 5.3** (grid/utilidades/collapse), **Bootstrap Icons**, **AOS** y el **Design System 1.0 modular** en `static/design_system/1.0/css/`, cargado en este orden:

1. **Foundation (`static/design_system/1.0/css/foundation/`):**
   - `fonts.css`: familias (`--font-display`, `--font-sans`, `--font-mono`) y pesos (`300/400/500/700`).
   - `tokens.css`: escala tipográfica fluida `clamp()`, interlineados, tracking, colores primitivos (`primary`, `secondary`, `accent`, `neutral`, `base`, `status`), espaciados, radios y contenedores.
   - `theme.css`: tokens semánticos de página (`--color-bg-*`, `--color-text-*`, `--color-action-*`, `--color-border-*`) y clases utilitarias tipográficas `.ro-*`.
   - `motion.css`: duraciones (`--motion-duration-*`), curvas (`--motion-ease-standard`) y `scroll-padding-top`.
2. **Components (`static/design_system/1.0/css/components/`):**
   - Componentes reutilizables del Design System (ver Sección 5).
3. **Bridges (`static/design_system/1.0/css/bridges/`):**
   - `bootstrap.bridge.css`: alinea variables `--bs-*` de Bootstrap 5.3 con los tokens de RED ORIGEN.
4. **Modules (`static/design_system/1.0/css/modules/`):**
   - Estilos específicos de cada landing/página (ej. `intake-medico.css`). No duplicar aquí reglas base de componentes reutilizables.

### Recursos de referencia incluidos en esta skill (`resources/`)
- **[typography-foundation.txt](./resources/typography-foundation.txt)**: Fuente de verdad para familias tipográficas, escala semántica fluida y pesos.
- **[tokens.json](./resources/tokens.json)**: Colecciones de tokens exportadas de Figma (`global`, `color-light`, `color-dark`, `spacing`, `radius`, `border-width`, `typography`, `elevation`, `opacity`, `layout`).

---

## 2. Reglas Tipográficas Estrictas

### 2.1 Familias Tipográficas

1. **`--font-display` (`Space Grotesk`):**
   - Uso: `Display`, `Heading` y `Subheading`.
   - Mantienen **siempre mayúsculas (`text-transform: uppercase`)**.
2. **`--font-sans` (`Geist`):**
   - Uso: `Body`, `Label`, `Caption` y `Overline`.
   - Caja normal (*Sentence case*) en párrafos y controles UI (`Overline` usa `uppercase`).
3. **`--font-mono` (`Geist Mono`):**
   - Uso: `Numeric` y `Code`.
   - Usar `font-variant-numeric: tabular-nums` en roles `Numeric`.

### 2.2 Pesos Tipográficos (`Font Weights`)

- `--font-weight-light`: `300`
- `--font-weight-regular`: `400`
- `--font-weight-medium`: `500`
- `--font-weight-bold`: `700`

### 2.3 Escala Tipográfica Semántica Fluida (`375px` → `1280px`)

| Rol | Token CSS / Clase `.ro-*` | Familia | Mobile | Desktop | Valor (`clamp()` / fijo) |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Display** | `--text-display-xl` / `.ro-display-xl` | `--font-display` (`uppercase`) | `3.75rem` | `8rem` | `clamp(3.75rem, 1.989rem + 7.514vw, 8rem)` |
| **Display** | `--text-display-lg` / `.ro-display-lg` | `--font-display` (`uppercase`) | `3rem` | `5rem` | `clamp(3rem, 2.171rem + 3.536vw, 5rem)` |
| **Display** | `--text-display-md` / `.ro-display-md` | `--font-display` (`uppercase`) | `2.5rem` | `3.75rem` | `clamp(2.5rem, 1.982rem + 2.21vw, 3.75rem)` |
| **Display** | `--text-display-sm` / `.ro-display-sm` | `--font-display` (`uppercase`) | `2rem` | `3rem` | `clamp(2rem, 1.586rem + 1.768vw, 3rem)` |
| **Heading** | `--text-heading-xl` / `.ro-heading-xl` | `--font-display` (`uppercase`) | `2rem` | `2.5rem` | `clamp(2rem, 1.793rem + 0.884vw, 2.5rem)` |
| **Heading** | `--text-heading-lg` / `.ro-heading-lg` | `--font-display` (`uppercase`) | `1.75rem` | `2.25rem` | `clamp(1.75rem, 1.543rem + 0.884vw, 2.25rem)` |
| **Heading** | `--text-heading-md` / `.ro-heading-md` | `--font-display` (`uppercase`) | `1.5rem` | `1.875rem` | `clamp(1.5rem, 1.345rem + 0.663vw, 1.875rem)` |
| **Heading** | `--text-heading-sm` / `.ro-heading-sm` | `--font-display` (`uppercase`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Subheading** | `--text-subheading-xl` / `.ro-subheading-xl` | `--font-display` (`uppercase`) | `1.75rem` | `2.5rem` | `clamp(1.75rem, 1.439rem + 1.326vw, 2.5rem)` |
| **Subheading** | `--text-subheading-lg` / `.ro-subheading-lg` | `--font-display` (`uppercase`) | `1.5rem` | `2rem` | `clamp(1.5rem, 1.293rem + 0.884vw, 2rem)` |
| **Subheading** | `--text-subheading-md` / `.ro-subheading-md` | `--font-display` (`uppercase`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Body** | `--text-body-lg` / `.ro-body-lg` | `--font-sans` | `1.125rem` | `1.25rem` | `clamp(1.125rem, 1.073rem + 0.221vw, 1.25rem)` |
| **Body** | `--text-body-md` / `.ro-body-md` | `--font-sans` | `1rem` | `1rem` | `1rem` |
| **Body** | `--text-body-sm` / `.ro-body-sm` | `--font-sans` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Label** | `--text-label-lg` / `.ro-label-lg` | `--font-sans` | `1rem` | `1rem` | `1rem` |
| **Label** | `--text-label-md` / `.ro-label-md` | `--font-sans` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Label** | `--text-label-sm` / `.ro-label-sm` | `--font-sans` | `0.75rem` | `0.75rem` | `0.75rem` |
| **Caption** | `--text-caption` / `.ro-caption` | `--font-sans` | `0.75rem` | `0.75rem` | `0.75rem` |
| **Overline** | `--text-overline` / `.ro-overline` | `--font-sans` (`uppercase`) | `0.625rem` | `0.625rem` | `0.625rem` |
| **Numeric** | `--text-numeric-lg` / `.ro-numeric-lg` | `--font-mono` (`tabular-nums`) | `1.875rem` | `2.25rem` | `clamp(1.875rem, 1.72rem + 0.663vw, 2.25rem)` |
| **Numeric** | `--text-numeric-md` / `.ro-numeric-md` | `--font-mono` (`tabular-nums`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Numeric** | `--text-numeric-sm` / `.ro-numeric-sm` | `--font-mono` (`tabular-nums`) | `0.875rem` | `1rem` | `clamp(0.875rem, 0.823rem + 0.221vw, 1rem)` |
| **Code** | `--text-code-lg` / `.ro-code-lg` | `--font-mono` | `1rem` | `1rem` | `1rem` |
| **Code** | `--text-code-md` / `.ro-code-md` | `--font-mono` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Code** | `--text-code-sm` / `.ro-code-sm` | `--font-mono` | `0.75rem` | `0.75rem` | `0.75rem` |

### 2.4 Line Height (`Leading`) y Letter Spacing (`Tracking`)

- **Leading:** `--leading-tighter` (`0.9`), `--leading-none` (`1`), `--leading-tight` (`1.15`), `--leading-snug` (`1.375`), `--leading-normal` (`1.5`), `--leading-relaxed` (`1.625`), `--leading-loose` (`2`).
- **Tracking:** `--tracking-tighter` (`-0.05em`), `--tracking-tight` (`-0.025em`), `--tracking-normal` (`0em`), `--tracking-wide` (`0.025em`), `--tracking-wider` (`0.05em`), `--tracking-widest` (`0.1em`).

---

## 3. Reglas de Color y Temas (`primary` / `secondary` · Light / Dark)

Nunca uses `#FFFFFF` ni `#000000` puros:
- **Blanco base (`--color-base-white`):** `#FAFAFA`
- **Negro base (`--color-base-black`):** `#141714`

### Paleta de Marca (Brand)
- **Primary (`--color-brand-primary`):** `#409900` (`--color-primary-600` en Light, `#54A225` `--color-primary-500` en Dark). Tono por defecto de marca (ej. Homepage institucional).
- **Secondary (`--color-brand-secondary`):** `#339999` (`--color-secondary-500` en Light, `#66AEAD` `--color-secondary-400` en Dark). Tono para verticales especializadas como la **Landing de Consulta Médica**.
- **Accent (`--color-brand-accent`):** `#C5CF44` (`--color-accent-300`), usado para focos (`--color-border-active`, `2px`) y acentos puntuales.

### Aplicación Semántica (`data-ro-theme`)
- `foundation/theme.css` expone la escala activa `--color-theme-50..950` + `--color-theme-rgb` y los tokens semánticos (`--color-bg-surface`, `--color-bg-input`, `--color-text-brand`, `--color-action-cta-bg`, `--color-border-default`).
- **Default (`:root` / `data-ro-theme="primary"`):** Mapea todo el sistema a `primary` (Homepage institucional).
- **Vertical médica (`data-ro-theme="secondary"`):** Se activa en `<html data-ro-theme="secondary">` (o en un contenedor puntual) y cambia automáticamente `theme.css`, `components.css` y `bootstrap.bridge.css` a la escala `secondary`.

---

## 4. Espaciado, Radios y Layout

- **Contenedores (`Layout`):** `--container-desktop` (`1280px`) y `--container-max` (`1440px`).
- **Separación de secciones:** `--spacing-3xl` (`64px`) en mobile, `--spacing-5xl` (`96px`) en desktop.
- **Radios de borde (escala sobria y técnica):**
  - `Tag` / `Badge` / `Code chip`: `var(--radius-sm)` (`2px`)
  - `Button` e `Input`: `var(--radius-md)` (`4px`)
  - `Card` / contenedores: `var(--radius-lg)` (`6px`) o `var(--radius-xl)` (`8px`)
  - Indicadores circulares / avatares: `var(--radius-full)` (`9999px`)

---

## 5. Componentes Reutilizables (`static/design_system/1.0/css/components/`)

Antes de crear estilos nuevos para una landing, **reutiliza los componentes existentes** del Design System 1.0.

### Patrón obligatorio para tematizar componentes
Para reutilizar un mismo componente en distintas páginas (ej. Homepage en `primary` vs. Landing médica en `secondary`) **sin duplicar CSS**:
1. El componente base define **variables CSS locales** (`--ro-<componente>-*`) con default en `primary`.
2. Las variantes oficiales se declaran como **modificadores BEM** (`.ro-<componente>--primary`, `.ro-<componente>--secondary`) reasignando solo esas variables.
3. Si una página necesita un ajuste puntual fuera de esas variantes, se sobreescriben las variables locales en su módulo CSS sin modificar el archivo base del componente.

### Catálogo de componentes disponibles
- **`public-navbar.css` (`.ro-navbar`):** Navbar sticky con menú colapsable mobile, padding `24px` mobile / `64px` desktop (`>= 992px`), tokens locales `--ro-navbar-*` (incluyendo CTA `.ro-navbar .ro-btn-dark`) y variantes `.ro-navbar--primary` (default) y `.ro-navbar--secondary`.
- **`public-footer.css` (`.ro-footer`):** Footer público de 3 columnas + barra inferior de confidencialidad y copyright, logo SVG con `currentColor`, tokens locales `--ro-footer-*` y variantes `.ro-footer--primary` (default) y `.ro-footer--secondary`.
- **`components.css`:** Primitivos UI compartidos:
  - Botones: `.ro-btn`, `.ro-btn-primary`, `.ro-btn-dark`, `.ro-btn-link-light`
  - Cápsulas y tags: `.ro-tag` (con tokens `--ro-tag-*` y variantes `.ro-tag--outline`, `.ro-tag--dark`), `.ro-feature-pill`
  - Acordeón FAQ nativo `<details>`: `.ro-faq-list`, `.ro-faq-item`, `.ro-faq-summary`, `.ro-faq-body`
  - Alertas e íconos: `.ro-alert-success`, `.ro-arrow-icon`
- **`pro-card.css`:** Tarjeta de profesional con tokens locales `--pro-*` y soporte Light/Dark.
- **`stat-bento.css` (`.ro-stat-bento`):** Grilla de estadísticas 4×5 con Container Queries.
