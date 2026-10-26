import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { BtnArrow } from '@/components/site/icons';
import '@/styles/pages.css';

export const metadata: Metadata = {
  title: { absolute: 'Page not found | Wren & Crumb' },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Header current="home" />
      <main className="not-found">
        <div className="wrap not-found__grid">
          <div>
            <p className="not-found__code">Page not found</p>
            <h1 className="display">This slice has already gone.</h1>
            <p>
              The page you were looking for has moved or crumbled away, but there’s still plenty to enjoy on
              the counter.
            </p>
            <div className="not-found__links">
              <a className="btn btn--green" href="/">
                Back to the home page
                <BtnArrow />
              </a>
              <a className="link" href="/menu">
                See the menu
              </a>
            </div>
          </div>
          <figure className="arch not-found__fig">
            <img
              src="/images/dishes/raspberry-pistachio-cake.webp"
              alt="A slice of raspberry and pistachio layer cake"
              style={{ objectPosition: '50% 60%' }}
            />
          </figure>
        </div>
      </main>
      <Footer />
    </>
  );
}
