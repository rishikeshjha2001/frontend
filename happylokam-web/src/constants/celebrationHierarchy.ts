export type ServiceCategoryKey =
  | 'ALL'
  | 'VENUE'
  | 'CATERING'
  | 'RESTAURANT'
  | 'PHOTOGRAPHY'
  | 'DJ_MUSIC'
  | 'DECORATION'
  | 'MAKEUP'
  | 'MEHNDI'
  | 'PRIEST_PANDIT'
  | 'CHOREOGRAPHY'
  | 'ENTERTAINER'
  | 'PACKAGE';

export interface OccasionSubCategory {
  id: string;
  label: string;
  icon: string;
  categoryKey: ServiceCategoryKey;
  matchKeywords: string[];
}

export interface OccasionHierarchy {
  id: string;
  title: string;
  aliases: string[];
  icon: string;
  badgeTag: string;
  bannerSubtitle: string;
  subCategories: OccasionSubCategory[];
}

export const OCCASION_HIERARCHIES: Record<string, OccasionHierarchy> = {
  WEDDING: {
    id: 'WEDDING',
    title: 'Wedding & Reception',
    aliases: ['wedding', 'weddings', 'shaadi', 'vivah', 'reception', 'marriage', 'mandap'],
    icon: '👑',
    badgeTag: '💍 Royal Wedding',
    bannerSubtitle: 'Explore all wedding services: venues, catering, photography, bridal styling & rituals',
    subCategories: [
      { id: 'all-wedding', label: 'All Wedding Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'wedding-venues', label: 'Mandaps & Venues', icon: '🏰', categoryKey: 'VENUE', matchKeywords: ['venue', 'hall', 'mandap', 'palace', 'lawn', 'resort', 'haveli'] },
      { id: 'wedding-catering', label: 'Royal Buffets & Catering', icon: '🍛', categoryKey: 'CATERING', matchKeywords: ['catering', 'food', 'buffet', 'chaat', 'plate', 'veg', 'tandoor'] },
      { id: 'wedding-photo', label: 'Pre-Wedding & 4K Cinema', icon: '📸', categoryKey: 'PHOTOGRAPHY', matchKeywords: ['photo', 'cinema', 'shoot', 'drone', 'album', 'candid', 'teaser'] },
      { id: 'wedding-makeup', label: 'Bridal Makeup & Styling', icon: '💄', categoryKey: 'MAKEUP', matchKeywords: ['makeup', 'bridal', 'airbrush', 'styling', 'saree', 'makeover'] },
      { id: 'wedding-mehndi', label: 'Bridal Mehndi & Henna', icon: '🌿', categoryKey: 'MEHNDI', matchKeywords: ['mehndi', 'henna', 'mehendi'] },
      { id: 'wedding-decor', label: 'Mandap & Stage Decor', icon: '🌸', categoryKey: 'DECORATION', matchKeywords: ['decor', 'stage', 'floral', 'varmala', 'backdrop', 'flower'] },
      { id: 'wedding-dj', label: 'Baraat DJ & Punjabi Dhol', icon: '🎵', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'sound', 'dhol', 'music', 'baraat', 'pyro'] },
      { id: 'wedding-pandit', label: 'Vedic Pandits & Hawan', icon: '🪔', categoryKey: 'PRIEST_PANDIT', matchKeywords: ['pandit', 'puja', 'vedic', 'hawan', 'sanskar', 'samagri'] },
      { id: 'wedding-packages', label: 'Complete Wedding Combos', icon: '🎁', categoryKey: 'PACKAGE', matchKeywords: ['package', 'planner', 'combo', 'bundled'] },
    ],
  },
  BIRTHDAY: {
    id: 'BIRTHDAY',
    title: 'Birthday Parties',
    aliases: ['birthday', 'birthdays', 'bday', 'janamdin', 'fiesta', 'party'],
    icon: '🎂',
    badgeTag: '🎈 Birthday Fiesta',
    bannerSubtitle: 'Curated party venues, custom theme cakes, balloon setups & entertainment',
    subCategories: [
      { id: 'all-bday', label: 'All Birthday Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'bday-venues', label: 'Party Cafes & Venues', icon: '🎈', categoryKey: 'VENUE', matchKeywords: ['venue', 'cafe', 'rooftop', 'pool', 'playzone', 'hall'] },
      { id: 'bday-cakes-food', label: 'Theme Cakes & Buffets', icon: '🎂', categoryKey: 'CATERING', matchKeywords: ['cake', 'catering', 'food', 'snacks', 'dessert', 'buffet'] },
      { id: 'bday-decor', label: 'Balloon & Theme Decor', icon: '🎈', categoryKey: 'DECORATION', matchKeywords: ['decor', 'balloon', 'theme', 'marquee', 'backdrop'] },
      { id: 'bday-dj-host', label: 'Party DJ & Games Host', icon: '🎵', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'host', 'anchor', 'games', 'sound', 'emcee'] },
      { id: 'bday-photo', label: 'Party Photo & Reels', icon: '📸', categoryKey: 'PHOTOGRAPHY', matchKeywords: ['photo', 'shoot', 'reels', 'booth', 'photographer'] },
      { id: 'bday-magic-fun', label: 'Magicians & Kids Fun', icon: '🪄', categoryKey: 'ENTERTAINER', matchKeywords: ['magic', 'magician', 'mascot', 'tattoo', 'entertainer', 'puppet'] },
      { id: 'bday-packages', label: 'All-in-One Birthday Combos', icon: '🎁', categoryKey: 'PACKAGE', matchKeywords: ['package', 'combo', 'bundle'] },
    ],
  },
  HALDI_SANGEET: {
    id: 'HALDI_SANGEET',
    title: 'Haldi & Sangeet',
    aliases: ['haldi', 'sangeet', 'mehendi night', 'ladies sangeet', 'phoolon ki haldi'],
    icon: '💛',
    badgeTag: '💛 Haldi & Sangeet',
    bannerSubtitle: 'Vibrant yellow florals, dhol beats, choreographers & festive delicacies',
    subCategories: [
      { id: 'all-haldi', label: 'All Haldi & Sangeet', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'haldi-decor', label: 'Phoolon Ki Haldi Decor', icon: '🌼', categoryKey: 'DECORATION', matchKeywords: ['decor', 'haldi', 'marigold', 'yellow', 'urli', 'floral'] },
      { id: 'sangeet-dj-dhol', label: 'Sangeet DJ & Dhol Troupe', icon: '🎶', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'dhol', 'music', 'sound', 'sangeet'] },
      { id: 'sangeet-dance', label: 'Choreography & Troupe', icon: '💃', categoryKey: 'CHOREOGRAPHY', matchKeywords: ['choreo', 'choreographer', 'dance', 'performance'] },
      { id: 'haldi-catering', label: 'Live Chaat & Street Food', icon: '🍛', categoryKey: 'CATERING', matchKeywords: ['chaat', 'food', 'catering', 'pani puri', 'street food'] },
      { id: 'haldi-venues', label: 'Open Lawn & Poolside Venues', icon: '🏖️', categoryKey: 'VENUE', matchKeywords: ['lawn', 'pool', 'venue', 'garden'] },
    ],
  },
  ANNIVERSARY: {
    id: 'ANNIVERSARY',
    title: 'Anniversary & Romance',
    aliases: ['anniversary', 'salgirah', 'couple', 'romantic', 'proposal'],
    icon: '💑',
    badgeTag: '💑 Romantic Celebration',
    bannerSubtitle: 'Intimate candlelight dinners, violin music, romantic rooftop suites & decor',
    subCategories: [
      { id: 'all-anni', label: 'All Anniversary Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'anni-venues', label: 'Romantic Rooftop Venues', icon: '🌹', categoryKey: 'VENUE', matchKeywords: ['rooftop', 'cabana', 'candlelight', 'dining', 'private'] },
      { id: 'anni-music', label: 'Violin & Acoustic Music', icon: '🎻', categoryKey: 'DJ_MUSIC', matchKeywords: ['violin', 'acoustic', 'singer', 'unplugged', 'music'] },
      { id: 'anni-decor', label: 'Candlelight & Floral Decor', icon: '✨', categoryKey: 'DECORATION', matchKeywords: ['candle', 'rose', 'fairy lights', 'decor', 'marquee'] },
      { id: 'anni-photo', label: 'Couple Portraits & Films', icon: '📸', categoryKey: 'PHOTOGRAPHY', matchKeywords: ['photo', 'couple', 'shoot', 'film'] },
    ],
  },
  CORPORATE: {
    id: 'CORPORATE',
    title: 'Corporate & Office Events',
    aliases: ['corporate', 'office', 'conference', 'seminar', 'annual meet', 'townhall', 'business'],
    icon: '💼',
    badgeTag: '💼 Corporate Event',
    bannerSubtitle: 'Professional conference halls, AV audio/projectors & executive dining',
    subCategories: [
      { id: 'all-corp', label: 'All Corporate Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'corp-venues', label: 'Conference & Boardrooms', icon: '🏢', categoryKey: 'VENUE', matchKeywords: ['conference', 'banquet', 'ballroom', 'boardroom', 'hall'] },
      { id: 'corp-av-sound', label: 'AV Projectors & Mic Sound', icon: '📽️', categoryKey: 'DJ_MUSIC', matchKeywords: ['av', 'projector', 'mic', 'podium', 'sound'] },
      { id: 'corp-buffet', label: 'Executive Lunch & Hi-Tea', icon: '🍽️', categoryKey: 'CATERING', matchKeywords: ['lunch', 'hi-tea', 'buffet', 'catering', 'snacks'] },
    ],
  },
  FESTIVE_PUJA: {
    id: 'FESTIVE_PUJA',
    title: 'Festive Puja & Katha',
    aliases: ['puja', 'pooja', 'katha', 'havan', 'hawan', 'festive', 'griha pravesh', 'rudrabhishek'],
    icon: '🪔',
    badgeTag: '🪔 Vedic Puja',
    bannerSubtitle: 'Experienced Vedic Pandits, complete Hawan samagri kits & satvik pure-veg food',
    subCategories: [
      { id: 'all-puja', label: 'All Puja Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'puja-pandit', label: 'Vedic Acharya & Pandits', icon: '🪔', categoryKey: 'PRIEST_PANDIT', matchKeywords: ['pandit', 'acharya', 'vedic', 'puja', 'katha'] },
      { id: 'puja-food', label: 'Satvik & Pure Veg Feasts', icon: '🥥', categoryKey: 'CATERING', matchKeywords: ['satvik', 'veg', 'bhojan', 'prasad', 'catering'] },
      { id: 'puja-decor', label: 'Temple Style Floral Decor', icon: '🌸', categoryKey: 'DECORATION', matchKeywords: ['temple', 'marigold', 'floral', 'banana leaf', 'decor'] },
    ],
  },
  BACHELOR_PARTY: {
    id: 'BACHELOR_PARTY',
    title: 'Bachelor & Bachelorette',
    aliases: ['bachelor', 'bachelorette', 'spinster', 'squad party', 'stag'],
    icon: '🎉',
    badgeTag: '🎉 Squad Bash',
    bannerSubtitle: 'Private villas, pool farmhouses, cocktail lounges & high-energy party DJs',
    subCategories: [
      { id: 'all-bachelor', label: 'All Bachelor Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'bachelor-villas', label: 'Private Pool Villas & Lawns', icon: '🏊‍♂️', categoryKey: 'VENUE', matchKeywords: ['villa', 'pool', 'farmhouse', 'lawn', 'resort'] },
      { id: 'bachelor-lounges', label: 'Cocktail Lounges & VIP Tables', icon: '🍸', categoryKey: 'RESTAURANT', matchKeywords: ['lounge', 'bar', 'club', 'table', 'restro'] },
      { id: 'bachelor-dj', label: 'Private Party DJ & Sound', icon: '🎵', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'sound', 'laser', 'bass'] },
      { id: 'bachelor-bbq', label: 'Barbecue & Grill Buffets', icon: '🍢', categoryKey: 'CATERING', matchKeywords: ['bbq', 'grill', 'snacks', 'buffet'] },
    ],
  },
  KITTY_PARTY: {
    id: 'KITTY_PARTY',
    title: 'Kitty Parties & Ladies Gatherings',
    aliases: ['kitty', 'kitty party', 'ladies meet', 'women gathering', 'hi tea party'],
    icon: '☕',
    badgeTag: '☕ Ladies Soiree',
    bannerSubtitle: 'Cozy party cafes, private restro cabins, high-tea bites & games',
    subCategories: [
      { id: 'all-kitty', label: 'All Kitty Party Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'kitty-cafes', label: 'Cozy Cafes & Restro Cabins', icon: '🍰', categoryKey: 'RESTAURANT', matchKeywords: ['cafe', 'restro', 'cabin', 'private'] },
      { id: 'kitty-hitea', label: 'Hi-Tea & Finger Food Buffets', icon: '☕', categoryKey: 'CATERING', matchKeywords: ['hi-tea', 'tea', 'snacks', 'sliders', 'mocktail'] },
      { id: 'kitty-decor', label: 'Pastel Floral Decor & Photo Walls', icon: '🌸', categoryKey: 'DECORATION', matchKeywords: ['decor', 'pastel', 'floral', 'backdrop'] },
      { id: 'kitty-games', label: 'Games Host & Music', icon: '🎶', categoryKey: 'DJ_MUSIC', matchKeywords: ['host', 'games', 'music', 'anchor'] },
    ],
  },
  POOL_PARTY: {
    id: 'POOL_PARTY',
    title: 'Pool Parties & Farmhouse Bashes',
    aliases: ['pool party', 'poolside', 'pool', 'farmhouse bash', 'summer party'],
    icon: '🏊‍♂️',
    badgeTag: '🏊‍♂️ Pool Bash',
    bannerSubtitle: 'Scenic swimming pools, open lawns, poolside barbecue & summer beats',
    subCategories: [
      { id: 'all-pool', label: 'All Pool Party Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'pool-lawns', label: 'Poolside Lawns & Farmhouses', icon: '🏖️', categoryKey: 'VENUE', matchKeywords: ['pool', 'lawn', 'farmhouse', 'resort'] },
      { id: 'pool-bbq', label: 'Live Barbecue & Chilled Mocktails', icon: '🍢', categoryKey: 'CATERING', matchKeywords: ['bbq', 'barbecue', 'grill', 'mocktail'] },
      { id: 'pool-dj', label: 'Poolside DJ & Weatherproof Sound', icon: '🎵', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'music', 'sound', 'poolside'] },
      { id: 'pool-decor', label: 'Hawaiian & Summer Theme Decor', icon: '🌺', categoryKey: 'DECORATION', matchKeywords: ['hawaiian', 'tropical', 'decor', 'floats'] },
    ],
  },
  BABY_SHOWER: {
    id: 'BABY_SHOWER',
    title: 'Baby Shower & Naming Ceremonies',
    aliases: ['baby shower', 'godh bharai', 'naamkaran', 'naming ceremony', 'cradle ceremony'],
    icon: '👶',
    badgeTag: '👶 Baby Shower',
    bannerSubtitle: 'Intimate halls, decorated floral cradles, pastel balloon arches & family feasts',
    subCategories: [
      { id: 'all-baby', label: 'All Baby Shower Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'baby-venues', label: 'Intimate Party Venues & Cafes', icon: '🎈', categoryKey: 'VENUE', matchKeywords: ['hall', 'cafe', 'intimate', 'venue'] },
      { id: 'baby-decor', label: 'Pastel Balloon & Cradle Decor', icon: '🌸', categoryKey: 'DECORATION', matchKeywords: ['cradle', 'balloon', 'pastel', 'decor'] },
      { id: 'baby-food', label: 'Custom Baby Theme Cakes & Food', icon: '🎂', categoryKey: 'CATERING', matchKeywords: ['cake', 'catering', 'food', 'buffet'] },
      { id: 'baby-photo', label: 'Family Portrait Photography', icon: '📸', categoryKey: 'PHOTOGRAPHY', matchKeywords: ['photo', 'portrait', 'shoot'] },
      { id: 'baby-pandit', label: 'Vedic Acharya for Naamkaran', icon: '🪔', categoryKey: 'PRIEST_PANDIT', matchKeywords: ['pandit', 'naamkaran', 'puja'] },
    ],
  },
  REUNION: {
    id: 'REUNION',
    title: 'Reunions & Farewell Parties',
    aliases: ['reunion', 'farewell', 'alumni', 'batch party', 'college farewell', 'school reunion'],
    icon: '🎓',
    badgeTag: '🎓 Nostalgic Reunion',
    bannerSubtitle: 'Spacious party venues, nostalgic photo corners, banquet feasts & dance DJs',
    subCategories: [
      { id: 'all-reunion', label: 'All Reunion Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'reunion-venues', label: 'Banquet Halls & Party Lounges', icon: '🏢', categoryKey: 'VENUE', matchKeywords: ['hall', 'lounge', 'restro', 'venue'] },
      { id: 'reunion-dj', label: 'Retro & Bollywood Reunion DJ', icon: '🎵', categoryKey: 'DJ_MUSIC', matchKeywords: ['dj', 'sound', 'music', 'bollywood'] },
      { id: 'reunion-buffet', label: 'Multi-Cuisine Buffet Dinners', icon: '🍽️', categoryKey: 'CATERING', matchKeywords: ['buffet', 'catering', 'dinner', 'snacks'] },
      { id: 'reunion-booth', label: 'Nostalgia Photo Booth & Wall', icon: '📸', categoryKey: 'DECORATION', matchKeywords: ['booth', 'memory', 'photo wall', 'decor'] },
    ],
  },
  RESTAURANT: {
    id: 'RESTAURANT',
    title: 'Restaurants, Cafes & Restros',
    aliases: ['restro', 'restaurant', 'restaurants', 'cafe', 'cafes', 'lounge', 'dining', 'bistro', 'food court', 'bar', 'eatery'],
    icon: '🍽️',
    badgeTag: '🍽️ Restros & Dining',
    bannerSubtitle: 'Handpicked dining hotspots, rooftop lounges, party cafes & family restaurants',
    subCategories: [
      { id: 'all-restro', label: 'All Restros & Cafes', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'fine-dining', label: 'Family Restros & Fine Dining', icon: '🍷', categoryKey: 'RESTAURANT', matchKeywords: ['restaurant', 'dining', 'family', 'pure veg', 'multi-cuisine', 'delicacy'] },
      { id: 'rooftop-lounges', label: 'Rooftop Lounges & Cafes', icon: '🍸', categoryKey: 'RESTAURANT', matchKeywords: ['rooftop', 'lounge', 'bar', 'pub', 'dj', 'night', 'cafe'] },
      { id: 'private-party-sections', label: 'Private Dining & Party Sections', icon: '🎉', categoryKey: 'VENUE', matchKeywords: ['private', 'hall', 'party hall', 'section', 'cabin', 'table'] },
      { id: 'buffet-meals', label: 'Buffet & Unlimited Feasts', icon: '🍛', categoryKey: 'CATERING', matchKeywords: ['buffet', 'unlimited', 'thali', 'plate', 'bbq'] },
    ],
  },
  CATERING: {
    id: 'CATERING',
    title: 'Catering & Food Services',
    aliases: ['catering', 'caterer', 'caterers', 'halwai', 'food service', 'buffet', 'food catering', 'cater'],
    icon: '🍛',
    badgeTag: '🍛 Master Caterers',
    bannerSubtitle: 'Lavish wedding buffets, live chaat stalls, BBQ counters, pure veg & Mughlai delicacies',
    subCategories: [
      { id: 'all-catering', label: 'All Catering Services', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'royal-buffets', label: 'Wedding Royal Buffets', icon: '👑', categoryKey: 'CATERING', matchKeywords: ['wedding', 'royal', 'buffet', 'dinner', 'reception'] },
      { id: 'live-stalls', label: 'Live Chaat & Tandoor Stalls', icon: '🍢', categoryKey: 'CATERING', matchKeywords: ['chaat', 'live', 'street', 'tandoor', 'bbq', 'snack'] },
      { id: 'pure-veg', label: '100% Pure Veg & Satvik', icon: '🥥', categoryKey: 'CATERING', matchKeywords: ['pure veg', 'jain', 'satvik', 'veg only', 'veg'] },
      { id: 'mughlai-special', label: 'Mughlai & Non-Veg Special', icon: '🍗', categoryKey: 'CATERING', matchKeywords: ['non veg', 'biryani', 'mughlai', 'chicken', 'mutton'] },
      { id: 'desserts', label: 'Artisan Sweets & Desserts', icon: '🍨', categoryKey: 'CATERING', matchKeywords: ['sweet', 'mithai', 'dessert', 'ice cream', 'cake'] },
    ],
  },
  VENUE: {
    id: 'VENUE',
    title: 'Venues & Banquet Halls',
    aliases: ['venue', 'venues', 'banquet', 'banquets', 'hall', 'halls', 'marriage lawn', 'resort', 'palace'],
    icon: '🏛️',
    badgeTag: '🏛️ Grand Venues',
    bannerSubtitle: 'Grand AC banquet halls, royal marriage lawns, luxury resorts & party venues',
    subCategories: [
      { id: 'all-venues', label: 'All Venues', icon: '✨', categoryKey: 'ALL', matchKeywords: [] },
      { id: 'ac-banquets', label: 'Grand AC Banquet Halls', icon: '❄️', categoryKey: 'VENUE', matchKeywords: ['ac', 'banquet', 'hall', 'indoor'] },
      { id: 'marriage-lawns', label: 'Spacious Open Lawns', icon: '🌿', categoryKey: 'VENUE', matchKeywords: ['lawn', 'open', 'garden', 'farmhouse'] },
      { id: 'heritage-resorts', label: 'Heritage Resorts & Palaces', icon: '🏰', categoryKey: 'VENUE', matchKeywords: ['palace', 'resort', 'haveli', 'heritage'] },
      { id: 'rooftop-venues', label: 'Rooftop & Poolside Venues', icon: '🏊‍♂️', categoryKey: 'VENUE', matchKeywords: ['pool', 'rooftop', 'terrace'] },
    ],
  },
};

/**
 * Detects whether the active category or current search query matches an Occasion.
 */
export function detectOccasion(query: string = '', category: string = ''): OccasionHierarchy | null {
  const combined = `${query} ${category}`.toLowerCase().trim();
  if (!combined) return null;

  for (const hierarchy of Object.values(OCCASION_HIERARCHIES)) {
    // Check direct ID or title
    if (combined.includes(hierarchy.id.toLowerCase()) || combined.includes(hierarchy.title.toLowerCase())) {
      return hierarchy;
    }
    // Check aliases
    for (const alias of hierarchy.aliases) {
      if (combined.includes(alias.toLowerCase())) {
        return hierarchy;
      }
    }
  }

  return null;
}
