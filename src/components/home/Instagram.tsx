import { CAFE, SOCIALS } from '@/lib/site';

const PICS = [
  ['/images/cakes/whole-victoria-sponge-400.webp', 'A whole Victoria sponge on a cake stand'],
  ['/images/dishes/pastry-box-400.webp', 'A box of six pastries'],
  ['/images/dishes/lemon-meringue-tart-400.webp', 'A lemon meringue tart'],
  ['/images/dishes/cappuccino-400.webp', 'A cappuccino'],
  ['/images/dishes/hot-chocolate-400.webp', 'A hot chocolate with marshmallows'],
  ['/images/dishes/basque-cheesecake-400.webp', 'A slice of Basque cheesecake'],
];

export default function Instagram() {
  const insta = SOCIALS[0].href;
  return (
    <section className="insta" aria-labelledby="insta-title">
      <div className="wrap">
        <div className="section-head" data-reveal>
          <h2 id="insta-title" className="display h2">
            From our oven to your feed
          </h2>
          <a className="btn btn--line" href={insta} rel="noopener">
            Follow {CAFE.handle}
          </a>
        </div>
        <ul className="insta__grid" data-reveal="stagger">
          {PICS.map(([src, alt]) => (
            <li key={src}>
              <a href={insta} rel="noopener" aria-label={alt + ', on Instagram'}>
                <img src={src} alt="" loading="lazy" width={400} height={400} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
