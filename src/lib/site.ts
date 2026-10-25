/** Site-wide settings and the café's details. Values that differ per deploy come from environment variables. */

/**
 * Public address of the site (for social previews, the canonical link and the sitemap).
 * Netlify sets URL on its own builds; for a build on your computer set NEXT_PUBLIC_SITE_URL.
 * Empty when unknown: the pages then simply leave those absolute links out.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || '').replace(/\/$/, '');

export const SITE_NAME = 'Wren & Crumb';

/** Open Graph fields every page shares. A page's own openGraph replaces the layout's whole, so pages spread this in. */
export const OG_BASE = {
  type: 'website' as const,
  siteName: SITE_NAME,
  locale: 'en_GB',
  ...(SITE_URL ? { images: ['/images/social-share.jpg'] } : {}),
};

/** The café's details, used on every page. All of it is fictional: the phone numbers are Ofcom drama numbers. */
export const CAFE = {
  street: 'Fossgate',
  town: 'York',
  postcode: 'YO1 9TA',
  phone: '01632 960 571',
  phoneHref: 'tel:+441632960571',
  mobile: '07700 900 571',
  mobileHref: 'tel:+447700900571',
  email: 'hello@wrenandcrumb.co.uk',
  handle: '@wrenandcrumbyork',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Fossgate,+York+YO1+9TA',
  map: 'https://maps.google.com/maps?q=Fossgate,+York+YO1+9TA&z=16&hl=en&output=embed',
} as const;

export const SOCIALS = [
  { name: 'Instagram', href: 'https://www.instagram.com/wrenandcrumbyork' },
  { name: 'Facebook', href: 'https://www.facebook.com/wrenandcrumbyork' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@wrenandcrumbyork' },
  { name: 'Pinterest', href: 'https://www.pinterest.co.uk/wrenandcrumbyork' },
] as const;

/** Opening hours as shown on the site. The order form reads the live hours from the sheet. */
export const HOURS = [
  { days: 'Monday to Friday', time: '08:00–17:00', from: [1, 2, 3, 4, 5], open: '08:00', close: '17:00' },
  { days: 'Saturday', time: '08:00–17:30', from: [6], open: '08:00', close: '17:30' },
  { days: 'Sunday and bank holidays', time: '09:00–16:00', from: [0], open: '09:00', close: '16:00' },
] as const;
