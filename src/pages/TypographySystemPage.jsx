import { DesignSystemLayout } from "../design-system/DesignSystemLayout";

const typeStyles = [
  ["Display XL · reserved", "type-display-xl", "Stories made to be worn.", "40–64px · line height 1.1"],
  ["Display L · campaigns", "type-display-lg", "A whole story.", "36–56px · line height 1.1"],
  ["Heading L · pages and sections", "type-heading-lg", "The New Edition", "28–40px · line height 1.1"],
  ["Heading M · dialogs and subheadings", "type-heading-md", "Designed for a long life", "22–24px · line height 1.2"],
  ["Body L · introductions", "type-body-lg", "Considered materials, relaxed silhouettes and a nature-led palette.", "16–18px · line height 1.5"],
  ["Body · reading and product names", "type-body", "Made with intention and built to stay in rotation.", "16px · line height 1.5"],
  ["Body M · prices and supporting text", "type-body-md", "Your selected colour is Soft Ivory.", "14px · line height 1.5"],
  ["Label · navigation and actions", "type-label", "Shop the collection", "14px · line height 1.2"],
  ["Caption · supporting labels", "type-caption", "Chapter 01 · The Origin", "12px · line height 1.5"],
  ["Micro · counters only", "type-micro", "03", "10px · line height 1.2"],
];

export function TypographySystemPage({ navigate }) {
  return <DesignSystemLayout
    active="/design-system/typography"
    title="Typography"
    description="A restrained hierarchy for editorial storytelling and clear commerce."
    navigate={navigate}
  >
    <section className="system-board typography-board">
      <header className="system-board__header">
        <div><p>Primary family</p><h2>DM Sans</h2></div>
        <p>Neutral, contemporary and highly legible across navigation, product information and editorial display.</p>
      </header>
      <div className="type-specimens">
        {typeStyles.map(([name, className, sample, meta]) => <article className="type-specimen" key={name}>
          <div><strong>{name}</strong><span>{meta}</span></div>
          <p className={className}>{sample}</p>
          <code>--{className}-size</code>
        </article>)}
      </div>
    </section>

    <section className="system-board type-guidance">
      <header className="system-board__header"><div><p>Single family</p><h2>DM Sans Regular</h2></div><p>The same restrained family carries chapter markers, counters, technical details and concise labels.</p></header>
      <div className="type-guidance__grid">
        <div><span>Editorial marker</span><strong>The Making · 01</strong></div>
        <div><span>Product detail</span><strong>240 GSM · Organic cotton</strong></div>
        <div><span>Counter</span><strong>01 / 04</strong></div>
      </div>
      <aside className="system-note"><strong>Hierarchy rule</strong><p>Campaigns use Display L. Page and section titles use Heading L. Body text, product names and inputs stay at 16px; prices, navigation and actions use 14px. Captions use 12px and only small counters use 10px. Sizes are shown at a 16px browser base; responsive tokens interpolate between their limits and respect text scaling. Display XL is reserved for an approved exceptional campaign.</p></aside>
    </section>
  </DesignSystemLayout>;
}
