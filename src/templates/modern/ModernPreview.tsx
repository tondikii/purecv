import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'

// A4 paper at fixed size — matches ModernPdf exactly (pt units for parity)
export function ModernPreview({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects } = data

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white text-[9pt] leading-[12.8pt] text-gray-900">
      {/* Header with accent — matches PDF header #111827 */}
      <header className="bg-[#111827] p-[20pt] pb-[16pt] pt-[24pt] text-white">
        <h1 className="text-[20pt] font-bold leading-[30pt]">{personalInfo.name || 'Your Name'}</h1>
        {personalInfo.title && (
          <p className="mt-[6pt] text-[9pt] text-gray-300">{personalInfo.title}</p>
        )}
        <div className="mt-[6pt] flex flex-wrap gap-x-[8pt] gap-y-[4pt] text-[7pt] leading-[10.5pt] text-gray-400">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      <div className="grid grid-cols-[1.7fr_0.9fr]">
        {/* Main column: 1.7fr = exact PDF track ratio */}
        <div className="min-w-0 p-[16pt]">
          {summary && (
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Summary
              </h2>
              <p style={{ letterSpacing: '-0.12px' }}>{summary}</p>
            </section>
          )}
          {experience.length > 0 && (
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Experience
              </h2>
              {experience.map((exp) => (
                <div key={exp.id} className="mb-[4pt] break-inside-avoid">
                  <h3 className="text-[9pt] font-bold">
                    {exp.role}{' '}
                    <span className="font-normal text-gray-500">
                      {exp.company ? `· ${exp.company}` : ''}
                    </span>
                  </h3>
                  <p className="text-[7pt] text-gray-500">
                    {formatDateRange(exp.startDate, exp.endDate)}
                  </p>
                  <ul className="ml-[8pt] mt-[1pt] list-disc space-y-[1pt] text-[8pt] leading-[11.6pt]">
                    {exp.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
          {education.length > 0 && (
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Education
              </h2>
              {education.map((edu) => (
                <div key={edu.id} className="mb-[4pt] break-inside-avoid">
                  <p className="text-[9pt] font-bold">
                    {edu.degree} <span className="font-normal">{edu.institution}</span>
                  </p>
                  <p className="text-[7pt] text-gray-500">
                    {formatDateRange(edu.startDate, edu.endDate)}
                  </p>
                  {edu.bullets.length > 0 && (
                    <ul className="ml-[8pt] mt-[1pt] list-disc space-y-[1pt] text-[8pt] leading-[11.6pt]">
                      {edu.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}
          {projects.length > 0 && (
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Projects
              </h2>
              {projects.map((p) => (
                <div key={p.id} className="mb-[4pt] break-inside-avoid">
                  <p className="text-[9pt] font-bold">
                    {p.name} <span className="font-normal text-gray-500">{p.link}</span>
                  </p>
                  <p className="text-[8pt]">{p.description}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Sidebar accent for skills/languages — matches PDF sidebar #f9fafb */}
        <div className="basis-0 flex-[0.9_1_0px] bg-[#f9fafb] p-[12pt]">
          {skills.length > 0 && (
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Skills
              </h2>
              <div className="space-y-[4pt]">
                {groupSkills(skills).map((g) => (
                  <div key={g.category} className="mb-[4pt] break-inside-avoid">
                    <p className="mb-[2pt] text-[8pt] font-bold">{g.category}</p>
                    {skills
                      .filter((s) => (s.category || 'General') === g.category)
                      .map((s) => (
                        <div key={s.id} className="mb-[4pt] break-inside-avoid">
                          <div className="flex justify-between text-[7pt] leading-[10.5pt]">
                            <span>{s.name}</span>
                            <span className="text-gray-500">{s.level}/5</span>
                          </div>
                          <div
                            className="mt-[2pt] h-[4px] rounded bg-gray-200"
                            role="progressbar"
                            aria-valuenow={s.level}
                            aria-valuemin={1}
                            aria-valuemax={5}
                            aria-label={`Skill level for ${s.name}`}
                          >
                            <div
                              className="h-[4px] rounded bg-gray-900"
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
            <section className="mb-[7pt]">
              <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[11.6pt] tracking-[1px]">
                Languages
              </h2>
              <ul className="space-y-[2pt] text-[8pt] leading-[11.6pt]">
                {languages.map((l) => (
                  <li key={l.id}>
                    {l.name}{' '}
                    {l.proficiency && (
                      <span className="text-[7pt] text-gray-500">— {l.proficiency}</span>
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
