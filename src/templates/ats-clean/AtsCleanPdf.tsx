import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

import { formatDateRange, groupSkills } from '../types'
import type { TemplateProps } from '../types'
import '../../lib/pdf'
import { PDF_PAGE } from '../../lib/pdf-shared'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9,
    lineHeight: 1.5,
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
  },
  title: {
    fontSize: 9,
    color: '#6b7280',
    marginTop: 2,
  },
  contact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    fontSize: 7,
    color: '#6b7280',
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
  },
  entry: {
    marginBottom: 6,
  },
  entryHeader: {
    fontSize: 9,
    fontWeight: 700,
  },
  date: {
    fontSize: 7,
    color: '#6b7280',
  },
  bullet: {
    fontSize: 8,
    marginLeft: 8,
    marginBottom: 1,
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
              </View>
            ))}
          </View>
        ) : null}

        {skills.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {groupSkills(skills).map((g) => (
              <Text key={g.category} style={styles.bullet}>
                {g.category}: {g.names.join(' · ')}
              </Text>
            ))}
          </View>
        ) : null}

        {languages.length > 0 ? (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Languages</Text>
            <Text>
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
                {proj.description ? <Text>{proj.description}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {meta.showMadeWithPureCV ? <Text style={styles.footer}>Made with PureCV</Text> : null}
      </Page>
    </Document>
  )
}
