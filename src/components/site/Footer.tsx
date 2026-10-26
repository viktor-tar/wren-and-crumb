import { CAFE, HOURS, SOCIALS } from '@/lib/site';
import { Social } from './icons';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div>
            <img
              className="footer__logo"
              src="/images/logo-cream.webp"
              alt="Wren & Crumb"
              width={885}
              height={342}
              loading="lazy"
            />
            <p className="footer__about">
              An independent bakery café on historic Fossgate, York. Cakes, pastries and coffee, lovingly
              baked from scratch every morning since 2018.
            </p>
            <div className="socials">
              {SOCIALS.map((s) => (
                <a key={s.name} href={s.href} aria-label={s.name + ' ' + CAFE.handle} rel="noopener">
                  <Social name={s.name} />
                </a>
              ))}
            </div>
          </div>
          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore">Explore</h2>
            <ul className="footer__list">
              <li>
                <a href="/menu">Menu</a>
              </li>
              <li>
                <a href="/#order">Celebration cakes</a>
              </li>
              <li>
                <a href="/about">Our story</a>
              </li>
              <li>
                <a href="/#visit">Visit us</a>
              </li>
            </ul>
          </nav>
          <div>
            <h2>Opening hours</h2>
            <dl className="footer__hours">
              {HOURS.map((h) => (
                <div key={h.days} style={{ display: 'contents' }}>
                  <dt>{h.days.replace(' and bank holidays', '')}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
              <dt>Bank holidays</dt>
              <dd>09:00–16:00</dd>
            </dl>
          </div>
          <div>
            <h2>Contact</h2>
            <address className="footer__list">
              <span>
                {CAFE.street}, {CAFE.town} {CAFE.postcode}
              </span>
              <a href={CAFE.phoneHref}>{CAFE.phone}</a>
              <a href={CAFE.mobileHref}>{CAFE.mobile} (cake orders)</a>
              <a href={'mailto:' + CAFE.email}>{CAFE.email}</a>
            </address>
          </div>
        </div>
        <div className="footer__base">
          <span>© 2026 Wren &amp; Crumb</span>
          <a href="/staff">Staff portal</a>
        </div>
      </div>
    </footer>
  );
}
