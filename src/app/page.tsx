import type { Metadata } from 'next';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Hero from '@/components/home/Hero';
import Welcome from '@/components/home/Welcome';
import Counter from '@/components/home/Counter';
import Deal from '@/components/home/Deal';
import Order from '@/components/home/Order';
import Visit from '@/components/home/Visit';
import Instagram from '@/components/home/Instagram';
import LocalBusiness from '@/components/LocalBusiness';
import FilmMode from '@/features/home/FilmMode';
import { SITE_URL } from '@/lib/site';
import '@/styles/home.css';

const title = 'Wren & Crumb | Bakery café and celebration cakes on Fossgate, York';
const description =
  'Wren & Crumb is a bakery café on Fossgate, York. Homemade cakes, pastries and coffee to eat in or take away, and celebration cakes to order online for collection.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  ...(SITE_URL ? { alternates: { canonical: '/' } } : {}),
  openGraph: {
    title,
    description,
    type: 'website',
    ...(SITE_URL ? { url: '/', images: ['/images/social-share.jpg'] } : {}),
  },
  twitter: { card: 'summary_large_image', title, description },
};

export default function HomePage() {
  return (
    <>
      <FilmMode />
      <a href="#welcome" className="skip-link">
        Skip to the page
      </a>
      <Header current="home" overHero />
      <main>
        <Hero />
        <Welcome />
        <Counter />
        <Deal />
        <Order />
        <Visit />
        <Instagram />
      </main>
      <Footer />
      <LocalBusiness />
    </>
  );
}
