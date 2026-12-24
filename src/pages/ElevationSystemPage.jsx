import { DesignSystemLayout } from "../design-system/DesignSystemLayout";

const elevations = [
  ["00", "Flat", "elevation-0", "Page surfaces and inline content"],
  ["01", "Lifted", "elevation-1", "Hover cards and quiet controls"],
  ["02", "Floating", "elevation-2", "Menus, popovers and selectors"],
  ["03", "Overlay", "elevation-3", "Sticky utilities and compact drawers"],
  ["04", "Modal", "elevation-4", "Modal panels and full drawers"],
];

export function ElevationSystemPage({ navigate }) {
  return <DesignSystemLayout
    active="/design-system/elevation"
    title="Shadow & elevation"
    description="Soft, warm depth that supports hierarchy without making the interface glossy."
    navigate={navigate}
  >
    <section className="system-board elevation-board">
      <header className="system-board__header"><div><p>Five levels</p><h2>Quiet depth</h2></div><p>Elevation is functional. Use borders first; add shadow only when an element physically overlaps another surface.</p></header>
      <div className="elevation-grid">
        {elevations.map(([number, name, token, use]) => <article key={token} className={`elevation-card elevation-card--${number}`}>
          <span>{number}</span><div><h3>{name}</h3><p>{use}</p><code>--{token}</code></div>
        </article>)}
      </div>
    </section>
    <section className="system-board elevation-rules">
      <div><span>DO</span><h3>Keep edges crisp</h3><p>Use one-pixel neutral borders and low-opacity, warm-black shadows.</p></div>
      <div><span>Avoid</span><h3>Decorative depth</h3><p>No coloured glows, heavy blur, glass effects or stacked card shadows.</p></div>
      <div><span>Motion</span><h3>Lift with restraint</h3><p>Interactive surfaces may move up by 1 to 2px using the shared easing token.</p></div>
    </section>
  </DesignSystemLayout>;
}
