# Comet Vault reference study

Studied on 24 October 2026 as a reference for The Sacred’s story-led product model.

Primary sources:

- [Comet — The Vault](https://www.wearcomet.com/pages/vault)
- [Comet — Extra Toppings Only product story](https://www.wearcomet.com/products/extra-toppings-only)
- [Comet — FAQ: Drops, The Vault & The Garage](https://www.wearcomet.com/pages/faq)
- [Comet — About Us](https://www.wearcomet.com/pages/about-us)

## What makes the model work

### 1. The archive is a product in itself

The Vault presents every release as a numbered, dated entry rather than a disposable campaign. This gives the collection visible history and makes a sold-out product continue contributing to the brand.

### 2. Scarcity is concrete

Comet explains that Vault drops are released in very limited quantities, usually every one to two months, and are not normally restocked. Individual product pages reinforce this with a quantity statement close to the title and purchase state.

### 3. Story is attached to physical evidence

The strongest product pages do not stop at a campaign paragraph. The central idea is translated into named product details, materials, surface treatments, packaging, and close-up imagery. On “Extra Toppings Only,” details such as the waffle-inspired mark, melting back tab, swirl pattern, fuzzy laces, and box each receive their own story module.

### 4. Commerce remains visible

The page still supplies price, colour, size, fit guidance, delivery, returns, materials, inventory state, and purchase controls. Narrative enriches the purchase rather than replacing basic product information.

### 5. Sold-out products retain value

Past drops remain visible in the archive. Sold-out pages can collect notification interest, while rare “Vault openings” create a controlled return mechanism without suggesting permanent availability.

## Translation for The Sacred

The Sacred should adopt the system, not Comet’s visual language or playful voice. Our expression should remain quieter, tactile, and editorial.

### Recommended concept: The Chapter Archive

- Give every important release a permanent chapter number, title, and publication date.
- Keep sold-out chapters visible as part of the brand record.
- Use states: `Upcoming`, `Voting`, `Available`, `Few left`, `Archived`, and `Returning briefly`.
- Let visitors move chronologically through chapters and filter by product type, story, or year.
- Connect each chapter to its products, community vote, campaign imagery, making notes, and credits.

### Product-story anatomy

1. Product media and purchase panel
2. One-sentence chapter premise
3. The full story
4. Named design details with close-up media
5. Material, construction, fit, and care proof
6. Packaging or included-object story where relevant
7. Chapter navigation and related products
8. Availability state and an honest notify/early-access action

## Shopify-ready content model

Create a reusable `chapter` metaobject with:

- Number, title, slug, release date, and status
- Short premise and long-form story
- Hero image/video and archive thumbnail
- Modular detail blocks: label, heading, body, media, and product-detail reference
- Related products or collection
- Collaborator/artist credits
- Community-vote reference and result, when applicable
- Notification form/list reference
- SEO and sharing fields

Products reference their chapter through a metafield. Theme sections render the archive grid, chapter hero, story modules, detail modules, related products, and availability CTA. This keeps new chapters publishable through Shopify Admin without code changes.

## Guardrails

- Do not use “Vault” as The Sacred’s feature name.
- Do not manufacture scarcity or hide inventory facts.
- Do not let story copy push size, price, delivery, returns, or purchase controls below an unreasonable amount of content.
- Do not create a unique page template for every chapter; use structured, reorderable blocks.
- Use original photography and chapter-specific close-ups rather than generic decorative assets.
