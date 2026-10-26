import HoursTable from '@/features/home/HoursTable';
import { CAFE } from '@/lib/site';
import { BtnArrow, Check } from '../site/icons';

const GOOD = [
  'No need to book. Tables are first come, first served.',
  'Courtyard seating from April to October.',
  'Dogs on a lead are welcome inside and in the courtyard.',
  'Step-free entrance and a ground-floor toilet.',
  'The nearest car park is Foss Bank, about ten minutes’ walk away.',
];

export default function Visit() {
  return (
    <section className="visit" id="visit" aria-labelledby="visit-title">
      <div className="wrap visit__grid">
        <div data-reveal="stagger">
          <h2 id="visit-title" className="display h2">
            Visit us
          </h2>
          <address className="visit__address">
            Wren &amp; Crumb
            <br />
            {CAFE.street}, {CAFE.town} {CAFE.postcode}
          </address>
          <p className="visit__where">
            In the city centre, a few doors from Foss Bridge and the Merchant Adventurers’ Hall. About ten
            minutes’ walk from York Minster and twenty from the station.
          </p>
          <HoursTable />
          <div className="visit__good">
            <h3>Good to know</h3>
            <ul>
              {GOOD.map((g) => (
                <li key={g}>
                  <Check />
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div className="visit__actions">
            <a className="btn btn--green" href={CAFE.directions} rel="noopener">
              Get directions
              <BtnArrow />
            </a>
            <a className="link" href={CAFE.phoneHref}>
              Call {CAFE.phone}
            </a>
          </div>
        </div>
        <div className="visit__pics" data-reveal="stagger">
          <figure>
            <div className="visit__pic visit__pic--a" data-parallax>
              <img
                src="/images/afternoon-tea.webp"
                srcSet="/images/afternoon-tea-800.webp 800w, /images/afternoon-tea.webp 1400w"
                sizes="(max-width: 900px) 100vw, 45vw"
                alt="Two friends sharing a cake stand at a window table"
                loading="lazy"
                style={{ objectPosition: '40% 50%' }}
              />
            </div>
          </figure>
          <figure>
            <div className="visit__pic visit__pic--b" data-parallax="slow">
              <img
                src="/images/wren-in-ivy-800.webp"
                alt="A wren in the ivy by the back door to the courtyard"
                loading="lazy"
                style={{ objectPosition: '40% 55%' }}
              />
            </div>
            <figcaption>The courtyard, where the wrens nest every spring.</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
