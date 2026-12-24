import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { categoryCards, products } from "../data/catalog";
import { Icon, PillButton } from "../design-system/primitives";
import { CollectionPage } from "./CollectionPage";
import { ProductCard, ProductCardLayout } from "../components/commerce/ProductCard";

const SHOW_COMMUNITY_VOTE = false;

const designVoteChoices = [
  { id: "threshold", name: "The Threshold", image: "/assets/the-sacred/washed-black-tee.jpg", baseVotes: 843 },
  { id: "return", name: "The Return", image: "/assets/the-sacred/ivory-tee.jpg", baseVotes: 678 },
  { id: "crossing", name: "The Crossing", image: "/assets/the-sacred/grey-story-tee.jpg", baseVotes: 596 },
  { id: "common-ground", name: "Common Ground", image: products.find(product => product.id === "earth").image, baseVotes: 0 },
];

function readSavedVote() {
  try { const saved = window.localStorage.getItem("the-sacred-community-vote"); return designVoteChoices.some(choice => choice.id === saved) ? saved : null; }
  catch { return null; }
}

const storyBanners = [
  { eyebrow: "Chapter 01 · The Origin", title: "A T-shirt can hold a whole story.", body: "The first chapter begins with two everyday forms, made to carry meaning well beyond a season.", cta: "Read the story", image: "/assets/editorial/hero.png", path: "/pages/mission" },
  { eyebrow: "The Making · 01", title: "From fibre to feeling.", body: "A closer look at the material, weight and finishing decisions behind The Sacred’s first edition.", cta: "Discover the craft", image: "/assets/the-sacred/story-fold.jpg", path: "/pages/mission" },
  { eyebrow: "The First Edition", title: "Two tones. One beginning.", body: "The foundational black and ivory T-shirts that opened the story of The Sacred.", cta: "Shop the edition", image: "/assets/the-sacred/tee-duo.jpg", path: "/collections/all" },
];

const heroSlides = [
  { eyebrow: "Chapter 01 · The Origin", title: "Stories made to be worn.", image: "/assets/pangaia/hero.jpg", alt: "The Sacred collection campaign", primary: "Shop T-shirts", primaryPath: "/collections/all", secondary: "Read the story", secondaryPath: "/pages/mission" },
  { eyebrow: "The First Edition", title: "A T-shirt can hold a whole story.", image: "/assets/editorial/hero.png", alt: "Two models wearing The Sacred first edition T-shirts", primary: "Shop the edition", primaryPath: "/collections/all", secondary: "Discover the chapter", secondaryPath: "/pages/mission" },
  { eyebrow: "The Making · 01", title: "From fibre to feeling.", image: "/assets/the-sacred/story-fold.jpg", alt: "The Sacred T-shirt making story", primary: "Discover the craft", primaryPath: "/pages/mission", secondary: "Shop T-shirts", secondaryPath: "/collections/all" },
];

function HeroCarousel({ navigate }) {
  const [activeHero, setActiveHero] = useState(0);
  const slide = heroSlides[activeHero];
  const move = (direction) => setActiveHero((current) => (current + direction + heroSlides.length) % heroSlides.length);

  return <section className="hero" aria-label="Featured stories" aria-roledescription="carousel">
    <img key={slide.image} className="hero__image" src={slide.image} alt={slide.alt}/>
    <div className="hero__copy"><p>{slide.eyebrow}</p><h1>{slide.title}</h1><div><PillButton variant="outline" onClick={() => navigate(slide.primaryPath)}>{slide.primary}</PillButton><PillButton variant="outline" onClick={() => navigate(slide.secondaryPath)}>{slide.secondary}</PillButton></div></div>
    <div className="hero__controls">
      <span aria-hidden="true">{String(activeHero + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}</span>
      <button onClick={() => move(-1)} aria-label="Previous hero image"><ArrowLeft size={17}/></button>
      <button onClick={() => move(1)} aria-label="Next hero image"><ArrowRight size={17}/></button>
    </div>
    <p className="sr-only" aria-live="polite">Slide {activeHero + 1} of {heroSlides.length}: {slide.title}</p>
  </section>;
}

function DesignVoteSection({ isCommunityMember, navigate }) {
  const [vote, setVote] = useState(readSavedVote);
  const submittedVote = useRef(vote);

  useEffect(() => {
    const syncVote = (event) => {
      if (event.key !== "the-sacred-community-vote") return;
      const saved = readSavedVote();
      if (saved) { submittedVote.current = saved; setVote(saved); }
    };
    window.addEventListener("storage", syncVote);
    return () => window.removeEventListener("storage", syncVote);
  }, []);
  const [joinPrompt, setJoinPrompt] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const joinButtonRef = useRef(null);

  useEffect(() => {
    if (joinPrompt) joinButtonRef.current?.focus();
    if (!joinPrompt) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") setJoinPrompt(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [joinPrompt]);

  useEffect(() => {
    if (!confirmation) return undefined;
    const timer = window.setTimeout(() => setConfirmation(null), 2800);
    return () => window.clearTimeout(timer);
  }, [confirmation]);

  const recordVote = (choiceId) => {
    const existing = submittedVote.current || readSavedVote();
    if (existing) { setVote(existing); submittedVote.current = existing; return; }
    if (!isCommunityMember) {
      setJoinPrompt(true);
      return;
    }
    submittedVote.current = choiceId;
    setVote(choiceId);
    setConfirmation(choiceId);
    try { window.localStorage.setItem("the-sacred-community-vote", choiceId); }
    catch { /* The selection still works for this visit. */ }
  };
  const totalVotes = designVoteChoices.reduce((sum, choice) => sum + choice.baseVotes, 0) + (vote ? 1 : 0);
  return <section className="design-vote" id="community-vote" aria-labelledby="design-vote-title">
    <div className="design-vote__copy">
      <div className="design-vote__intro"><h2 id="design-vote-title">You choose what we make next.</h2></div>
      <div className="design-vote__summary">
        <div className="design-vote__meta" aria-live="polite"><strong>Closes 31 October 2026</strong><span>{totalVotes.toLocaleString()} votes cast</span></div>
      </div>
    </div>
    <div className="product-grid product-grid--4 design-vote__choices">{designVoteChoices.map((choice) => {
      const choiceVotes = choice.baseVotes + (vote === choice.id ? 1 : 0);
      const selected = vote === choice.id;
      return <ProductCardLayout key={choice.id} className={`vote-card${selected ? " is-selected" : ""}${confirmation === choice.id ? " is-confirmed" : ""}`}
        media={<img className="vote-card__image" src={choice.image} alt={`${choice.name} T-shirt concept`} loading="lazy"/>}>
        <div className="product-card__heading vote-card__heading"><h4 className="vote-card__name">{choice.name}</h4><span className="vote-card__count">{choiceVotes.toLocaleString()} votes</span></div>
        <button className="vote-card__action" type="button" disabled={Boolean(vote)} onClick={() => recordVote(choice.id)} aria-pressed={selected} aria-label={selected ? `Vote captured for ${choice.name}`  : vote ? `Voting complete. ${choice.name} was not selected` : `Vote for ${choice.name}`}>{selected ? <><Check size={18}/> Vote captured</> : vote ? "Voting complete" : <>Vote <ArrowRight size={16}/></>}</button>
      </ProductCardLayout>;
    })}</div>
    {vote && <p className="design-vote__saved" role="status"><Check size={16} aria-hidden="true"/> Your vote for {designVoteChoices.find(choice => choice.id === vote)?.name} is captured. One vote per person.</p>}
    <div className={`vote-confirmation${confirmation ? " is-visible" : ""}`} role="status" aria-live="polite" aria-atomic="true"><span><Check size={20}/></span><div><strong>Your vote has been captured.</strong><small>Thank you for shaping what The Sacred makes next.</small></div></div>
    {joinPrompt && <div className="vote-join" role="dialog" aria-modal="true" aria-labelledby="vote-join-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setJoinPrompt(false); }}>
      <div className="vote-join__card">
        <button className="vote-join__close" type="button" onClick={() => setJoinPrompt(false)} aria-label="Close join community prompt"><X size={20}/></button>
        <p>Community voting</p><h4 id="vote-join-title">Join The Sacred circle to cast your vote.</h4><span>Members get a voice in what we make next, along with early access to new chapters and designs.</span>
        <button ref={joinButtonRef} className="vote-join__action" type="button" onClick={() => navigate("/pages/community")}>Join community <ArrowRight size={18}/></button>
        <button className="vote-join__later" type="button" onClick={() => setJoinPrompt(false)}>Not now</button>
      </div>
    </div>}
  </section>;
}

function StoryBannerCarousel({ navigate }) {
  const track = useRef(null);
  const [activeStory, setActiveStory] = useState(0);
  const move = (direction) => {
    const next = Math.max(0, Math.min(storyBanners.length - 1, activeStory + direction));
    const card = track.current?.children[next];
    track.current?.scrollTo({ left: card?.offsetLeft || 0, behavior: "smooth" });
    setActiveStory(next);
  };

  return <section className="story-carousel" aria-label="The Sacred stories">
    <div className="story-carousel__track" ref={track} onScroll={(event) => {
      const card = event.currentTarget.firstElementChild;
      if (card) setActiveStory(Math.round(event.currentTarget.scrollLeft / (card.clientWidth + 1)));
    }}>
      {storyBanners.map((story) => <article className="story-slide" key={story.title}>
        <img src={story.image} alt=""/>
        <div className="story-slide__copy"><p>{story.eyebrow}</p><h2>{story.title}</h2><span>{story.body}</span><button onClick={() => navigate(story.path)}>{story.cta}<ArrowRight size={16}/></button></div>
      </article>)}
    </div>
    <div className="story-carousel__controls">
      <button onClick={() => move(-1)} disabled={activeStory === 0} aria-label="Previous story"><ArrowLeft size={17}/></button>
      <button onClick={() => move(1)} disabled={activeStory === storyBanners.length - 1} aria-label="Next story"><ArrowRight size={17}/></button>
    </div>
  </section>;
}

function ProductRail({ eyebrow, title, products: items, navigate, addToCart, savedIds, toggleSaved, expanded = false, flushBottom = false }) {
  return <section className={`product-rail section-pad ${expanded ? "product-rail--expanded" : ""} ${flushBottom ? "product-rail--flush-bottom" : ""}`}>
    <div className="section-heading"><div><p>{eyebrow}</p><h2>{title}</h2></div><button onClick={() => navigate("/collections/all")}>View all <Icon name="arrow" size={15}/></button></div>
    <div className="product-rail__track">{items.map(product => <ProductCard key={product.id} product={product} onNavigate={navigate} onQuickAdd={addToCart} saved={savedIds.includes(product.id)} onToggleSaved={toggleSaved}/>)}</div>
  </section>;
}

function CategoryCarousel({ navigate }) {
  const track = useRef(null);
  const moveNext = () => track.current?.scrollBy({ left: track.current.clientWidth * .72, behavior: "smooth" });
  return <section className="category-section section-pad"><div className="section-heading section-heading--compact"><div><h2>Find your Sacred</h2></div></div><div className="category-carousel"><div className="category-grid" ref={track}>{categoryCards.map(card => <button className={`category-card tone-${card.tone}`} key={card.label} onClick={() => navigate("/collections/all")}><img src={card.image} alt=""/><span>{card.label}</span></button>)}</div><button className="category-next" onClick={moveNext} aria-label="Show more T-shirt categories"><ArrowRight size={18}/></button></div></section>;
}

export function HomePage({ navigate, addToCart, savedIds, toggleSaved, communityMember }) {
  return <main className="home-page">
    <CollectionPage as="section" collectionKey="home" navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>
    <section className="manifesto"><h2>The Sacred is a story-led clothing studio. We create everyday objects that hold meaning, beginning with the T-shirt.</h2></section>
    <CategoryCarousel navigate={navigate}/>
    <ProductRail eyebrow="Chapter 03 · The Archive" title="A story collection" products={products.slice(8,12)} navigate={navigate} addToCart={addToCart} savedIds={savedIds} toggleSaved={toggleSaved}/>
    {SHOW_COMMUNITY_VOTE && <DesignVoteSection isCommunityMember={communityMember} navigate={navigate}/>}
  </main>;
}

