---
name: red-origen-landing
description: >-
  Use this skill whenever building, designing, styling, or updating landing pages,
  sections, or UI components for RED ORIGEN. Enforces the official RED ORIGEN -
  Design System 1.0 foundations (colors, Light/Dark semantic tokens, Tailwind v4 @theme,
  Space Grotesk font-display for uppercase Display/Headings/Subheadings,
  Geist Sans font-sans for Body/Label/Caption/Overline, Geist Mono font-mono for Numeric/Code,
  fluid clamp() semantic scale, and 300/400/500/700 font weights).
---

# RED ORIGEN - Design System 1.0 · Landing Page Skill

Esta skill establece las reglas de diseño, tipografía, color, espaciado y arquitectura CSS (Tailwind v4) para construir landing pages y componentes de **RED ORIGEN** fieles al archivo de Figma ([RED ORIGEN - Design System 1.0](https://www.figma.com/design/y5CpjXn0ZALRIP2X16yVvA/RED-ORIGEN-%E2%80%94-Design-System)).

---

## 1. Recursos Incluidos

Antes de escribir estilos o componentes en cualquier landing de **RED ORIGEN**, consulta o importa los archivos de `resources/`:

- **[red-origen-theme.css](./resources/red-origen-theme.css)**: Configuración lista para **Tailwind v4** (`@theme`), variables semánticas Light/Dark, escalas fluidas con `clamp()`, pesos tipográficos, radios, espaciados y sombras.
- **[typography-foundation.txt](./resources/typography-foundation.txt)**: Fuente de verdad para familias tipográficas, escala base Tailwind, escala semántica fluida y pesos tipográficos.
- **[tokens.json](./resources/tokens.json)**: Colecciones de tokens en JSON (`global`, `color-light`, `color-dark`, `spacing`, `radius`, `border-width`, `typography`, `elevation`, `opacity`, `layout`).

---

## 2. Reglas Tipográficas Estrictas

### 2.1 Familias Tipográficas

1. **`font-display` (`var(--font-display)` — `Space Grotesk`):**
   - Uso: `Display`, `Heading` y `Subheading`.
   - `Display`, `Heading` y `Subheading` mantienen **siempre mayúsculas (`text-transform: uppercase`)**.
2. **`font-sans` (`var(--font-sans)` — `Geist Sans` / `"Geist"`):**
   - Uso: `Body`, `Label`, `Caption` y `Overline`.
   - Caja normal (*Sentence case*) en párrafos y controles UI.
3. **`font-mono` (`var(--font-mono)` — `Geist Mono`):**
   - Uso: `Numeric` y `Code`.
   - Usar `font-variant-numeric: tabular-nums` en roles `Numeric`.

### 2.2 Pesos Tipográficos (`Font Weights`)

- `font-light` (`--font-weight-light`): `300`
- `font-regular` (`--font-weight-regular`): `400`
- `font-medium` (`--font-weight-medium`): `500`
- `font-bold` (`--font-weight-bold`): `700`

### 2.3 Escala Base Tailwind (`1rem = 16px`)

`text-xs` (`0.75rem` / `12px`), `text-sm` (`0.875rem` / `14px`), `text-base` (`1rem` / `16px`), `text-lg` (`1.125rem` / `18px`), `text-xl` (`1.25rem` / `20px`), `text-2xl` (`1.5rem` / `24px`), `text-3xl` (`1.875rem` / `30px`), `text-4xl` (`2.25rem` / `36px`), `text-5xl` (`3rem` / `48px`), `text-6xl` (`3.75rem` / `60px`), `text-7xl` (`4.5rem` / `72px`), `text-8xl` (`6rem` / `96px`), `text-9xl` (`8rem` / `128px`).

### 2.4 Escala Tipográfica Semántica Fluida (`375px` → `1280px`)

| Rol | Token CSS / Clase `.ro-*` | Familia | Mobile | Desktop | Valor (`clamp()` / fijo) |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Display** | `--text-display-xl` / `.ro-display-xl` | `font-display` (`uppercase`) | `3.75rem` | `8rem` | `clamp(3.75rem, 1.989rem + 7.514vw, 8rem)` |
| **Display** | `--text-display-lg` / `.ro-display-lg` | `font-display` (`uppercase`) | `3rem` | `5rem` | `clamp(3rem, 2.171rem + 3.536vw, 5rem)` |
| **Display** | `--text-display-md` / `.ro-display-md` | `font-display` (`uppercase`) | `2.5rem` | `3.75rem` | `clamp(2.5rem, 1.982rem + 2.21vw, 3.75rem)` |
| **Display** | `--text-display-sm` / `.ro-display-sm` | `font-display` (`uppercase`) | `2rem` | `3rem` | `clamp(2rem, 1.586rem + 1.768vw, 3rem)` |
| **Heading** | `--text-heading-xl` / `.ro-heading-xl` | `font-display` (`uppercase`) | `2rem` | `2.5rem` | `clamp(2rem, 1.793rem + 0.884vw, 2.5rem)` |
| **Heading** | `--text-heading-lg` / `.ro-heading-lg` | `font-display` (`uppercase`) | `1.75rem` | `2.25rem` | `clamp(1.75rem, 1.543rem + 0.884vw, 2.25rem)` |
| **Heading** | `--text-heading-md` / `.ro-heading-md` | `font-display` (`uppercase`) | `1.5rem` | `1.875rem` | `clamp(1.5rem, 1.345rem + 0.663vw, 1.875rem)` |
| **Heading** | `--text-heading-sm` / `.ro-heading-sm` | `font-display` (`uppercase`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Subheading** | `--text-subheading-xl` / `.ro-subheading-xl` | `font-display` (`uppercase`) | `1.75rem` | `2.5rem` | `clamp(1.75rem, 1.439rem + 1.326vw, 2.5rem)` |
| **Subheading** | `--text-subheading-lg` / `.ro-subheading-lg` | `font-display` (`uppercase`) | `1.5rem` | `2rem` | `clamp(1.5rem, 1.293rem + 0.884vw, 2rem)` |
| **Subheading** | `--text-subheading-md` / `.ro-subheading-md` | `font-display` (`uppercase`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Body** | `--text-body-lg` / `.ro-body-lg` | `font-sans` | `1.125rem` | `1.25rem` | `clamp(1.125rem, 1.073rem + 0.221vw, 1.25rem)` |
| **Body** | `--text-body-md` / `.ro-body-md` | `font-sans` | `1rem` | `1rem` | `1rem` |
| **Body** | `--text-body-sm` / `.ro-body-sm` | `font-sans` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Label** | `--text-label-lg` / `.ro-label-lg` | `font-sans` | `1rem` | `1rem` | `1rem` |
| **Label** | `--text-label-md` / `.ro-label-md` | `font-sans` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Label** | `--text-label-sm` / `.ro-label-sm` | `font-sans` | `0.75rem` | `0.75rem` | `0.75rem` |
| **Caption** | `--text-caption` / `.ro-caption` | `font-sans` | `0.75rem` | `0.75rem` | `0.75rem` |
| **Overline** | `--text-overline` / `.ro-overline` | `font-sans` | `0.625rem` | `0.625rem` | `0.625rem` |
| **Numeric** | `--text-numeric-lg` / `.ro-numeric-lg` | `font-mono` (`tabular-nums`) | `1.875rem` | `2.25rem` | `clamp(1.875rem, 1.72rem + 0.663vw, 2.25rem)` |
| **Numeric** | `--text-numeric-md` / `.ro-numeric-md` | `font-mono` (`tabular-nums`) | `1.25rem` | `1.5rem` | `clamp(1.25rem, 1.146rem + 0.442vw, 1.5rem)` |
| **Numeric** | `--text-numeric-sm` / `.ro-numeric-sm` | `font-mono` (`tabular-nums`) | `0.875rem` | `1rem` | `clamp(0.875rem, 0.823rem + 0.221vw, 1rem)` |
| **Code** | `--text-code-lg` / `.ro-code-lg` | `font-mono` | `1rem` | `1rem` | `1rem` |
| **Code** | `--text-code-md` / `.ro-code-md` | `font-mono` | `0.875rem` | `0.875rem` | `0.875rem` |
| **Code** | `--text-code-sm` / `.ro-code-sm` | `font-mono` | `0.75rem` | `0.75rem` | `0.75rem` |

### 2.5 Line Height (`Leading`)

Valores sin unidad para escalar de forma relativa al tamaño tipográfico:

| Token | Variable CSS | Valor | Uso |
| :--- | :--- | :---: | :--- |
| `leading-tighter` | `--leading-tighter` | `0.9` | Display / titulares ultracompactos |
| `leading-none` | `--leading-none` | `1` | Display muy compacto (`display-*`) |
| `leading-tight` | `--leading-tight` | `1.15` | Headings (`heading-*`, `label-*`, `overline`, `numeric-*`) |
| `leading-snug` | `--leading-snug` | `1.375` | Subheadings (`subheading-*`) |
| `leading-normal` | `--leading-normal` | `1.5` | Body (`body-*`, `caption`, `code-*`) |
| `leading-relaxed` | `--leading-relaxed` | `1.625` | Lectura prolongada |
| `leading-loose` | `--leading-loose` | `2` | Textos muy espaciados |

### 2.6 Letter Spacing (`Tracking`)

Los valores se expresan en `em` para escalar proporcionalmente al tamaño tipográfico:

| Token | Variable CSS | Valor | Uso |
| :--- | :--- | :---: | :--- |
| `tracking-tighter` | `--tracking-tighter` | `-0.05em` | Display grande (`display-xl`, `display-lg`) |
| `tracking-tight` | `--tracking-tight` | `-0.025em` | Headings (`display-md/sm`, `heading-*`, `subheading-*`) |
| `tracking-normal` | `--tracking-normal` | `0em` | Body (`body-*`, `caption`, `numeric-*`, `code-*`) |
| `tracking-wide` | `--tracking-wide` | `0.025em` | Labels (`label-*`) |
| `tracking-wider` | `--tracking-wider` | `0.05em` | Overline (`overline`) |
| `tracking-widest` | `--tracking-widest` | `0.1em` | Etiquetas muy espaciadas |

---

## 3. Reglas de Color y Temas (Light & Dark)

Nunca uses `#FFFFFF` ni `#000000` puros:
- **Blanco base (`base/white`):** `#FAFAFA`
- **Negro base (`base/black`):** `#141714`

### Paleta de Marca (Brand)
- **Primary (`brand/primary`):** `#409900` (`primary/600` en Light, `#54A225` `primary/500` en Dark)
- **Secondary (`brand/secondary`):** `#339999` (`secondary/500` en Light, `#66AEAD` `secondary/400` en Dark)
- **Accent (`brand/accent`):** `#C5CF44` (`accent/300`)

### Aplicación Semántica en Secciones de Landing
- **Fondo principal (`var(--color-bg-default)`):** `#FAFAFA` en Light / `#1C300F` (`primary/950`) en Dark.
- **Superficies y Cards (`var(--color-bg-surface)`):** `#F5F9F1` (`primary/50`) en Light / `#295111` (`primary/900`) en Dark.
- **Texto principal (`var(--color-text-primary)`):** `#141714` sobre fondos claros / `#FAFAFA` sobre fondos oscuros o medios.
- **Botón principal / CTA (`var(--color-action-cta-bg)`):** Fondo `#409900` (`primary/600`), hover `#36770C` (`primary/700`), pressed `#2F6310` (`primary/800`), texto `#FAFAFA` (`var(--color-text-on-dark)`).
- **Bordes activos / Foco (`var(--color-border-active)`):** `#C5CF44` (`accent/300`) con grosor `var(--border-width-focus)` (`2px`).

---

## 4. Espaciado, Radios y Layout

- **Contenedores (`Layout`):** Ancho máximo `1280px` (`--container-desktop`) o `1440px` (`--container-max`), centrado con padding horizontal `var(--spacing-md)` (`16px`) en mobile y `var(--spacing-2xl)` (`48px`) en desktop.
- **Separación de secciones:** Usar la escala de espaciado (`--spacing-3xl` `64px` en mobile, `--spacing-5xl` `96px` en desktop).
- **Radios de borde (escala sobria y técnica):**
  - `Tag` / `Badge` / `Code chip`: `var(--radius-sm)` (`2px`)
  - `Button` e `Input`: `var(--radius-md)` (`4px`)
  - `Card` / contenedores: `var(--radius-lg)` (`6px`) o `var(--radius-xl)` (`8px`)
  - `Indicadores circulares` / avatares: `var(--radius-full)` (`9999px`)
