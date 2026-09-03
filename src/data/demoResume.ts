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
    "Product marketing manager with 5 years across B2B SaaS and creative studios. I turn messy product updates into clear stories customers actually read, and I like owning the whole path — positioning, launch, enablement, and the numbers after. Recently rebuilt Northstar's onboarding flow and helped cut time-to-value by almost a third.",
  experience: [
    {
      id: 'exp-northstar',
      role: 'Product Marketing Manager',
      company: 'Northstar Labs',
      startDate: '2021-06',
      endDate: '2024-02',
      bullets: [
        'Led launch of Analytics 2.0 — coordinated product, sales, and design across 3 time zones. 1,200 teams activated in the first month.',
        'Rewrote onboarding emails and in-app checklists. Cut time for new hires to first value from 9 days to 6.',
        'Grew newsletter open rate from 31% to 53% by testing subject lines and pruning inactive subscribers.',
        'Built the enablement library sales still uses — 18 one-pagers, one voice, zero "which deck is current?" Slack threads.',
        'Ran win-loss interviews with 30 churned accounts. Findings reshaped the 2023 roadmap pricing tier.',
      ],
    },
    {
      id: 'exp-meridian',
      role: 'Marketing Coordinator',
      company: 'Meridian Studio',
      startDate: '2019-08',
      endDate: '2021-05',
      bullets: [
        'Ran the content calendar for a 12-person studio. Shipped 3 posts a week for a year without missing a deadline.',
        'Pitched and produced a customer story series. It now drives 22% of inbound demo requests.',
        'Set up the first lifecycle emails. They still run, quietly bringing back about 40 trial users a month.',
        'Organized two virtual conferences — 800 registrants, 41% attendance, zero fires (except one literal one in the kitchen).',
      ],
    },
    {
      id: 'exp-brightpath',
      role: 'Marketing Intern',
      company: 'Brightpath Agency',
      startDate: '2018-05',
      endDate: '2019-07',
      bullets: [
        "Wrote landing pages for 9 client campaigns. Two of them beat the agency's control for conversion rate.",
        'Built weekly reporting dashboards in Sheets, replacing a manual Friday-afternoon ritual nobody misses.',
        'Sat in on 20+ client calls taking notes and learning how agencies actually scope work.',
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
      bullets: [
        'Graduated with High Distinction — top 10% of the faculty.',
        "Wrote and defended a thesis on brand voice in B2B email, later reused as the content team's style guide.",
      ],
    },
    {
      id: 'edu-cert',
      degree: 'Certificate, Data Analysis for Marketers',
      institution: 'George Brown College',
      startDate: '2020-09',
      endDate: '2021-04',
      bullets: [
        'Capstone project analyzed 2 years of a retail email list — surfaced the segment strategy that informed Northstar’s re-engagement sends.',
      ],
    },
  ],
  skills: [
    { id: 'sk-1', name: 'Product positioning', category: 'Strategy', level: 5 },
    { id: 'sk-2', name: 'Lifecycle email', category: 'Strategy', level: 4 },
    { id: 'sk-3', name: 'Customer research', category: 'Strategy', level: 4 },
    { id: 'sk-4', name: 'Win-loss analysis', category: 'Strategy', level: 4 },
    { id: 'sk-5', name: 'Figma', category: 'Tools', level: 3 },
    { id: 'sk-6', name: 'SQL (basics)', category: 'Tools', level: 2 },
    { id: 'sk-7', name: 'HubSpot', category: 'Tools', level: 4 },
    { id: 'sk-8', name: 'Amplitude', category: 'Analytics', level: 3 },
  ],
  languages: [
    { id: 'lang-en', name: 'English', proficiency: 'Native' },
    { id: 'lang-fr', name: 'French', proficiency: 'Conversational' },
    { id: 'lang-es', name: 'Spanish', proficiency: 'Basic' },
  ],
  projects: [
    {
      id: 'proj-campaign',
      name: 'Analytics 2.0 Launch Hub',
      link: 'northstar.example.com/launch',
      description:
        'Single page that kept sales, support, and product on the same story for a 6-week launch. Still the reference doc for new hires.',
    },
    {
      id: 'proj-onboarding',
      name: 'Onboarding Rewrite',
      link: 'northstar.example.com/onboarding',
      description:
        '7-email sequence plus 4 checklists. Time-to-first-value dropped 33%, and support tickets about setup fell by half.',
    },
  ],
  meta: {
    templateId: 'ats-clean',
    updatedAt: new Date().toISOString(),
    showMadeWithProsume: false,
  },
}

export async function loadDemoResume(): Promise<ResumeData> {
  const { saveResume } = await import('../lib/db')
  await saveResume(demoResume)
  return demoResume
}
