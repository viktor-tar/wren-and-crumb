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
            On the counter today
          </h2>
          <p>
            A few of our favourites. The cakes change with the seasons, so ask what came out of the oven this
            morning.
          </p>
        </div>
        <CounterTabs tabs={tabs} />
        <div className="counter__foot" data-reveal>
          <p>
            Breakfast is served until 11:30 and lunch from 11:30 until 15:00. Please tell us about any
            allergies when you order.
          </p>
          <a className="btn btn--green" href="/menu">
            See the full menu
            <BtnArrow />
          </a>
        </div>
      </div>
    </section>
  );
}
