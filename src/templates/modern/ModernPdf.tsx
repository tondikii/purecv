import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'
import '../../lib/pdf'
import { PDF_PAGE } from '../../lib/pdf-shared'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9,
    lineHeight: '12.8pt',
    color: '#111827',
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#111827',
    color: '#ffffff',
    padding: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: '30pt',
  },
  title: {
    fontSize: 9,
    color: '#d1d5db',
    marginTop: 6,
    lineHeight: '13.5pt',
  },
  contact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    fontSize: 7,
    color: '#9ca3af',
    lineHeight: '10.5pt',
  },
  body: {
    flexDirection: 'row',
  },
  main: {
    flexGrow: 1.7,
    flexShrink: 0,
    flexBasis: 0,
    padding: 16,
  },
  sidebar: {
    flexGrow: 0.9,
    flexShrink: 0,
    flexBasis: 0,
    backgroundColor: '#f9fafb',
    padding: 12,
  },
  section: {
    marginBottom: 7,
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
    lineHeight: '11.6pt',
  },
  entry: {
    marginBottom: 4,
  },
  entryHeader: {
    fontSize: 9,
    fontWeight: 700,
    lineHeight: '12.8pt',
  },
  date: {
    fontSize: 7,
    color: '#6b7280',
    lineHeight: '10.5pt',
  },
  bullet: {
    fontSize: 8,
    marginLeft: 8,
    marginBottom: 0.8,
    lineHeight: '11.6pt',
  },
  skillRow: {
    marginBottom: 4,
  },
  skillName: {
    fontSize: 7,
    lineHeight: '10.5pt',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barBg: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginTop: 2,
  },
  barFill: {
    height: 4,
    backgroundColor: '#111827',
    borderRadius: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 7,
    color: '#9ca3af',
  },
})

export function ModernPdf({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects, meta } = data

  return (
    <Document>
      <Page size={PDF_PAGE.size} style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{personalInfo.name || 'Your Name'}</Text>
          {personalInfo.title ? <Text style={styles.title}>{personalInfo.title}</Text> : null}
          <View style={styles.contact}>
            {personalInfo.email ? <Text>{personalInfo.email}</Text> : null}
            {personalInfo.phone ? <Text>{personalInfo.phone}</Text> : null}
            {personalInfo.location ? <Text>{personalInfo.location}</Text> : null}
            {personalInfo.website ? <Text>{personalInfo.website}</Text> : null}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.main}>
            {summary ? (
              <View style={styles.section} wrap={false}>
                <Text style={styles.sectionTitle}>Summary</Text>
                <Text>{summary}</Text>
              </View>
            ) : null}

            {experience.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Experience</Text>
                {experience.map((exp) => (
                  <View key={exp.id} style={styles.entry} wrap={false}>
                    <Text style={styles.entryHeader}>
                      {exp.role}
                      {exp.company ? ` · ${exp.company}` : ''}
                    </Text>
                    <Text style={styles.date}>{formatDateRange(exp.startDate, exp.endDate)}</Text>
                    {exp.bullets.map((b, i) => (
                      <Text key={i} style={styles.bullet}>
                        • {b}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}

            {education.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Education</Text>
                {education.map((edu) => (
                  <View key={edu.id} style={styles.entry} wrap={false}>
                    <Text style={styles.entryHeader}>
                      {edu.degree}
                      {edu.institution ? ` — ${edu.institution}` : ''}
                    </Text>
                    <Text style={styles.date}>{formatDateRange(edu.startDate, edu.endDate)}</Text>
                    {edu.bullets.map((b, i) => (
                      <Text key={i} style={styles.bullet}>
                        • {b}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}

            {projects.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Projects</Text>
                {projects.map((p) => (
                  <View key={p.id} style={styles.entry} wrap={false}>
                    <Text style={styles.entryHeader}>
                      {p.name}
                      {p.link ? ` — ${p.link}` : ''}
                    </Text>
                    {p.description ? (
                      <Text style={{ fontSize: 8, lineHeight: '11.6pt' }}>{p.description}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.sidebar}>
            {skills.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Skills</Text>
                {groupSkills(skills).map((g) => (
                  <View key={g.category} style={{ marginBottom: 6 }}>
                    <Text style={{ fontSize: 8, fontWeight: 700, marginBottom: 2 }}>
                      {g.category}
                    </Text>
                    {skills
                      .filter((s) => (s.category || 'General') === g.category)
                      .map((s) => (
                        <View key={s.id} style={styles.skillRow}>
                          <View style={styles.skillName}>
                            <Text>{s.name}</Text>
                            <Text>{s.level}/5</Text>
                          </View>
                          <View style={styles.barBg}>
                            <View style={{ ...styles.barFill, width: `${(s.level / 5) * 100}%` }} />
                          </View>
                        </View>
                      ))}
                  </View>
                ))}
              </View>
            ) : null}

            {languages.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Languages</Text>
                {languages.map((l) => (
                  <Text key={l.id} style={{ fontSize: 8, lineHeight: '11.6pt', marginBottom: 2 }}>
                    {l.name}
                    {l.proficiency ? ` — ${l.proficiency}` : ''}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        {meta.showMadeWithProsume ? <Text style={styles.footer}>Made with Prosume</Text> : null}
      </Page>
    </Document>
  )
}
