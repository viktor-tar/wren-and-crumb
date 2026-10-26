export default function Deal() {
  return (
    <section className="deal" aria-labelledby="deal-title">
      <div className="wrap deal__grid">
        <div data-reveal>
          <h2 id="deal-title" className="display deal__title">
            A morning ritual for £5.50
          </h2>
          <p>
            Start your day the sweet way. Until 11:30, pair any pastry from the counter with a flat white,
            latte, cappuccino or a pot of tea. Stay a while, or take it with you.
          </p>
        </div>
        <div className="deal__pics" aria-hidden="true" data-reveal="stagger">
          <img
            src="/images/dishes/butter-croissant-400.webp"
            alt=""
            loading="lazy"
            width={210}
            height={210}
          />
          <img src="/images/dishes/flat-white-400.webp" alt="" loading="lazy" width={210} height={210} />
        </div>
      </div>
    </section>
  );
}
