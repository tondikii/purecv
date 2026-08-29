export const seoConfig = {
  title: 'PureCV — AI Resume Builder That Stays on Your Device',
  description:
    'Polished, ATS-ready resume in minutes with PureCV — AI writer that stays offline on your device. No account, no uploads, privacy-first. Free forever.',
  canonical: 'https://purecv.app/',
  og: {
    title: 'PureCV — AI Resume Builder That Stays on Your Device',
    description:
      'Polished, ATS-ready resume in minutes with PureCV — AI writer that stays offline on your device. No account, no uploads, privacy-first. Free forever.',
    image: 'https://purecv.app/og-image.png',
    url: 'https://purecv.app/',
    type: 'website' as const,
  },
  twitter: {
    card: 'summary_large_image' as const,
    title: 'PureCV — AI Resume Builder That Stays on Your Device',
    description:
      'Write a polished, ATS-ready resume in minutes with PureCV — an AI resume builder that stays offline on your device.',
    image: 'https://purecv.app/og-image.png',
  },
  robots: {
    landing: 'index, follow',
    builder: 'noindex, nofollow',
  },
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PureCV',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
      'offline resume builder',
      'ATS-ready templates',
      'AI writing assistant',
      'no account',
      'privacy-first',
    ],
  },
}
