import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { BtnArrow } from '@/components/site/icons';
import { CAFE, OG_BASE, SITE_URL } from '@/lib/site';
import '@/styles/pages.css';

const title = 'Our story | Wren & Crumb, Fossgate, York';
const description =
  'The story of Wren & Crumb, from a Saturday cake stall on Shambles Market to a much-loved bakery café on Fossgate, York. Meet our team and plan your visit.';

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
    text: 'Founded the market stall in 2015, and can still be found behind the counter most days.',
    img: 'staff-counter',
    pos: '48% 30%',
  },
  {
    name: 'Ellie',
    role: 'Cake decorator',
    text: 'Our cake artist, who pipes every name and flourish by hand.',
    img: 'staff-decorator',
    pos: '62% 30%',
  },
  {
    name: 'Priya',
    role: 'Pastry chef',
    text: 'Folds the croissant dough a day ahead, for the flakiest, most buttery layers.',
    img: 'staff-pastry',
    pos: '42% 30%',
  },
  {
    name: 'Tom',
    role: 'Barista',
    text: 'Has the grinder perfectly dialled in long before the doors open.',
    img: 'staff-barista',
    pos: '38% 30%',
  },
  {
    name: 'George',
    role: 'Saturdays',
    text: 'Clara’s dad and our Saturday stalwart, who checks every order twice.',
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
                Wren &amp; Crumb is a small, family-run bakery café in the heart of York. Each morning our
                kitchen downstairs fills with fresh bakes, served upstairs by the slice, by the box, or as a
                cake for your celebration.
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
                  Clara baked her very first cakes for the market at her own kitchen table, three or four at a
                  time on a Friday night. Each Saturday she sold them by the slice from a humble trestle
                  table, and more often than not the last crumb was gone by noon.
                </p>
                <p>
                  Three years on, she had loyal regulars, a growing list of birthday orders and not a single
                  cupboard left for the tins. It was time for a shop of her own.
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
                  In the autumn of 2018 we found our home: a narrow Georgian shop a few doors from Foss
                  Bridge. It had once been a haberdasher’s, and its wall of little wooden drawers still stands
                  behind the counter, now filled with sprinkles, birthday candles and cake boxes.
                </p>
                <p>
                  Downstairs is the bakery, where the ovens are lit before dawn and everything on the counter
                  is baked fresh that very morning.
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
                  The very week we got the keys, a pair of wrens built their nest in the ivy by the back door.
                  They’ve returned every spring since, so the name chose itself, and a little brown wren is
                  now stitched onto every apron.
                </p>
                <p>
                  In summer the courtyard opens its gate, and you’re welcome to enjoy your coffee in their
                  company.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="values" aria-labelledby="values-title">
          <div className="wrap">
            <h2 id="values-title" className="display h2" data-reveal>
              Our baking promise
            </h2>
            <ul className="values__list" data-reveal="stagger">
              <li>
                <h3>Baked fresh, every morning</h3>
                <p>
                  Nothing is bought in and nothing is saved for tomorrow. Whatever remains at the close of day
                  is shared with a local food charity a few streets away.
                </p>
              </li>
              <li>
                <h3>Made from scratch</h3>
                <p>
                  Our jams, granola, lemon curd and rough puff pastry are all made by hand, and our sourdough
                  starter is even older than the shop.
                </p>
              </li>
              <li>
                <h3>The best of Yorkshire</h3>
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
                The faces behind the counter
              </h2>
              <p>We’re a small team, so it won’t be long before you’re greeted like an old friend.</p>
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
                    Fossgate runs from Pavement down to Foss Bridge, and you’ll find us just a few doors from
                    the bridge: a ten-minute stroll from York Minster, and twenty from the station.
                  </dd>
                </div>
                <div>
                  <dt>By car</dt>
                  <dd>
                    The nearest car park is Foss Bank, about ten minutes on foot. On busy days, Park &amp;
                    Ride into the city centre is the easiest way in.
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
