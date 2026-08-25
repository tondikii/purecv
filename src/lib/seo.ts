export const seoConfig = {
  title: 'PureCV — Free, Offline Resume Builder on Your Device',
  description:
    'Build an ATS-ready resume in minutes with PureCV — the offline resume builder that stays on your device. No account, no uploads, privacy-first. Free forever.',
  canonical: 'https://purecv.app/',
  og: {
    title: 'PureCV — Free, Offline Resume Builder on Your Device',
    description:
      'Build an ATS-ready resume in minutes with PureCV — the offline resume builder that stays on your device. No account, no uploads, privacy-first. Free forever.',
    image: 'https://purecv.app/og-image.png',
    url: 'https://purecv.app/',
    type: 'website' as const,
  },
  twitter: {
    card: 'summary_large_image' as const,
    title: 'PureCV — Free, Offline Resume Builder on Your Device',
    description:
      'Build an ATS-ready resume in minutes with PureCV — the offline resume builder that stays on your device.',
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
    featureList: ['offline resume builder', 'ATS-ready templates', 'no account', 'privacy-first'],
  },
}
