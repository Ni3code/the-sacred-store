# The Sacred colour system

## Visual palette board

Open the live palette at [http://127.0.0.1:5176/design-system/colors](http://127.0.0.1:5176/design-system/colors). It shows every token as a visual swatch and groups the scale by intended usage: Light BG, States, Borders, Solids and Text.

The palette is built for subtle luxury: warm parchment neutrals, deep royal blue and merlot. The visual reference is velvet rather than glossy—rich depth, soft contrast and colour used with restraint.

## Architecture

1. **Neutral foundation** controls text, page surfaces, borders and inverse areas. Neutrals do not count as brand colours.
2. **Accent / Royal blue** uses `--accent-700` (`#002D9C`) through `--action` for primary actions and active states. Hover uses `--accent-800` (`#001D6C`); soft selected surfaces use `--accent-50` (`#EDF5FF`). Secondary actions stay dark at rest.
3. **Secondary / Merlot Velvet** supports the blue accent in occasional editorial surfaces. Do not use accent and secondary at equal strength in one component.
4. **Semantic colours** are success, warning, error and info. They communicate status only and are never decorative.

Every family has a controlled scale. Use `50–200` for subtle tinted surfaces, `300–500` for supporting elements, and `600–950` for text, controls and deep backgrounds.

## Component rules

- Newsletter and footer use Neutral 100, one step darker than the page, without a top separator. Internal footer dividers are 0.5px. The decorative SACRED mark uses Neutral 200 for a subtle tonal treatment.
- Neutral 50 is the default light surface and warm-white foreground, including the header. Neutral 25 remains the brighter separation step; Neutral 0 is reserved for exceptional future use.
- Components consume semantic aliases such as `--ink`, `--paper`, `--accent`, `--secondary`, `--error` and `--success`.
- Raw hex values belong only in `tokens.css`.
- Default pages remain neutral. Brand colour should occupy less visual area than photography and parchment.
- Use one dominant brand family per section.
- Use dark colour fields with warm white type for the velvet effect; avoid bright gradients, neon accents and high-gloss treatments.
- Product imagery may contain any merchandise colour. UI chrome and product fallback backgrounds still use the controlled token families.
- Always preserve readable contrast and do not use colour as the only indication of state.
