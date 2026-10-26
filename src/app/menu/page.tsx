import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { BtnArrow } from '@/components/site/icons';
import MenuTabs from '@/features/menu/MenuTabs';
import { categories, dishesIn } from '@/data/menu';
import { OG_BASE, SITE_URL } from '@/lib/site';
import '@/styles/pages.css';

const title = 'Menu | Wren & Crumb, bakery café in York';
const description =
  'Explore the Wren & Crumb menu: cakes by the slice, traybakes, pastries, breakfast, lunch, coffee and tea, all baked from scratch on Fossgate, York.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  ...(SITE_URL ? { alternates: { canonical: '/menu' } } : {}),
  openGraph: { ...OG_BASE, title, description, ...(SITE_URL ? { url: '/menu' } : {}) },
  twitter: { card: 'summary_large_image', title, description },
};

export default function MenuPage() {
  const sections = categories.map((c) => ({ ...c, dishes: dishesIn(c.id) })).filter((c) => c.dishes.length);
  return (
    <>
      <a href="#menu-list" className="skip-link">
        Skip to the menu
      </a>
      <Header current="menu" />
      <main id="top">
        <section className="page-hero">
          <div className="wrap page-hero__grid">
            <div>
              <h1 className="display page-hero__title">Our menu</h1>
              <p className="lead">
                From buttery morning pastries to generous slices of layer cake, hearty brunches and seasonal
                lunches, everything is baked and cooked from scratch in our kitchen downstairs. Breakfast
                until 11:30, lunch until 15:00, and coffee and tea all day long.
              </p>
              <div className="page-hero__actions">
                <a className="btn btn--green" href="/#order">
                  Order a whole cake
                  <BtnArrow />
                </a>
                <a className="link" href="/#visit">
                  Opening hours
                </a>
              </div>
            </div>
            <figure className="arch page-hero__fig">
              <img
                src="/images/hero-counter.webp"
                srcSet="/images/hero-counter-800.webp 800w, /images/hero-counter.webp 1400w"
                sizes="(max-width: 860px) 100vw, 42vw"
                alt="The counter at Wren & Crumb with layer cakes under glass domes and croissants on boards"
                style={{ objectPosition: '44% 50%' }}
              />
            </figure>
          </div>
        </section>
        <nav className="menu-tabs" aria-label="Menu sections">
          <div className="menu-tabs__inner">
            {sections.map((c) => (
              <a key={c.id} href={'#' + c.id} className="menu-tabs__tab">
                {c.title}
              </a>
            ))}
          </div>
        </nav>
        <div id="menu-list">
          {sections.map((c) => (
            <section key={c.id} id={c.id} className="menu-section" aria-labelledby={c.id + '-title'}>
              <div className="wrap menu-section__grid">
                <div className="menu-section__head" data-reveal>
                  <h2 id={c.id + '-title'} className="display menu-section__title">
                    {c.title}
                  </h2>
                  {c.note && <p className="menu-section__note">{c.note}</p>}
                </div>
                <ul className="menu-section__list" data-reveal="stagger">
                  {c.dishes.map((d) => (
                    <li key={d.name} className="dish menu-section__item">
                      <img
                        className="menu-section__img"
                        src={d.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={96}
                        height={112}
                      />
                      <div>
                        <div className="dish__top">
                          <h3 className="dish__name">{d.name}</h3>
                          <span className="dish__price">{d.price}</span>
                        </div>
                        <p className="dish__text">{d.description}</p>
                        {d.tag && (
                          <span className={'tag' + (d.tag === 'Our signature' ? ' tag--signature' : '')}>
                            {d.tag}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
        <section className="menu-close" aria-labelledby="mclose-title">
          <div className="wrap">
            <div className="menu-close__grid" data-reveal="stagger">
              <div>
                <h2 id="mclose-title" className="display menu-close__title">
                  Have your cake and eat it too
                </h2>
                <p>
                  Six of our best-loved cakes can be ordered whole, in two sizes, with your message piped on
                  top by hand. Order online with 48 hours’ notice and collect from our counter.
                </p>
              </div>
              <a className="btn btn--cream" href="/#order">
                Order a cake
                <BtnArrow />
              </a>
            </div>
            <p className="menu-close__allergy" data-reveal>
              Our kitchen handles nuts, gluten, eggs, dairy and sesame. Please let us know about any allergies
              when you order, and we’ll gladly help you choose. All prices include VAT.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <MenuTabs />
    </>
  );
}
