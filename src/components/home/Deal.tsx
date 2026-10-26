export default function Deal() {
  return (
    <section className="deal" aria-labelledby="deal-title">
      <div className="wrap deal__grid">
        <div data-reveal>
          <h2 id="deal-title" className="display deal__title">
            Pastry and a coffee for £5.50
          </h2>
          <p>
            Every morning until 11:30. Any pastry from the counter with a flat white, latte, cappuccino or pot
            of tea. To eat in or take away.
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
