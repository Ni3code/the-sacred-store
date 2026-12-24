# The Sacred Website — Product and Design Specification

**Version:** 1.0  
**Status:** Draft for page-by-page design approval  
**Updated:** 22 October 2026  
**Product:** The Sacred direct-to-consumer storefront  
**Planned commerce platform:** Shopify  

## 1. Purpose

This document defines the agreed product direction, information architecture, reusable interface system, page requirements, merchant-maintenance model, community features, international-selling needs, and phased delivery plan for The Sacred website.

It is the starting specification for a new project. The existing local prototype is reference material only. Final implementation must be based on approved page designs rather than copied blindly from the prototype.

## 2. Product vision

The Sacred is a story-led, T-shirt-first clothing studio. The website should feel like an editorial fashion experience while remaining a clear, fast, accessible storefront.

The product must support three connected jobs:

1. Present and sell The Sacred’s T-shirts and future clothing collections.
2. Build a consent-based community through email and WhatsApp.
3. Let the community influence selected future drops through transparent voting.

The final Shopify implementation must allow the owner to launch products, replace campaign imagery, publish stories, update navigation, run campaigns, and expand into new countries without routine source-code changes.

## 3. Working principles

### 3.1 Delivery process

- Work one page at a time.
- Finish and approve the design before production implementation.
- Design desktop, tablet, and mobile states together.
- Define empty, loading, success, error, and signed-in/signed-out states during design.
- Keep design exploration, Shopify implementation, and commerce operations as separate phases.

### 3.2 Experience principles

- Understated, editorial, warm, and intentional.
- Product-led, with storytelling used to deepen—not obstruct—the shopping journey.
- Controls should be subtle and consistent rather than visually loud.
- Dense image merchandising should still feel calm through strong alignment and restrained typography.
- Every primary interaction must be keyboard accessible and usable on touch devices.
- Motion must be optional, restrained, and compatible with reduced-motion preferences.

### 3.3 Reference direction

- Follow PANGAIA’s current information architecture, responsive density, component anatomy, navigation patterns, edge-to-edge rails, and merchandising rhythm as a structural reference.
- Substitute The Sacred’s branding, content, voice, products, community proposition, and final original campaign assets.
- Do not depend on hotlinked production assets.
- The current downloaded imagery is temporary reference material and will be replaced by final The Sacred assets.

## 4. Goals and non-goals

### 4.1 Goals

- Establish a distinctive editorial identity for The Sacred.
- Make browsing and buying T-shirts clear on every supported screen size.
- Make new product and campaign publishing manageable through Shopify admin.
- Create an explicit, trustworthy email and WhatsApp community journey.
- Support time-bound community voting with visible totals and deadlines.
- Prepare the store for staged international expansion.
- Keep components and content models reusable as the catalogue grows.

### 4.2 Initial non-goals

- Building the production Shopify theme before all core page designs are approved.
- Launching every international market simultaneously.
- Building a custom headless commerce stack unless a later technical assessment proves it necessary.
- Complex loyalty, referrals, subscriptions, resale, marketplace, or native mobile-app features in the first release.
- Treating marketing consent and account login as the same permission.
- Automatically rotating hero content without user control.

## 5. Primary audiences

The following are working audience groups and must be validated before final content and conversion decisions:

- **First-time visitor:** encounters The Sacred through a campaign, story, creator, or social link and needs to understand the brand quickly.
- **Product-focused shopper:** wants to browse by audience, T-shirt type, colour, fit, size, price, or availability.
- **Returning customer:** wants faster product discovery, order/account access, and relevant new-drop information.
- **Community member:** wants early access, stories, voting, and updates through their chosen channel.
- **International shopper:** needs a clear region, currency, duties, shipping, returns, and delivery experience.
- **Store owner/editor:** needs to publish products, campaigns, stories, votes, and market-specific content without developer assistance.

## 6. Information architecture

### 6.1 Primary navigation

Use this order:

1. Women
2. Men
3. Kids
4. Join community

Do not place “Collection” or “Our mission” in the primary navigation.

“Join community” should use the same visual weight as the other navigation items. It must not look like an unrelated promotional badge.

### 6.2 Expanded navigation and footer groups

The desktop mega-menu and footer must share the same editable group structure:

| Group | Initial content direction |
|---|---|
| SHOP | New in, Bestsellers, Limited chapters, Design of the month, Sacred collection |
| STORIES | The Origin, Inner Quiet, First Light, Grounded, Movement |
| SACRED | Sacred collection and approved brand/editorial destinations |
| SHOP BY COLOUR | Black, White, and future active colours |

The mega-menu includes a full-height, edge-to-edge campaign image on the right. Mobile uses collapsible groups and a campaign card.

### 6.3 Required page inventory

- Homepage
- Collection/category landing page
- Search results
- Product detail page
- Story/chapter detail page
- Mission/approach page
- Join community page
- Account entry modal/drawer
- Signed-in account area
- Cart drawer and cart page if required by checkout architecture
- Region/country/currency selector
- Privacy policy
- Terms and conditions
- Delivery information
- Returns information
- Contact/help
- FAQ
- 404/not-found page

## 7. Global design system

### 7.1 Foundations

The design system must define:

- Colour tokens, including ink, white, warm paper/beige, borders, muted text, functional colours, and campaign-specific accents.
- Display, body, label, mono/eyebrow, price, and utility typography styles.
- Responsive type scaling and maximum text measures.
- Page gutters, section spacing, grid gaps, and vertical rhythm.
- Breakpoints for mobile, tablet, standard desktop, and wide desktop.
- Focus, hover, pressed, selected, disabled, loading, error, and success states.
- Motion durations/easing and reduced-motion behaviour.
- Image ratios and focal-point controls.
- Layering rules for header, menus, drawers, modals, and alerts.

### 7.2 Grid and spacing

- Homepage and collection product/category grids use 1 px image gutters.
- Editorial sections may use larger whitespace where specified by the approved design.
- Product rows must remain visually aligned across image, copy, and price blocks.
- Collection pages must preserve generous space between the final product row and footer.

### 7.3 Product-card anatomy

Product cards must use:

- 3:4 media.
- Multiple product images through shared gallery controls.
- A single left-aligned white information block.
- Product name first.
- Colour count and price second.
- No colour-name list in the collection/listing card.
- Clear quick-add behaviour only if it can be implemented without compromising the reference anatomy.

Product-card image navigation must work by keyboard and touch, expose meaningful labels, and avoid unexpected page navigation when an image control is used.

### 7.4 Buttons and links

- Primary, secondary, outline, text, icon, and pill styles must be defined once and reused.
- Focus states must remain visible over both light and image backgrounds.
- Icon-only controls require accessible names and minimum touch targets.
- CTAs over images require verified contrast across every editable image.

## 8. Global storefront shell

### 8.1 Announcement bar

- 32 px high with a near-black `#101010` background.
- Uses centered white 12 px DM Sans regular text.
- Displays one promotional message at a time and automatically advances every 3 seconds.
- The complete promotion is keyboard- and pointer-clickable. Shipping offers link to the relevant collection; delivery/market messages open the region selector.
- Supports merchant-editable left and right messages.
- Initial content direction includes complimentary shipping and worldwide delivery/duties messaging.
- Content may vary by market.
- Must not create horizontal overflow on smaller screens.

### 8.2 Header

- Desktop height is 56 px with 24 px horizontal padding, a white background, and a 1 px bottom border.
- Desktop primary links are vertically centered and use 14 px DM Sans regular text with 26 px gaps and an animated thin underline attached to the header’s bottom edge on hover, focus, and active states.
- The centered logo is 156 px wide; utility icons retain their established treatment.
- The desktop mega-menu is 472 px high, capped by available viewport height, and contains four link columns beside the campaign image. Links use 12 px DM Sans with 8 px gaps; labels use muted 10 px medium text.
- At widths up to 1023 px, replace the desktop links with the menu button. The mobile header is 50 px high with a 132 px logo, reduced to 118 px on very narrow screens. Drawer primary links use 14 px text; grouped menu links use 11 px text with 12 px vertical gaps.
- Contains primary navigation, centered The Sacred wordmark, region selector, search, account, and cart.
- Desktop menu opens without layout shift and supports keyboard navigation.
- Mobile uses a dedicated navigation drawer.
- Cart count updates immediately after add-to-cart actions.
- Header treatment may adapt over the homepage hero if approved during design.

### 8.3 Search

- Search is accessible from the global header.
- Supports products, collections, and editorial stories.
- Includes recent/popular suggestions only when useful and editable.
- Defines no-result, loading, and error states.
- Search result cards reuse the product-card system.

### 8.4 Account entry

- Signed-out account access opens a modal or drawer instead of navigating to a separate login page.
- The intended experience offers email or WhatsApp/phone OTP.
- Marketing consent must not be implied by authentication.
- The prototype may disclose a demo code; production must never expose a real OTP.
- Signed-in state should persist appropriately across refreshes and sessions.
- Final production authentication depends on Shopify-plan and identity-provider capabilities and must be confirmed during technical discovery.

### 8.5 Cart

- Cart opens as a drawer from the header.
- Empty state includes a clear path back to T-shirts.
- Filled state shows image, name, selected colour/size, price, quantity controls, remove action, subtotal, shipping/tax note, and checkout CTA.
- Quantity and removal actions provide immediate, accessible feedback.
- Cart state persists across navigation and refresh according to Shopify behaviour.

### 8.6 Footer

- Includes newsletter/community entry, the four navigation groups, brand mark, privacy, terms, copyright, and region/currency selector.
- Footer links are merchant-editable and stay aligned with the active mega-menu structure.
- Include deliberate whitespace between the final homepage content and footer.
- Country/currency display opens an interactive selector.

## 9. Homepage specification

### 9.1 Required section order

1. Announcement and global header
2. Full-height multi-image hero
3. First Edition product catalogue, two rows
4. Edge-to-edge story-banner carousel
5. Brand manifesto statement
6. T-shirt category carousel
7. Secondary “A Story Collection” product range
8. Community design vote
9. Deliberate spacer
10. Footer/newsletter

The “New Season / New Shades” and “Designed from the fibre up” split editorials are intentionally excluded.

### 9.2 Hero carousel

- Fills the visible viewport below the announcement and header.
- Supports multiple locally or Shopify-hosted campaign images.
- Each slide has image, meaningful alt text, eyebrow, heading, one or two CTAs, and optional market visibility/schedule.
- CTAs remain visible within the first viewport at supported sizes.
- Includes subtle previous/next controls and a visible slide count.
- Controls are keyboard and touch accessible.
- Slide changes are announced to assistive technology.
- No forced autoplay in the approved baseline.
- Motion respects reduced-motion preferences.
- Merchant can reorder, hide, schedule, and replace slides without code changes.

### 9.3 First Edition catalogue

- Presents the initial launch as a two-row, T-shirt-first product grid.
- Uses the shared product card with 1 px gutters and multiple-image support.
- Includes section eyebrow, title, and view-all action.
- Product availability and prices reflect the active market.

### 9.4 Story-banner carousel

- Edge-to-edge horizontal track.
- Each card is 90vw wide and full viewport height.
- Cards are separated by a 1 px gap.
- A portion of the next banner remains visible.
- Each card contains background image, eyebrow, headline, short description, CTA, and appropriate overlay.
- Previous/next controls remain visible and accessible.
- Supports touch swipe, trackpad, keyboard control, and scroll snapping.
- Merchant can add, remove, reorder, schedule, and link story banners.

### 9.5 Manifesto

- Short, high-impact brand statement.
- Uses generous whitespace and the warm paper system.
- Copy is merchant-editable.

### 9.6 Category carousel

- Anatomy follows the reference: padded horizontal track, portrait image, separate white caption, partial next card, and circular next control.
- Categories describe T-shirt types rather than broad generic departments where possible.
- Supports reorder, hide/show, image, label, and destination editing.

### 9.7 Story Collection rail

- Frames the secondary range as a story collection.
- Reuses the product-card system.
- Avoids introducing a competing editorial split section.

### 9.8 Community vote

- Final homepage content section immediately before the footer spacer.
- Information panel uses the same warm paper token as the header.
- Shows campaign name, proposition, explanatory copy, aggregate vote count, closing date, and voting status.
- Presents exactly the active candidate designs configured for the campaign.
- Each candidate includes image, label, vote count or approved result treatment, and selection control.
- Success feedback is immediate and persistent.
- Phase-one production intent is one verified vote per eligible participant per campaign.
- Closed campaigns disable voting and clearly show the result state.

## 10. Collection and search-result pages

- Collection header includes breadcrumb, title, product count, optional editorial copy, sorting, filters, and grid-density controls.
- Do not show a visual quick-filter strip.
- Grid-density controls are icon based, labelled accessibly, and persist for the session where practical.
- Filters support product type, fit, size, colour, price, availability, and future approved attributes.
- Filter state is reflected in the URL where Shopify architecture permits sharing/back navigation.
- Mobile filters open in a full-height drawer.
- Sorting includes the final Shopify-supported options approved during design.
- Grid reuses product cards and 1 px gutters.
- Define empty collection, no matching filters, loading, and error states.

## 11. Product detail page

### 11.1 Required product content

- Product title
- Price and compare-at price where applicable
- Colour name and swatches
- Size selector and size guide
- Availability/low-stock state if approved
- Product media gallery
- Add-to-cart CTA
- Product story/description
- Fit and sizing
- Materials and care
- Delivery and returns summary
- Market-specific tax/duty note
- Related story/chapter
- Related or recommended products

### 11.2 Media gallery

- Supports multiple images and future video if approved.
- Preserves image quality and focal points across breakpoints.
- Includes thumbnails or paging controls appropriate to the approved design.
- Keyboard, swipe, zoom, and screen-reader behaviour must be defined.

### 11.3 Variant and cart behaviour

- Unavailable combinations are clearly disabled rather than failing after submission.
- Add-to-cart requires a valid size/variant selection.
- Success opens or updates the cart drawer without losing product context.
- Errors remain visible and explain the corrective action.

## 12. Stories and mission

- Stories are first-class content, not only decorative banners.
- Each story supports title, chapter/series, hero media, introduction, modular article blocks, related products, publish date, author/credit if needed, SEO fields, and share metadata.
- Mission/approach explains The Sacred’s philosophy without making unsupported sustainability or material claims.
- Stories may be linked from navigation, homepage modules, products, collections, and community messages.

### 12.1 Chapter archive

- Maintain a permanent, chronological archive of significant releases, informed by the useful product-history mechanics in Comet’s Vault while using The Sacred’s own restrained visual language and naming.
- Each release has a chapter number, title, publication date, availability state, archive thumbnail, hero media, premise, full story, related products, credits, and optional community-vote result.
- Supported states are Upcoming, Voting, Available, Few left, Archived, and Returning briefly.
- Sold-out chapters remain discoverable; they should retain their story, product detail, and an honest notify or early-access action where appropriate.
- Chapter pages connect the narrative to named physical details through close-up media, material/construction proof, packaging context where relevant, and related products.
- Story content must enrich rather than obstruct commerce: title, price, size, availability, purchase controls, delivery, and returns remain easy to find.

## 13. Join community

### 13.1 Purpose

Offer early access, new stories, selected voting invitations, and new-drop information through channels the visitor explicitly chooses.

### 13.2 Signup requirements

- Email and WhatsApp/phone are separate options with separate consent.
- The interface explains what will be sent and how often at a high level.
- Store consent source, channel, country, language, timestamp, and approved interest tags.
- Include required privacy link and unsubscribe/opt-out information.
- Validate international phone numbers and country codes.
- Provide success, already-subscribed, invalid-input, consent-missing, service-error, and rate-limit states.
- Do not force account creation to join the community unless later approved.

### 13.3 Operations

- Shopify customer profiles may hold identity and approved tags.
- Email automation/segmentation requires a selected compatible platform.
- WhatsApp messaging requires an approved WhatsApp Business provider and compliant templates/opt-in records.
- Vendor selection remains an implementation-phase decision.

## 14. Voting system

### 14.1 Phase-one scope

- One active campaign can be featured on the homepage.
- Campaign has name, description, start time, end time, eligibility rule, candidate designs, status, and result visibility rule.
- Participant verifies through the approved account/email/phone mechanism.
- Enforce one vote per eligible participant per campaign.
- Store the selected candidate, campaign, anonymised/controlled participant reference, timestamp, market, and integrity metadata needed for audit.
- Display aggregate totals and deadline.
- Allow the participant to see that their vote was recorded.

### 14.2 Integrity and moderation

- Add rate limiting and duplicate-vote protection.
- Define whether a vote may be changed before closing; default recommendation is no change unless product requirements say otherwise.
- Admin can open, close, archive, and export campaigns.
- Results must not be editable through ordinary theme settings.
- Privacy disclosure must explain how voting identity and marketing consent differ.

### 14.3 Deferred voting capabilities

- Multiple simultaneous public campaigns
- Ranked-choice voting
- Rewards or discount incentives
- Public participant profiles
- Social sharing leaderboards

These are out of scope until the simple verified-vote model is proven.

## 15. International selling

### 15.1 Market configuration

The Shopify implementation should use the platform’s supported market configuration to manage:

- Target countries/regions
- Local currencies
- Market-specific pricing adjustments
- Domains or subfolders
- Languages and translations
- Product/catalog availability
- Duties and tax display
- Local payment options where available
- Market-specific messages and policies

Exact Shopify capabilities and plan constraints must be revalidated during implementation.

### 15.2 Region selector

- Accessible from header and footer.
- Shows current country/region and currency.
- Searchable or grouped when the market list becomes large.
- Explains when changing region affects price, availability, delivery, or checkout.
- Preserves the customer’s context where technically possible.

### 15.3 Launch approach

- Begin with the home market and one or two priority international markets.
- Validate browsing, price display, checkout, payment, tax/duty messaging, fulfilment, tracking, returns, refunds, and customer support end to end.
- Expand only after the operating workflow is proven.

## 16. Shopify content and maintenance model

| Content/data | Recommended owner surface | Required editing capability |
|---|---|---|
| Products, variants, price, inventory, media | Shopify Products | Create/update without code |
| Collections and merchandising order | Shopify Collections/search-merchandising tools | Manual and rule-based ordering |
| Hero slides | Theme section blocks | Image, focal point, copy, CTAs, order, visibility, schedule |
| Story banners | Theme section blocks linked to stories | Add, reorder, hide, link, schedule |
| Stories and chapters | Metaobjects or compatible structured content | Modular editorial publishing |
| Chapter archive entries and release states | Chapter metaobjects referenced by products and collections | Number, date, status, story modules, products, credits, vote result, notification link |
| Product story/material/fit fields | Metafields | Per-product structured editing |
| Navigation and footer | Shopify Navigation plus theme settings | Link-group editing |
| Community modules | Theme settings plus selected CRM/forms integration | Copy, consent labels, channel configuration |
| Voting campaigns | Dedicated structured app/backend data | Candidate, dates, eligibility, status, export |
| Region/currency | Shopify market configuration | Market-level control |
| Policies | Shopify policies/pages | Legal-content editing |

### 16.1 New-drop publishing workflow

The target owner workflow is:

1. Upload product media.
2. Create products and variants.
3. Add story, fit, material, and campaign metadata.
4. Assign products to the appropriate collections and markets.
5. Create or update homepage campaign blocks.
6. Preview the complete drop in an unpublished theme or preview environment.
7. Validate mobile, desktop, links, price, inventory, and market visibility.
8. Schedule or publish.

Routine new-drop publishing should not require a developer.

## 17. Accessibility requirements

Target WCAG 2.2 AA for the production storefront.

- All functionality operable by keyboard.
- Logical heading hierarchy and landmark structure.
- Visible focus indicators on all interactive elements.
- Sufficient text, icon, and overlay contrast.
- Meaningful alt text for editorial/product content; decorative images use empty alt text.
- Accessible names for all icon controls.
- Correct modal/drawer focus trapping, focus return, escape behaviour, and background inertness.
- Status updates for cart, login, voting, filtering, and carousel changes.
- Touch targets sized appropriately.
- No essential information conveyed by colour alone.
- Reduced-motion support.
- Forms include programmatic labels, instructions, and clear error association.
- Carousels do not force motion and expose position/control information.

## 18. Performance requirements

Final numerical budgets should be set after approved visual designs and Shopify architecture are known. Baseline requirements:

- Responsive images with appropriate formats and sizes.
- Lazy-load below-the-fold imagery; prioritise the active hero image.
- Do not download every carousel image at maximum resolution on initial load.
- Reserve image dimensions to avoid layout shifts.
- Limit third-party scripts and document the owner/value of each.
- Keep navigation, product selection, cart opening, and filter feedback perceptibly immediate.
- Monitor Core Web Vitals on representative mobile devices and target markets.

## 19. SEO and discoverability

- Editable page titles, meta descriptions, social images, and canonical URLs.
- Product, breadcrumb, organisation, and article structured data where applicable.
- Crawlable product, collection, story, and policy pages.
- Descriptive URL structure and redirects for changed handles.
- XML sitemap and robots behaviour supplied/configured through Shopify.
- International hreflang/domain behaviour aligned with the final market structure.
- Product availability and price metadata must reflect the active market.

## 20. Privacy, security, and compliance

- Collect only data required for account, fulfilment, support, consent, and voting purposes.
- Keep authentication, marketing consent, and voting eligibility conceptually and technically separate.
- Record consent evidence for email and WhatsApp independently.
- Provide accessible privacy and terms links globally.
- Define retention and deletion workflows for community and voting data.
- Never expose production OTPs, private tokens, or customer identifiers in the client.
- Use Shopify and approved providers for payment-sensitive data; the theme must not handle card data directly.
- Configure consent/analytics behaviour for the markets being served.
- Legal text and compliance decisions require qualified review before launch.

## 21. Analytics and measurement

Final commercial targets are **TBD**. The implementation should support measurement of:

- Product and collection views
- Search queries and no-result searches
- Filter/sort use
- Product-gallery engagement
- Variant selection and size-guide use
- Add to cart, cart changes, checkout start, and purchase
- Hero/story/category CTA engagement
- Community form views, starts, successful opt-ins, and channel selection
- Voting eligibility, submission, success, rejection, and campaign totals
- Region changes and market-specific conversion

Event names, consent rules, data destinations, and ownership must be defined before analytics implementation.

## 22. Content requirements

- Establish The Sacred voice and terminology before final copywriting.
- Provide final product names, descriptions, fits, materials, care, prices, colour names, and size data.
- Provide final original hero, story, category, collection, and product imagery with usage rights.
- Define story/chapter taxonomy and publication cadence.
- Define community promise, message frequency, and channel-specific copy.
- Define shipping, duties, returns, privacy, and terms content for each launch market.

## 23. Responsive requirements

Every approved page must include designs for:

- Small mobile
- Standard mobile
- Tablet/compact desktop
- Standard desktop
- Wide desktop where layout meaningfully changes

Responsive design must specify:

- Navigation transformation
- Image crop/focal point
- Type scaling and wrapping
- Product-grid density
- Carousel controls and touch behaviour
- Drawer/modal dimensions
- Sticky elements
- CTA visibility
- Footer stacking
- Empty/error-state presentation

## 24. Delivery phases and gates

### Phase 1 — Product definition and design system

Deliverables:

- Final scope and open-decision log
- Sitemap and core journeys
- Tokens and reusable component library
- Content model draft
- Accessibility interaction rules

**Gate:** design-system foundations approved.

### Phase 2 — Page design

Recommended sequence:

1. Global shell
2. Homepage
3. Collection/search
4. Product page
5. Stories/mission
6. Community
7. Account/cart
8. Policies/help/404
9. Responsive states and prototypes

**Gate:** all core pages and states approved.

### Phase 3 — Shopify technical discovery

- Confirm plan and customer-account capabilities.
- Confirm theme versus headless architecture.
- Confirm Markets, payment, shipping, tax/duty, language, CRM, WhatsApp, search, and voting integrations.
- Finalise metafields, metaobjects, theme sections, and app boundaries.

**Gate:** architecture and data model approved before production build.

### Phase 4 — Shopify implementation

- Build global system and templates from approved designs.
- Configure merchant-editable sections and structured content.
- Integrate selected services.
- Migrate final content and assets.

**Gate:** feature-complete staging store and successful admin-editing walkthrough.

### Phase 5 — QA and launch

- Responsive and browser QA
- Accessibility audit
- Performance and SEO validation
- Market-specific checkout tests
- Payment, fulfilment, returns, refund, email, and customer-service tests
- Community consent and voting-integrity tests
- Analytics and privacy validation
- Launch checklist and rollback plan

**Gate:** launch approval by design, commerce operations, and legal/content owners.

## 25. Definition of done for each designed page

A page is ready for implementation only when:

- Desktop, tablet, and mobile layouts are approved.
- Component states and interactions are documented.
- Realistic content length and image ratios have been tested.
- Navigation entry and exit paths are defined.
- Empty, loading, error, success, and permission states are covered where relevant.
- Accessibility behaviour is documented.
- Merchant-editable versus fixed content is identified.
- Market-specific content behaviour is identified.
- Analytics requirements are identified.
- Final copy and production assets are supplied or clearly marked as placeholders.
- Outstanding decisions are recorded with an owner.

## 26. Homepage acceptance criteria

- The hero occupies the available first viewport below the global bars.
- Hero supports multiple slides with visible CTAs, slide position, manual navigation, meaningful image alternatives, keyboard support, touch support, and reduced-motion behaviour.
- First Edition shows two product rows with 1 px gutters.
- Every product card supports multiple images while preserving the approved 3:4 anatomy.
- Story rail is edge-to-edge, uses 90vw cards, 1 px gaps, full-viewport height, next-card peek, CTA, and navigation controls.
- Removed split editorials do not reappear.
- Category carousel matches the approved portrait-card anatomy.
- Story Collection uses the shared product-card system.
- Community vote is the final content section, shows totals and deadline, and persists the verified user’s vote.
- A deliberate spacer separates voting from the footer.
- Footer mirrors the active navigation groups and includes privacy, terms, and interactive region/currency control.

## 27. Open decisions

These decisions must be resolved during design or technical discovery:

- Final visual identity, typefaces, palette, and photography direction
- Final page copy and content taxonomy
- Initial launch catalogue, sizes, colours, prices, and inventory rules
- Priority international markets and currencies
- Shipping, duties, taxes, returns, and fulfilment partners
- Shopify plan and theme/headless architecture
- Customer-account and phone/WhatsApp OTP feasibility
- Email/CRM and WhatsApp Business providers
- Search/filter tooling
- Voting backend, eligibility, change-vote policy, and result visibility
- Languages and translation workflow
- Analytics, consent-management, and privacy tooling
- Legal review ownership
- Final performance budgets and commercial success metrics

## 28. Source references

- [Project handoff](./PROJECT_HANDOFF.md)
- [Durable project instructions](./AGENTS.md)
- Current local prototype in `src/` for interaction reference only

## 29. Next action

Create the new project, copy this specification and the relevant durable instructions into it, then begin with the design-system foundations and global storefront shell. Do not start production Shopify code until the page designs and technical discovery gates are complete.
