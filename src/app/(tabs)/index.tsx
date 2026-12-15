import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  AnnouncementCard,
  formatPostedAt,
} from '@/components/dashboard/announement-card';
import { GlobalSearch } from '@/components/GlobalSearch';

import { useAuth } from '@/context/auth-context';
import { useSocietyData } from '@/context/society-data-context';
import { formatEventDate } from '@/utils/formatEventDate';

const CAMPUSES = ['All', 'Farnham', 'Epsom', 'Canterbury'] as const;

const ROLE_LABELS = {
  student: 'Student',
  president: 'Society President',
  staff: 'UCA Staff',
} as const;

export default function HomeScreen() {
  const { currentUser } = useAuth();
  const [selectedCampus, setSelectedCampus] = useState<(typeof CAMPUSES)[number]>('All');

  const firstName = currentUser.name.split(' ')[0];

  const { announcements: societyPosts, getSociety, suAnnouncements, events } = useSocietyData();

  // Next few upcoming events for the selected campus, soonest first
  const upcomingEvents = useMemo(() => {
    const now = Date.now();
    return events
      .filter((e) => selectedCampus === 'All' || e.campus === selectedCampus)
      .filter((e) => new Date(e.startsAt).getTime() >= now)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
      .slice(0, 5);
  }, [events, selectedCampus]);

  const visibleSocietyPosts = societyPosts
    .filter((post) => selectedCampus === 'All' || getSociety(post.societyId)?.campus === selectedCampus)
    .slice(0, 3);

  const visibleAnnouncements = useMemo(() => {
    if (selectedCampus === 'All') {
      return suAnnouncements;
    }
    return suAnnouncements.filter(
      (item) => item.campus === 'All Campuses' || item.campus === selectedCampus
    );
  }, [selectedCampus, suAnnouncements]);

  const handleOpenLink = async (url?: string) => {
    if (url) {
      await Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>UCA STUDENTS&apos; UNION</Text>
            <Text style={styles.title}>Hi, {firstName}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{ROLE_LABELS[currentUser.role]}</Text>
            </View>
            <GlobalSearch suAnnouncements={suAnnouncements} />
          </View>
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Union Hub</Text>
          <Text style={styles.bannerBody}>
            Stay up to date with Students&apos; Union news, jump into Clubs &amp; Societies, or
            check upcoming campus events.
          </Text>
          <View style={styles.bannerActions}>
            <Pressable
              onPress={() => router.push('/(tabs)/clubs')}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <Ionicons name="people" size={16} color="#11181C" />
              <Text style={styles.primaryBtnText}>Clubs &amp; Societies</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(tabs)/explore')}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            >
              <Ionicons name="sparkles-outline" size={16} color="#FFFFFF" />
              <Text style={styles.secondaryBtnText}>Explore</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.campusRow}
        >
          {CAMPUSES.map((campus) => {
            const active = selectedCampus === campus;
            return (
              <Pressable
                key={campus}
                onPress={() => setSelectedCampus(campus)}
                style={[styles.campusChip, active && styles.campusChipActive]}
              >
                <Text style={[styles.campusChipText, active && styles.campusChipTextActive]}>
                  {campus}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleInline}>Upcoming events</Text>
          <Pressable onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {upcomingEvents.length === 0 ? (
          <View style={styles.emptyEvents}>
            <Text style={styles.meta}>No upcoming events for this campus yet.</Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eventRow}
          >
            {upcomingEvents.map((event) => (
              <Pressable
                key={event.id}
                onPress={() =>
                  router.push(
                    { pathname: '/(tabs)/explore/[eventId]', params: { eventId: event.id } },
                    { withAnchor: true },
                  )
                }
                style={({ pressed }) => [styles.eventCard, pressed && styles.pressed]}
              >
                <Image source={event.image} style={styles.eventImage} resizeMode="cover" />
                <View style={styles.eventBody}>
                  <Text style={styles.eventDate}>{formatEventDate(event.startsAt)}</Text>
                  <Text style={styles.eventTitle} numberOfLines={1}>
                    {event.title}
                  </Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {event.campus} · {event.venue} ·{' '}
                    {event.price === 0 ? 'Free' : `£${event.price.toFixed(2)}`}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <Text style={styles.sectionTitle}>Announcements</Text>


        <View style={styles.cardList}>
          {/* Society posts first, newest first */}
          {visibleSocietyPosts.map((post) => {
            const society = getSociety(post.societyId);
            if (!society) return null;
            return (
              <AnnouncementCard
                key={post.id}
                announcement={post}
                meta={`${society.campus} • ${formatPostedAt(post.createdAt)}`}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    // withAnchor puts the societies list under it, so Back goes to the list
                    router.push(
                      { pathname: '/(tabs)/clubs/society/[id]', params: { id: society.id } },
                      { withAnchor: true },
                    )
                  }
                  style={({ pressed }) => [styles.societyFooter, pressed && styles.pressed]}
                >
                  <Image
                    source={society.image}
                    style={[styles.societyLogo, { backgroundColor: society.bg }]}
                    resizeMode="contain"
                  />
                  <Text style={styles.societyName} numberOfLines={1}>
                    {society.name}
                  </Text>
                  <Text style={styles.viewSociety}>View society</Text>
                  <Ionicons name="chevron-forward" size={14} color="#0F766E" />
                </Pressable>
              </AnnouncementCard>
            );
          })}
          {visibleAnnouncements.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleOpenLink(item.url)}
              style={({ pressed }) => [styles.card, pressed && item.url && styles.pressed]}
            >
              <View style={styles.cardTop}>
                <Text style={styles.tag}>{item.tag}</Text>
                <Text style={styles.meta}>
                  {item.campus} • {item.date ?? formatPostedAt(item.createdAt ?? '')}
                </Text>
              </View>
              {item.imageUri ? (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
              ) : null}
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSummary}>{item.summary}</Text>
              {item.url && (
                <View style={styles.linkRow}>
                  <Text style={styles.linkText}>Open on UCASU</Text>
                  <Ionicons name="open-outline" size={14} color="#0A7AFF" />
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  screen: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingTop: 20,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#0D9488',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  rolePill: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  banner: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  bannerBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#CBD5E1',
    marginBottom: 16,
  },
  bannerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#76C7C0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#11181C',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleInline: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F766E',
  },
  eventRow: {
    gap: 12,
    paddingBottom: 20,
  },
  emptyEvents: {
    paddingBottom: 20,
  },
  eventCard: {
    width: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  eventImage: {
    width: '100%',
    height: 110,
    backgroundColor: '#E2E8F0',
  },
  eventBody: {
    padding: 12,
    gap: 2,
  },
  eventDate: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488',
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  campusRow: {
    gap: 8,
    paddingBottom: 14,
  },
  campusChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  campusChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  campusChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  campusChipTextActive: {
    color: '#FFFFFF',
  },
  cardList: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#F1F5F9',
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0D9488',
    backgroundColor: '#F0FDFA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  meta: {
    fontSize: 12,
    color: '#64748B',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardSummary: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0A7AFF',
  },
  pressed: {
    opacity: 0.85,
  },
  societyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  societyLogo: { width: 24, height: 24, borderRadius: 6 },
  societyName: { flex: 1, fontSize: 13, fontWeight: '600', color: '#0F172A' },
  viewSociety: { fontSize: 13, fontWeight: '600', color: '#0F766E' },
});