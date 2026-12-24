const sections = [
  ["Colour", "/design-system/colors"],
  ["Typography", "/design-system/typography"],
  ["Elevation", "/design-system/elevation"],
  ["Icons", "/design-system/icons"],
  ["Components", "/design-system/components"],
];

export function DesignSystemLayout({ active, title, description, navigate, children }) {
  return <main className="design-system-page">
    <header className="design-system-header">
      <button className="design-system-brand" onClick={() => navigate("/")} aria-label="Return to The Sacred storefront">
        <span>THE</span>
        <strong>SACRED</strong>
      </button>
      <nav aria-label="Design system sections">
        {sections.map(([label, path]) => <button
          key={path}
          className={active === path ? "is-active" : ""}
          aria-current={active === path ? "page" : undefined}
          onClick={() => navigate(path)}
        >{label}</button>)}
      </nav>
      <button className="design-system-store-link" onClick={() => navigate("/")}>Storefront <span aria-hidden="true">↗</span></button>
    </header>

    <section className="design-system-intro">
      <div>
        <p>The Sacred · Design system</p>
        <h1>{title}</h1>
      </div>
      <div className="design-system-intro__note">
        <p>{description}</p>
        <span>Version 0.1 · Shopify-ready foundation</span>
      </div>
    </section>

    {children}
  </main>;
}
