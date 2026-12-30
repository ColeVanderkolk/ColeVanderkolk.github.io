// Edit your content here. Files in /public are referenced from "/".
export const LAUNCH_ROUTE = '/';
// Set to e.g. '/models/jet.glb' once exported (see MODELS.md)
export const MODELS = { jet: null, cockpit: null, banner: null };

export const LINKS = [ // empty href = greyed-out button
  { label: 'Resume', href: '' },       // '/files/resume.pdf'
  { label: 'Projects', href: '' },
  { label: 'GitHub', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'Contact', href: '' },      // 'mailto:you@example.com'
];

export const GOALS = [
  ...['Learn piano', 'Write one book', 'Fully build and deploy one mobile game',
    'Begin software development career by Jan 2027',
    'Physical health: 3x/week weightlifting, sub-25 min 5K, meal planning',
    'Buy a new car'].map((text) => ({ term: 'Short term, 1–2 years', text })),
  ...['Become financially independent',
    'Travel to 15 countries (6/15: France, Switzerland, Italy, Aruba, Mexico, Canada)',
    'Become a published author for my primary series, The Pristines'].map((text) => ({ term: 'Long term, 5–10 years', text })),
];

export const BOOK = { title: 'The Abandoned Station', current: 15000, target: 90000, weekly: 2000 };
export const GAME = { title: 'Critters of Yggdrasil', target: 'Jan 2027', phase: 'Design & Style' };

export const LOG = { place: 'Nexus Games Labs', when: 'Summer 2026, 10-week internship', text: 'Led a team of 5 to build a playable browser game from scratch.' };

// Step numbers: 0 loading
export const HANGAR = 1, BIO = 2, TAXI = 3, LOG_STEP = 4, BOOK_STEP = 5, GAME_STEP = 6, LAST = 7;
export const NAV = [['Hangar', HANGAR], ['About me', BIO], ['Goals', TAXI], ['Flight log', LOG_STEP], ['Book', BOOK_STEP], ['Game', GAME_STEP], ['Start flying', LAST]];
