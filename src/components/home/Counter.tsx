import { categories, dishesIn, favourites } from '@/data/menu';
import CounterTabs, { type CounterTab } from '@/features/home/CounterTabs';
import { BtnArrow } from '../site/icons';

export default function Counter() {
  const tabs: CounterTab[] = [
    { id: 'favourites', label: 'Favourites', dishes: favourites() },
    ...categories.map((c) => ({ id: c.id, label: c.short, note: c.note, dishes: dishesIn(c.id) })),
  ].filter((t) => t.dishes.length);
  return (
    <section className="counter" id="menu" aria-labelledby="counter-title">
      <div className="wrap">
        <div className="section-head" data-reveal>
          <h2 id="counter-title" className="display h2">
            Today’s temptations
          </h2>
          <p>
            A glimpse of what awaits beneath our glass domes. Our bakes follow the seasons, from summer
            berries to autumn spice, so there’s always something new to discover.
          </p>
        </div>
        <CounterTabs tabs={tabs} />
        <div className="counter__foot" data-reveal>
          <p>
            Breakfast is served until 11:30 and lunch from 11:30 until 15:00. Do let us know about any
            allergies, and we’ll gladly guide you.
          </p>
          <a className="btn btn--green" href="/menu">
            Explore the full menu
            <BtnArrow />
          </a>
        </div>
      </div>
    </section>
  );
}
