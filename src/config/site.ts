export type ContentField = { label: string; value: string; href?: string };
export type Chapter = {
  id: string; nav: string; eyebrow: string; title: [string, string?];
  fields: ContentField[]; projectIds?: string[];
  action?: { label: string; target: number };
};
export const site = {
  name: 'Haar', subtitle: 'Content · Community · Communication',
  title: 'Haar — Personal Portfolio',
  quote: ['Among countless choices,', 'walk towards yourself'],
};
export const chapters: Chapter[] = [
  { id: 'home', nav: 'Home', eyebrow: site.subtitle, title: ['Haar.'], fields: [],
    action: { label: 'Experience', target: 1 } },
  { id: 'experience', nav: 'Experience', eyebrow: 'Internship & Projects', title: ['My', 'Experience'],
    fields: [], projectIds: ['east-buy-community', 'innovation-research'] },
  { id: 'campus', nav: 'Campus', eyebrow: 'Leadership & Community', title: ['On', 'Campus'],
    fields: [], projectIds: ['campus-content', 'campus-publicity'] },
  { id: 'about', nav: 'About', eyebrow: 'Education · Skills · Life', title: ['About', 'Me'],
    fields: [], projectIds: ['tianjin-university', 'hunan-university', 'professional-skills', 'life-personality'] },
  { id: 'contact', nav: 'Contact', eyebrow: 'Get in Touch', title: ['Let’s', 'Connect'],
    fields: [{ label: 'Email', value: 'haar1105@163.com', href: 'mailto:haar1105@163.com' },
      { label: 'Phone', value: '+86 150 4574 7789', href: 'tel:+8615045747789' }],
    action: { label: 'Back to beginning', target: 0 } },
];
