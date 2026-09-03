import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'

// A4 paper at fixed size — matches MinimalPdf layout (pt units for parity)
export function MinimalPreview({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects } = data
  const skillGroups = groupSkills(skills)

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white p-[14.11mm] text-[9pt] leading-[13.6pt] text-gray-900">
      <header className="mb-[9pt]">
        <h1 className="text-[22pt] font-bold leading-[28pt] tracking-[-0.5px]">
          {personalInfo.name || 'Your Name'}
        </h1>
        {personalInfo.title && (
          <p className="mt-[6pt] text-[8pt] uppercase leading-[12.8pt] tracking-[1px] text-gray-500">
            {personalInfo.title}
          </p>
        )}
        <p className="mt-[4pt] text-[7pt] leading-[11.2pt] text-gray-500">
          {[personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.website]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </header>

      {summary && (
        <section className="mb-[9pt]" style={{ letterSpacing: '-0.12px' }}>
          {summary}
        </section>
      )}

      {experience.length > 0 && (
        <section className="mb-[9pt]">
          <h2 className="mb-[5pt] border-b border-gray-200 pb-[2pt] text-[7pt] font-bold uppercase leading-[11.2pt] tracking-[1px]">
            Experience
          </h2>
          {experience.map((exp) => (
            <div key={exp.id} className="mb-[5pt] break-inside-avoid">
              <div className="flex justify-between">
                <h3 className="text-[9pt] font-medium">{exp.role}</h3>
                <span className="text-[7pt] leading-[11.2pt] text-gray-500">
                  {formatDateRange(exp.startDate, exp.endDate)}
                </span>
              </div>
              {exp.company && (
                <p className="text-[7pt] leading-[11.2pt] text-gray-600">{exp.company}</p>
              )}
              <ul className="ml-[8pt] list-disc space-y-[1pt] text-[8pt] leading-[12.4pt] text-gray-700">
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {education.length > 0 && (
        <section className="mb-[9pt]">
          <h2 className="mb-[5pt] border-b border-gray-200 pb-[2pt] text-[7pt] font-bold uppercase leading-[11.2pt] tracking-[1px]">
            Education
          </h2>
          {education.map((edu) => (
            <div key={edu.id} className="mb-[5pt] break-inside-avoid">
              <p className="text-[9pt] font-medium">{edu.degree}</p>
              <p className="text-[7pt] leading-[11.2pt] text-gray-600">
                {edu.institution}{' '}
                {formatDateRange(edu.startDate, edu.endDate)
                  ? `· ${formatDateRange(edu.startDate, edu.endDate)}`
                  : ''}
              </p>
              {edu.bullets.length > 0 && (
                <ul className="ml-[8pt] list-disc space-y-[1pt] text-[8pt] leading-[12.4pt] text-gray-700">
                  {edu.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {skills.length > 0 && (
        <section className="mb-[9pt]">
          <h2 className="mb-[5pt] border-b border-gray-200 pb-[2pt] text-[7pt] font-bold uppercase leading-[11.2pt] tracking-[1px]">
            Skills
          </h2>
          {skillGroups.map((g) => (
            <p key={g.category} className="text-[8pt] text-gray-700">
              <span className="font-medium">{g.category}:</span> {g.names.join('  ·  ')}
            </p>
          ))}
        </section>
      )}

      {languages.length > 0 && (
        <section className="mb-[9pt]">
          <h2 className="mb-[5pt] border-b border-gray-200 pb-[2pt] text-[7pt] font-bold uppercase leading-[11.2pt] tracking-[1px]">
            Languages
          </h2>
          <p className="text-[8pt] text-gray-700">
            {languages
              .map((l) => `${l.name}${l.proficiency ? ` — ${l.proficiency}` : ''}`)
              .join('  ·  ')}
          </p>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mb-[9pt]">
          <h2 className="mb-[5pt] border-b border-gray-200 pb-[2pt] text-[7pt] font-bold uppercase leading-[11.2pt] tracking-[1px]">
            Projects
          </h2>
          {projects.map((p) => (
            <div key={p.id} className="mb-[5pt] break-inside-avoid">
              <p className="text-[9pt] font-medium">
                {p.name} <span className="font-normal text-gray-500">{p.link}</span>
              </p>
              <p className="text-[8pt] text-gray-700">{p.description}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
