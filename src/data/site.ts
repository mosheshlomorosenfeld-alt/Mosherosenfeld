// One place to update links and the current era. Leave a URL empty ('') and the site
// shows a "coming soon" state instead of a broken link.
export const site = {
  artist: 'Moshe Rosenfeld',
  label: 'Rosenfeld Productions',
  email: 'booking.mosherosenfeld@gmail.com', // shown on the site and where the contact form sends
  instagram: 'https://www.instagram.com/moshe_rosenfeld19/',
  // Every Instagram account to show on the site. The first one is the main artist account.
  // Add more lines, e.g. { handle: 'rosenfeldproductions', label: 'Rosenfeld Productions' }.
  instagramAccounts: [
    { handle: 'moshe_rosenfeld19', label: 'Moshe Rosenfeld' },
    { handle: 'rosenfeld_productions', label: 'Rosenfeld Productions' },
  ],
  // Bandsintown artist ID from your artist page URL: bandsintown.com/a/12345678-moshe-rosenfeld → 'id_12345678'.
  // While empty, the Live page shows the placeholder show list instead of the live feed.
  bandsintown: '',
  tiktok: 'https://www.tiktok.com/@moshe_rosenfeld19',
  youtube: '', // e.g. 'https://www.youtube.com/@yourchannel'
  whatsapp: '', // WhatsApp channel invite link
  merch: '', // Printify storefront URL
  // The current era: whichever track id is featured in the hero.
  featuredTrack: 'mind-games',
  // Hero photo. Drop a portrait at public/moshe.jpg and set this to 'moshe.jpg'.
  heroPhoto: '',
};

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`;

export const bandsintownUrl = site.bandsintown
  ? `https://www.bandsintown.com/a/${site.bandsintown.replace(/^id_/, '')}`
  : '';
