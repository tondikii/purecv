import { formatDateRange } from '../types'
import type { TemplateProps } from '../types'

export function MinimalPreview({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects } = data

  return (
    <div className="mx-auto max-w-[700px] bg-white p-8 text-gray-900">
      <header className="mb-8">
        <h1 className="text-4xl font-light tracking-tight">{personalInfo.name || 'Your Name'}</h1>
        {personalInfo.title && (
          <p className="mt-2 text-sm uppercase tracking-widest text-gray-500">
            {personalInfo.title}
          </p>
        )}
        <div className="mt-3 text-xs text-gray-500">
          {[personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.website]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </header>

      {summary && (
        <section className="mb-8">
          <p className="text-sm leading-relaxed text-gray-700">{summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest">
            Experience
          </h2>
          {experience.map((exp) => (
            <div key={exp.id} className="mb-4">
              <div className="flex justify-between">
                <h3 className="text-sm font-medium">{exp.role}</h3>
                <span className="text-xs text-gray-500">
                  {formatDateRange(exp.startDate, exp.endDate)}
                </span>
              </div>
              {exp.company && <p className="text-xs italic text-gray-600">{exp.company}</p>}
              <ul className="ml-4 mt-1 list-disc text-sm text-gray-700">
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {education.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest">
            Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className="mb-3">
              <p className="text-sm font-medium">{edu.degree}</p>
              <p className="text-xs text-gray-600">
                {edu.institution}{' '}
                {formatDateRange(edu.startDate, edu.endDate)
                  ? `· ${formatDateRange(edu.startDate, edu.endDate)}`
                  : ''}
              </p>
            </div>
          ))}
        </section>
      )}

      {skills.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest">
            Skills
          </h2>
          <p className="text-sm text-gray-700">{skills.map((s) => s.name).join('  ·  ')}</p>
        </section>
      )}

      {languages.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest">
            Languages
          </h2>
          <p className="text-sm text-gray-700">
            {languages
              .map((l) => `${l.name}${l.proficiency ? ` — ${l.proficiency}` : ''}`)
              .join('  ·  ')}
          </p>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest">
            Projects
          </h2>
          {projects.map((p) => (
            <div key={p.id} className="mb-3">
              <p className="text-sm font-medium">
                {p.name} <span className="text-xs font-normal text-gray-500">{p.link}</span>
              </p>
              <p className="text-sm text-gray-700">{p.description}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
