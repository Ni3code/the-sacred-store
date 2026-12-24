const steps = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const families = [
  { name: "Accent", description: "Royal blue · Brand", token: "accent" },
  { name: "Secondary", description: "Merlot Velvet · Brand", token: "secondary" },
  { name: "Neutral", description: "Warm neutral · Foundation", token: "neutral" },
  { name: "Success", description: "Success · Semantic", token: "success" },
  { name: "Error", description: "Error · Semantic", token: "error" },
  { name: "Warning", description: "Warning · Semantic", token: "warning" },
  { name: "Info", description: "Information · Semantic", token: "info" },
];

const usageGroups = [
  { label: "Light BG", width: 2 },
  { label: "States", width: 3 },
  { label: "Borders", width: 3 },
  { label: "Solids", width: 2 },
  { label: "Text", width: 2 },
];

export function ColorSystemPage({ navigate }) {
  return <DesignSystemLayout
    active="/design-system/colors"
    title="Colour palette"
    description="Warm parchment, deep royal blue actions and restrained merlot depth."
    navigate={navigate}
  >
    <section className="palette-board" aria-label="The Sacred colour palette">
      <div className="palette-scroll">
        <div className="palette-grid palette-grid--head" aria-hidden="true">
          <div />
          {usageGroups.map(group => <div className="palette-usage" style={{ gridColumn: `span ${group.width}` }} key={group.label}>{group.label}</div>)}
        </div>

        {families.map(family => <article className="palette-family" key={family.token}>
          <h2>{family.name}</h2>
          <div className="palette-grid">
            <div className="palette-family__label">{family.description}</div>
            {steps.map((step, index) => <div className="palette-chip" key={step}>
              <span>{index + 1}</span>
              <button
                type="button"
                className="palette-swatch"
                style={{ backgroundColor: `var(--${family.token}-${step})` }}
                aria-label={`${family.name} shade ${step}`}
                title={`--${family.token}-${step}`}
              />
              <small>{step}</small>
            </div>)}
          </div>
        </article>)}
      </div>
    </section>
  </DesignSystemLayout>;
}
import { DesignSystemLayout } from "../design-system/DesignSystemLayout";

