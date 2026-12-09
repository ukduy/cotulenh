---
name: Cờ tư lệnh
description: Field-guide clarity for bilingual chess learning
colors:
  bg: "#f5f4ee"
  surface: "#fffef9"
  ink: "#243b33"
  muted: "#69776e"
  accent: "#245c4b"
  accent-soft: "#e6eee6"
  line: "#dce0d5"
  red: "#a94435"
  blue: "#345d79"
  land: "#eee8d6"
  water: "#d3e4df"
  grid: "#b2b7a4"
  disc: "#fffdf2"
  dark-bg: "#14251f"
  dark-surface: "#1b3028"
  dark-ink: "#e9eee4"
  dark-muted: "#afbcad"
  dark-accent: "#a5d5b8"
  dark-accent-soft: "#304c3d"
  dark-line: "#3b5145"
  dark-red: "#fb9a84"
  dark-blue: "#9bc9e7"
  dark-land: "#283e32"
  dark-water: "#254c49"
  dark-grid: "#526853"
  dark-disc: "#20372d"
  token-red-field: "#9b302b"
  token-blue-field: "#225b83"
  token-rim: "#ae8b4f"
  token-rim-stroke: "#6e552c"
  token-face-stroke: "#f4dca5"
  token-engraving: "#dfc387"
  token-symbol: "#fff6dc"
typography:
  display:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.035em"
  headline:
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.5
  title:
    fontSize: "15px"
    fontWeight: 600
  body:
    fontFamily: '"Be Vietnam Pro", sans-serif'
    fontSize: "13px"
    lineHeight: 1.8
  label:
    fontSize: "12px"
    fontWeight: 500
rounded:
  control: "7px"
  surface: "12px"
  dialog: "14px"
spacing:
  compact: "8px"
  related: "12px"
  group: "16px"
  workspace: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
---

# Design System: Cờ tư lệnh

## Overview

**Creative North Star: "Field-guide clarity"**

Warm paper, forest ink and precise specimen labels frame the interactive board. Quiet surfaces and compact explanations support Vietnamese and English without literal botanical decoration.

**Key Characteristics:**

- Complete light and dark semantic palettes.
- Vector terrain and distinct movement annotations.
- Board-first mobile layout with labelled enlargement.

## Colors

Frontmatter records actual stylesheet variables; dark-prefixed values replace their counterparts under `data-theme="dark"`.

### Primary

Forest accent marks actions, active navigation, focus, selected units and legal destinations. Soft forest supplies explanatory surfaces.

### Secondary

Shell side labels retain brick red and slate blue with lighter dark-mode counterparts. Physical-style pieces instead use fixed deep red and blue fields in both themes, gold rims and warm-white silhouettes. These component-scoped paint values are captured by the token-prefixed frontmatter entries; they are not root theme overrides. Distinct silhouettes and accessible names supplement side color. Dashed capture rings and solid destination dots distinguish moves.

### Neutral

Warm paper surrounds the surface, forest ink carries primary text, muted ink supports explanations, and line separates regions. Land, water, grid and disc have dedicated tokens in both themes.

## Typography

**Display Font:** Be Vietnam Pro, sans-serif.
**Body Font:** Be Vietnam Pro, sans-serif.

Vietnamese and Latin Fontsource subsets load locally in weights 400, 500, 600 and 700 through `src/main.tsx`. The display token describes the page heading; mobile reduces it to 25px. Section headings use headline and title roles. Rules prose uses the body scale with a 75ch maximum; contextual panel prose is 12px with 1.9–1.95 leading. Supporting annotations and coordinates can be 10px. Move numbers use tabular numerals.

## Layout

The centered main container caps at 1260px with 28px side padding. Desktop uses a flexible play column capped at 760px and a 310px learning column with a 32px gap. Player strips bracket the board beneath a 92px navigation bar.

At 980px and below the learning column is 270px, workspace gap 22px and gutters 22px. At 740px and below the board precedes explanations in one column, gutters become 16px and navigation wraps into a 46px second row. Rules specimens stack. The final mobile override uses six unit-index columns with 42px-high buttons. At 1450px and above the workspace gap increases to 42px and board padding increases.

Normal board mode fits the column. The visible enlargement control enables a 650px minimum board width inside a horizontally scrollable container. It does not enlarge the whole document. Mobile normal mode removes the desktop 710px maximum height.

## Elevation & Depth

Tonal surfaces and fine borders provide most separation. The board receives ambient elevation; the dialog receives stronger depth and a dimmed backdrop.

### Shadow Vocabulary

- Light board: `0 12px 36px #1f3e2d0b`.
- Dark board: `0 12px 36px #0002`.
- Dialog: `0 20px 90px #0003`; backdrop `#122a2380`.

## Shapes

Controls have gently rounded corners, panels broader rounding and dialogs the largest token radius. Mobile board corners tighten to 8px. Circular discs and avatars contrast with rectangular terrain. Fine one-pixel borders divide information; SVG grid strokes are 0.7 units.

## Components

### Buttons

Primary and secondary actions have a 42px minimum height and the frontmatter padding. Secondary buttons add a one-pixel line border. Ghost controls gain soft accent on hover. Hover gently changes brightness; background and color transition over 0.16s ease-out. Disabled controls have 0.45 opacity. Focus is a two-pixel accent outline offset by four pixels. The labelled enlargement control has a 38px minimum height.

### Cards / Containers

The board, learning callout and rules surface use rounded corners. The callout uses soft accent; rules use surface. Ambient shadow belongs to the board rather than every region.

### Inputs / Fields

The native difficulty select uses surface and ink, a one-pixel line border, 6px radius and 8px by 12px padding. The help switch uses a 32px by 19px track and 13px thumb with a 0.2s ease-out translation. Its hidden native input retains a visible track focus outline.

### Navigation

Desktop tabs have muted 13px text, a three-pixel accent underline and semibold text when active. Mobile tabs use 12px labels in a full-width second row.

### Interactive Board

Native SVG has a 560 by 630 viewBox, eleven columns and twelve rows. Terrain, grid, physical-style tokens, silhouettes and hint arrows remain vector geometry; board pieces no longer carry the former line icons or text codes. Selection rings, legal dots, dashed capture rings and translucent danger zones convey distinct states.

Roving tab focus exposes one square at a time. Arrow keys navigate, Enter or Space selects, Escape clears. Square labels include coordinates, unit name, side and legal state; pressed and disabled states are exposed. Focus strokes the hit region. The 46-unit hit regions scale with the board, so fitted phone targets are smaller than 44 physical pixels; enlargement improves access.

The thinking pulse repeats every second. Reduced-motion preference disables animations and transitions and restores automatic scrolling.

### Physical Piece Tokens

Original SVG silhouettes in `PieceArt.tsx` interpret the user-supplied physical-piece references without downloaded artwork. Each of eleven types has a distinct insignia. A 21-unit outer rim and shadow surround an 18.9-unit face and a 17.3-unit engraved ring. The rim and face strokes are 0.8 units; engraving is 0.65 units with a 1.1 / 1.4 dash pattern. The 32-unit insignia is translated by -13 / -13 and scaled by 0.8125. Gold edges and warm-white silhouettes remain stable in light and dark themes. The explanatory unit glyph reuses the same silhouette in current text color. Decorative artwork is hidden from accessibility APIs; square names and unit titles preserve identity.

### Drag Preview and Risk Review

Pointer Events and pointer capture support mouse and touch dragging for the active side. A five-pixel movement threshold separates dragging from clicking. The source token fades to 0.3 opacity and the moving ghost uses 0.92 opacity with `drop-shadow(0 4px 3px #0004)`. Safe destinations have a three-unit accent outline; invalid or risky destinations use a dashed red outline (5 / 3). Dashed red threat paths use a 2.4-unit stroke (5 / 4).

Board touch behavior is `pinch-zoom`; draggable pieces and their hit regions use `touch-action: none`. Touch gestures starting away from a draggable piece pan the enlarged board horizontally and the page vertically. Pointer cancellation, lost capture, window blur and Escape cancel gestures. Dropping outside the board cancels a move. Existing click and keyboard selection remain available.

The fixed, non-interactive status tooltip is portalled to the document body at z-index 1000. It uses theme surface and ink, a one-pixel line border, 10px radius, 14px padding and `0 8px 30px #0002` shadow. Width is `min(324px, calc(100vw - 16px))`; maximum height is `min(280px, calc(100dvh - 16px))` with hidden overflow. Position follows the pointer with 22px / 26px offsets and clamps to an 8px viewport inset, reserving 332px horizontally and 288px at the bottom. Danger colors the border and heading red; the safe heading uses accent. Compact content shows at most two attackers, with a count directing the player to release for full review.

Risky release opens the detailed confirmation review before the move proceeds. Attacker sections show unit silhouette, name, coordinate, possible captures and movement explanation. Expanded native details list all legal destinations as wrapping 4px-radius labels, including capture, stationary-strike and sacrifice markers. Sacrifice warnings identify air defenders. Copy explicitly describes possible captures in one reply rather than predicting the computer's choice. Summary focus uses a two-pixel accent outline offset by three pixels. Dialog content scrolls within `calc(100dvh - 48px)` and its action row stays sticky at the bottom.
## Do's and Don'ts

### Do:

- Do use semantic CSS variables in both themes.
- Do preserve local Vietnamese fonts and translated labels.
- Do pair colors with symbols, shapes and coordinates.
- Do retain keyboard focus and reduced-motion behavior.

### Don't:

- Don't rasterize the interactive board or terrain.
- Don't remove the visible enlargement label or shrink enlarged mode to phone width.
- Don't add decorative eyebrow text to the practice heading.

## Transport selection
Groups have a numbered SVG badge and accessible member names. An inline, wrapping row below the board selects carrier or passenger, with 44px minimum controls and pressed state in both themes. Selected passengers can be dragged from the shared square.
