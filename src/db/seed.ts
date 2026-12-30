import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { categories } from './schema.ts';

const DEFAULT_CATEGORIES = [
  {
    name: 'Road Damage / Potholes',
    slug: 'road-damage-potholes',
    description: 'Cracked asphalt, deep potholes, sunken manholes, and damaged road shoulders.',
    icon: 'construction',
  },
  {
    name: 'Damaged Streetlights',
    slug: 'damaged-streetlights',
    description: 'Flickering, unlit, leaning, or broken municipal streetlamp poles.',
    icon: 'lightbulb',
  },
  {
    name: 'Garbage Collection',
    slug: 'garbage-collection',
    description: 'Missed residential collections, overflowing public bins, and illegal dumping.',
    icon: 'trash-2',
  },
  {
    name: 'Blocked Drains',
    slug: 'blocked-drains',
    description: 'Clogged stormwater grates, obstructed culverts, and standing floodwater.',
    icon: 'waves',
  },
  {
    name: 'Water Leakage',
    slug: 'water-leakage',
    description: 'Burst supply mains, leaking street valves, and continuous pavement seepage.',
    icon: 'droplets',
  },
  {
    name: 'Other Public Issues',
    slug: 'other-public-issues',
    description: 'Damaged park benches, faded crosswalk markings, and broken signage.',
    icon: 'clipboard-list',
  },
];

async function seed() {
  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(categories).values({ ...cat, isActive: true });
      console.log(`Added category: ${cat.name}`);
    } else {
      console.log(`Category already exists: ${cat.name}`);
    }
  }
  console.log('Seed completed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
