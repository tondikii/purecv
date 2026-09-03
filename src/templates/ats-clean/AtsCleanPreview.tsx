import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'

type AtsCleanPreviewProps = TemplateProps & {
  /** When rendered as a decorative sample (landing), avoid a second page-level h1 */
  nameAs?: 'h1' | 'p'
}

// A4 paper at fixed size — matches AtsCleanPdf layout (pt units for parity)
export function AtsCleanPreview({ data, nameAs = 'h1' }: AtsCleanPreviewProps) {
  const NameTag = nameAs
  const { personalInfo, summary, experience, education, skills, languages, projects } = data
  const skillGroups = groupSkills(skills)

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white p-[14mm] text-[9pt] leading-[13.5pt] text-gray-900">
      {/* Header */}
      <header className="mb-[12pt] border-b border-gray-200 pb-[8pt]">
        <NameTag className="text-[18pt] font-bold">{personalInfo.name || 'Your Name'}</NameTag>
        {personalInfo.title && (
          <p className="mt-[6pt] text-[9pt] text-gray-500">{personalInfo.title}</p>
        )}
        <div className="mt-[4pt] flex flex-wrap gap-x-[8pt] gap-y-[4pt] text-[7pt] leading-[10.5pt] text-gray-500">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.website && <span>{personalInfo.website}</span>}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Summary
          </h2>
          <p style={{ letterSpacing: '-0.12px' }}>{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Experience
          </h2>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} className="mb-[6pt] break-inside-avoid">
                <h3 className="text-[9pt] font-bold">
                  {exp.role} {exp.company ? `— ${exp.company}` : ''}
                </h3>
                <p className="text-[7pt] text-gray-500">
                  {formatDateRange(exp.startDate, exp.endDate)}
                </p>
                {exp.bullets.length > 0 && (
                  <ul className="ml-[8pt] mt-[1pt] list-disc space-y-[1pt] text-[8pt] leading-[12pt]">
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
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className="mb-[6pt] break-inside-avoid">
              <h3 className="text-[9pt] font-bold">
                {edu.degree} {edu.institution ? `— ${edu.institution}` : ''}
              </h3>
              <p className="text-[7pt] text-gray-500">
                {formatDateRange(edu.startDate, edu.endDate)}
              </p>
              {edu.bullets.length > 0 && (
                <ul className="ml-[8pt] mt-[1pt] list-disc space-y-[1pt] text-[8pt] leading-[12pt]">
                  {edu.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Skills
          </h2>
          {skillGroups.map((g) => (
            <p key={g.category} className="text-[8pt]">
              <span className="font-semibold">{g.category}:</span> {g.names.join(' · ')}
            </p>
          ))}
        </section>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Languages
          </h2>
          <p className="text-[8pt]">
            {languages
              .map((l) => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`)
              .join(' · ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-[10pt]">
          <h2 className="mb-[4pt] text-[8pt] font-bold uppercase leading-[12pt] tracking-[1px]">
            Projects
          </h2>
          {projects.map((proj) => (
            <div key={proj.id} className="mb-[6pt] break-inside-avoid">
              <h3 className="text-[9pt] font-bold">
                {proj.name}{' '}
                {proj.link ? (
                  <span className="font-normal text-gray-500">— {proj.link}</span>
                ) : null}
              </h3>
              {proj.description && <p className="text-[8pt] leading-[12pt]">{proj.description}</p>}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
