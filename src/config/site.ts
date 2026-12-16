/**
 * Site-wide contact settings.
 * Fill `email` and the social URLs when ready — empty values are simply not rendered.
 */
export const site = {
  name: 'ENYSI DIGITAL',
  url: 'https://enysidigital.netlify.app', // live on Netlify; change if a custom domain is added
  whatsapp: '905435662983', // international format, digits only (used for wa.me links)
  phoneDisplay: '+90 543 566 29 83',
  email: '',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/enysidigital/' },
    { label: 'LinkedIn', url: '' },
    { label: 'Behance', url: '' },
  ],
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
