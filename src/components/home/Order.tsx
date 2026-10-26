import OrderForm from '@/features/order/OrderForm';
import { CAFE } from '@/lib/site';

export default function Order() {
  return (
    <section className="order" id="order" aria-labelledby="order-title">
      <div className="wrap">
        <div className="order__head" data-reveal="stagger">
          <h2 id="order-title" className="display h2">
            Order a celebration cake
          </h2>
          <p className="order__intro" id="order-intro">
            Choose a cake and a size, pick a day to collect it, and we’ll pipe your message on top. We need 48
            hours’ notice, and you pay when you collect.
          </p>
        </div>
        <div className="order__grid" data-reveal="stagger">
          <OrderForm />
          <aside className="order__side" aria-label="About cake orders">
            <div className="order__fig" data-parallax="slow">
              <img
                src="/images/piping-buttercream-800.webp"
                alt="A baker piping buttercream onto a celebration cake"
                loading="lazy"
              />
            </div>
            <ul className="order__notes" data-reveal="stagger">
              <li className="order__note">
                <b className="order__note-label">Notice</b>
                <span className="order__note-text">48 hours for any cake on this page.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Collection</b>
                <span className="order__note-text">From the counter on Fossgate, any time we’re open.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Payment</b>
                <span className="order__note-text">Card or cash when you collect.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Allergies</b>
                <span className="order__note-text">
                  All our cakes are made in a kitchen that handles nuts, gluten, eggs and dairy.
                </span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Weddings</b>
                <span className="order__note-text">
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
