# The Sacred design system

Open the live system at [http://127.0.0.1:5176/design-system](http://127.0.0.1:5176/design-system).

## Foundations

- **Colour:** Neutral 50 is the default light surface; the footer uses Neutral 100. Deep royal blue is the shared action accent and Merlot Velvet is the secondary brand family. Success, warning, error, and info communicate state only.
- **Typography:** DM Sans Regular is the single storefront family across display, body, navigation, controls, counters, chapters, and technical labels. Use natural capitalization rather than CSS-forced uppercase.
- **Elevation:** five restrained levels, built from warm-black transparency. Borders are preferred whenever an element does not overlap another surface.
- **Icons:** Lucide is the single icon source. The live set is limited to ecommerce navigation, discovery, purchase, delivery, support, and account journeys.
- **Motion:** short, purposeful transitions use the shared easing and duration tokens. Motion must respect reduced-motion preferences.

## Typography contract

All component typography consumes the semantic CSS tokens in `tokens.css`. DM Sans Regular and natural sentence case apply throughout, including the design-system gallery. No page-specific font sizes or breakpoint overrides are permitted. Values below assume the browser's default 16px base; rem-based tokens respect user text scaling.

| Role | Size | Line height | Use |
| --- | --- | --- | --- |
| Display XL | 40–64px | 1.1 | Reserved exceptional campaign; not the storefront default |
| Display L | 36–56px | 1.1 | Hero, story banners, mission and community campaigns |
| Heading L | 28–40px | 1.1 | Page titles, product titles, section headings, manifesto, newsletter, vote heading |
| Heading M | 22–24px | 1.2 | Dialog and drawer titles, subsections, benefit headings |
| Body L | 16–18px | 1.5 | Introductions, vote design names, product-page price, subtotal |
| Body | 16px | 1.5 | Body copy, form inputs, vote deadline and participation |
| Body M | 14px | 1.5 | Card prices, vote totals, supporting text and form feedback |
| Label | 14px | 1.2 | Navigation, actions, sizes, filter options, accordions and footer links |
| Caption | 12px | 1.5 | Announcement, breadcrumbs, chapter markers, legal and supporting labels |
| Micro | 10px | 1.2 | Small count badges only |

Responsive roles interpolate through CSS clamp. Controls and ordinary reading text retain their size across viewports. Narrow product-card purchase controls wrap into two rows so labels and sizes remain readable. The storefront uses role selection rather than arbitrary per-section font-size settings. In the Shopify theme, font family and overall type scales can map to global theme settings; section settings should select named roles.

## Shopify implementation mapping

The React app is the current preview layer, not the production theme. Approved primitives are structured to transfer without redesign:

- CSS variables in `tokens.css` become global theme tokens and optional Shopify theme settings.
- React component props become Liquid snippet parameters or section/block settings.
- Product cards receive a product object and its media array, matching Shopify product references and `product.media`.
- Repeated accordion rows become Shopify blocks.
- Campaign and editorial modules become sections with image, copy, CTA, alignment, and colour-scheme settings.
- Component styles avoid runtime-only layout libraries and page-builder dependencies.

## Scaling rule

Add a component only when a page or commerce flow needs it. Extend existing tokens and primitives before introducing a one-off variation. Every new component should be represented on the live design-system pages before production Shopify implementation.

### Responsive commerce cards

Desktop quick purchase places the bag icon immediately before Buy Now, followed by sizes on an opaque Neutral 50 strip. Compact mobile cards (up to 899px) use Body M names limited to two lines, swatches, price, photo dots, and one bag action. That action opens a native bottom sheet with colour, sizes, save/share and product details. Selecting a size adds that exact variant. Mobile information padding: 12px top/sides, 24px bottom.

Community Edit uses a 1280px maximum content width, three desktop/tablet columns and one below 600px. Images are capped at 440px desktop and 400px mobile; captions and solid voting actions sit below images without card outlines.

Product-card names use the shared 14px Body M role at every viewport, in DM Sans Regular with natural case.

- Product-card purchase size labels use the shared 12px Caption token with 8px padding on each side. The opaque purchase strip also uses equal 8px padding. Buy Now retains its 14px label; mobile size buttons retain their 44px minimum touch height.

- The collection filter toolbar uses Neutral 50 through `--collection-toolbar-surface` in both resting and sticky states, matching the collection introduction and page background.

- Community voting reuses `ProductCardLayout` and the shared product grid: 3:4 media, 1px gutters, 14px names, and the same responsive copy padding. Use three desktop columns and two mobile columns with voting data and CTA in place of commerce metadata. This supersedes the separately capped/inset vote-card layout. Keep the deadline and aggregate vote count below the Three designs introduction, left-aligned.

- Keep Community Edit concise: supporting copy uses Body M (14px); deadline and total participation share one muted Caption (12px) row under the intro, wrapping when needed. Voting cards group the 14px name and muted 12px vote count in one row, followed by a 44px Vote action with 12px separation and 24px bottom padding. Preserve the explicit Vote captured state.

- Community Edit metadata sits 8px beneath the supporting description. Use 12px on each side of the divider; the deadline uses the semantic error red and participation remains muted.

- Vote captured is a semantic success state: green CTA and confirmation with a checkmark. Each community poll accepts one immutable vote; disable all options after capture and preserve the lock on refresh. The local prototype stores the lock in this browser; production requires a server-side unique member/poll constraint.

- Voting uses four designs in the shared four-column desktop/two-column mobile product grid. Remove the Community Edit eyebrow. Place the supporting description, deadline and total votes horizontally when space allows, wrapping with an 8px vertical gap. Deadlines use the clearer functional red `--deadline-text`; captured votes remain semantic success green.

- Voting header uses Heading M with no extra heading margin and an 8px gap to compact deadline/count metadata. Use a subtle middle-dot separator instead of a tall vertical rule. After voting, show a persistent success explanation below the cards naming the selected design and the one-vote limit.


- Footer: Neutral 100 surface, dark text, no top separator, 0.5px internal dividers and a Neutral 200 SACRED wordmark. IBM Blue 60 is the shared action accent, including announcement, primary buttons, links, filters, focus and saved state. Merlot is the secondary family.

- Collection opening is shared by homepage and audience collections: breadcrumb, Heading L title, 600px-max description, circular garment-style filters, 52px sticky toolbar and edge-to-edge grid. Style shortcuts wrap below copy on mobile and scroll horizontally. No density controls.
- Product cards retain bookmark but omit sharing, including the mobile quick-shop panel. Product detail sharing remains available.

- IBM Blue 60 (#0F62FE) is the shared system-wide interaction accent through --action, with --action-hover (#0043CE) for emphasis. Apply it to purchase actions, community/account CTAs, selected sizes and swatch rings, text actions, saved bookmarks, navigation hover, and focus. Keep product photography and colour swatch fills faithful to merchandise; preserve dark reading text, neutral surfaces, and semantic success/error colours.

- Royal blue is the shared interaction accent: --action and --accent use accent-700 (#002D9C), hover uses accent-800 (#001D6C), focus uses accent-700, and pale selected surfaces use accent-50 (#EDF5FF). Reserve blue for primary actions and active states. Secondary editorial links, light buttons and newsletter actions remain dark at rest; use blue on interaction. Preserve merchandise colours and semantic success/error states.

- Header saved-item and cart count badges use the shared royal-blue --action background with --paper text on every page, including the homepage.
