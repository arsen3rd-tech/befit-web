import { readFileSync } from 'node:fs';

export interface Business {
  siteUrl: string;
  address: string;
  mapLink: string;
  phone: string;
  email: string;
  hours: { days: string; time: string }[];
  social: Record<string, string>;
  founded: string;
  story: string;
  facility: string;
  team: { name: string; role: string }[];
}

export const readBusiness = (root: URL): Business =>
  JSON.parse(readFileSync(new URL('business.json', root), 'utf8')) as Business;

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isWeb = (url: string) => /^https?:\/\//.test(url);

const openHours = (b: Business) => b.hours.filter((h) => h.days && h.time);
const people = (b: Business) => b.team.filter((p) => p.name);

export function missing(b: Business): string[] {
  const simple = (['siteUrl', 'address', 'phone', 'email', 'founded', 'story', 'facility'] as const).filter((k) => !b[k]);
  return [...simple, ...(openHours(b).length ? [] : ['hours']), ...(people(b).length ? [] : ['team'])];
}

const link = (href: string, text: string, external = false) =>
  `<a href="${escape(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${escape(text)}</a>`;
const paragraph = (text: string, placeholder: string) =>
  text ? `<p>${escape(text)}</p>` : `<p class="placeholder">[Placeholder: ${placeholder}]</p>`;

/** Replaces every {{name}} in a page with the matching detail, or a marked placeholder. */
export function fill(html: string, b: Business, path: string): string {
  const base = b.siteUrl.replace(/\/$/, '');
  const page = path.replace(/index\.html$/, '');
  const maps = isWeb(b.mapLink)
    ? b.mapLink
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`;
  const names: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok' };
  const social = Object.entries(b.social).filter(([, url]) => isWeb(url));

  const values: Record<string, string> = {
    address: b.address ? link(maps, b.address, true) : '[Street address, city]',
    hours: openHours(b).map((h) => `${escape(h.days)}: ${escape(h.time)}`).join('<br />') || '[Opening hours]',
    phone: b.phone ? link(`tel:${b.phone.replace(/[^+\d]/g, '')}`, b.phone) : '[Phone number]',
    email: b.email ? link(`mailto:${b.email}`, b.email) : '[Email address]',
    emailRaw: escape(b.email),
    social: social.length
      ? `<p class="social">${social.map(([key, url]) => link(url, names[key] ?? key, true)).join('')}</p>`
      : '',
    founded: paragraph(b.founded, 'when and why the center was founded'),
    story: paragraph(b.story, 'the story of the center'),
    facility: paragraph(b.facility, 'floor space, zones and amenities, with real photographs'),
    team: (people(b).length ? people(b) : Array.from({ length: 3 }, () => ({ name: '', role: '' })))
      .map((p) => `<li class="card"><h3${p.name ? '' : ' class="placeholder"'}>${escape(p.name) || '[Name]'}</h3><p>${escape(p.role) || '[Role]'}</p></li>`)
      .join('\n'),
    mapNote: b.address
      ? `Stylized illustration. ${link(maps, 'Get directions', true)}`
      : 'Illustration only. Directions follow once the address is known.',
    formNote: b.email
      ? 'Sending opens your own email app with the message filled in. This website stores nothing.'
      : 'This form is not connected yet, so messages cannot be sent.',
    head: '',
  };

  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? 'BeFit';
  const description = html.match(/name="description" content="(.*?)"/)?.[1] ?? '';
  const head = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="BeFit" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (base) {
    const url = escape(base);
    head.push(
      `<link rel="canonical" href="${url}${page}" />`,
      `<meta property="og:url" content="${url}${page}" />`,
      `<meta property="og:image" content="${url}/social-preview.png" />`,
    );
    if (b.address && page === '/') {
      const data = {
        '@context': 'https://schema.org',
        '@type': 'ExerciseGym',
        name: 'BeFit',
        url: base,
        address: b.address,
        ...(b.phone && { telephone: b.phone }),
        ...(b.email && { email: b.email }),
      };
      head.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);
    }
  }
  values.head = head.join('\n    ');

  return html.replace(/\{\{(\w+)\}\}/g, (whole, name: string) => values[name] ?? whole);
}
