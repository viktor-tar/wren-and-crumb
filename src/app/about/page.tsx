import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { BtnArrow } from '@/components/site/icons';
import { CAFE, OG_BASE, SITE_URL } from '@/lib/site';
import '@/styles/pages.css';

const title = 'Our story | Wren & Crumb, Fossgate, York';
const description =
  'How a Saturday cake stall on Shambles Market became Wren & Crumb, a bakery café on Fossgate in York. Meet the team and find out how to get here.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  ...(SITE_URL ? { alternates: { canonical: '/about' } } : {}),
  openGraph: { ...OG_BASE, title, description, ...(SITE_URL ? { url: '/about' } : {}) },
  twitter: { card: 'summary_large_image', title, description },
};

const TEAM = [
  {
    name: 'Clara',
    role: 'Owner',
    text: 'Started the market stall in 2015 and still runs the counter most days.',
    img: 'staff-counter',
    pos: '48% 30%',
  },
  {
    name: 'Ellie',
    role: 'Cake decorator',
    text: 'Pipes every name on every celebration cake.',
    img: 'staff-decorator',
    pos: '62% 30%',
  },
  {
    name: 'Priya',
    role: 'Pastry chef',
    text: 'Folds the croissant dough a day ahead, so it’s ready at five.',
    img: 'staff-pastry',
    pos: '42% 30%',
  },
  {
    name: 'Tom',
    role: 'Barista',
    text: 'Has the grinder dialled in by quarter to eight.',
    img: 'staff-barista',
    pos: '38% 30%',
  },
  {
    name: 'George',
    role: 'Saturdays',
    text: 'Clara’s dad. Hands over the cake boxes and checks every order twice.',
    img: 'staff-weekend',
    pos: '58% 30%',
  },
];

export default function AboutPage() {
  return (
    <>
      <a href="#story" className="skip-link">
        Skip to the story
      </a>
      <Header current="about" />
      <main id="top">
        <section className="page-hero">
          <div className="wrap page-hero__grid">
            <div>
              <h1 className="display page-hero__title">From a market stall to Fossgate</h1>
              <p className="lead">
                Wren &amp; Crumb is a small bakery café in the middle of York. We bake everything downstairs
                each morning and serve it upstairs, by the slice, by the box or as a whole cake.
              </p>
            </div>
            <figure className="arch page-hero__fig">
              <img
                src="/images/window-table.webp"
                srcSet="/images/window-table-800.webp 800w, /images/window-table.webp 1400w"
                sizes="(max-width: 860px) 100vw, 42vw"
                alt="A slice of Victoria sponge and a pot of tea at the window table"
                style={{ objectPosition: '62% 50%' }}
              />
            </figure>
          </div>
        </section>

        <section className="story" id="story" aria-label="Our story">
          <div className="wrap">
            <div className="story__row">
              <figure className="story__fig" data-reveal="photo">
                <img
                  src="/images/market-stall.webp"
                  srcSet="/images/market-stall-800.webp 800w, /images/market-stall.webp 1400w"
                  sizes="(max-width: 860px) 100vw, 45vw"
                  alt="A homemade cake stall at a covered market, with a small queue of customers"
                  loading="lazy"
                />
              </figure>
              <div className="story__text" data-reveal="stagger">
                <p className="story__year">2015</p>
                <h2 className="display story__title">A trestle table on Shambles Market</h2>
                <p>
                  Clara baked her first cakes for the market at her kitchen table, three or four of them on a
                  Friday night. Every Saturday she sold them by the slice from a trestle table, and most weeks
                  the queue had finished them by noon.
                </p>
                <p>
                  Three years later she had regulars, a list of birthday cake orders and nowhere left to put
                  the tins. It was time for a shop.
                </p>
              </div>
            </div>
            <div className="story__row story__row--flip">
              <figure className="story__fig arch" data-reveal="photo">
                <img
                  src="/images/hero-counter.webp"
                  srcSet="/images/hero-counter-800.webp 800w, /images/hero-counter.webp 1400w"
                  sizes="(max-width: 860px) 100vw, 45vw"
                  alt="The counter, with the old haberdasher’s drawers behind it"
                  loading="lazy"
                  style={{ objectPosition: '50% 50%' }}
                />
              </figure>
              <div className="story__text" data-reveal="stagger">
                <p className="story__year">2018</p>
                <h2 className="display story__title">A haberdasher’s shop on Fossgate</h2>
                <p>
                  In the autumn of 2018 we took on a narrow Georgian shop a few doors from Foss Bridge. It had
                  been a haberdasher’s, and the wall of small wooden drawers behind the counter is still
                  there. Today it holds the sprinkles, the birthday candles and the cake boxes.
                </p>
                <p>
                  The bakery is downstairs. The ovens go on at five, and everything on the counter is baked
                  the same morning.
                </p>
              </div>
            </div>
            <div className="story__row">
              <figure className="story__fig" data-reveal="photo">
                <img
                  src="/images/wren-in-ivy.webp"
                  srcSet="/images/wren-in-ivy-800.webp 800w, /images/wren-in-ivy.webp 1400w"
                  sizes="(max-width: 860px) 100vw, 45vw"
                  alt="A wren perched in the ivy beside the back door"
                  loading="lazy"
                  style={{ objectPosition: '35% 55%' }}
                />
              </figure>
              <div className="story__text" data-reveal="stagger">
                <p className="story__year">The name</p>
                <h2 className="display story__title">The wrens came with the building</h2>
                <p>
                  The week we got the keys, a pair of wrens nested in the ivy by the back door. They’ve come
                  back every spring since, so the shop became Wren &amp; Crumb, and a little brown wren is
                  stitched on every apron.
                </p>
                <p>In summer the courtyard is open, and you can have your coffee out there with them.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="values" aria-labelledby="values-title">
          <div className="wrap">
            <h2 id="values-title" className="display h2" data-reveal>
              How we bake
            </h2>
            <ul className="values__list" data-reveal="stagger">
              <li>
                <h3>Baked here, every morning</h3>
                <p>
                  Nothing is bought in and nothing is kept for tomorrow. Whatever is left at the end of the
                  day goes to a food charity a few streets away.
                </p>
              </li>
              <li>
                <h3>Made from scratch</h3>
                <p>
                  We make our own jam, granola, lemon curd and rough puff pastry, and the sourdough starter is
                  older than the shop.
                </p>
              </li>
              <li>
                <h3>Yorkshire where we can</h3>
                <p>
                  Flour milled in North Yorkshire, free-range eggs from a farm near Malton, and milk and cream
                  from the Dales.
                </p>
              </li>
            </ul>
          </div>
        </section>

        <section className="team" aria-labelledby="team-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <h2 id="team-title" className="display h2">
                Who you’ll meet
              </h2>
              <p>The shop is small enough that you’ll see the same faces every time you come in.</p>
            </div>
            <ul className="team__grid" data-reveal="stagger">
              {TEAM.map((t) => (
                <li key={t.name}>
                  <div className="team__img">
                    <img
                      src={`/images/staff/${t.img}-600.webp`}
                      alt={`${t.name}, ${t.role.toLowerCase()} at Wren & Crumb`}
                      loading="lazy"
                      style={{ objectPosition: t.pos }}
                    />
                  </div>
                  <h3 className="team__name">{t.name}</h3>
                  <p className="team__role">{t.role}</p>
                  <p className="team__text">{t.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="find-us" id="visit" aria-labelledby="findus-title">
          <div className="wrap find-us__grid" data-reveal="stagger">
            <div>
              <h2 id="findus-title" className="display h2">
                How to find us
              </h2>
              <address>
                Wren &amp; Crumb
                <br />
                {CAFE.street}, {CAFE.town} {CAFE.postcode}
              </address>
              <dl className="find-us__ways">
                <div>
                  <dt>On foot</dt>
                  <dd>
                    Fossgate runs from Pavement down to Foss Bridge. We’re a few doors from the bridge, about
                    ten minutes from York Minster and twenty from the station.
                  </dd>
                </div>
                <div>
                  <dt>By car</dt>
                  <dd>
                    The nearest car park is Foss Bank, about ten minutes’ walk away. On busy days, Park &amp;
                    Ride into the city centre is easier.
                  </dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>Step-free entrance, a ground-floor toilet and room for a pushchair or wheelchair.</dd>
                </div>
              </dl>
              <div className="find-us__contact">
                <a href={CAFE.phoneHref}>{CAFE.phone}</a>
                <a href={'mailto:' + CAFE.email}>{CAFE.email}</a>
              </div>
              <a className="btn btn--cream" href={CAFE.directions} rel="noopener">
                Get directions
                <BtnArrow />
              </a>
            </div>
            <div className="map">
              <iframe
                title="Map of Fossgate, York"
                src={CAFE.map}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
