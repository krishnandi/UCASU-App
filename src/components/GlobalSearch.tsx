import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    FlatList,
    Image,
    Keyboard,
    Linking,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';
import { formatEventDate } from '@/utils/formatEventDate';

export type SearchableAnnouncement = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  campus: string;
  date: string;
  url?: string;
  imageUri?: string;
};

type ResultKind = 'Society' | 'Event' | 'Announcement' | 'Society post' | 'Page';

type SearchResult = {
  key: string;
  kind: ResultKind;
  title: string;
  subtitle: string;
  image?: ImageSourcePropType;
  imageBg?: string;
  icon: keyof typeof Ionicons.glyphMap;
  haystack: string;
  onOpen: () => void;
};

const FILTERS = ['All', 'Society', 'Event', 'Announcement', 'Society post', 'Page'] as const;
type Filter = (typeof FILTERS)[number];

const FILTER_LABELS: Record<Filter, string> = {
  All: 'All',
  Society: 'Societies',
  Event: 'Events',
  Announcement: 'Announcements',
  'Society post': 'Society posts',
  Page: 'Pages',
};

type GlobalSearchProps = {
  suAnnouncements?: SearchableAnnouncement[];
};

export function GlobalSearch({ suAnnouncements }: GlobalSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const { currentUser } = useAuth();
  const {
    societies,
    events,
    announcements,
    suAnnouncements: contextSuAnnouncements,
    getSociety,
  } = useSocietyData();

  const resolvedSuAnnouncements = suAnnouncements ?? contextSuAnnouncements;
  const canManage = currentUser.role === 'president' || currentUser.role === 'staff';

  const close = () => {
    Keyboard.dismiss();
    setOpen(false);
    setQuery('');
    setFilter('All');
  };

  const go = (href: Href) => {
    close();
    // withAnchor keeps the tab's main list under the result, so Back goes to the list
    // instead of jumping back to wherever search was opened
    setTimeout(() => router.push(href, { withAnchor: true }), 50);
  };

  const index = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];

    for (const s of societies) {
      items.push({
        key: `soc-${s.id}`,
        kind: 'Society',
        title: s.name,
        subtitle: `${s.campus} • ${s.price === 0 ? 'Free' : `£${s.price.toFixed(2)}`}`,
        image: s.image,
        imageBg: s.bg,
        icon: 'people-outline',
        haystack: `${s.name} ${s.campus} ${s.about}`.toLowerCase(),
        onOpen: () => go({ pathname: '/(tabs)/clubs/society/[id]', params: { id: s.id } }),
      });
    }

    for (const e of events) {
      items.push({
        key: `evt-${e.id}`,
        kind: 'Event',
        title: e.title,
        subtitle: `${formatEventDate(e.startsAt)} • ${e.venue}, ${e.campus}`,
        image: e.image,
        icon: 'calendar-outline',
        haystack:
          `${e.title} ${e.hostName} ${e.campus} ${e.venue} ${e.category} ${e.description} ${formatEventDate(e.startsAt)}`.toLowerCase(),
        onOpen: () => go({ pathname: '/(tabs)/explore/[eventId]', params: { eventId: e.id } }),
      });
    }

    for (const a of resolvedSuAnnouncements) {
      items.push({
        key: `su-${a.id}`,
        kind: 'Announcement',
        title: a.title,
        subtitle: `${a.tag} • ${a.campus} • ${a.date}`,
        image: a.imageUri ? { uri: a.imageUri } : undefined,
        icon: 'megaphone-outline',
        haystack: `${a.title} ${a.summary} ${a.tag} ${a.campus}`.toLowerCase(),
        onOpen: () => {
          if (a.url) {
            close();
            Linking.openURL(a.url);
          } else {
            go('/(tabs)');
          }
        },
      });
    }

    for (const p of announcements) {
      const society = getSociety(p.societyId);
      items.push({
        key: `post-${p.id}`,
        kind: 'Society post',
        title: p.title,
        subtitle: `${society?.name ?? 'Society'} • ${p.tag}`,
        image: p.imageUri ? { uri: p.imageUri } : society?.image,
        imageBg: society?.bg,
        icon: 'chatbubble-ellipses-outline',
        haystack: `${p.title} ${p.message} ${p.tag} ${society?.name ?? ''}`.toLowerCase(),
        onOpen: () =>
          go({
            pathname: '/(tabs)/clubs/announcements/[societyId]',
            params: { societyId: p.societyId },
          }),
      });
    }

    const pages: { title: string; subtitle: string; icon: SearchResult['icon']; href: Href; keywords: string }[] = [
      { title: 'Home', subtitle: 'Union Hub & announcements', icon: 'home-outline', href: '/(tabs)', keywords: 'news union hub' },
      { title: 'Clubs & Societies', subtitle: 'Browse all societies', icon: 'people-outline', href: '/(tabs)/clubs', keywords: 'clubs societies join' },
      { title: 'Events', subtitle: 'Upcoming campus events', icon: 'calendar-outline', href: '/(tabs)/explore', keywords: 'events explore tickets whats on' },
      { title: 'Profile', subtitle: 'Your account & settings', icon: 'person-outline', href: '/(tabs)/profile', keywords: 'profile account settings logout' },
    ];
    if (canManage) {
      pages.push({
        title: 'Dashboard',
        subtitle: 'Manage your society, events & posts',
        icon: 'briefcase-outline',
        href: '/(tabs)/dashboard',
        keywords: 'dashboard manage president staff edit society new event announcement',
      });
    }
    for (const pg of pages) {
      items.push({
        key: `page-${pg.title}`,
        kind: 'Page',
        title: pg.title,
        subtitle: pg.subtitle,
        icon: pg.icon,
        haystack: `${pg.title} ${pg.subtitle} ${pg.keywords}`.toLowerCase(),
        onOpen: () => go(pg.href),
      });
    }

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [societies, events, announcements, resolvedSuAnnouncements, canManage]);

  const results = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return index.filter(
      (item) =>
        (filter === 'All' || item.kind === filter) &&
        words.every((w) => item.haystack.includes(w))
    );
  }, [index, query, filter]);

  const hasQuery = query.trim().length > 0;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Search the app"
        style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
      >
        <Ionicons name="search" size={18} color="#1E293B" />
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          <View style={styles.searchRow}>
            <View style={styles.inputWrap}>
              <Ionicons name="search" size={16} color="#94A3B8" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search societies, events, news..."
                placeholderTextColor="#94A3B8"
                autoFocus
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={() => Keyboard.dismiss()}
                style={styles.input}
              />
              {hasQuery ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </Pressable>
              ) : null}
            </View>
            <Pressable onPress={close} hitSlop={8} accessibilityRole="button">
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
          </View>

          <View>
            <FlatList
              horizontal
              data={FILTERS as readonly Filter[]}
              keyExtractor={(f) => f}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item: f }) => {
                const active = f === filter;
                return (
                  <Pressable
                    onPress={() => setFilter(f)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {FILTER_LABELS[f]}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>

          <FlatList
            data={results}
            keyExtractor={(r) => r.key}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name={hasQuery ? 'sad-outline' : 'search-outline'}
                  size={36}
                  color="#CBD5E1"
                />
                <Text style={styles.emptyTitle}>
                  {hasQuery ? 'No results' : 'Search the whole app'}
                </Text>
                <Text style={styles.emptyBody}>
                  {hasQuery
                    ? `Nothing matched "${query.trim()}". Try another word or filter.`
                    : 'Find societies, events, announcements, society posts and pages.'}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={item.onOpen}
                style={({ pressed }) => [styles.result, pressed && styles.pressed]}
              >
                {item.image ? (
                  <Image
                    source={item.image}
                    style={[styles.thumb, { backgroundColor: item.imageBg ?? '#F1F5F9' }]}
                    resizeMode={item.kind === 'Event' || item.kind === 'Announcement' ? 'cover' : 'contain'}
                  />
                ) : (
                  <View style={[styles.thumb, styles.iconThumb]}>
                    <Ionicons name={item.icon} size={20} color="#0F766E" />
                  </View>
                )}
                <View style={styles.resultText}>
                  <Text style={styles.kind}>{item.kind.toUpperCase()}</Text>
                  <Text style={styles.resultTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.resultSub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  modal: { flex: 1, backgroundColor: '#F8FAFC' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  inputWrap: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  input: { flex: 1, fontSize: 15, color: '#0F172A' },
  cancel: { fontSize: 15, fontWeight: '600', color: '#0F766E' },
  chipRow: { gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 8 },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
  },
  thumb: { width: 44, height: 44, borderRadius: 10 },
  iconThumb: { backgroundColor: '#F0FDFA', alignItems: 'center', justifyContent: 'center' },
  resultText: { flex: 1 },
  kind: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8, color: '#0D9488' },
  resultTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 1 },
  resultSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 24, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#334155', marginTop: 6 },
  emptyBody: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
});