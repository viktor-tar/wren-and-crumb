export default function Welcome() {
  return (
    <section className="welcome" id="welcome" aria-labelledby="welcome-title">
      <div className="wrap welcome__grid">
        <div className="welcome__text" data-reveal="stagger">
          <h2 id="welcome-title" className="display h2">
            Baked downstairs, served upstairs.
          </h2>
          <p className="lead">
            Wren &amp; Crumb started as a Saturday cake stall on Shambles Market. Since 2018 we’ve been baking
            in a Georgian shop on Fossgate, a few doors from Foss Bridge.
          </p>
          <p>
            Our bakers start at five, so by the time we open there are layer cakes on the counter, trays of
            croissants and sausage rolls warm from the oven. We make everything ourselves, from the jam in the
            Victoria sponge to the rough puff on the sausage rolls.
          </p>
          <ul className="welcome__facts" aria-label="Good to know">
            <li>Eat in or take away</li>
            <li>28 seats and a courtyard</li>
            <li>Vegan and gluten-free bakes daily</li>
            <li>Dogs welcome</li>
          </ul>
          <a className="link" href="/about">
            Read our story
          </a>
        </div>
        <div className="welcome__photos" data-reveal>
          <div className="welcome__photo-a" data-parallax>
            <img
              src="/images/hero-counter.webp"
              srcSet="/images/hero-counter-800.webp 800w, /images/hero-counter.webp 1400w"
              sizes="(max-width: 900px) 76vw, 40vw"
              alt="The cake counter in the morning, with cakes under glass domes and croissants on wooden boards"
              loading="lazy"
              style={{ objectPosition: '44% 50%' }}
            />
          </div>
          <div className="welcome__photo-b" data-parallax="slow">
            <img
              src="/images/window-table-800.webp"
              alt="A slice of Victoria sponge and a pot of tea at a window table"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
