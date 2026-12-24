export function PolicyPage({ type = "privacy", navigate }) {
  const isPrivacy = type === "privacy";
  return <main className="policy-page">
    <button className="policy-page__back" onClick={() => navigate("/")}>← Back to The Sacred</button>
    <p>The Sacred · Legal</p>
    <h1>{isPrivacy ? "Privacy policy" : "Terms & conditions"}</h1>
    <p className="policy-page__updated">Last updated 21 October 2026</p>
    {isPrivacy ? <>
      <section><h2>What we collect</h2><p>We collect the information you choose to provide when you join the community, place an order, contact us or sign in. This can include your name, contact details, delivery information and order history.</p></section>
      <section><h2>How we use it</h2><p>We use your information to provide the storefront experience, fulfil requests, support your account and send updates you have asked to receive. We do not sell personal information.</p></section>
      <section><h2>Your choices</h2><p>You may ask to access, correct or delete your information, or unsubscribe from marketing at any time. Contact us through the Help links in the footer.</p></section>
    </> : <>
      <section><h2>Using this storefront</h2><p>Product information, availability and delivery estimates may change. Orders are only confirmed after checkout and payment are complete.</p></section>
      <section><h2>Returns and support</h2><p>Returns must follow the policy shown at purchase. Contact us if an item arrives damaged or does not match your order.</p></section>
      <section><h2>Prototype notice</h2><p>This experience is currently a prototype. Voting, account access and checkout are simulated until the production services are connected.</p></section>
    </>}
  </main>;
}
