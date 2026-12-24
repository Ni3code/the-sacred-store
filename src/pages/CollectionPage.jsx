import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { collectionViews, productsForCollection } from "../data/catalog";
import { Drawer, Icon } from "../design-system/primitives";
import { ProductCard } from "../components/commerce/ProductCard";

const filterSections = ["Category", "Colour", "Size", "Story", "Availability"];
const createEmptyFilters = () => Object.fromEntries(filterSections.map((section) => [section, []]));
const copyFilters = (filters) => Object.fromEntries(filterSections.map((section) => [section, [...filters[section]]]));

const matchesFilters = (product, selections) =>
  (!selections.Category.length || selections.Category.includes(product.category)) &&
  (!selections.Colour.length || product.variants.some((variant) => selections.Colour.includes(variant.name))) &&
  (!selections.Size.length || product.availableSizes.some((size) => selections.Size.includes(size))) &&
  (!selections.Story.length || selections.Story.includes(product.story)) &&
  (!selections.Availability.length || selections.Availability.includes(product.availability));

const sortProducts = (items, sort) => {
  if (sort === "Newest") return [...items].reverse();
  if (sort === "Price, low to high") return [...items].sort((a, b) => a.price - b.price);
  if (sort === "Price, high to low") return [...items].sort((a, b) => b.price - a.price);
  return items;
};

export function CollectionPage({ navigate, addToCart, savedIds, toggleSaved, collectionKey = "all", as: Container = "main" }) {
  const view = collectionViews[collectionKey] || collectionViews.all;
  const products = useMemo(() => productsForCollection(collectionKey), [collectionKey]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState("Featured");
  const [openSections, setOpenSections] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState(createEmptyFilters);
  const [draftFilters, setDraftFilters] = useState(createEmptyFilters);
  const [toolbarStuck, setToolbarStuck] = useState(false);
  const toolbarRef = useRef(null);

  const filterOptions = useMemo(() => ({
    Category: [...new Set(products.map((product) => product.category))],
    Colour: [...new Set(products.flatMap((product) => product.variants.map((variant) => variant.name)))],
    Size: [...new Set(products.flatMap((product) => product.availableSizes))],
    Story: [...new Set(products.map((product) => product.story))],
    Availability: [...new Set(products.map((product) => product.availability))],
  }), [products]);

  const visibleProducts = useMemo(
    () => sortProducts(products.filter((product) => matchesFilters(product, appliedFilters)), sort),
    [products, appliedFilters, sort],
  );
  const draftResultCount = useMemo(
    () => products.filter((product) => matchesFilters(product, draftFilters)).length,
    [products, draftFilters],
  );
  const activeFilterCount = filterSections.reduce((total, section) => total + appliedFilters[section].length, 0);

  useEffect(() => {
    const updateToolbarState = () => {
      const headerHeight = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 56;
      setToolbarStuck((toolbarRef.current?.getBoundingClientRect().top ?? headerHeight + 1) <= headerHeight + 0.5);
    };
    updateToolbarState();
    window.addEventListener("scroll", updateToolbarState, { passive: true });
    window.addEventListener("resize", updateToolbarState);
    return () => {
      window.removeEventListener("scroll", updateToolbarState);
      window.removeEventListener("resize", updateToolbarState);
    };
  }, []);

  const openFilters = () => {
    setDraftFilters(copyFilters(appliedFilters));
    setFiltersOpen(true);
  };

  const toggleSection = (section) => {
    setOpenSections((current) => current.includes(section)
      ? current.filter((item) => item !== section)
      : [...current, section]);
  };

  const toggleOption = (section, option) => {
    setDraftFilters((current) => ({
      ...current,
      [section]: current[section].includes(option)
        ? current[section].filter((item) => item !== option)
        : [...current[section], option],
    }));
  };

  const clearDraftFilters = () => {
    setDraftFilters(createEmptyFilters());
  };

  const resetAppliedFilters = () => {
    setDraftFilters(createEmptyFilters());
    setAppliedFilters(createEmptyFilters());
  };

  const applyFilters = () => {
    setAppliedFilters(copyFilters(draftFilters));
    setFiltersOpen(false);
  };

  return <Container className="collection-page">
    <div className="breadcrumbs"><button onClick={() => navigate("/")}>Home</button><span>·</span><span aria-current="page">{view.title}</span></div>
    <section className="collection-intro">
      <div className="collection-intro__copy"><h1>{view.title}</h1><p>{view.description}</p></div>
    </section>
    <div ref={toolbarRef} className={`collection-toolbar ${toolbarStuck ? "collection-toolbar--stuck" : ""}`}>
      <div className="collection-toolbar__primary">
        <span className="collection-toolbar__count">{visibleProducts.length} Products</span>
      </div>
      <button className="filter-button" onClick={openFilters} aria-label={`Filter and sort products${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}>
        <Plus size={15}/><span>Filter & Sort</span>{activeFilterCount > 0 && <span className="filter-button__count">{activeFilterCount}</span>}
      </button>
    </div>
    {visibleProducts.length > 0 ? <section className="product-grid product-grid--4">
      {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onNavigate={navigate} onQuickAdd={addToCart} saved={savedIds.includes(product.id)} onToggleSaved={toggleSaved}/>)}
    </section> : <section className="collection-empty" role="status">
      <h2>{products.length === 0 && collectionKey === "kids" ? "A little something is on its way." : "No products match these filters."}</h2>
      {products.length === 0 && collectionKey === "kids" ? <><p>Our kids' collection is coming soon.</p><button type="button" onClick={() => navigate("/pages/community")}>Join the community for updates</button></> : <button type="button" onClick={resetAppliedFilters}>Clear filters</button>}
    </section>}
    <Drawer open={filtersOpen} title="Filter & Sort" onClose={() => setFiltersOpen(false)}>
      <div className="filter-panel">
        <label className="filter-sort">Sort by
          <span className="filter-sort__control"><select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option>Featured</option><option>Newest</option><option>Price, low to high</option><option>Price, high to low</option>
          </select><ChevronDown size={16} aria-hidden="true"/></span>
        </label>
        <div className="filter-sections">
          {filterSections.map((section) => {
            const expanded = openSections.includes(section);
            return <section className={`filter-section ${expanded ? "is-open" : ""}`} key={section}>
              <button type="button" className="filter-section__trigger" onClick={() => toggleSection(section)} aria-expanded={expanded} aria-controls={`filter-${section.toLowerCase()}`}>
                <span>{section}</span>
                {draftFilters[section].length > 0 && <small>{draftFilters[section].length} selected</small>}
                <Icon name={expanded ? "minus" : "plus"} size={15}/>
              </button>
              {expanded && <div className="filter-section__options" id={`filter-${section.toLowerCase()}`}>
                {filterOptions[section].map((option) => <label className="filter-option" key={option}>
                  <input type="checkbox" checked={draftFilters[section].includes(option)} onChange={() => toggleOption(section, option)}/>
                  <span>{option}</span>
                </label>)}
              </div>}
            </section>;
          })}
        </div>
        <div className="filter-panel__actions">
          <button type="button" className="filter-clear" onClick={clearDraftFilters} disabled={!filterSections.some((section) => draftFilters[section].length)}>Clear all</button>
          <button type="button" className="block-button" onClick={applyFilters}>Show {draftResultCount} Products<Icon name="arrow" size={15}/></button>
        </div>
      </div>
    </Drawer>
  </Container>;
}
