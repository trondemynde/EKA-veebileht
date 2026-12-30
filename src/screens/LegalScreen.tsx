import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackHeader, Screen } from '../components/UI';
import { useLanguageStore } from '../lib/languageStore';
import { getLegalPage, type LegalDocumentKind } from '../lib/legalContent';
import { colors, fonts, radius, type } from '../theme';

export function LegalScreen({
  document,
  onBack,
}: {
  document: LegalDocumentKind;
  onBack: () => void;
}) {
  const language = useLanguageStore((state) => state.language);
  const page = getLegalPage(document, language);

  return (
    <Screen contentStyle={styles.content}>
      <BackHeader onBack={onBack} title={page.title} />
      <Text style={type.label}>{language === 'et' ? 'ÕIGUSTEAVE' : 'LEGAL'}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {page.title}
      </Text>
      <Text style={styles.updated}>{page.updated}</Text>
      <View style={styles.introCard}>
        <Text style={styles.intro}>{page.intro}</Text>
      </View>

      {page.sections.map((section, index) => (
        <View key={section.heading} style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">
            {index + 1}. {section.heading}
          </Text>
          {section.paragraphs?.map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
          {section.bullets?.map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{bullet}</Text>
            </View>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 38,
    color: colors.ink,
    marginTop: 5,
    letterSpacing: -0.7,
  },
  updated: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.muted,
    marginTop: 5,
  },
  introCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 15,
    marginTop: 16,
  },
  intro: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
  },
  section: {
    marginTop: 22,
  },
  heading: {
    fontFamily: fonts.display,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
    marginBottom: 7,
  },
  paragraph: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginBottom: 7,
  },
  bullet: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.forest,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 11.5,
    lineHeight: 18,
    color: colors.inkSoft,
  },
});
