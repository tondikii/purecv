import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'
import '../../lib/pdf'
import { PDF_PAGE } from '../../lib/pdf-shared'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9,
    lineHeight: '13.5pt',
    color: '#111827',
    padding: PDF_PAGE.padding,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 700,
    lineHeight: '27pt',
  },
  title: {
    fontSize: 9,
    color: '#6b7280',
    marginTop: 6,
    lineHeight: '13.5pt',
  },
  contact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    fontSize: 7,
    color: '#6b7280',
    lineHeight: '10.5pt',
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
    lineHeight: '12pt',
  },
  entry: {
    marginBottom: 6,
  },
  entryHeader: {
    fontSize: 9,
    fontWeight: 700,
    lineHeight: '13.5pt',
  },
  date: {
    fontSize: 7,
    color: '#6b7280',
    lineHeight: '10.5pt',
  },
  bullet: {
    fontSize: 8,
    marginLeft: 8,
    marginBottom: 1,
    lineHeight: '12pt',
  },
  skillLine: {
    fontSize: 8,
    lineHeight: '12pt',
  },
  description: {
    fontSize: 8,
    lineHeight: '12pt',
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

export function AtsCleanPdf({ data }: TemplateProps) {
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
                  {exp.company ? ` — ${exp.company}` : ''}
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

        {skills.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {groupSkills(skills).map((g) => (
              <Text key={g.category} style={styles.skillLine}>
                {g.category}: {g.names.join(' · ')}
              </Text>
            ))}
          </View>
        ) : null}

        {languages.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Languages</Text>
            <Text style={styles.description}>
              {languages
                .map((l) => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                .join(' · ')}
            </Text>
          </View>
        ) : null}

        {projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((proj) => (
              <View key={proj.id} style={styles.entry} wrap={false}>
                <Text style={styles.entryHeader}>
                  {proj.name}
                  {proj.link ? ` — ${proj.link}` : ''}
                </Text>
                {proj.description ? (
                  <Text style={styles.description}>{proj.description}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {meta.showMadeWithProsume ? <Text style={styles.footer}>Made with Prosume</Text> : null}
      </Page>
    </Document>
  )
}
