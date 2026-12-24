import { PillButton } from "../design-system/primitives";

export function MissionPage({ navigate }) {
  return <main className="mission-page">
    <section className="mission-hero"><img src="/assets/editorial/folding-story.png" alt="The Sacred craft"/><div><p>Our approach</p><h1>The things we wear can carry more.</h1></div></section>
    <section className="mission-intro"><p>The Sacred is a story-led clothing studio</p><h2>We begin with the most familiar garment, the T-shirt, and use it as a quiet canvas for stories about origin, attention, nature and change.</h2></section>
    <section className="principles"><article><span>01</span><h3>Story first</h3><p>Every edition begins with an idea worth returning to, then finds its form in words, colour and material.</p></article><article><span>02</span><h3>Fewer, better</h3><p>We work in considered chapters and durable weights, resisting endless novelty in favour of pieces that stay.</p></article><article><span>03</span><h3>Made close</h3><p>Our first collection is developed and made in India with long-staple cotton and carefully chosen partners.</p></article></section>
    <section className="mission-cta"><p>Begin with Chapter One</p><h2>The Origin</h2><PillButton onClick={() => navigate("/collections/all")}>Explore the collection</PillButton></section>
  </main>;
}

