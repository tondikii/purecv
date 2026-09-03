export const seoConfig = {
  title: 'Prosume — Free AI Resume Builder That Works Offline',
  description:
    'Write a clean, ATS-friendly resume in minutes with Prosume. It works offline, keeps your resume on your device, and needs no account. Free, with no sign-up.',
  canonical: 'https://prosume.app/',
  og: {
    title: 'Prosume — Free AI Resume Builder That Works Offline',
    description:
      'Write a clean, ATS-friendly resume in minutes with Prosume. It works offline, keeps your resume on your device, and needs no account. Free, with no sign-up.',
    image: 'https://prosume.app/og-image.png',
    url: 'https://prosume.app/',
    type: 'website' as const,
  },
  twitter: {
    card: 'summary_large_image' as const,
    title: 'Prosume — Free AI Resume Builder That Works Offline',
    description:
      'Write a clean, ATS-friendly resume in minutes with Prosume. It works offline, keeps your resume on your device, and needs no account. Free, with no sign-up.',
    image: 'https://prosume.app/og-image.png',
  },
  robots: {
    landing: 'index, follow',
    builder: 'noindex, nofollow',
  },
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Prosume',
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
