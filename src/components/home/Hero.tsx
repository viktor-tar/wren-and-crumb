import HeroFilm from '@/features/home/HeroFilm';
import OpenNow from '@/features/home/OpenNow';
import { CAFE } from '@/lib/site';
import { BtnArrow } from '../site/icons';

export default function Hero() {
  return (
    <section className="hero" data-header-over aria-labelledby="hero-title">
      <div className="hero__stage">
        <img
          className="hero__poster"
          src="/images/shopfront-dusk.webp"
          srcSet="/images/shopfront-dusk-800.webp 800w, /images/shopfront-dusk-1400.webp 1400w, /images/shopfront-dusk.webp 2400w"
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
                Homemade cakes, fresh bakes and good coffee.
              </h1>
              <p className="hero__lead">
                A bakery café on Fossgate in York. Everything on our counter is baked here the same morning.
                Sit in with a slice, take a box home, or order a whole cake for your celebration.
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
                <dd>No booking needed</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="hero__progress" aria-hidden="true" />
      </div>
    </section>
  );
}
