# Hyperframes Composition Brief: RED ORIGEN — Consulta de Cannabis Medicinal Online

## Objective
Create a 20-second polished launch-style brag video for **RED ORIGEN** (Consultorio virtual de cannabis medicinal por telemedicina y REPROCANN en toda Argentina).

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: `landscape` — `1920x1080` at `30fps`
- Duration: `20s`

## Source Material
- Project root: `d:\Proyectos\RED-ORIGEN\Landing consulta medica`
- Primary files read: `index.html`, `static/design_system/1.0/css/foundation/tokens.css`, `.agents/skills/red-origen-landing/SKILL.md`
- Product name: **RED ORIGEN**
- Tagline / strongest claim: `ACCEDÉ A UNA CONSULTA DE CANNABIS DESDE TU CASA.`
- Key UI or visual moments to recreate:
  1. Hero section with real photography (`hero-telemedicina-1280.webp`) and 3 feature pills
  2. 4×5 **Stat Bento** (`Motivos de consulta`: Dolor crónico 31%, Ansiedad 18%, Insomnio 15%, Epilepsia 9%, Oncología 7%, Otros 20%)
  3. Dark **Profesionales** 3-card grid with real portraits (`profesional-florencia-ferrari-800.webp`, `profesional-martin-echeverria-800.webp`, `profesional-lucia-benitez-800.webp`) + simulated cursor click on `Solicitar consulta`
  4. Real **Pantalla de confirmación** (`RECIBIMOS TU SOLICITUD EXITOSAMENTE`) with fictional placeholder data (`María Laura Gómez`, DNI `35123456`) and transfer/WhatsApp handoff
  5. REPROCANN official scale stats (`344.353 trámites vigentes · 204 organizaciones · 827 médicos habilitados`) + **RED ORIGEN** SVG logo lock-up
- Copy that must appear verbatim:
  - `ACCEDÉ A UNA CONSULTA DE CANNABIS DESDE TU CASA.`
  - `Telemedicina` / `Profesionales especializados` / `Acompañamiento continuo`
  - `MOTIVOS DE CONSULTA`
  - `Dolor crónico 31%`, `Ansiedad 18%`, `Insomnio 15%`, `Epilepsia 9%`, `Oncología 7%`, `Otros 20%`
  - `Dra. Florencia Ferrari` (`MP 64.617`), `Dr. Martín Echeverría` (`MP 118.420`), `Dra. Lucía Benítez` (`MP 94.312`)
  - `RECIBIMOS TU SOLICITUD EXITOSAMENTE`
  - `redorigen.com.ar`

## Creative Direction
- Tone preset: `polished`
- Creative direction: Editorial health-tech launch film — clinical confidence, warm clarity, structured precision.
- Interpretation: 4 confident scenes with generous settled reading holds, crisp Space Grotesk uppercase headings, clean Geist UI copy, subtle depth motion, and soft transitions.
- Angle: Show the real clinical craft and end-to-end user flow of RED ORIGEN — from data-backed clinical demand to picking a REPROCANN-certified specialist and receiving instant booking confirmation — without generic SaaS fluff.
- Hook: Dark-teal hero opening with real telemedicine visual, 3 check pills, and `ACCEDÉ A UNA CONSULTA DE CANNABIS DESDE TU CASA.`
- Outro / punchline: Official REPROCANN scale strip resolving into the **RED ORIGEN** logo, `Consultorio virtual de cannabis medicinal · Toda Argentina`, and `redorigen.com.ar`.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals or equalizer bars
  - Pure `#FFFFFF` or `#000000` (use RED ORIGEN's `#FAFAFA` and `#141714`)
  - Any real patient PII (use only fictional placeholder `María Laura Gómez` / `35123456`)

## Visual Identity
- Background: `#192F2E` (dark teal hero/outro), `#FAFAFA` (light surface), `#141714` (dark professionals section)
- Text: `#FAFAFA` on dark, `#141714` and `#234D4D` on light
- Accent: `#339999` / `#66AEAD` (secondary teal), `#C5CF44` (lime focus accent), `#409900` (primary green for REPROCANN)
- Display font: `Space Grotesk` (uppercase, weights 500/700)
- Body font: `Geist` (UI/body) + `Geist Mono` (`tabular-nums` for percentages, MP numbers, codes)
- Visual references from the project: `static/assets/logo-red-origen.svg`, `static/assets/hero-telemedicina-1280.webp`, `static/assets/profesional-florencia-ferrari-800.webp`, `static/assets/profesional-martin-echeverria-800.webp`, `static/assets/profesional-lucia-benitez-800.webp`, `static/assets/icon-whatsapp.svg`

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. **Hook & Hero Reveal** — `4.5s` (`0.0s–4.5s`) — Dark-teal hero with real photo, 3 check pills, `ACCEDÉ A UNA CONSULTA DE CANNABIS DESDE TU CASA.`, and subtitle.
2. **Motivos de Consulta (Stat Bento)** — `4.5s` (`4.5s–9.0s`) — Light `#FAFAFA` editorial split with the 4×5 teal Stat Bento animating in on alternating beats and holding cleanly.
3. **Profesionales → Solicitud → Confirmación** — `6.5s` (`9.0s–15.5s`) — Dark `#141714` 3-specialist grid, simulated cursor clicking `Solicitar consulta` on Dra. Florencia Ferrari, transitioning smoothly into the confirmation screen (`RECIBIMOS TU SOLICITUD EXITOSAMENTE`) + transfer details card (beat-locked at `13.11s`).
4. **REPROCANN & Brand Outro** — `4.5s` (`15.5s–20.0s`) — Official REPROCANN scale strip + **RED ORIGEN** SVG logo lock-up (beat-locked at `17.47s`) + `redorigen.com.ar`.

## Audio
- Audio role: Steady, clean editorial music bed with minimal, tactile UI accents.
- Audio arc: Smooth warm opening → subtle data/card arrivals → tactile click + warm confirmation chime at `13.11s` → resonant brand lock-up at `17.47s` → clean music fade-out by `20.0s`.
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
- Music treatment: `data-start="0"`, `data-duration="20"`, `data-track-index="10"`, `data-volume="0.30"`, smooth fade-out over the last ~1.8s.
- Music cue guidance: Bundled preset `C:\Users\User\.agents\skills\brag\assets\music\cues\happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (109.96 BPM).
  - Strong cues to lock: `8.74s` (transition to Scene 3), `13.11s` (confirmation screen arrival), `17.47s` (RED ORIGEN logo lock-up).
  - Beat grid for sequential reveals: `4.91s, 6.00s, 7.09s` (Stat Bento groups, every other beat), `9.29s, 9.83s, 10.37s` (3 physician cards).
- Audio-reactive treatment: Subtle — gentle RMS/energy breathing on ambient teal radial glow and subtle card highlight; no waveforms/equalizers.
- SFX selection guidance: Sparse, low high-frequency-risk cues from `C:\Users\User\.agents\skills\brag\assets\sfx\sfx-analysis.md`:
  - Soft drop (`interface/drop_001.ogg`, `interface/drop_002.ogg`) for bento/card reveal
  - Mouse click (`ui/mouseclick1.ogg`) for simulated cursor click on `Solicitar consulta`
  - Soft confirmation/brand accent (`interface/bong_001.ogg` or `impact/impactSoft_medium_001.ogg`) for confirmation payoff and logo lock-up
- Audio files: Copy chosen music, SFX, and required project images into `brag-output/composition/assets/`.

## Hyperframes Instructions
- Build the composition in `brag-output/composition/index.html` using standard Hyperframes DOM/CSS/GSAP (`data-composition-id`, `data-width="1920"`, `data-height="1080"`, `data-fps="30"`, `data-start`, `data-duration`, `window.__hf` / GSAP timeline seek-safe contract).
- Ensure WCAG contrast compliance on every text element (no `oklch()` colors; use exact hex values from RED ORIGEN Design System 1.0).
- Pass `npx hyperframes check` with zero errors before rendering.
- Render locally to `brag-output/brag.mp4`, pick the best settled poster frame to `brag-output/brag.jpg`, bake it as frame 0, and write `brag-output/share-copy.txt`.
