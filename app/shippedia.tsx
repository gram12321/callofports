import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Card, Icon, Searchbar, Text } from 'react-native-paper';
import { SHIPPEDIA_SECTIONS } from '../ui/shippediaContent';

const palette = { background: '#eef4f3', ink: '#142b35', muted: '#63777c', sea: '#0b7776', white: '#ffffff' };

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export default function ShippediaScreen() {
  const [query, setQuery] = useState('');
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(() => new Set());
  const normalizedQuery = normalize(query);
  const sections = useMemo(() => SHIPPEDIA_SECTIONS.map((section) => ({
    ...section,
    entries: section.entries.filter((entry) => !normalizedQuery || normalize([
      entry.title,
      entry.summary,
      ...entry.paragraphs,
      ...entry.keywords,
      section.title,
    ].join(' ')).includes(normalizedQuery)),
  })).filter((section) => section.entries.length > 0), [normalizedQuery]);
  const resultCount = sections.reduce((total, section) => total + section.entries.length, 0);

  const toggleEntry = (key: string) => {
    setExpandedEntries((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>Shippedia</Text>
      <Text style={styles.subtitle}>A field guide to ships, ports, cargo, and life at sea.</Text>
    </View>

    <Searchbar
      accessibilityLabel="Search Shippedia topics"
      placeholder="Search topics"
      value={query}
      onChangeText={setQuery}
      style={styles.search}
      inputStyle={styles.searchInput}
      clearAccessibilityLabel="Clear Shippedia search"
    />
    <Text accessibilityLiveRegion="polite" style={styles.resultCount}>
      {normalizedQuery ? `${resultCount} ${resultCount === 1 ? 'topic' : 'topics'} found` : `${resultCount} topics`}
    </Text>

    {sections.length === 0 ? <Card style={styles.emptyCard} mode="contained"><Card.Content>
      <Text style={styles.emptyTitle}>No topics found</Text>
      <Text style={styles.emptyText}>Try another word or clear your search to browse every topic.</Text>
    </Card.Content></Card> : sections.map((section) => <View key={section.title} style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{section.title}</Text>
      {section.entries.map((entry) => {
        const key = `${section.title}:${entry.title}`;
        const expanded = expandedEntries.has(key);
        return <Card key={key} style={styles.entryCard} mode="contained">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${entry.title}. ${entry.summary}`}
            accessibilityState={{ expanded }}
            onPress={() => toggleEntry(key)}
            style={styles.entryButton}
          >
            <View style={styles.entryCopy}>
              <Text style={styles.entryTitle}>{entry.title}</Text>
              <Text style={styles.summary}>{entry.summary}</Text>
            </View>
            <Icon source={expanded ? 'chevron-up' : 'chevron-down'} size={24} color={palette.sea} />
          </Pressable>
          {expanded && <View accessibilityLiveRegion="polite" style={styles.paragraphs}>
            {entry.paragraphs.map((paragraph, index) => <Text key={`${key}:paragraph:${index}`} style={styles.paragraph}>{paragraph}</Text>)}
          </View>}
        </Card>;
      })}
    </View>)}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36, maxWidth: 660, width: '100%', alignSelf: 'center' },
  heading: { marginBottom: 14 },
  title: { color: palette.ink, fontSize: 23, fontWeight: '800' },
  subtitle: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  search: { backgroundColor: palette.white, borderRadius: 12, minHeight: 52 },
  searchInput: { fontSize: 14, minHeight: 46 },
  resultCount: { color: palette.muted, fontSize: 11, fontWeight: '700', marginTop: 12, marginBottom: 5 },
  section: { marginTop: 12 },
  sectionTitle: { color: palette.ink, fontSize: 16, fontWeight: '800', marginBottom: 9 },
  entryCard: { backgroundColor: palette.white, borderRadius: 13, marginBottom: 9, overflow: 'hidden' },
  entryButton: { minHeight: 76, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, gap: 12 },
  entryCopy: { flex: 1 },
  entryTitle: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  summary: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  paragraphs: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#e3ecea', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#fbfdfc' },
  paragraph: { color: palette.ink, fontSize: 13, lineHeight: 20, marginBottom: 10 },
  emptyCard: { backgroundColor: palette.white, borderRadius: 13, marginTop: 8 },
  emptyTitle: { color: palette.ink, fontSize: 15, fontWeight: '800' },
  emptyText: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
});
