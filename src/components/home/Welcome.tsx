export default function Welcome() {
  return (
    <section className="welcome" id="welcome" aria-labelledby="welcome-title">
      <div className="wrap welcome__grid">
        <div className="welcome__text" data-reveal="stagger">
          <h2 id="welcome-title" className="display h2">
            Baked from scratch, served with heart.
          </h2>
          <p className="lead">
            What began as a humble Saturday stall on Shambles Market has grown into a much-loved corner of
            Fossgate. Since 2018, a Georgian shopfront a few doors from Foss Bridge has been home to Wren
            &amp; Crumb.
          </p>
          <p>
            Long before the city stirs, our ovens are warm and our bakers are hard at work. Layer cakes are
            filled and finished by hand, croissants are rolled and proved with patience, and every jam, curd
            and crumb is made in our own kitchen. Nothing comes from a packet, and nothing is ever rushed.
          </p>
          <ul className="welcome__facts" aria-label="Good to know">
            <li>Eat in or take away</li>
            <li>28 seats &amp; a sunny courtyard</li>
            <li>Vegan and gluten-free treats daily</li>
            <li>Four-legged friends welcome</li>
          </ul>
          <a className="link" href="/about">
            Discover our story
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
