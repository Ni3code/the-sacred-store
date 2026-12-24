const categories = ["Story T-shirts", "Graphic T-shirts", "Oversized T-shirts", "Essential T-shirts", "Long sleeves"];

function TeeDrawing({ category }) {
  const long = category === "Long sleeves";
  const oversized = category === "Oversized T-shirts";
  return <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinejoin="round" aria-hidden="true">
    <path d={long ? "M29 17 18 22 8 57 18 60 26 38 25 66 55 66 54 38 62 60 72 57 62 22 51 17" : oversized ? "M28 17 10 25 6 40 21 45 25 37 24 66 56 66 55 37 59 45 74 40 70 25 52 17" : "M29 17 15 23 9 36 21 42 26 33 25 65 55 65 54 33 59 42 71 36 65 23 51 17"}/>
    <path d="M29 17 Q40 23 51 17 Q49 29 40 29 Q31 29 29 17Z M26 62H54"/>
    {category === "Story T-shirts" && <path d="M33 40h14m-14 3h14m-14 3h9"/>}
    {category === "Graphic T-shirts" && <><circle cx="40" cy="44" r="8"/><path d="m34 48 6-12 6 12Z"/></>}
  </svg>;
}

export function CollectionCategories({ available, selected, onSelect }) {
  return <div className="collection-categories" role="group" aria-label="Shop by T-shirt style">
    {categories.map((category) => <button key={category} type="button" aria-pressed={selected.includes(category)} disabled={!available.includes(category)} onClick={() => onSelect(category)}>
      <span className="collection-categories__image"><TeeDrawing category={category}/></span>
      <span>{category}</span>
    </button>)}
  </div>;
}
