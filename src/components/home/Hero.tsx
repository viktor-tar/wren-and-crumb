import HeroFilm from '@/features/home/HeroFilm';
import OpenNow from '@/features/home/OpenNow';
import { CAFE } from '@/lib/site';
import { BtnArrow } from '../site/icons';

export default function Hero() {
  return (
    <section className="hero" data-header-over aria-labelledby="hero-title">
      <div className="hero__stage">
        {/* the film's own first frame, so the still and the film line up exactly when the film takes over */}
        <img
          className="hero__poster"
          src="/film/wc-film-001.webp"
          srcSet="/film/small/wc-film-001.webp 960w, /film/wc-film-001.webp 1600w"
          sizes="100vw"
          alt="The Wren & Crumb shopfront on Fossgate in the evening, its windows lit"
          fetchPriority="high"
        />
        <HeroFilm />
        <div className="hero__scrim" />
        <div className="hero__body">
          <div className="wrap hero__grid">
            <div>
              <h1 id="hero-title" className="display hero__title">
                Where every crumb is baked with care.
              </h1>
              <p className="hero__lead">
                Tucked away on one of York’s oldest streets, our little bakery café wakes each morning to the
                scent of warm butter, fresh coffee and cakes still cooling from the oven. Linger over a slice,
                take a treat home, or let us bake the centrepiece of your next celebration.
              </p>
              <div className="hero__actions">
                <a className="btn btn--cream" href="#order">
                  Order a cake
                  <BtnArrow />
                </a>
                <a className="link" href="/menu">
                  See the menu
                </a>
              </div>
            </div>
            <dl className="hero__info">
              <div>
                <dt>Today</dt>
                <dd>
                  <OpenNow fallback="Open from 08:00" />
                </dd>
              </div>
              <div>
                <dt>Find us</dt>
                <dd>
                  {CAFE.street}, {CAFE.town} {CAFE.postcode}
                </dd>
              </div>
              <div>
                <dt>Tables</dt>
                <dd>Walk-ins always welcome</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="hero__progress" aria-hidden="true" />
      </div>
    </section>
  );
}
