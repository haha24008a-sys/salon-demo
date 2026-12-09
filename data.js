// Demo content for Maison Lune Hair. Swap these for a real client's details.
const U = (id, w = 900, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;

const CATS = ['Cut & Style', 'Colour', 'Balayage', 'Treatments'];
const SERVICES = [
  { id: 'wcut',   cat: 'Cut & Style', name: "Women's Cut & Blow-dry", price: 68,  mins: 60,  desc: 'Consultation, wash, precision cut and blow-dry.' },
  { id: 'mcut',   cat: 'Cut & Style', name: "Men's Cut",               price: 38,  mins: 40,  desc: 'Scissor cut, wash and style.' },
  { id: 'blow',   cat: 'Cut & Style', name: 'Wash & Blow-dry',         price: 45,  mins: 45,  desc: 'Smooth, bouncy or beachy — your call.' },
  { id: 'root',   cat: 'Colour',      name: 'Root Touch-up',           price: 88,  mins: 75,  desc: 'Regrowth up to 3cm, gloss included.' },
  { id: 'colour', cat: 'Colour',      name: 'Full Colour',             price: 128, mins: 120, desc: 'Single-process colour, root to tip.' },
  { id: 'gloss',  cat: 'Colour',      name: 'Gloss / Toner',           price: 58,  mins: 45,  desc: 'Refresh tone and shine between colours.' },
  { id: 'balay',  cat: 'Balayage',    name: 'Signature Balayage',      price: 238, mins: 180, desc: 'Hand-painted, soft grow-out, toner and blow-dry.' },
  { id: 'babylt', cat: 'Balayage',    name: 'Babylights',              price: 268, mins: 200, desc: 'Ultra-fine highlights for a natural sun-kissed look.' },
  { id: 'kera',   cat: 'Treatments',  name: 'Keratin Smoothing',       price: 198, mins: 150, desc: 'Frizz-free for up to 4 months. Great for humid SG weather.' },
  { id: 'rebond', cat: 'Treatments',  name: 'Rebonding',               price: 228, mins: 210, desc: 'Pin-straight, long-lasting results.' },
  { id: 'scalp',  cat: 'Treatments',  name: 'Scalp Detox Treatment',   price: 78,  mins: 50,  desc: 'Deep cleanse, massage and hydration.' },
];

const STYLISTS = [
  { id: 'clara', name: 'Clara', role: 'Creative director · balayage', years: 14, img: U('1780387477222-730504564368', 600, 700), quote: 'Good colour grows out beautifully. That is the whole point.' },
  { id: 'mei',   name: 'Mei',   role: 'Colour & keratin specialist', years: 9, img: U('1580618672591-eb180b1a973f', 600, 700), quote: 'I will always tell you what your hair can safely handle.' },
  { id: 'nadia', name: 'Nadia', role: 'Precision cuts & styling', years: 7, img: U('1700760934268-8aa0ef52ce0a', 600, 700), quote: 'A great cut should look good on day one and day forty.' },
];

// Before/after demo: the "before" is the same photo, toned down in CSS. Replace with real pairs.
const LOOKS = [
  { name: 'Honey balayage',   svc: 'balay',  img: U('1554519934-e32b1629d9ee', 1000, 1000) },
  { name: 'Copper gloss',     svc: 'gloss',  img: U('1605980625600-88b46abafa8d', 1000, 1000) },
  { name: 'Soft blonde lift', svc: 'babylt', img: U('1522337360788-8b13dee7a37e', 1000, 1000) },
];

const REVIEWS = [
  { who: 'Shermaine L.', text: 'Clara listened to everything and the balayage grew out so softly, I went four months without a touch-up.' },
  { who: 'Priya K.', text: 'First keratin that actually survived Singapore humidity. Mei explained the aftercare so clearly.' },
  { who: 'Jasmine T.', text: 'Calm, beautiful space and zero hard-selling. Nadia gave me the best bob I have ever had.' },
];

const OUTLETS = [
  { id: 'tiong', name: 'Tiong Bahru', addr: '55 Tiong Bahru Rd, #01-00, Singapore 160055', mrt: '6 min walk from Tiong Bahru MRT', hours: [['Tue – Fri', '10am – 8pm'], ['Sat – Sun', '9am – 7pm'], ['Monday', 'Closed']] },
];

const OPEN_FROM = 10, OPEN_TO = 20;
const STORE_KEY = 'maisonlune-bookings';
