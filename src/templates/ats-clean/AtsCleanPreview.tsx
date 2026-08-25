import { formatDateRange } from '../types'
import type { TemplateProps } from '../types'

export function AtsCleanPreview({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects } = data

  return (
    <div className="mx-auto max-w-[800px] bg-white p-8 text-gray-900">
      {/* Header */}
      <header className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold">{personalInfo.name || 'Your Name'}</h1>
        {personalInfo.title && <p className="mt-1 text-sm text-gray-600">{personalInfo.title}</p>}
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
            Summary
          </h2>
          <p className="text-sm leading-relaxed text-gray-700">{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-900">
            Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp) => (
              <div key={exp.id}>
                <h3 className="text-sm font-semibold">
                  {exp.role} {exp.company ? `— ${exp.company}` : ''}
                </h3>
                <p className="text-xs text-gray-500">
                  {formatDateRange(exp.startDate, exp.endDate)}
                </p>
                {exp.bullets.length > 0 && (
                  <ul className="ml-4 mt-1 list-disc space-y-1 text-sm text-gray-700">
                    {exp.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-900">
            Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className="mb-2">
              <h3 className="text-sm font-semibold">
                {edu.degree} {edu.institution ? `— ${edu.institution}` : ''}
              </h3>
              <p className="text-xs text-gray-500">{formatDateRange(edu.startDate, edu.endDate)}</p>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">Skills</h2>
          <p className="text-sm text-gray-700">{skills.map((s) => s.name).join(' · ')}</p>
        </section>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
            Languages
          </h2>
          <p className="text-sm text-gray-700">
            {languages
              .map((l) => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`)
              .join(' · ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
            Projects
          </h2>
          {projects.map((proj) => (
            <div key={proj.id} className="mb-2">
              <h3 className="text-sm font-semibold">
                {proj.name}{' '}
                {proj.link ? (
                  <span className="text-xs font-normal text-gray-500">— {proj.link}</span>
                ) : null}
              </h3>
              {proj.description && <p className="text-sm text-gray-700">{proj.description}</p>}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
