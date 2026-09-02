# Design Language: Unknown Site

> Extracted from `https://www.helenparkhurst.nl/` on September 2, 2026
> 600 elements analyzed

This document describes the complete design language of the website. It is structured for AI/LLM consumption — use it to faithfully recreate the visual design in any framework.

## Color Palette

### Primary Colors

| Role | Hex | RGB | HSL | Usage Count |
|------|-----|-----|-----|-------------|
| Primary | `#ff8f00` | rgb(255, 143, 0) | hsl(34, 100%, 50%) | 9 |
| Secondary | `#4c40e4` | rgb(76, 64, 228) | hsl(244, 75%, 57%) | 35 |
| Accent | `#b8de00` | rgb(184, 222, 0) | hsl(70, 100%, 44%) | 6 |

### Neutral Colors

| Hex | HSL | Usage Count |
|-----|-----|-------------|
| `#000000` | hsl(0, 0%, 0%) | 798 |
| `#3e4c59` | hsl(209, 18%, 30%) | 126 |
| `#edf2f7` | hsl(210, 38%, 95%) | 106 |
| `#f5f7fa` | hsl(216, 33%, 97%) | 97 |
| `#cbd2d9` | hsl(210, 16%, 82%) | 42 |
| `#323f4b` | hsl(209, 20%, 25%) | 14 |
| `#1f2933` | hsl(210, 24%, 16%) | 12 |

### Background Colors

Used on large-area elements: `#ffffff`, `#4c40e4`, `#323f4b`, `#000000`, `#429497`, `#9999ff`, `#ffde00`, `#b8de00`

### Text Colors

Text color palette: `#000000`, `#3e4c59`, `#ffffff`, `#00466a`, `#f5f7fa`, `#edf2f7`, `#4c40e4`, `#323f4b`, `#ff8f00`, `#1f2933`

### Full Color Inventory

| Hex | Contexts | Count |
|-----|----------|-------|
| `#000000` | text, border, background | 798 |
| `#3e4c59` | text, border | 126 |
| `#edf2f7` | text, border | 106 |
| `#f5f7fa` | background, text, border | 97 |
| `#cbd2d9` | text, border | 42 |
| `#4c40e4` | background, border, text | 35 |
| `#323f4b` | background, text, border | 14 |
| `#1f2933` | text, border | 12 |
| `#429497` | background | 10 |
| `#ff8f00` | background, text, border | 9 |
| `#b8de00` | background, border | 6 |
| `#00466a` | text | 2 |
| `#9999ff` | background | 1 |
| `#ffde00` | background | 1 |

## Typography

### Font Families

- **roboto-regular** — used for body (490 elements)
- **Alatsi** — used for all (82 elements)
- **Times New Roman** — used for body (20 elements)
- **roboto-medium** — used for headings (6 elements)

### Type Scale

| Size (px) | Size (rem) | Weight | Line Height | Letter Spacing | Used On |
|-----------|------------|--------|-------------|----------------|---------|
| 40px | 2.5rem | 400 | 50px | normal | h2, div, span, br |
| 32px | 2rem | 400 | 40px | normal | div, span, h1 |
| 19px | 1.1875rem | 400 | 23.75px | normal | h4, a |
| 16px | 1rem | 400 | normal | normal | html, head, meta, title |
| 14px | 0.875rem | 400 | 28px | normal | body, div, section, ul |
| 13px | 0.8125rem | 400 | 19.5px | normal | a, input |
| 12px | 0.75rem | 400 | 12px | normal | a, div, img, i |

### Heading Scale

```css
h2 { font-size: 40px; font-weight: 400; line-height: 50px; }
h1 { font-size: 32px; font-weight: 400; line-height: 40px; }
h4 { font-size: 19px; font-weight: 400; line-height: 23.75px; }
h5 { font-size: 16px; font-weight: 400; line-height: normal; }
```

### Body Text

```css
body { font-size: 14px; font-weight: 400; line-height: 28px; }
```

### Font Weights in Use

`400` (598x)

## Spacing

**Base unit:** 2px

| Token | Value | Rem |
|-------|-------|-----|
| spacing-4 | 4px | 0.25rem |
| spacing-28 | 28px | 1.75rem |
| spacing-36 | 36px | 2.25rem |
| spacing-40 | 40px | 2.5rem |
| spacing-50 | 50px | 3.125rem |
| spacing-56 | 56px | 3.5rem |
| spacing-60 | 60px | 3.75rem |
| spacing-72 | 72px | 4.5rem |
| spacing-112 | 112px | 7rem |

## Border Radii

| Label | Value | Count |
|-------|-------|-------|
| sm | 5px | 8 |
| xl | 24px | 2 |
| full | 30px | 5 |
| full | 50px | 1 |

## Box Shadows

**sm** — blur: 0px
```css
box-shadow: rgba(0, 0, 0, 0) 0px 0px 0px 0px;
```

**sm** — blur: 5px
```css
box-shadow: rgba(0, 0, 0, 0.2) 0px 0px 5px 0px;
```

**lg** — blur: 20px
```css
box-shadow: rgba(0, 0, 0, 0.1) 0px 10px 20px 0px;
```

## CSS Custom Properties

### Semantic

```css
success: [object Object];
warning: [object Object];
error: [object Object];
info: [object Object];
```

## Breakpoints

| Name | Value | Type |
|------|-------|------|
| xs | 320px | min-width |
| sm | 420px | max-width |
| sm | 421px | min-width |
| sm | 479px | max-width |
| sm | 480px | max-width |
| md | 767px | max-width |
| md | 768px | max-width |
| lg | 992px | max-width |
| lg | 1023px | max-width |
| lg | 1024px | min-width |
| xl | 1279px | max-width |
| xl | 1280px | min-width |

## Transitions & Animations

**Easing functions:** `[object Object]`

**Durations:** `0.15s`, `0.25s`, `0.1s`, `1s`, `0.5s`

### Common Transitions

```css
transition: all;
transition: 0.15s ease-in-out;
transition: opacity 0.25s;
transition: 0.1s ease-out;
transition: 1s;
transition: color 0.25s;
transition: background-color 0.25s;
transition: border-color 0.25s, color 0.25s;
transition: opacity 0.5s;
```

### Keyframe Animations

**spin**
```css
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

**spin**
```css
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

**spin**
```css
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

**spin**
```css
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

**spin**
```css
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

## Component Patterns

Detected UI component patterns and their most common styles:

### Buttons (6 instances)

```css
.button {
  background-color: rgb(255, 143, 0);
  color: rgb(255, 255, 255);
  font-size: 14px;
  font-weight: 400;
  padding-top: 13px;
  padding-right: 24px;
  border-radius: 0px;
}
```

### Cards (4 instances)

```css
.card {
  background-color: rgb(184, 222, 0);
  border-radius: 0px;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 10px 20px 0px;
  padding-top: 0px;
  padding-right: 0px;
}
```

### Inputs (2 instances)

```css
.input {
  background-color: rgb(255, 255, 255);
  color: rgb(0, 70, 106);
  border-color: rgb(255, 255, 255);
  border-radius: 0px;
  font-size: 13px;
  padding-top: 0px;
  padding-right: 10px;
}
```

### Links (126 instances)

```css
.link {
  color: rgb(237, 242, 247);
  font-size: 14px;
  font-weight: 400;
}
```

### Navigation (2 instances)

```css
.navigatio {
  background-color: rgb(50, 63, 75);
  color: rgb(0, 0, 0);
  padding-top: 0px;
  padding-bottom: 0px;
  padding-left: 0px;
  padding-right: 0px;
  position: static;
}
```

### Footer (1 instances)

```css
.foote {
  background-color: rgb(76, 64, 228);
  color: rgb(0, 0, 0);
  padding-top: 28px;
  padding-bottom: 28px;
  font-size: 14px;
}
```

### Modals (1 instances)

```css
.modal {
  border-radius: 0px;
  padding-top: 0px;
  padding-right: 0px;
  max-width: 100%;
}
```

### Dropdowns (12 instances)

```css
.dropdown {
  background-color: rgb(255, 255, 255);
  border-radius: 0px;
  box-shadow: rgba(0, 0, 0, 0.2) 0px 0px 5px 0px;
  border-color: rgb(0, 0, 0);
  padding-top: 0px;
}
```

## Component Clusters

Reusable component instances grouped by DOM structure and style similarity:

### Input — 1 instance, 1 variant

**Variant 1** (1 instance)

```css
  background: rgb(255, 255, 255);
  color: rgb(0, 70, 106);
  padding: 0px 10px 0px 10px;
  border-radius: 0px;
  border: 0px inset rgb(255, 255, 255);
  font-size: 13px;
  font-weight: 400;
```

### Button — 6 instances, 1 variant

**Variant 1** (6 instances)

```css
  background: rgba(0, 0, 0, 0);
  color: rgb(0, 0, 0);
  padding: 0px 0px 0px 0px;
  border-radius: 0px;
  border: 0px none rgb(0, 0, 0);
  font-size: 14px;
  font-weight: 400;
```

### Button — 6 instances, 3 variants

**Variant 1** (3 instances)

```css
  background: rgb(255, 143, 0);
  color: rgb(255, 255, 255);
  padding: 13px 24px 13px 24px;
  border-radius: 0px;
  border: 0px none rgb(255, 255, 255);
  font-size: 14px;
  font-weight: 400;
```

**Variant 2** (2 instances)

```css
  background: rgba(0, 0, 0, 0);
  color: rgb(255, 143, 0);
  padding: 0px 0px 0px 0px;
  border-radius: 0px;
  border: 0px none rgb(255, 143, 0);
  font-size: 14px;
  font-weight: 400;
```

**Variant 3** (1 instance)

```css
  background: rgb(76, 64, 228);
  color: rgb(245, 247, 250);
  padding: 12px 23px 12px 23px;
  border-radius: 0px;
  border: 0px solid rgb(76, 64, 228);
  font-size: 12px;
  font-weight: 400;
```

### Card — 1 instance, 1 variant

**Variant 1** (1 instance)

```css
  background: rgb(255, 222, 0);
  color: rgb(0, 0, 0);
  padding: 28px 72px 28px 72px;
  border-radius: 0px;
  border: 0px none rgb(0, 0, 0);
  font-size: 14px;
  font-weight: 400;
```

### Card — 3 instances, 1 variant

**Variant 1** (3 instances)

```css
  background: rgb(184, 222, 0);
  color: rgb(0, 0, 0);
  padding: 0px 0px 0px 0px;
  border-radius: 0px;
  border: 5px solid rgb(184, 222, 0);
  font-size: 14px;
  font-weight: 400;
```

## Layout System

**0 grid containers** and **118 flex containers** detected.

### Container Widths

| Max Width | Padding |
|-----------|---------|
| 100% | 0px |

### Flex Patterns

| Direction/Wrap | Count |
|----------------|-------|
| column/nowrap | 78x |
| row/nowrap | 12x |
| row/wrap | 28x |

## Accessibility (WCAG 2.1)

**Overall Score: 30%** — 3 passing, 7 failing color pairs

### Failing Color Pairs

| Foreground | Background | Ratio | Level | Used On |
|------------|------------|-------|-------|---------|
| `#ffffff` | `#ff8f00` | 2.29:1 | FAIL | a (3x) |
| `#f5f7fa` | `#ff8f00` | 2.13:1 | FAIL | span (2x) |
| `#edf2f7` | `#429497` | 3.15:1 | FAIL | span (2x) |

### Passing Color Pairs

| Foreground | Background | Ratio | Level |
|------------|------------|-------|-------|
| `#f5f7fa` | `#429497` | 3.31:1 | AA |
| `#f5f7fa` | `#4c40e4` | 6.19:1 | AA |

## Design System Score

**Overall: 71/100 (Grade: C)**

| Category | Score |
|----------|-------|
| Color Discipline | 92/100 |
| Typography Consistency | 50/100 |
| Spacing System | 100/100 |
| Shadow Consistency | 100/100 |
| Border Radius Consistency | 100/100 |
| Accessibility | 30/100 |
| CSS Tokenization | 50/100 |

**Strengths:** Tight, disciplined color palette, Well-defined spacing scale, Clean elevation system, Consistent border radii

**Issues:**
- 4 font families — consider limiting to 2 (heading + body)
- 7 WCAG contrast failures
- 189 !important rules — prefer specificity over overrides
- 79% of CSS is unused — consider purging
- 2855 duplicate CSS declarations

## Z-Index Map

**5 unique z-index values** across 3 layers.

| Layer | Range | Elements |
|-------|-------|----------|
| dropdown | 200,200 | div.d.r.o.p.d.o.w.n.-.m.e.n.u.-.1. .l.i.g.h.t. .d.r.o.p.d.o.w.n.-.m.e.n.u, div.d.r.o.p.d.o.w.n.-.m.e.n.u.-.1. .l.i.g.h.t. .d.r.o.p.d.o.w.n.-.m.e.n.u, div.d.r.o.p.d.o.w.n.-.m.e.n.u.-.1. .l.i.g.h.t. .d.r.o.p.d.o.w.n.-.m.e.n.u |
| sticky | 10,30 | div, section.b.l.o.c.k.-.5.4.-.1. .l.i.g.h.t, div.t.a.l.e.n.t.-.l.o.g.o. .l.e.f.t |
| base | 5,5 | svg.v.i.d.e.o.-.o.v.e.r.l.a.y |

## SVG Icons

**7 unique SVG icons** detected. Dominant style: **filled**.

| Size Class | Count |
|------------|-------|
| md | 5 |
| lg | 2 |

**Icon colors:** `#F5F7FA`, `rgb(0, 0, 0)`, `#4C40E4`, `rgb(123, 135, 148)`

## Font Files

| Family | Source | Weights | Styles |
|--------|--------|---------|--------|
| roboto-medium | self-hosted | normal | normal |
| roboto-regular | self-hosted | normal | normal |
| ubuntu-condensed | self-hosted | normal | normal |
| Alatsi | google-fonts | 400 | normal |

**Google Fonts URL:** `https://fonts.googleapis.com/css?family=Alatsi:400,400i&display=swap`

## Image Style Patterns

| Pattern | Count | Key Styles |
|---------|-------|------------|
| thumbnail | 6 | objectFit: contain, borderRadius: 0px, shape: square |
| hero | 5 | objectFit: cover, borderRadius: 0px, shape: square |
| general | 3 | objectFit: cover, borderRadius: 0px, shape: square |

**Aspect ratios:** 3:2 (5x), 4:3 (3x), 1:1 (3x), 2.88:1 (1x), 2.89:1 (1x), 16:9 (1x)

## Motion Language

**Feel:** smooth · **Scroll-linked:** yes

### Duration Tokens

| name | value | ms |
|---|---|---|
| `xs` | `100ms` | 100 |
| `sm` | `250ms` | 250 |
| `lg` | `500ms` | 500 |
| `xl` | `1s` | 1000 |

### Easing Families

- **ease-in-out** (7 uses) — `ease`

### Keyframes In Use

| name | kind | properties | uses |
|---|---|---|---|
| `spin` | rotate | transform | 1 |
| `spin` | rotate | transform | 1 |
| `spin` | rotate | transform | 1 |
| `spin` | rotate | transform | 1 |
| `spin` | rotate | transform | 1 |

## Component Anatomy

### button — 12 instances

**Slots:** label

### card — 4 instances

**Slots:** media

## Brand Voice

**Tone:** friendly · **Pronoun:** third-person · **Headings:** Sentence case (tight)

### Top CTA Verbs

- **meer** (8)
- **lees** (2)
- **naar** (2)

### Button Copy Patterns

- "meer lezen" (4×)
- "meer informatie" (2×)
- "meer nieuws" (2×)
- "lees meer" (2×)
- "naar agenda" (2×)

### Sample Headings

>  ONTWIKKEL JOUW TALENTEN OP HELEN PARKHURST
> NIEUWS
> AGENDA

## Page Intent

**Type:** `landing` (confidence 0.45)

## Section Roles

Reading order (top→bottom): content → nav → nav → nav → content → content → content → content → testimonial → content → content → content → content → content → content → content → content → testimonial → content → footer

| # | Role | Heading | Confidence |
|---|------|---------|------------|
| 0 | content | — | 0.3 |
| 1 | nav | — | 0.4 |
| 2 | nav | — | 0.9 |
| 3 | nav | — | 0.9 |
| 4 | content | — | 0.3 |
| 5 | content |  ONTWIKKEL JOUW TALENTEN OP HELEN PARKHURST | 0.3 |
| 6 | content | — | 0.3 |
| 7 | content | — | 0.3 |
| 8 | testimonial | — | 0.8 |
| 9 | content | NIEUWS | 0.3 |
| 10 | content | — | 0.3 |
| 11 | content | — | 0.3 |
| 12 | content | — | 0.3 |
| 13 | content | AGENDA | 0.3 |
| 14 | content | — | 0.3 |
| 15 | content | — | 0.3 |
| 16 | content | — | 0.3 |
| 17 | testimonial | — | 0.8 |
| 18 | content | — | 0.3 |
| 19 | footer | — | 0.95 |

## Material Language

**Label:** `flat` (confidence 0)

| Metric | Value |
|--------|-------|
| Avg saturation | 0.488 |
| Shadow profile | soft |
| Avg shadow blur | 0px |
| Max radius | 50px |
| backdrop-filter in use | no |
| Gradients | 0 |

## Imagery Style

**Label:** `photography` (confidence 0.357)
**Counts:** total 14, svg 0, icon 2, screenshot-like 0, photo-like 8
**Dominant aspect:** landscape
**Radius profile on images:** square

## Component Library

**Detected:** `bootstrap` (confidence 0.6)

Evidence:
- bootstrap utility hits: 3

## Quick Start

To recreate this design in a new project:

1. **Install fonts:** Add `roboto-regular` from Google Fonts or your font provider
2. **Import CSS variables:** Copy `variables.css` into your project
3. **Tailwind users:** Use the generated `tailwind.config.js` to extend your theme
4. **Design tokens:** Import `design-tokens.json` for tooling integration
