import type { ResumeData } from '../types/resume'

export const demoResume: ResumeData = {
  personalInfo: {
    name: 'Alex Morgan',
    title: 'Product Marketing Manager',
    email: 'alex.morgan@example.com',
    phone: '+1 (416) 555-0142',
    location: 'Toronto, Canada',
    website: 'alexmorgan.design',
  },
  summary:
    "Product marketing manager with 4 years in B2B SaaS. I turn messy product updates into clear stories customers actually read. Recently rebuilt Northstar's onboarding flow and helped cut time-to-value by almost a third.",
  experience: [
    {
      id: 'exp-northstar',
      role: 'Product Marketing Manager',
      company: 'Northstar Labs',
      startDate: '2021-06',
      endDate: '2024-02',
      bullets: [
        'Led launch of Analytics 2.0 — coordinated product, sales, and design. 1,200 teams activated in the first month.',
        'Rewrote onboarding emails and in-app checklists. Cut time for new hires to first value from 9 days to 6.',
        'Grew newsletter open rate from 31% to 53% by testing subject lines and pruning inactive subscribers.',
        'Built the library of one-pagers sales still uses — 18 decks, one voice.',
      ],
    },
    {
      id: 'exp-meridian',
      role: 'Marketing Coordinator',
      company: 'Meridian Studio',
      startDate: '2019-08',
      endDate: '2021-05',
      bullets: [
        'Ran content calendar for a 12-person studio. Shipped 3 posts a week for a year without missing a deadline.',
        'Pitched and produced a customer story series. It now drives 22% of inbound demo requests.',
        'Set up the first lifecycle emails. They still run, quietly bringing back about 40 trial users a month.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-uoft',
      degree: 'B.A. Communications — Honours',
      institution: 'University of Toronto',
      startDate: '2015-09',
      endDate: '2019-05',
    },
  ],
  skills: [
    { id: 'sk-1', name: 'Product positioning', category: 'Strategy', level: 5 },
    { id: 'sk-2', name: 'Lifecycle email', category: 'Strategy', level: 4 },
    { id: 'sk-3', name: 'Customer research', category: 'Strategy', level: 4 },
    { id: 'sk-4', name: 'Figma', category: 'Tools', level: 3 },
    { id: 'sk-5', name: 'SQL (basics)', category: 'Tools', level: 2 },
  ],
  languages: [
    { id: 'lang-en', name: 'English', proficiency: 'Native' },
    { id: 'lang-fr', name: 'French', proficiency: 'Conversational' },
  ],
  projects: [
    {
      id: 'proj-campaign',
      name: 'Analytics 2.0 Launch Hub',
      link: 'https://northstar.example.com/launch',
      description:
        'Single page that kept sales, support, and product on the same story. I wrote it, you can still read it.',
    },
  ],
  meta: {
    templateId: 'ats-clean',
    updatedAt: new Date().toISOString(),
    showMadeWithPureCV: false,
  },
}

export async function loadDemoResume(): Promise<ResumeData> {
  const { saveResume } = await import('../lib/db')
  await saveResume(demoResume)
  return demoResume
}
