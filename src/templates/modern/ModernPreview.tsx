import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'

export function ModernPreview({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects } = data

  return (
    <div className="mx-auto max-w-[800px] bg-white text-gray-900">
      {/* Header with accent */}
      <header className="bg-gray-900 p-6 text-white">
        <h1 className="text-3xl font-bold">{personalInfo.name || 'Your Name'}</h1>
        {personalInfo.title && <p className="mt-1 text-sm text-gray-300">{personalInfo.title}</p>}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      <div className="grid md:grid-cols-[1.7fr_0.9fr]">
        {/* Main column */}
        <div className="p-6">
          {summary && (
            <section className="mb-6">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
                Summary
              </h2>
              <p className="text-sm leading-relaxed text-gray-700">{summary}</p>
            </section>
          )}
          {experience.length > 0 && (
            <section className="mb-6">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-900">
                Experience
              </h2>
              {experience.map((exp) => (
                <div key={exp.id} className="mb-4">
                  <h3 className="text-sm font-semibold">
                    {exp.role}{' '}
                    <span className="font-normal text-gray-500">
                      {exp.company ? `· ${exp.company}` : ''}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500">
                    {formatDateRange(exp.startDate, exp.endDate)}
                  </p>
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
            <section className="mb-6">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
                Education
              </h2>
              {education.map((edu) => (
                <div key={edu.id} className="mb-2">
                  <p className="text-sm font-semibold">
                    {edu.degree} <span className="font-normal">{edu.institution}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateRange(edu.startDate, edu.endDate)}
                  </p>
                </div>
              ))}
            </section>
          )}
          {projects.length > 0 && (
            <section className="mb-6">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
                Projects
              </h2>
              {projects.map((p) => (
                <div key={p.id} className="mb-2">
                  <p className="text-sm font-semibold">
                    {p.name} <span className="text-xs font-normal text-gray-500">{p.link}</span>
                  </p>
                  <p className="text-sm text-gray-700">{p.description}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Sidebar accent for skills/languages */}
        <div className="bg-gray-50 p-6">
          {skills.length > 0 && (
            <section className="mb-6">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-900">
                Skills
              </h2>
              <div className="space-y-2">
                {groupSkills(skills).map((g) => (
                  <div key={g.category} className="mb-3">
                    <p className="text-xs font-semibold text-gray-900">{g.category}</p>
                    {skills
                      .filter((s) => (s.category || 'General') === g.category)
                      .map((s) => (
                        <div key={s.id} className="mt-1.5">
                          <div className="flex justify-between text-xs">
                            <span>{s.name}</span>
                            <span className="text-gray-500">{s.level}/5</span>
                          </div>
                          <div
                            className="mt-1 h-1.5 rounded bg-gray-200"
                            role="progressbar"
                            aria-valuenow={s.level}
                            aria-valuemin={1}
                            aria-valuemax={5}
                            aria-label={`Skill level for ${s.name}`}
                          >
                            <div
                              className="h-1.5 rounded bg-gray-900"
                              style={{ width: `${(s.level / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            </section>
          )}
          {languages.length > 0 && (
            <section className="mb-6">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-900">
                Languages
              </h2>
              <ul className="space-y-1 text-sm text-gray-700">
                {languages.map((l) => (
                  <li key={l.id}>
                    {l.name}{' '}
                    {l.proficiency && (
                      <span className="text-xs text-gray-500">— {l.proficiency}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
