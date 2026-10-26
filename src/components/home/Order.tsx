import OrderForm from '@/features/order/OrderForm';
import { CAFE } from '@/lib/site';

export default function Order() {
  return (
    <section className="order" id="order" aria-labelledby="order-title">
      <div className="wrap">
        <div className="order__head" data-reveal="stagger">
          <h2 id="order-title" className="display h2">
            Celebration cakes, made to order
          </h2>
          <p className="order__intro" id="order-intro">
            Every milestone deserves a showstopper. Choose your cake and size, pick a day to collect it, and
            we’ll pipe your message on top by hand. We kindly ask for 48 hours’ notice, and payment is taken
            on collection.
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
                <span className="order__note-text">Just 48 hours for any cake on this page.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Collection</b>
                <span className="order__note-text">From our counter on Fossgate, whenever we’re open.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Payment</b>
                <span className="order__note-text">Card or cash, when you collect.</span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Allergies</b>
                <span className="order__note-text">
                  Our kitchen also works with nuts, gluten, eggs and dairy, so do tell us about any allergies
                  and we’ll gladly advise.
                </span>
              </li>
              <li className="order__note">
                <b className="order__note-label">Weddings</b>
                <span className="order__note-text">
                  For tiered and wedding cakes, call <a href={CAFE.mobileHref}>{CAFE.mobile}</a> or email{' '}
                  <a href={'mailto:' + CAFE.email}>{CAFE.email}</a>. We kindly ask for at least a month’s
                  notice.
                </span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
