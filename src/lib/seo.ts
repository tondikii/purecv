/**
 * Single source of truth for every SEO tag: title, description, canonical,
 * Open Graph, Twitter card, robots, and JSON-LD structured data.
 *
 * Host note: the live deployment is the Firebase project `prosume-ai`
 * (https://prosume-ai.web.app). Every canonical/OG/sitemap/robots URL must
 * point there — do NOT switch back to a different domain (T-56).
 */
export const siteUrl = 'https://prosume-ai.web.app'

export type FaqItem = { q: string; a: string }

/**
 * On-page FAQ copy. Lives here (not in Landing.tsx) so the visible FAQ and the
 * FAQPage JSON-LD below can never drift apart.
 */
export const faqItems: FaqItem[] = [
  {
    q: 'Will my resume get through ATS?',
    a: "One column of real, selectable text. No tables, no images, no text-as-picture — that's exactly what scanners expect.",
  },
  {
    q: 'Is Prosume a free CV maker?',
    a: 'Yes — free, with no account and no hidden export fee. Build as many CVs as you like and download each one as a clean A4 PDF.',
  },
  {
    q: 'How does the AI writing work?',
    a: 'A suggestion shows up in the form and you decide — keep it or discard it. Nothing changes until you accept.',
  },
  {
    q: 'Where is my data stored?',
    a: "In your browser's IndexedDB, same as your other site data. Nothing syncs to a server, and you can export a JSON backup any time.",
  },
  {
    q: 'Do I need to create an account to use the resume builder?',
    a: 'No. The builder, autosave, and PDF export all run in your browser — your data never touches a server.',
  },
]

export const seoConfig = {
  siteUrl,
  title: 'Prosume — Free Resume Builder & CV Maker, Works Offline',
  description:
    'Create a free CV or resume with Prosume — an ATS-friendly resume maker and CV builder that works offline, needs no account, keeps your data on your device.',
  canonical: `${siteUrl}/`,
  og: {
    title: 'Prosume — Free Resume Builder & CV Maker, Works Offline',
    description:
      'Create a free CV or resume with Prosume — an ATS-friendly resume maker and CV builder that works offline, needs no account, keeps your data on your device.',
    image: `${siteUrl}/og-image.png`,
    url: `${siteUrl}/`,
    type: 'website' as const,
    locale: 'en_US',
    siteName: 'Prosume',
  },
  twitter: {
    card: 'summary_large_image' as const,
    title: 'Prosume — Free Resume Builder & CV Maker, Works Offline',
    description:
      'Create a free CV or resume with Prosume — an ATS-friendly resume maker and CV builder that works offline, needs no account, keeps your data on your device.',
    image: `${siteUrl}/og-image.png`,
  },
  robots: {
    landing: 'index, follow',
    builder: 'noindex, nofollow',
  },
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Prosume',
        url: `${siteUrl}/`,
        image: `${siteUrl}/og-image.png`,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Resume/CV builder',
        operatingSystem: 'Web',
        inLanguage: 'en',
        description:
          'Free resume builder and CV maker that works offline, needs no account, and keeps your data on your device.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'free resume builder',
          'CV maker',
          'CV builder',
          'resume maker',
          'offline resume builder',
          'ATS-ready templates',
          'no account',
          'privacy-first',
        ],
      },
      {
        '@type': 'WebSite',
        name: 'Prosume',
        url: `${siteUrl}/`,
        inLanguage: 'en',
        description:
          'Free, offline CV maker and resume builder that keeps your data on your device.',
      },
      {
        '@type': 'FAQPage',
        name: 'Prosume FAQ',
        inLanguage: 'en',
        mainEntity: faqItems.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  },
}
