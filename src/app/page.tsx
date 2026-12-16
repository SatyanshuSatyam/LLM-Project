const steps = [
  { number: "01", title: "Describe your workload", detail: "Tell us which models you use and what they do." },
  { number: "02", title: "See the real cost", detail: "Get a clear estimate with every assumption shown." },
  { number: "03", title: "Choose what to change", detail: "Compare practical options before changing your stack." },
];

export default function Home() {
  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Meterwise home"><span className="brand-mark">m</span>meterwise</a>
        <a className="nav-link" href="#how-it-works">How it works <span aria-hidden="true">↗</span></a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> A clearer view of your AI spend</p>
          <h1>Make every<br />model call <span>count.</span></h1>
          <p className="hero-description">Find out what your AI workload costs today, and where you can save without guessing.</p>
          <a className="primary-button" href="#how-it-works">Explore your workload <span aria-hidden="true">→</span></a>
          <p className="privacy-note"><span aria-hidden="true">✳</span> Free to use · No account needed</p>
        </div>

        <aside className="preview-card" aria-label="Example cost report preview">
          <div className="card-heading"><div><p className="card-kicker">YOUR MONTHLY SNAPSHOT</p><h2>A little clarity goes a long way.</h2></div><span className="sparkle" aria-hidden="true">✳</span></div>
          <div className="spend-row"><span>Current estimated spend</span><strong>$2,480<span className="period"> / mo</span></strong></div>
          <div className="spend-row optimized"><span>With a few smart changes</span><strong>$1,760<span className="period"> / mo</span></strong></div>
          <div className="savings-banner"><span><span className="savings-icon" aria-hidden="true">↘</span> Potential monthly savings</span><strong>$720</strong></div>
          <div className="mini-bars" aria-label="Illustrative comparison of current and optimized spend"><div className="bar-label"><span>Today</span><span>Optimized</span></div><div className="bar-track"><span className="bar-current"/><span className="bar-optimized"/></div></div>
          <p className="example-note">Illustrative example · Your numbers will be calculated from your inputs</p>
        </aside>
        <div className="decor decor-one" aria-hidden="true" />
        <div className="decor decor-two" aria-hidden="true" />
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-intro"><p className="eyebrow">A more thoughtful way to optimize</p><h2>Good decisions start<br />with <span>good context.</span></h2></div>
        <div className="steps">{steps.map((step) => <article className="step" key={step.number}><span className="step-number">{step.number}</span><h3>{step.title}</h3><p>{step.detail}</p></article>)}</div>
      </section>
      <footer><a className="brand footer-brand" href="#home"><span className="brand-mark">m</span>meterwise</a><span>Thoughtful tools for a more efficient AI stack.</span></footer>
    </main>
  );
}
