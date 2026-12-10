---
name: "CraftLoom"
description: "A warm, tactile design system for a handcrafted marketplace where buyers discover artisan goods and connect directly with makers."
---

## Overview

CraftLoom is a warm, approachable marketplace built exclusively for handcrafted products and direct buyer-to-artisan communication. Drawing from tactile studio materials—fired terracotta, raw linen, and deep indigo glaze—the interface balances the scannable clarity of a modern e-commerce storefront with the human warmth of an artisan workshop.

- **Brand personality:** Sincere, tactile, and transparent. Every product is tied to a named maker and studio.
- **Target audience:** Shoppers seeking authentic handmade goods and custom pieces, alongside independent artisans managing inquiries and orders.
- **Design style:** Tactile Minimalism paired with structured editorial e-commerce grids. Clean white product cards sit on a warm linen canvas, letting handcrafted photography and direct maker conversations take center stage.

## Colors

The palette anchors on kiln-fired terracotta (`primary`) for primary actions and maker highlights, balanced by a deep peacock-teal (`tertiary`) for artisan verification and direct messaging cues, on a warm linen surface (`surface`).

- **Primary:** Terracotta clay (`#893315` in light mode) used for primary buttons, active category indicators, and key calls to action.
- **Secondary:** Warm sienna (`#835242`) for supporting chips, category tags, and subtle accents.
- **Tertiary:** Deep indigo-teal (`#005764`) for live chat indicators, verified artisan badges, and custom order highlights.
- **Status:** Forest sage (`success`) for online maker indicators and confirmed orders; warm amber (`warning`) for pending quotes.

```yaml
colors:
  success: "#2E6B47"
  on-success: "#FFFFFF"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  light:
    primary: "#893315"
    on-primary: "#FFFFFF"
    primary-container: "#A84A2A"
    on-primary-container: "#FFDFD5"
    secondary: "#835242"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEBDA9"
    on-secondary-container: "#7A4A3A"
    tertiary: "#005764"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#007181"
    on-tertiary-container: "#AFF0FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F6"
    on-background: "#231916"
    surface: "#FFF8F6"
    surface-dim: "#E9D6D1"
    surface-bright: "#FFF8F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF1ED"
    surface-container: "#FDEAE4"
    surface-container-high: "#F7E4DF"
    surface-container-highest: "#F1DED9"
    on-surface: "#231916"
    surface-variant: "#FADCD4"
    on-surface-variant: "#56423C"
    outline: "#89726B"
    outline-variant: "#DCC1B8"
    inverse-surface: "#392E2B"
    inverse-on-surface: "#FFEDE8"
    inverse-primary: "#FFB59E"
  dark:
    primary: "#FFB59E"
    on-primary: "#5D1800"
    primary-container: "#A84A2A"
    on-primary-container: "#FFDFD5"
    secondary: "#F8B8A4"
    on-secondary: "#4D2518"
    secondary-container: "#683B2C"
    on-secondary-container: "#E5A793"
    tertiary: "#80D3E5"
    on-tertiary: "#00363F"
    tertiary-container: "#007181"
    on-tertiary-container: "#AFF0FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1A110E"
    on-background: "#F1DED9"
    surface: "#1A110E"
    surface-dim: "#1A110E"
    surface-bright: "#423733"
    surface-container-lowest: "#150C09"
    surface-container-low: "#231916"
    surface-container: "#271D1A"
    surface-container-high: "#322824"
    surface-container-highest: "#3E322F"
    on-surface: "#F1DED9"
    surface-variant: "#56423C"
    on-surface-variant: "#DCC1B8"
    outline: "#A48B84"
    outline-variant: "#56423C"
    inverse-surface: "#F1DED9"
    inverse-on-surface: "#392E2B"
    inverse-primary: "#9D4223"
```

## Typography

CraftLoom pairs **Yrsa**, an expressive transitional serif with handcrafted warmth, for display and section headings, with **Lato**, a crisp humanist sans-serif, for product metadata, chat messages, and form controls. **Red Hat Mono** handles order IDs, SKU codes, and pricing figures where tabular alignment matters.

```yaml
typography:
  display-lg:
    fontFamily: "Yrsa"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Yrsa"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Yrsa"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Yrsa"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Yrsa"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a centered max-width container (`1280px`) with a 12-column fluid grid and `24px` page margins. On tablet and mobile breakpoints, multi-column product and messaging grids collapse cleanly to 2 columns or 1 column, while keeping touch targets at least `44px` tall. Spacing follows a strict `4px` / `8px` base rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** paired with **low-contrast hairline outlines** (`outline-variant`). Product cards and chat panels sit on `surface-container-lowest` (`#FFFFFF`) above the warm `surface` (`#FFF8F6`) canvas, separated by `1px` `outline-variant` borders and subtle, warm ambient elevation on hover rather than heavy drop shadows.

## Shapes

Corners are softly rounded to echo hand-thrown ceramics and woven textiles—approachable without feeling overly bubbly. Buttons and inputs use `8px` (`DEFAULT`), product cards and chat drawers use `12px` (`md`) to `16px` (`lg`), and pills/avatars use `full`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and tactile. Button presses and tab switches respond in `100ms`, while chat drawers and quote cards enter over `220ms` with a gentle deceleration curve. Only `transform`, `opacity`, and color properties animate, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and maker-focused. Write like a helpful studio host—direct and reassuring, never corporate or hyped. Avoid buzzwords like "elevate" or "reimagine".
- **Capitalisation:** Sentence case for headings, buttons, and chat prompts; title case only for product names, craft categories, and studio names.
- **Terminology:** Use "Artisan" or "Maker" (and "Seller" in login/studio contexts), "Craft" or "Piece" for products, and "Custom Order" for bespoke requests.
- **Button and action labels:** Action-oriented verb phrases: "Chat with Maker", "Send Custom Request", "Add to Cart", "Sign in as Customer", "Sign in to Seller Studio".
- **Numbers, dates, and units:** Use `₹` with comma grouping (`₹2,450`) and `tabular-nums` for all prices, response times (`~5 min`), and order IDs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
