# The Sacred — Project Handoff

Updated: 22 October 2026

The complete product and design specification for the next project is available in [`THE_SACRED_WEBSITE_SPEC.md`](./THE_SACRED_WEBSITE_SPEC.md).

## Working agreement

The next phase should start in a fresh project and proceed one page at a time. Design each page completely, review it, and approve it before implementation. Do not treat this prototype as the final Shopify theme and do not combine visual design decisions with production commerce setup prematurely.

When starting the new project, ask Codex to read this file and the current `AGENTS.md` before doing any work.

## What the current prototype established

- Brand: The Sacred, a story-led, T-shirt-first clothing studio.
- Reference direction: PANGAIA-like information architecture, responsive density, edge-to-edge merchandising, split editorials, navigation anatomy, and tight 1 px product-grid gutters, adapted to The Sacred.
- Primary navigation: Women, Men, Kids, Join community.
- Storefront journey prototyped locally: homepage, collection, product, search, filters/sort, regional selector, account entry, cart, stories/mission, and footer.
- The homepage currently includes a multi-image hero carousel, product-card image galleries, a full-height 90vw story carousel, category cards, product rails, and an interactive community vote.
- Account entry was designed as a popup and can simulate email or WhatsApp/phone OTP. Shopify native customer accounts normally use email OTP unless Shop sign-in or another supported identity solution is selected.
- The prototype uses locally bundled campaign/product imagery. It is exploratory and should be rebuilt only from the final approved designs.

## Durable visual preferences learned

- Keep the design understated and editorial; avoid controls that visually pop out unnecessarily.
- Use warm paper/beige backgrounds from the design system.
- Keep image-grid gutters at 1 px.
- Product cards use 3:4 media, multiple images, and one left-aligned white information block: product name, colour count, and price.
- Hero and story CTAs must remain visible and keyboard accessible.
- Hero supports multiple campaign images with manual previous/next controls, a slide count, meaningful alt text, and no forced autoplay.
- The story rail is edge-to-edge; each story card is 90vw with a 1 px gap and a visible peek of the next card.
- The community vote belongs immediately above the footer and should show totals and a clear closing date.

## Recommended project phases

### Phase 1 — Final design

Design and approve one page at a time in this order:

1. Design system and reusable components
2. Global header, navigation, menus, account modal, cart drawer, and footer
3. Homepage
4. Collection/search/filter pages
5. Product page
6. Stories/mission and community pages
7. Account, cart, and supporting policy/service pages
8. Mobile and tablet states for every approved page

For every page, approve layout, typography, spacing, colour, imagery, content, empty/loading/error states, and interactions before implementation.

### Phase 2 — Shopify foundation

- Choose the Shopify plan, theme architecture, development store, Git workflow, markets, payments, shipping, taxes, duties, and customer-account strategy.
- Implement approved components as reusable Shopify theme sections and blocks.
- Keep content editable from Shopify rather than hard-coded wherever practical.

### Phase 3 — Easy design and content maintenance

- Products, variants, prices, inventory, and product media: Shopify Products admin.
- Homepage hero, campaign banners, story rails, and editorial sections: theme sections/blocks with image pickers, headings, CTAs, ordering, visibility, and scheduling controls.
- Structured stories, chapters, voting campaigns, designers, and reusable editorial content: Shopify metaobjects.
- Product-specific storytelling, material details, size information, badges, and campaign relationships: metafields.
- Navigation and footer links: Shopify Navigation.
- Policies: Shopify policy settings plus editable theme links.
- Preview changes in a duplicate/unpublished theme before publishing.

This setup allows a new design or drop to be launched by uploading product media, creating products/variants, selecting the relevant collection/story, arranging theme blocks, previewing, and publishing—without changing source code.

### Phase 4 — Community and voting

Start simple:

- Capture email and WhatsApp/phone as distinct, explicit opt-ins.
- Store source, country, language, consent timestamp, and interests for segmentation.
- Use Shopify customer profiles plus a chosen email/CRM platform; use an approved WhatsApp Business provider for WhatsApp messaging.
- Keep marketing consent separate from account login.
- Phase-one voting can use one verified vote per signed-in customer or verified email/phone, with campaign start/end dates and visible aggregate totals.
- Add abuse controls, auditability, privacy disclosures, and exportable results before using votes for production decisions.

### Phase 5 — International selling

Use Shopify Markets to configure target countries, local currencies, domains/subfolders, languages, pricing adjustments, catalog availability, duties/tax display, and market-specific content. Configure shipping zones/rates, returns, payment methods, and legal/privacy text per market. Launch one or two priority markets first, validate the complete order/fulfilment/returns flow, then expand.

### Phase 6 — QA and launch

Verify responsive layout, accessibility, SEO, analytics/consent, performance, search, account flows, checkout, payments, taxes/duties, shipping, transactional email, community consent, voting integrity, and Shopify admin editing workflows before launch.

## Important implementation principle

The final Shopify store should separate:

- Design tokens and reusable components
- Merchant-editable content
- Product/catalog data
- Market-specific configuration
- Community/customer consent data
- Voting campaign data

That separation is what will make new designs easy to publish, the community manageable, and international expansion sustainable.
