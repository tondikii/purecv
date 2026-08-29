import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'
import '../../lib/pdf'
import { PDF_PAGE } from '../../lib/pdf-shared'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9,
    lineHeight: '14.4pt',
    color: '#111827',
    padding: PDF_PAGE.padding,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: -0.5,
    lineHeight: '35.2pt',
  },
  title: {
    fontSize: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#6b7280',
    marginTop: 6,
    lineHeight: '12.8pt',
  },
  contact: {
    fontSize: 7,
    color: '#6b7280',
    marginTop: 4,
    lineHeight: '11.2pt',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginVertical: 8,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 7,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 2,
    marginBottom: 6,
    lineHeight: '11.2pt',
  },
  entry: {
    marginBottom: 6,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  role: {
    fontSize: 9,
    fontWeight: 500,
    lineHeight: '14.4pt',
  },
  date: {
    fontSize: 7,
    color: '#6b7280',
    lineHeight: '11.2pt',
  },
  company: {
    fontSize: 7,
    color: '#4b5563',
    lineHeight: '11.2pt',
  },
  bullet: {
    fontSize: 8,
    marginLeft: 8,
    marginBottom: 1,
    lineHeight: '12.8pt',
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

export function MinimalPdf({ data }: TemplateProps) {
  const { personalInfo, summary, experience, education, skills, languages, projects, meta } = data

  return (
    <Document>
      <Page size={PDF_PAGE.size} style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{personalInfo.name || 'Your Name'}</Text>
          {personalInfo.title ? <Text style={styles.title}>{personalInfo.title}</Text> : null}
          <Text style={styles.contact}>
            {[personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.website]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>

        {summary ? (
          <View style={styles.section} wrap={false}>
            <Text>{summary}</Text>
          </View>
        ) : null}

        {experience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp) => (
              <View key={exp.id} style={styles.entry} wrap={false}>
                <View style={styles.roleRow}>
                  <Text style={styles.role}>{exp.role}</Text>
                  <Text style={styles.date}>{formatDateRange(exp.startDate, exp.endDate)}</Text>
                </View>
                {exp.company ? <Text style={styles.company}>{exp.company}</Text> : null}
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
                <Text style={styles.role}>{edu.degree}</Text>
                <Text style={styles.date}>
                  {edu.institution}
                  {formatDateRange(edu.startDate, edu.endDate)
                    ? ` · ${formatDateRange(edu.startDate, edu.endDate)}`
                    : ''}
                </Text>
                {edu.bullets.map((b, i) => (
                  <Text key={i} style={styles.bullet}>
                    • {b}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {skills.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {groupSkills(skills).map((g) => (
              <Text key={g.category} style={{ fontSize: 8 }}>
                {g.category}: {g.names.join('  ·  ')}
              </Text>
            ))}
          </View>
        ) : null}

        {languages.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Languages</Text>
            <Text style={{ fontSize: 8, lineHeight: '12.8pt' }}>
              {languages
                .map((l) => `${l.name}${l.proficiency ? ` — ${l.proficiency}` : ''}`)
                .join('  ·  ')}
            </Text>
          </View>
        ) : null}

        {projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((p) => (
              <View key={p.id} style={styles.entry} wrap={false}>
                <Text style={styles.role}>
                  {p.name}
                  {p.link ? ` · ${p.link}` : ''}
                </Text>
                {p.description ? (
                  <Text style={{ fontSize: 8, lineHeight: '12.8pt' }}>{p.description}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {meta.showMadeWithPureCV ? <Text style={styles.footer}>Made with PureCV</Text> : null}
      </Page>
    </Document>
  )
}
