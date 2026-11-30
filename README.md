# Contrast Checker

A minimalist tool for checking whether a text color and a background color have enough contrast under WCAG 2.2. It runs entirely in the browser: nothing is sent anywhere.

## Features

- Text and background colors, each with a native color picker and a HEX field kept in sync. 3- and 6-digit HEX, with or without `#`, pasted or typed.
- Typing never breaks the UI. Six digits apply as you type. Three digits apply on Enter or blur, because `3d5` may be the start of `3d5a80`. Characters that can't be HEX are flagged inline. Until a new valid value arrives, the last valid color stays in use, and Escape restores it.
- A swap button for the two colors.
- Contrast ratio computed with the WCAG 2.2 relative luminance formula. The ratio is truncated, never rounded up, so 4.499 reads 4.49 and fails rather than appearing to pass at 4.50.
- Pass/fail results for normal text (AA 4.5:1, AAA 7:1), large text (AA 3:1, AAA 4.5:1) and UI components (3:1). Each result is shown with an icon and a word, never by color alone.
- Live preview: headings, large and large-bold text, body and small text, plus button, outline, field, checkbox and link samples. Each one is labelled with its size and weight and drawn in the two colors only, with no opacity or tints.
- Optional color vision simulation for the preview: protanopia, deuteranopia, tritanopia and achromatopsia, with the simulated ratio shown alongside.
- Light and dark themes that follow your system setting until you pick one. The app's own interface meets WCAG 2.2 AA in both.
- Keyboard accessible, with screen-reader announcements debounced while you drag the picker.
- On narrow screens the panel and preview stack.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # start the dev server
npm test           # run Vitest + React Testing Library
npm run test:watch # run tests in watch mode
npm run typecheck  # type-check only
npm run build      # type-check and build for production
npm run preview    # serve the production build locally
```

## Structure

```
src/
  lib/            framework-free logic (unit tested)
    color.ts      HEX parsing/normalization, RGB conversion, sRGB transfer functions
    contrast.ts   relative luminance, contrast ratio, WCAG 2.2 criteria and report
    vision.ts     color vision deficiency simulation
  components/     AppHeader, ColorControls, ColorField, ContrastSummary, ComplianceTable,
                  Preview, VisionSelect, Section, ThemeToggle, Icons
  hooks/          useTheme, useDebouncedValue
  styles/theme.css  design tokens for both themes
```

### Color format

Colors are stored as `#rrggbb` (lowercase, six digits). `parseHex` normalizes all input to that form, so `#fff` becomes `#ffffff` before any calculation. Constants in the code, such as the default colors, should use the full form too: the native color picker only accepts `#rrggbb`.

### Color vision simulation

Protanopia, deuteranopia and tritanopia use the full-severity matrices from Machado, Oliveira & Fernandes (2009), applied in linear RGB. Achromatopsia maps each color to a grey of the same relative luminance, so its simulated ratio matches the real one. The simulation transforms the two colors themselves, so the preview is exact and needs no image filters. The ratio and WCAG results always describe the real colors.

## License

[MIT](LICENSE)
