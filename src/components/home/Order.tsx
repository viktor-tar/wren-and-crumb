import OrderForm from '@/features/order/OrderForm';
import { CAFE } from '@/lib/site';

export default function Order() {
  return (
    <section className="order" id="order" aria-labelledby="order-title">
      <div className="wrap">
        <div className="order__head">
          <h2 id="order-title" className="display h2">
            Order a celebration cake
          </h2>
          <p className="order__intro" id="order-intro">
            Choose a cake and a size, pick a day to collect it, and we’ll pipe your message on top. We need 48
            hours’ notice, and you pay when you collect.
          </p>
        </div>
        <div className="order__grid">
          <OrderForm />
          <aside className="order__side" aria-label="About cake orders">
            <div className="order__fig">
              <img
                src="/images/piping-buttercream-800.webp"
                alt="A baker piping buttercream onto a celebration cake"
                loading="lazy"
              />
            </div>
            <ul className="notes">
              <li>
                <b>Notice</b>
                <span>48 hours for any cake on this page.</span>
              </li>
              <li>
                <b>Collection</b>
                <span>From the counter on Fossgate, any time we’re open.</span>
              </li>
              <li>
                <b>Payment</b>
                <span>Card or cash when you collect.</span>
              </li>
              <li>
                <b>Allergies</b>
                <span>All our cakes are made in a kitchen that handles nuts, gluten, eggs and dairy.</span>
              </li>
              <li>
                <b>Weddings</b>
                <span>
                  For tiered and wedding cakes, call <a href={CAFE.mobileHref}>{CAFE.mobile}</a> or email{' '}
                  <a href={'mailto:' + CAFE.email}>{CAFE.email}</a>. We need at least a month’s notice.
                </span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
