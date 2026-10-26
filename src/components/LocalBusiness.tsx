import { CAFE, SITE_URL } from '@/lib/site';

/** Structured data for search engines: who and where the café is, and when it is open. */
const data = {
  '@context': 'https://schema.org',
  '@type': 'Bakery',
  name: 'Wren & Crumb',
  description:
    'An independent bakery café on historic Fossgate, York. Cakes, pastries and coffee baked from scratch each morning, and celebration cakes made to order.',
  ...(SITE_URL ? { url: SITE_URL, image: SITE_URL + '/images/social-share.jpg' } : {}),
  telephone: '+441632960571',
  email: CAFE.email,
  priceRange: '££',
  address: {
    '@type': 'PostalAddress',
    streetAddress: CAFE.street,
    addressLocality: CAFE.town,
    postalCode: CAFE.postcode,
    addressCountry: 'GB',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:00',
    },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '17:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '09:00', closes: '16:00' },
  ],
  servesCuisine: ['Bakery', 'Cakes', 'Coffee', 'British'],
  acceptsReservations: false,
};

export default function LocalBusiness() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
