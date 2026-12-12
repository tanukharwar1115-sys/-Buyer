// Everything you need to edit lives here: names, copy, prices, links, images.

// 'INR' or 'USD'. Switches every price, the stats and the budget dropdown.
export const CURRENCY = 'INR'
const money = (inr, usd) => (CURRENCY === 'INR' ? `₹${inr}` : `$${usd}`)

export const agent = {
  name: 'Anaya Rathore',
  title: 'Principal Broker, Luxury Residences',
  city: 'Goa',
  licence: 'RERA No. A00000000000',
  phone: '+91 00000 00000',
  whatsapp: '910000000000', // country code and number, digits only
  email: 'hello@example.com',
  office: ['Rathore Residences', 'Marina Road, Harbour Bay', 'Goa'],
  portrait: '1781888681811-332968760c2a',
  bio: [
    'I represent a small number of exceptional homes in Goa at any one time. It means every seller has my full attention, and every buyer hears the truth about a property before they fall for it.',
    'My work began in architecture, and I still read a house that way: how the light moves through it, how it was built, and how it will feel to live in ten years from now.',
    'Most of my clients come by introduction, and many of their homes are sold privately. If you are only beginning to think about a move, that is a good time to talk.',
  ],
  more: [
    'Every instruction starts with a walk through the house and an honest opinion on price. From there my team handles photography, private viewings, negotiation and paperwork, so you deal with one person throughout.',
    'For buyers, I keep a short brief and a long memory. When the right home comes up, on the market or off it, you will hear from me first.',
  ],
}

// Replace each URL with your own profile.
export const socials = [
  { name: 'Instagram', url: 'https://www.instagram.com/' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { name: 'YouTube', url: 'https://www.youtube.com/' },
  { name: 'Facebook', url: 'https://www.facebook.com/' },
]

export const nav = [
  ['Properties', '#properties'],
  ['About', '#about'],
  ['Team', '#team'],
  ['Neighborhoods', '#neighborhoods'],
  ['Contact', '#contact'],
]

// Image values are Unsplash photo ids. After adding one, run: npm run photos
// Files in /public. The poster shows while the video loads.
// Clip: mixkit.co no. 5363, Mixkit Stock Video Free License.
export const hero = { video: '/hero.mp4', poster: '/hero.jpg' }

export const listings = [
  {
    badge: 'For Sale',
    name: 'The Clifftop Villa',
    price: money('48.5 Cr', '5,800,000'),
    specs: ['5 BD', '6 BA', '4,200 SQ FT'],
    address: '12 Cliff Road, Goa',
    text: 'A whitewashed villa set directly above the water, with a lap pool running parallel to the shore. Every principal room opens to the sea.',
    image: '1600541205154-9d70531ed99b',
    alt: 'Aerial view of a white villa with a long pool beside a rocky shoreline',
    gallery: ['1613490493576-7fde63acd811', '1600607687939-ce8a6c25118c', '1600607687920-4e2a09cf159d'],
  },
  {
    badge: 'New',
    name: 'Woodland Estate',
    price: money('72 Cr', '8,600,000'),
    specs: ['7 BD', '9 BA', '11,400 SQ FT'],
    address: '4 Forest Drive, Goa',
    text: 'A slate-roofed estate hidden in mature woodland, reached by its own private drive. Pool terrace, guest wing and complete seclusion.',
    image: '1635111057505-3b7dcc2b72fb',
    alt: 'Aerial view of a large slate-roofed estate surrounded by dark woodland',
    gallery: ['1600585154340-be6161a56a0c', '1600566753086-00f18fb6b3ea', '1616486338812-3dadae4b4ace'],
  },
  {
    badge: 'For Sale',
    name: 'Fairway House',
    price: money('36 Cr', '4,300,000'),
    specs: ['4 BD', '5 BA', '5,150 SQ FT'],
    address: '27 Fairway Lane, Goa',
    text: 'Clean modern lines over three levels, with a timber deck and pool facing the trees. Built for long evenings outdoors.',
    image: '1717167398882-15d1cefd22f6',
    alt: 'Elevated view of a modern white villa with a pool and timber deck',
    gallery: ['1582268611958-ebfd161ef9cf', '1600210492486-724fe5c67fb0', '1600607687939-ce8a6c25118c'],
  },
  {
    badge: 'New',
    name: 'The Garden Residence',
    price: money('95 Cr', '11,400,000'),
    specs: ['8 BD', '8 BA', '14,800 SQ FT'],
    address: '1 Orchard Avenue, Goa',
    text: 'A courtyard house in terracotta and stone, restored over six years. It stands in formal gardens that were laid out with the original home.',
    image: '1760972543716-eb03ada2adb4',
    alt: 'Aerial view of a terracotta-roofed courtyard house in formal gardens',
    gallery: ['1416331108676-a22ccb276e35', '1616486338812-3dadae4b4ace', '1600210492486-724fe5c67fb0'],
  },
]

export const projectsBanner = {
  image: '1785301512903-3629f8ea8ff7',
  alt: 'Aerial view of a residential development wrapped around a turquoise cove',
}

export const projects = [
  { name: 'Cove Residences', area: 'Harbour Bay', status: 'Launching soon', from: money('14 Cr', '1,700,000'), image: '1776761363364-e7004e80e58f' },
  { name: 'The Amber', area: 'Palm Coast', status: 'Under construction', from: money('6.5 Cr', '780,000'), image: '1567684014761-b65e2e59b9eb' },
  { name: 'One Meridian', area: 'Palm Coast', status: 'Final release', from: money('22 Cr', '2,600,000'), image: '1613977257363-707ba9348227' },
  { name: 'Pavilion Houses', area: 'Fairway Hills', status: 'Ready to move', from: money('18 Cr', '2,150,000'), image: '1600566753190-17f0baa2a6c3' },
  { name: 'Lagoon Club', area: 'The Cape', status: 'Launching soon', from: money('11 Cr', '1,300,000'), image: '1571896349842-33c89424de2d' },
]

export const stats = [
  [money('2,400 Cr', '290M'), 'Sales Volume'],
  ['320', 'Homes Sold'],
  ['18', 'Years'],
  ['4.9', 'Client Rating'],
]

export const team = [
  { name: 'Kabir Menon', role: 'Head of Sales', image: '1560250097-0b93528c311a' },
  { name: 'Leela Fernandes', role: 'Buyer Advisory', image: '1573497019940-1c28c88b4f3e' },
  { name: 'Rohan D’Souza', role: 'New Projects', image: '1770510067230-1059f0776b3a' },
  { name: 'Mira Kapadia', role: 'Client Relations', image: '1580489944761-15a19d654956' },
]

export const neighborhoods = [
  { name: 'The Cape', note: 'Clifftop homes and open water', image: '1495171081156-cc1209ddf6a0' },
  { name: 'Palm Coast', note: 'Villas a few steps from the sand', image: '1729720281771-b790dfb6ec7f' },
  { name: 'Fairway Hills', note: 'Modern villas along the greens', image: '1717167398830-05e70ed34b67' },
  { name: 'Harbour Bay', note: 'Terraces overlooking the marina', image: '1780369477032-4d3079b56148' },
]

export const demoNotice = 'Demo website. Names, listings, reviews and figures are fictional.' // '' hides it

// Sample wording. Replace with real client quotes before launch.
export const testimonials = [
  { quote: 'We saw three homes in total. The third was ours, and it had never been advertised.', by: 'Sample review', detail: 'Buyer, The Cape' },
  { quote: 'The advice was to wait until spring. It cost a commission that year and made us a far better sale.', by: 'Sample review', detail: 'Seller, Fairway Hills' },
  { quote: 'Calm, precise and always reachable. It felt like having an architect and a lawyer in the same room.', by: 'Sample review', detail: 'Buyer, Palm Coast' },
]

export const budgets =
  CURRENCY === 'INR'
    ? ['Under ₹10 Cr', '₹10 Cr to ₹25 Cr', '₹25 Cr to ₹50 Cr', 'Above ₹50 Cr']
    : ['Under $1M', '$1M to $3M', '$3M to $6M', 'Above $6M']

// Leave empty to open the visitor's email app with the enquiry filled in.
// Or paste a form endpoint (Formspree, your own API) that accepts JSON via POST.
export const formEndpoint = ''

// Photos on the moving wall before the contact section. The first one opens it full screen.
export const wall = [
  '1613490493576-7fde63acd811', '1616486338812-3dadae4b4ace', '1613977257363-707ba9348227', '1600607687939-ce8a6c25118c', '1523217582562-09d0def993a6', '1600541205154-9d70531ed99b',
  '1600566753190-17f0baa2a6c3', '1600210492486-724fe5c67fb0', '1582268611958-ebfd161ef9cf', '1600585154340-be6161a56a0c', '1600607687920-4e2a09cf159d',
  '1495171081156-cc1209ddf6a0', '1600566753086-00f18fb6b3ea', '1580587771525-78b9dba3b914', '1600573472592-401b489a3cdc', '1512917774080-9991f1c4c750',
  '1600607687939-ce8a6c25118c', '1635111057505-3b7dcc2b72fb', '1600596542815-ffad4c1539a9', '1616486338812-3dadae4b4ace', '1571896349842-33c89424de2d',
  '1600607687920-4e2a09cf159d', '1760972543716-eb03ada2adb4', '1600210492486-724fe5c67fb0', '1600047509807-ba8f99d2cdde', '1523217582562-09d0def993a6',
]
