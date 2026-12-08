import { daysFromToday } from './dates'
import type {
  Application,
  ApplicationStatus,
  Interview,
  Notification,
  Profile,
  WorkArrangement,
} from './types'

export const mockProfile: Profile = {
  fullName: 'Maya Okafor',
  email: 'maya.okafor@example.com',
  headline: 'Frontend Engineer',
  skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Accessibility', 'Jest', 'GraphQL', 'Figma'],
  summary:
    'Frontend engineer with 5 years of experience building accessible, performant product interfaces for B2B SaaS. I enjoy design systems, collaborating closely with designers and turning complex workflows into calm, usable screens.',
  preferredLocation: 'London, UK',
  workArrangement: 'hybrid',
}

type Seed = [
  company: string,
  title: string,
  location: string,
  arrangement: WorkArrangement,
  status: ApplicationStatus,
  appliedOffset: number | null,
  followUpOffset: number | null,
  salary: string,
]

const seeds: Seed[] = [
  ['Linear', 'Senior Frontend Engineer', 'London, UK', 'remote', 'interview', -18, 2, '£85k – £100k'],
  ['Monzo', 'Product Engineer, Web', 'London, UK', 'hybrid', 'applied', -9, 1, '£75k – £90k'],
  ['Figma', 'Software Engineer, Editor', 'London, UK', 'hybrid', 'interview', -21, 4, '£90k – £110k'],
  ['Stripe', 'Frontend Engineer, Dashboard', 'Dublin, IE', 'hybrid', 'offer', -35, null, '€95k – €115k'],
  ['Vercel', 'Design Engineer', 'Remote, EU', 'remote', 'applied', -6, 3, '£80k – £95k'],
  ['Notion', 'Frontend Engineer, Growth', 'London, UK', 'onsite', 'rejected', -40, null, '£80k – £95k'],
  ['Wise', 'Senior Web Engineer', 'London, UK', 'hybrid', 'applied', -12, -1, '£80k – £95k'],
  ['Deliveroo', 'Frontend Engineer, Consumer', 'London, UK', 'hybrid', 'saved', null, 5, '£70k – £85k'],
  ['GoCardless', 'Software Engineer, UI Platform', 'London, UK', 'hybrid', 'interview', -15, 6, '£75k – £90k'],
  ['Spotify', 'Web Engineer, Creator Tools', 'Stockholm, SE', 'hybrid', 'rejected', -45, null, 'SEK 750k'],
  ['Shopify', 'Senior Frontend Developer', 'Remote, EU', 'remote', 'applied', -4, 7, '£85k – £100k'],
  ['Revolut', 'Frontend Engineer, Web App', 'London, UK', 'onsite', 'saved', null, 3, '£70k – £90k'],
  ['Intercom', 'Product Engineer', 'Dublin, IE', 'hybrid', 'applied', -10, 0, '€80k – €95k'],
  ['Canva', 'Frontend Engineer, Design Systems', 'Remote, EU', 'remote', 'interview', -20, 1, '£80k – £95k'],
  ['Airtable', 'Software Engineer, Interfaces', 'London, UK', 'hybrid', 'saved', null, null, '£85k – £100k'],
  ['Octopus Energy', 'Frontend Developer', 'London, UK', 'hybrid', 'applied', -14, -2, '£60k – £75k'],
  ['Miro', 'Senior Frontend Engineer', 'Amsterdam, NL', 'hybrid', 'rejected', -38, null, '€85k – €100k'],
  ['Ocado Technology', 'UI Engineer', 'Hatfield, UK', 'onsite', 'applied', -7, 4, '£60k – £70k'],
  ['Cleo', 'Frontend Engineer', 'London, UK', 'hybrid', 'saved', null, 6, '£65k – £80k'],
  ['Synthesia', 'Frontend Engineer, Studio', 'London, UK', 'hybrid', 'applied', -3, 8, '£75k – £90k'],
  ['Pleo', 'Web Engineer', 'Copenhagen, DK', 'remote', 'rejected', -30, null, 'DKK 750k'],
  ['Multiverse', 'Senior Software Engineer, Web', 'London, UK', 'remote', 'applied', -11, 2, '£80k – £90k'],
  ['Hopin', 'Frontend Engineer', 'Remote, UK', 'remote', 'saved', null, null, '£65k – £80k'],
  ['Elastic', 'Senior UI Engineer, Kibana', 'Remote, EU', 'remote', 'interview', -25, 3, '£85k – £100k'],
]

function slug(company: string) {
  return company.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function buildDescription(company: string, title: string): string {
  return `${company} is hiring a ${title} to help build fast, accessible and delightful product experiences used by millions of people.

What you'll do
- Build and ship user-facing features in React and TypeScript, working closely with design and product.
- Contribute to our component library and design system, raising the bar for accessibility and performance.
- Collaborate on technical design, review code and mentor other engineers.
- Measure the impact of your work and iterate based on data and customer feedback.

What we're looking for
- Strong experience with React, TypeScript and modern CSS.
- A track record of shipping high-quality web applications at scale.
- Experience with testing (Jest, Playwright or similar) and CI/CD.
- Familiarity with GraphQL or REST API design.

Nice to have
- Experience with Next.js and server-side rendering.
- Familiarity with design tools such as Figma.
- Experience with performance profiling and web vitals.`
}

export const mockApplications: Application[] = seeds.map((seed, index) => {
  const [company, title, location, workArrangement, status, appliedOffset, followUpOffset, salary] = seed
  const id = `app-${String(index + 1).padStart(3, '0')}`
  const createdOffset = appliedOffset ?? -(index % 6) - 1
  const notes =
    index % 3 === 0
      ? [
          {
            id: `${id}-n1`,
            content: `Found the role via a referral from a former colleague at ${company}.`,
            createdAt: `${daysFromToday(createdOffset)}T09:30:00.000Z`,
          },
          {
            id: `${id}-n2`,
            content: 'Tailored CV to highlight design system and accessibility work.',
            createdAt: `${daysFromToday(createdOffset + 1)}T14:10:00.000Z`,
          },
        ]
      : index % 3 === 1
        ? [
            {
              id: `${id}-n1`,
              content: 'Recruiter mentioned the team is growing quickly next quarter.',
              createdAt: `${daysFromToday(createdOffset + 1)}T11:00:00.000Z`,
            },
          ]
        : []

  return {
    id,
    company,
    title,
    location,
    workArrangement,
    status,
    jobUrl: `https://careers.${slug(company)}.example.com/jobs/${1200 + index}`,
    appliedDate: appliedOffset === null ? null : daysFromToday(appliedOffset),
    followUpDate: followUpOffset === null ? null : daysFromToday(followUpOffset),
    salary,
    description: buildDescription(company, title),
    notes,
    analysis:
      index === 0
        ? {
            jobTitle: title,
            summary:
              'A senior IC role focused on building polished, high-performance product UI in React and TypeScript, with strong ownership over the design system and close collaboration with design.',
            requiredSkills: ['React', 'TypeScript', 'CSS', 'Testing', 'Performance'],
            preferredSkills: ['Next.js', 'GraphQL', 'Figma'],
            matchingSkills: ['React', 'TypeScript', 'Next.js', 'GraphQL', 'Figma'],
            skillGaps: ['Performance profiling', 'Playwright'],
            interviewTopics: [
              'Building accessible components',
              'State management trade-offs',
              'Rendering performance and profiling',
              'Design system governance',
            ],
            recommendations: [
              'Prepare a story about improving a design system adoption metric.',
              'Brush up on React profiling tools and web vitals.',
              'Review how you would structure end-to-end tests with Playwright.',
            ],
            matchScore: 82,
            analysedAt: `${daysFromToday(-16)}T10:00:00.000Z`,
          }
        : null,
    createdAt: `${daysFromToday(createdOffset)}T08:00:00.000Z`,
  }
})

export const mockInterviews: Interview[] = [
  {
    id: 'int-001',
    applicationId: 'app-001',
    date: daysFromToday(1),
    time: '10:00',
    durationMinutes: 60,
    type: 'technical',
    interviewer: 'Sam Patel, Staff Engineer',
    prepNotes: 'Pair programming exercise in React. Revisit keyboard navigation patterns and list virtualisation.',
  },
  {
    id: 'int-002',
    applicationId: 'app-003',
    date: daysFromToday(3),
    time: '14:30',
    durationMinutes: 45,
    type: 'behavioral',
    interviewer: 'Jordan Lee, Engineering Manager',
    prepNotes: 'Prepare STAR stories on cross-team collaboration and handling ambiguous requirements.',
  },
  {
    id: 'int-003',
    applicationId: 'app-009',
    date: daysFromToday(5),
    time: '11:00',
    durationMinutes: 30,
    type: 'phone',
    interviewer: 'Priya Shah, Talent Partner',
    prepNotes: 'Confirm salary expectations and hybrid working pattern.',
  },
  {
    id: 'int-004',
    applicationId: 'app-014',
    date: daysFromToday(7),
    time: '16:00',
    durationMinutes: 90,
    type: 'panel',
    interviewer: 'Design Systems team',
    prepNotes: 'Present a case study on component API design. Bring examples of token architecture.',
  },
  {
    id: 'int-005',
    applicationId: 'app-024',
    date: daysFromToday(9),
    time: '09:30',
    durationMinutes: 60,
    type: 'video',
    interviewer: 'Alex Romero, Senior Engineer',
    prepNotes: 'Read up on Kibana architecture and data visualisation libraries.',
  },
  {
    id: 'int-006',
    applicationId: 'app-001',
    date: daysFromToday(-10),
    time: '13:00',
    durationMinutes: 30,
    type: 'phone',
    interviewer: 'Chris Novak, Recruiter',
    prepNotes: 'Intro call. Went well — moved to technical stage.',
  },
  {
    id: 'int-007',
    applicationId: 'app-004',
    date: daysFromToday(-20),
    time: '15:00',
    durationMinutes: 60,
    type: 'technical',
    interviewer: 'Dana Fox, Engineering Lead',
    prepNotes: 'Built a filterable table. Discussed accessibility of data grids.',
  },
  {
    id: 'int-008',
    applicationId: 'app-004',
    date: daysFromToday(-12),
    time: '10:30',
    durationMinutes: 120,
    type: 'onsite',
    interviewer: 'Dashboard team',
    prepNotes: 'Final round onsite. Received positive feedback on system design.',
  },
  {
    id: 'int-009',
    applicationId: 'app-006',
    date: daysFromToday(-28),
    time: '12:00',
    durationMinutes: 45,
    type: 'video',
    interviewer: 'Robin Hart, Engineering Manager',
    prepNotes: 'Growth experimentation discussion.',
  },
]

export const mockNotifications: Notification[] = [
  {
    id: 'ntf-1',
    title: 'Technical interview tomorrow',
    description: 'Linear · Senior Frontend Engineer at 10:00 AM',
    href: '/dashboard/interviews',
    read: false,
  },
  {
    id: 'ntf-2',
    title: 'Follow-up overdue',
    description: 'Wise · Senior Web Engineer was due yesterday',
    href: '/dashboard/applications/app-007',
    read: false,
  },
  {
    id: 'ntf-3',
    title: 'Offer received',
    description: 'Stripe · Frontend Engineer, Dashboard',
    href: '/dashboard/applications/app-004',
    read: true,
  },
]
