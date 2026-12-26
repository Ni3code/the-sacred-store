# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Durable design decisions

- Typography is shared across the full storefront and design-system gallery, ready to map to Shopify global theme settings. DM Sans Regular, natural sentence case, and CSS semantic type tokens are required; no component-specific pixel font sizes. All product-card names use the shared 14px Body M role on desktop and mobile. Display L (36–56px) is for campaigns; Heading L (28–40px) for page and section titles; Heading M (22–24px) for dialogs and subheadings. Body L is 16–18px; body copy and inputs are 16px; prices/supporting text/actions/navigation are 14px; captions are 12px; only small counters use 10px. Display XL (40–64px) is reserved for separately approved exceptional campaigns. These typography rules supersede earlier per-component font-size decisions, including the Community Edit title/deadline sizes and compact navigation labels. Use shared line-height and tracking tokens. Narrow product-card actions may wrap to preserve readable size options.

- Use Neutral 50 (`--neutral-50`) for every light page background, surface, card, header and control that would otherwise be white. The shared `--paper`, `--white`, `--surface`, and `--surface-soft` aliases all resolve to Neutral 50. Use the same Neutral 50 for light text and borders on inverse/dark surfaces. Keep Neutral 25 as the brighter separation step and reserve true white (`--neutral-0`) as an unused exceptional base rather than a normal component colour.
- The closed header and open mega menu must read as one continuous surface using the shared `--chrome-surface` token. Remove the header's bottom border while the mega menu is open so no seam creates an apparent colour shift.
- Keep the storefront chrome visually quiet: the header alone uses a 0.5px separator. Collection breadcrumbs and collection toolbar controls must not use surrounding or internal divider outlines.
- Keep the main storefront header sticky at the top of the viewport. On collection pages, keep the borderless 52px filter toolbar sticky directly beneath the header on desktop and mobile.
- The Sacred colour system is intentionally restrained and should feel like velvet: deep colour with warm tactile neutrals. Use exactly two decorative brand families—Merlot Velvet as the accent and Cobalt Velvet as the secondary—plus the four functional semantic families success, warning, error, and info. The Cobalt Velvet family is based on the user's deep royal-blue packaging reference: luminous through its middle shades and inky navy at depth. Each family uses a controlled shade scale. Neutral parchment-to-soft-black shades support typography, surfaces, borders, and contrast and are not additional brand colours. Components must consume semantic aliases from `src/design-system/tokens.css`; do not introduce raw hex colours or one-off decorative colours in component CSS. Use dark brand shades sparingly for emphasis and pale shades for quiet surfaces. Semantic colours communicate state only, never decoration.
- Use DM Sans Regular as the single type family across the storefront and design system, including body copy, product information, navigation, chapter markers, counters, and technical labels. Do not force uppercase with CSS or author display copy in all caps; write headings, labels, eyebrow copy, and CTAs in natural sentence/title case. Preserve capitals only for the brand wordmark and genuine abbreviations such as GSM, OTP, INR, and USD.
- Keep the collection filter toolbar 52px high and sticky directly beneath the sticky header. Use natural label casing with a capital P in the product count, and switch the toolbar to the shared one-step-darker neutral surface only while it is pinned.
- Design-system header tokens: announcement bar is 32px high with `#101010`, centered white 12px DM Sans regular text, shows one clickable promotion at a time, and automatically advances every 3 seconds; the shipping promotion links to the collection and the worldwide-delivery promotion opens the region selector. Desktop header is 56px high with 24px horizontal padding, white background, 1px bottom border, vertically centered 14px DM Sans regular links at 26px gaps, a centered 156px logo, unchanged utility icons, and an animated thin underline attached to the bottom edge for hover/focus/active states.
- The desktop mega-menu is full width and 472px high, capped by the available viewport; it uses four link columns beside a campaign image, 12px DM Sans links with 8px gaps, and muted 10px medium labels.
- Any desktop primary-nav destination, mega-menu link, campaign CTA, or header utility action must dismiss the mega-menu immediately when selected; retained hover or focus must not leave it open after the action.
- At widths up to 1023px, replace desktop links with the menu button; the mobile header is 50px high with a 132px logo, reduced to 118px at very narrow widths. Drawer primary links are 14px and grouped menu links are 11px with 12px vertical gaps.
- Work page by page in deliberate phases. Complete and approve the website design before beginning the production Shopify build; do not mix design exploration, storefront implementation, and commerce infrastructure in the same phase.
- Treat the current local storefront as an exploratory reference and interaction prototype, not the final Shopify theme. Preserve useful patterns and lessons, but rebuild only from approved page designs.
- The production store must let the owner maintain new designs, product media, stories, homepage campaigns, community content, and international selling primarily through Shopify's admin and structured theme settings rather than code edits.
- Brand name: The Sacred.
- Keep this as a separate project from the earlier Rekai prototype.
- Follow PANGAIA's current information architecture, responsive density, component anatomy, and interaction patterns as closely as practical.
- Treat the PANGAIA reference as a direct layout-and-flow reproduction, not a loose adaptation; preserve its section sequence, edge-to-edge rails, split editorials, navigation patterns, and responsive behavior while substituting The Sacred branding and content.
- Use a reusable design-system architecture so individual components, tokens, and page sections can be changed independently later.
- Build design-system primitives as Shopify-portable, data-driven components: keep styling in shared CSS variables, model content as fields that can map to Liquid section settings and blocks, and avoid prototype-only animation or page-builder dependencies. React is the current preview layer; approved components must translate cleanly into Liquid snippets, sections, and Shopify product references later.
- Use The Sacred branding and locally bundled/original T-shirt imagery; do not depend on hotlinked production assets.
- For the current cloning phase, use the exact locally downloaded inventory, category, hero, and editorial images loaded by the PANGAIA reference; the user will replace them with final The Sacred campaign assets later.
- Prototype the complete storefront journey before connecting Shopify: home, category, product, search, filters/sort, regional selector, account entry, cart, stories/mission, and footer.
- Keep image-grid gutters extremely tight at 1px across homepage and collection product/category grids.
- Merchandise The Sacred as a T-shirt-first brand: category navigation should describe T-shirt types, the homepage first-edition launch should show two rows of designs before the community vote, and the secondary product range should be framed as a story collection.
- Do not show the collection-page visual quick-filter strip or grid-density controls. Use the approved spacious collection header: muted breadcrumb home link, compact title, muted description beneath it, then a borderless toolbar with product count on the left and `+ Filter & Sort` on the far right. Preserve generous space between the final product row and footer.
- Keep the collection filter drawer compact and functional: 14px accordion labels, 12px option labels, multi-select category, colour, size, story and availability filters, a live result count, and explicit Clear and Show actions. Applied filters must update both the product grid and toolbar count.
- Keep the collection title and its supporting description optically grouped with a compact 12px gap.
- Cap collection-page supporting descriptions at 600px so the copy remains readable and editorially compact.
- The seasonal “New Season / New Shades” split editorial is intentionally removed from the homepage.
- The “Designed from the fibre up” split editorial is intentionally removed from the homepage.
- Keep homepage category cards anatomically identical to the PANGAIA carousel: padded horizontal track, portrait image above a separate white caption, partial next card, and circular next control.
- Use a 6px gap between homepage category cards on desktop and tablet, reducing to 1px on narrow mobile screens.
- Keep product cards anatomically identical to PANGAIA: 3:4 media, a single left-aligned white text block, product name first, then colour swatches and price; do not show colour names in the listing card.
- Use 16px top padding for desktop product-card information; compact mobile cards use 12px.
- Keep 12px between the product name and metadata row, and align the price to the far right of the product-card information block.
- Product colour swatches are functional variants, never decorative dots. Selecting one must update the displayed product image and active state on both listing cards and product pages, and the chosen colour must carry into the cart.
- Provide persistent saved items through a bookmark action on product cards and product pages, expose the saved list from the header, and include a product share action with native sharing plus a clipboard fallback.
- Keep product-card save and share actions visually quiet: transparent at rest, a lightly translucent surface on hover or keyboard focus, and a Cobalt Velvet blue bookmark only when the item is saved.
- Place the product-card bookmark and share actions quietly beside the product name in the copy block, above the price, rather than overlaying them on product media. Keep gallery side-arrow backgrounds transparent at rest with only a translucent hover or focus surface. Use an opaque Neutral 50 quick-add surface and provide visible hover or focus feedback on every size.
- Render listing prices in the same dark text colour as the product name rather than muted gray.
- Product-card quick purchase must combine “Buy Now”, a compact bag icon immediately before the Buy Now label for adding to cart, and a horizontally contained size selector in one opaque Neutral 50 strip. Clicking any displayed size immediately adds that exact size and the active colour variant to the cart; both purchase actions use the highlighted size. Do not expand the card anatomy.
- Use “Buy Now” as the primary purchase CTA on both product cards and product detail pages.
- In listing product cards, do not show the image position counter. Label the purchase action “Buy Now” and represent available colourways with compact accessible colour circles instead of a written colour count.
- Avoid stylistic em dashes and en dashes in customer-facing copy. Prefer a full stop, comma, colon, or direct sentence construction so the writing feels intentional rather than generated.
- In the footer newsletter, set “Want to enter The Sacred circle?” at 16px and place the larger newsletter message directly below it before the email form.
- Desktop product-card copy uses 16px top padding, 20px horizontal padding, and 34px bottom padding. Names and prices use 14px.
- Every product card must support multiple images through the shared card gallery controls while preserving the 3:4 PANGAIA card anatomy.
- Do not show a Collection or Our mission item in the primary top navigation; use Women, Men, Kids, and Join community in that order.
- The current top navigation is Women, Men, Kids, and a subtle Join community link styled at the same visual weight as its peers; show the four-column SHOP / STORIES / SACRED / SHOP BY COLOUR menu with a full-height, edge-to-edge campaign image on the right.
- Keep the Join community landing page and the account journey usable at desktop, tablet, and mobile widths. Signed-out account access must open in a popup/drawer instead of navigating to a dedicated login page, offer either email or WhatsApp-number OTP, disclose the demo code clearly, and keep the signed-in state across refreshes.
- Keep the homepage hero filling the visible viewport below the announcement and navigation, with support for multiple locally bundled campaign images, always-visible CTAs, a slide count, and accessible previous/next controls. Keep the horizontal story-banner cards exactly 760px tall on desktop and mobile. Follow the First Edition rows with an edge-to-edge horizontal story-banner rail whose cards are 90vw wide, are separated by a 1px gap, reveal a peek of the next banner, and include CTA plus previous/next arrows.
- Keep the interactive community vote as the final homepage content section, use the same warm paper token as the header for its information panel, show aggregate vote context and a voting deadline, and leave a deliberate white spacer before the footer.
- Structure the community vote as a full-width information header followed by three voting designs in a separate equal-width grid beneath it, stacking the choice cards on mobile. Keep desktop images compact enough that the solid caption bars remain visible, with vote totals, percentages, and an explicit selected state instead of dark image overlays.
- Use the approved Community Edit mock as the vote section source of truth: a spacious editorial header with the deadline and aggregate participation aligned on the right, followed by three equal tall design panels. Each panel ends in a distinct light vote card with the design name, its vote total, and a full-width dark voting CTA. Community membership is required to vote; non-members receive a focused join-community prompt. A successful vote must animate into an unmistakable “vote captured” confirmation and persist across refreshes.
- Community Edit typography and spacing must use the shared design-system scale rather than section-specific oversized values: Display L for the section title, Heading M for the deadline, Body L for supporting and participation copy, Body M for vote totals and actions. Vote cards have no surrounding frame, border, inset outline, or selected-state outline; selected state is communicated through the CTA treatment and explicit “Vote captured” text.
- Keep story-banner CTAs solid Neutral 50 with dark text for reliable contrast rather than transparent outline buttons.
- Give the Story Collection product rail normal bottom section padding before the community vote, and label the homepage launch rail “The New Edition” with the Chapter 01 origin eyebrow.
- Keep footer navigation aligned with the SHOP / STORIES / SACRED / SHOP BY COLOUR mega-menu structure, include privacy and terms links, and make the displayed country/currency selector interactive.
- In the populated cart drawer, place a full-width secondary “Add more items” action immediately above the primary Checkout button. It must only close the drawer, preserving the shopper’s current page and scroll position so they can continue exploring in place, while Checkout remains visually dominant.
- Keep the populated cart drawer’s subtotal, “Add more items,” Checkout, and tax note together in a sticky footer anchored to the bottom of the drawer while product lines scroll independently above it.
- Hold hero and campaign experiments to a premium editorial standard. Do not use approximate AI-generated product cutouts or generic interaction demos as final-facing design work; research the motion reference, use approved source-quality assets, and agree the visual direction before rebuilding ambitious interactive experiences.
- Use Comet’s Vault as a structural reference for story-led products: permanent numbered and dated releases, visible sold-out history, named physical-detail storytelling, limited-release states, and notification/return pathways. Do not copy its name, playful voice, or visual styling; translate the model into The Sacred’s quieter “Chapter Archive” and keep essential commerce information immediately accessible.

- At widths up to 899px, keep product cards uncluttered: two-line 14px names, swatches and price, image dots, swipeable photos, and one bag action opening a native bottom-sheet size selector. Move save/share into that panel; hide the desktop size strip and gallery arrows. Size selection immediately adds the active colour and size. Mobile copy padding is 12px top/sides and 24px bottom.
- Bound Community Edit content to 1280px, use three equal desktop/tablet columns and one below 600px, cap media height at 440px desktop and 400px mobile, and keep captions and voting actions outside the image with no card outline.

- Product-card purchase size labels use the shared 12px Caption token with 8px padding on each side. The opaque purchase strip also uses equal 8px padding. Buy Now retains its 14px label; mobile size buttons retain their 44px minimum touch height.

- The collection filter toolbar uses Neutral 50 through `--collection-toolbar-surface` in both resting and sticky states, matching the collection introduction and page background.

- Community voting reuses `ProductCardLayout` and the shared product grid: 3:4 media, 1px gutters, 14px names, and the same responsive copy padding. Use three desktop columns and two mobile columns with voting data and CTA in place of commerce metadata. This supersedes the separately capped/inset vote-card layout. Keep the deadline and aggregate vote count below the Three designs introduction, left-aligned.

- Keep Community Edit concise: supporting copy uses Body M (14px); deadline and total participation share one muted Caption (12px) row under the intro, wrapping when needed. Voting cards group the 14px name and muted 12px vote count in one row, followed by a 44px Vote action with 12px separation and 24px bottom padding. Preserve the explicit Vote captured state.

- Community Edit metadata sits 8px beneath the supporting description. Use 12px on each side of the divider; the deadline uses the semantic error red and participation remains muted.

- Vote captured is a semantic success state: green CTA and confirmation with a checkmark. Each community poll accepts one immutable vote; disable all options after capture and preserve the lock on refresh. The local prototype stores the lock in this browser; production requires a server-side unique member/poll constraint.

- Voting uses four designs in the shared four-column desktop/two-column mobile product grid. Remove the Community Edit eyebrow. Place the supporting description, deadline and total votes horizontally when space allows, wrapping with an 8px vertical gap. Deadlines use the clearer functional red `--deadline-text`; captured votes remain semantic success green.

- Omit the voting supporting sentence (Four designs / Choose the one you want to wear next). Keep the heading followed by the deadline and total vote count.

- Voting header uses Heading M with no extra heading margin and an 8px gap to compact deadline/count metadata. Use a subtle middle-dot separator instead of a tall vertical rule. After voting, show a persistent success explanation below the cards naming the selected design and the one-vote limit.

- Temporarily hide the homepage community voting section. Preserve its implementation and saved votes so it can be restored later.

- `original sacred website/` is the preserved original prototype reference. Do not edit it during redesign work unless explicitly requested. Continue active development in the root `src/`.

- Remove the top hero from the active homepage. The page starts with The New Edition product rail; preserve the original backup unchanged.

- Remove the story-banner carousel from the active homepage. Preserve it in the original backup for future reference.

- Align homepage manifesto copy to the left page gutter rather than centering its text block. Preserve its readable maximum width.


- Footer refresh: newsletter and footer share Neutral 50 with dark ink text and subtle neutral rules. Place an edge-to-edge SACRED-only brand mark below the legal/currency row, preserving the original logo letterforms. The announcement bar trials IBM Blue 60 (`#0F62FE`) via `--announcement-surface`, with light text; this is scoped to the promotional bar.


## Latest storefront direction (18 November 2026)
These decisions supersede conflicting earlier colour and collection-opening rules.
- Use the supplied PANGAIA collection reference for both the homepage opening and Women, Men and Kids collection pages. Shared anatomy: breadcrumb, spacious left-aligned title/description, count/filter toolbar and an edge-to-edge product grid. Preserve DM Sans, natural case, The Sacred branding and omit density controls. Do not show circular T-shirt style shortcuts on the homepage or category pages; retain the Filter & Sort drawer.
- IBM Blue 60 (#0F62FE) is the systemwide accent via --action / --accent-500. Its shade scale replaces the former blue palette; Merlot becomes secondary. Primary buttons, links, filters, focus, saved bookmarks and promotions use shared blue aliases. Semantic success/error colours remain functional and unchanged.
- Newsletter and entire footer use Neutral 100, one step darker than Neutral 50 pages. Do not show a separator above the newsletter. Keep internal footer section dividers at 0.5px. Tint the large decorative SACRED mark Neutral 200 for a subtle tone close to the footer surface; preserve the logo shape.
- Remove product-card share actions, including mobile quick shop. Retain bookmarks and product-detail sharing.
- Women, Men and Kids have separate collection routes and explicit catalog audience assignments. Audience scope applies to filters and counts. No adult products may be presented as kids products. Kids stays in a clear coming-soon state until actual child-sized product data/media exists. Current adult audience assignments are prototype merchandising data to be replaced by approved Shopify collections.

- IBM Blue 60 (#0F62FE) is the shared system-wide interaction accent through --action, with --action-hover (#0043CE) for emphasis. Apply it to purchase actions, community/account CTAs, selected sizes and swatch rings, text actions, saved bookmarks, navigation hover, and focus. Keep product photography and colour swatch fills faithful to merchandise; preserve dark reading text, neutral surfaces, and semantic success/error colours.

- Royal blue is the shared interaction accent: --action and --accent use accent-700 (#002D9C), hover uses accent-800 (#001D6C), focus uses accent-700, and pale selected surfaces use accent-50 (#EDF5FF). Reserve blue for primary actions and active states. Secondary editorial links, light buttons and newsletter actions remain dark at rest; use blue on interaction. Preserve merchandise colours and semantic success/error states.

- Header saved-item and cart count badges use the shared royal-blue --action background with --paper text on every page, including the homepage.

- Use the user's shared studio imagery for Kids, Women and Men: https://chatgpt.com/share/6afdd230-6f68-83e8-a2a2-46501e39c1b4. Bundle optimized local assets and keep galleries matched to the product audience and photographed colour. Kids now has a preview catalog with age-based size options; all new studio-edit names, prices and sizes remain prototype data pending final Shopify inventory.

- Product photography should have breathing room in the source composition. Preserve the established edge-to-edge cover fitting and hover behavior for product cards and product-detail images; the contain-fitting experiment was rejected because it introduced uneven blank bands. Keep image two for a matching T-shirt-only photograph in the same design and colour; do not substitute another model or an unrelated garment when a verified packshot is unavailable.
- Keep Join community to one heading, one short benefit statement and one prominent rectangular action in the first view. Avoid repeated invitations, extra form fields and the footer newsletter on this page. Use a compact uncropped studio image on wider screens. A WhatsApp Business chat requests an invite and cannot confirm membership. Keep WhatsApp as the primary action, with “Explore the collection” as an outlined secondary button below it. Prefer a direct community invite over a chat request when available. Never show a local browser signup as proof of membership or hide the join action based on it.
- Filter drawers use a padded trailing chevron and two distinct, equal-height Clear all and Show results buttons.

## Custom launch
- Launch on the custom storefront first. Preserve the option of migrating to Shopify later. Support online checkout in India, the United Kingdom, the United States, the United Arab Emirates, Singapore and Australia.
- Selected regions must change both price amounts and currency everywhere shoppers see catalogue and cart prices. Keep the original currency on the receipt for a completed order. Use the same regional unit prices for subtotals and checkout.
- The WhatsApp number field uses a flag, dialling code and dropdown, initially matching the selected market. Let shoppers change their phone country independently of shipping and currency.
- Support both Razorpay and Stripe for hosted online payment. Checkout is online payment only. Remove WhatsApp ordering from checkout and preserve WhatsApp for the separate community and sign-in flows.
- Combine delivery and review in one checkout view. Show the complete selected address with Change, compact product photos, quantities and Edit bag alongside the total, masked receipt destination and Make payment. Show Add address if no matching address is available. Do not add a separate review step.
- Both email and WhatsApp sign-in show a disabled countdown before Resend code becomes available. Restart the cooldown on each resend.
- Finish sign-in and registration in place. Close the drawer and preserve the current store URL, scroll position, filters, product choices, cart, wishlist and region. Open My account only when the signed-in shopper selects it. Keep the shopping page available when returning from My account.
- Use a storefront-styled WhatsApp country dropdown with aligned flag, dialling code, then country name. Show a checkmark for the selected row.
- On code verification, include the entered number or email once in the heading “Enter the 6-digit code we sent to …” with one adjacent Change number or Change email action. Group the demo hint and resend timer directly below the input, then the primary verify button.
- Open My account on Overview with the greeting and Sign out above six tappable cards. Use only cards for account navigation on every screen, in two columns on phones and three on desktop. Include Orders, Cart, Wishlist, Account details, Delivery addresses and Settings. Open the existing Cart drawer in place. Keep order history inside Orders and provide Back to overview from each section.
- Beside the account back button, show a clickable My account breadcrumb with a grid icon followed by the current section with its matching card icon. Use matching 0.5px neutral dividers above and below the row with equal vertical padding. Keep the back arrow accessible when the text label is hidden on small phones.
- Checkout has two stages, Delivery and Payment. Left-align the compact steps with short connectors, no divider above and one thin rule below. Completed stages and payment success use semantic green. Active stages use royal blue. The checkout drawer is 74vw on desktop, with a separate summary column and a single-column layout on phones.
- Default to the saved delivery address country, then the profile country, then the store region. Show only matching addresses. Send shoppers straight to hosted payment on Make payment. Route server-side by delivery country, preferring Razorpay in India and Stripe elsewhere. No extra provider or receipt fields.
- After verified payment, send a receipt and invoice link to the sign-in email or phone, falling back to the delivery phone for guests. Show a copyable tracking link, then the courier, copyable tracking ID and partner tracking link once assigned.
- Account details and delivery address forms use full, thin borders around fields, visible labels above, royal-blue focus and a subtle neutral tint for read-only sign-in details.
- Delivery addresses support one default, shown first. Offer Set as default on saved entries and a default checkbox in the address form. Stack Home, Work and Other radio buttons vertically with an optional custom name for Other. Show country flags with names and inset dropdown chevrons 14px from the edge.
- Show saved delivery addresses in individually bordered cards, two across on desktop and stacked on mobile. Use a compact pale green “Default” tag with a checkmark in the card header and group actions at the bottom.
- Follow the supplied single-column delivery form reference. Start with the country, full name, mobile and postal code. Keep separate building and street fields, an optional landmark, town and region side by side where space allows, an Indian state selector and a default-address checkbox. Omit delivery instructions from both add and edit forms.
- The delivery address mobile field shows the selected country's dialling code as a fixed prefix. Update it with the country selector and save it once with the number.
- Use the shared solid royal-blue primary button for Add address above the delivery address cards. Keep individual card actions as text links.
- Center the add and edit delivery address forms horizontally beneath the account header. Keep the 560px maximum width and left-align the content within the form.
- Reuse the order dialog tabs in the component gallery. Highlight the current tab with a solid Neutral 100 fill one shade darker than the page, a royal-blue label and underline. Give each tab 16px vertical and 18px horizontal padding on desktop and 14px on all sides on mobile.
- Pair each order tab label with a 16px outline icon on the left, separated by 8px. The icon follows the label colour in every state.
- Orders defaults to full-width bordered cards and offers a two-column Tiles view. Show All orders, In transit and Delivered as visible filter chips with icons and numeric counts from the full order history. Keep totals aligned to the right.
- Use a solid royal-blue fill with light icons and text on the selected order filter and layout. Invert the active count to a light badge with blue text. Avoid heavy outlines and keep keyboard focus distinct.
- Show only icons in the Cards and Tiles switch, with accessible names, hover titles and 44px square buttons. Keep labels visible on the order filters.
- Upload photo and Change photo show all six Sacred avatars directly below Choose a Sacred avatar in the first dialog, with Upload from device below the grid. Preview before applying and store the chosen picture locally until sign-out.
- Welcome signed-in customers beside the round profile photo with “Hello,” on the first line and their saved name on the second. Use “Welcome back” when no name is saved.
- Leave 24px between the photo and greeting on desktop and 14px on small phones. Match the space above the account header to the gap below it before the breadcrumb divider or overview cards.
- Track order and View details open the corresponding view of one dialog with product thumbnail, delivery date, connected shipment timeline, address, receipt breakdown and WhatsApp help. Use a bottom sheet on mobile and clearly mark sample orders. Tracking supports Shiprocket and direct couriers, with the assigned carrier, copyable tracking number and partner link when available.
- In both order dialog tabs, inset the product summary and use the same Neutral 50 surface and thin neutral outline as the order cards.
- Highlight the whole delivery partner section with a soft blue fill and thin outline. Give the tracking ID its own high-contrast row with a visible Copy action. Keep the external tracking link secondary.
- Keep AccountTabs for Tracking and Order details within the order dialog only. Keep the same warm selected fill, royal-blue icon, text, underline and padding. Split the dialog tabs into equal widths.
- Keep the order overlay and tab bar stationary when switching between Tracking and Order details. Size the dialog for the taller panel and let long content scroll within the available space.
- Center Account details in a single column up to 560px wide on all screens. Stack the photo upload, full name, flagged country picker, sign-in field and optional contact field in that order. Default to the shopping region and save the profile country independently of the store currency and delivery addresses.
- Center the Settings panel horizontally using the same 560px maximum width as Account details. Keep row labels on the left and controls on the right.

- Temporarily hide global search in the shared storefront header and omit its drawer on desktop and mobile. Keep it available to restore later.
- Use inline address validation in both checkout and the account address book. Show a semantic red border, error icon and specific message below invalid fields on blur or submit. Focus the first error and clear each message as the shopper corrects it. Avoid browser validation popups.
- Show checkout items as individual thin outlined cards with inset photos and right-aligned prices. Separate the items section from the delivery address with a light rule above the Items heading.
- Align the checkout country selector and address fields with both edges of the delivery card grid. Keep the narrower centered form width on the account page only.

## The Sacred Shopify theme
- Use the existing Sacred storefront design for a standalone, importable Liquid theme in `shopify-theme/`. Keep the React storefront in `src/` intact. Do not use Horizon or another third-party theme as the design base.
- Use Shopify catalog, stock, prices and cart data. Keep sample merchandise, demo credentials, test orders and saved addresses out of the theme. Keep uploads unpublished until the owner approves launch.
- Open My account in the same full-height right drawer as the bag and wishlist, with a slide-in from the right and a fading backdrop. Respect reduced motion. Keep the shopper on the storefront until they select Shopify sign-in. Preserve the Sacred profile icon, DM Sans, warm paper surfaces and royal-blue actions.
- Match the custom store's size strip and mobile size picker in Shopify. Use real size variants first. For products with only a default or colour option, use their Shopify Size category values and carry the chosen size into the bag and order as a line item property. Highlight M when available. Never invent sizes or stock counts.

## Medusa local integration
- Keep the original React storefront. Use only self-hosted open-source components for the Medusa setup. Keep Shopify untouched and avoid paid services, live transactions and deployments during this phase. Do not seed invented products, prices or stock.
- Keep account setup and connection management on a dedicated Medusa Integrations page. Keep Analytics focused on reports. Show actual connection status, last successful sync, reconnect and disconnect controls. Connecting a service must never activate live transactions.
- Show Google Analytics visualizations directly below the connected integration and in its full report. Use actual GA4 results and distinguish a report with no data from a failed connection.

## Live Medusa catalog
- Use the self-hosted Medusa store as the only source of storefront products, collections, prices, sizes and inventory. Show Professions, Zodiac Signs and Chhatrapati Edition through the collection directory, including empty collections. Never fall back to sample merchandise. Keep Shopify separate.

- Keep Women, Men, Kids and Join community in the original primary menu. Keep Professions, Zodiac Signs and Chhatrapati Edition under Collections in the desktop mega menu and mobile drawer. For this release use only T-shirts, 15 designs per collection. Start Chhatrapati Edition at ₹7,999 and price the other designs above ₹5,999. Keep unavailable sizes visible and disabled. Use a five-image gallery with fit and detail views, following the PANGAIA Midweight T-Shirt reference. Keep materials, origin and care specific to verified product information.

- Keep in-stock and sold-out T-shirts together by default. Fade only the sold-out colour's listing photos. Keep labels, names, prices and controls legible and the detail gallery at full opacity. Never invent stock or regional prices.
- Keep Kids in the main menu. Show “Coming soon” on the Kids page and menu feature until the first children’s designs are published.
- Use published Medusa product images for the desktop menu feature and mobile drawer. Prefer different in-stock designs for each audience and never use reference brand photos as a fallback.
- Keep the homepage collection cards compact. Place a square catalog thumbnail beside the name and count with a small trailing arrow. Use three columns on desktop and short stacked rows on phones.
