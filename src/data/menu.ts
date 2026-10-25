/**
 * The menu and the cakes that can be ordered: one source for the home page, the full menu page and the order form.
 *
 * The dishes come from the "Menu" tab of the Google Sheet and their photos from its Drive folder; the cakes from the
 * "Cakes" tab. Before every build, scripts/sync-menu.mjs downloads them and writes src/data/menu.json (photos go to
 * public/images/menu). Without the sheet (local work), the committed snapshot src/data/menu.snapshot.json is used.
 */
import { z } from 'zod';
import menuJson from './menu.json';

export type CategoryId =
  | 'cakes-by-the-slice'
  | 'traybakes-and-tarts'
  | 'pastries-and-morning-bakes'
  | 'breakfast-and-brunch'
  | 'savoury-and-lunch'
  | 'coffee-tea-and-drinks'
  | 'to-take-home';

/** Sections of the menu, in page order, with the short name used on the home page tabs. */
export const categories: { id: CategoryId; title: string; short: string; note?: string }[] = [
  { id: 'cakes-by-the-slice', title: 'Cakes by the Slice', short: 'Cakes' },
  { id: 'traybakes-and-tarts', title: 'Traybakes & Tarts', short: 'Traybakes' },
  { id: 'pastries-and-morning-bakes', title: 'Pastries & Morning Bakes', short: 'Pastries' },
  {
    id: 'breakfast-and-brunch',
    title: 'Breakfast & Brunch',
    short: 'Breakfast',
    note: 'Served until 11:30. Pancakes all day.',
  },
  {
    id: 'savoury-and-lunch',
    title: 'Savoury & Lunch',
    short: 'Lunch',
    note: 'Served from 11:30 until 15:00.',
  },
  {
    id: 'coffee-tea-and-drinks',
    title: 'Coffee, Tea & Drinks',
    short: 'Drinks',
    note: 'Oat milk at no extra cost.',
  },
  {
    id: 'to-take-home',
    title: 'To Take Home',
    short: 'Take home',
    note: 'From the counter, while they last.',
  },
];

const CATEGORY_IDS = categories.map((c) => c.id) as [CategoryId, ...CategoryId[]];

const dishSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  price: z.string().min(1),
  image: z.string().startsWith('/images/'),
  category: z.enum(CATEGORY_IDS),
  menuOrder: z.number().int(),
  favourite: z.number().int().optional(),
  tag: z.string().optional(),
});
export type Dish = z.infer<typeof dishSchema>;

const cakeSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  image: z.string().startsWith('/images/'),
  prices: z.record(z.string(), z.number()),
});
export type WholeCake = z.infer<typeof cakeSchema>;

const sizeSchema = z.object({ id: z.string(), label: z.string(), serves: z.string() });

const data = z
  .object({ dishes: z.array(dishSchema), cakes: z.array(cakeSchema), sizes: z.array(sizeSchema) })
  .parse(menuJson);

/** Every dish, checked once when the site is built. */
export const dishes: Dish[] = data.dishes;
/** The whole cakes on the order form, with their price for each size. */
export const cakes: WholeCake[] = data.cakes;
export const sizes = data.sizes;

export const dishesIn = (category: CategoryId): Dish[] =>
  dishes.filter((d) => d.category === category).sort((a, b) => a.menuOrder - b.menuOrder);

/** "Favourites" on the home page: the dishes staff numbered, in that order. */
export const favourites = (): Dish[] =>
  dishes.filter((d) => d.favourite).sort((a, b) => (a.favourite ?? 0) - (b.favourite ?? 0));

/** The lowest price of a cake, for "from £24". */
export const fromPrice = (c: WholeCake) => Math.min(...Object.values(c.prices));
export const pounds = (n: number) => '£' + (n % 1 ? n.toFixed(2) : String(n));
