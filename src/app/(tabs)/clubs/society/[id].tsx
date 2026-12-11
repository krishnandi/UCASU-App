import { useMember } from '@/context/member-context';
import { useSocietyData } from '@/context/society-data-context';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { AnnouncementCard } from '@/components/dashboard/announement-card';
import { formatEventDate } from '@/utils/formatEventDate';

type Props = {
  // Shown from the president dashboard: add a banner and turns off actions
  isPreview?: boolean;
};

// If non-president open the society page, isPreview = false. If president opens the society page from the dashboard, isPreview = true.
export default function SocietyDetailScreen({ isPreview = false }: Props) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getSociety, getEventsForSociety, getAnnouncementsForSociety, getSocietyStatus } = useSocietyData();
  const { isJoined, toggleJoin } = useMember();
  const [saved, setSaved] = useState(false);
  const [reminders, setReminders] = useState(true);

  const society = getSociety(id);

  if (!society) {
    return (
      <View style={styles.centered}>
        <Text>Society not found.</Text>
      </View>
    );
  }

  const events = getEventsForSociety(society.id);

  // Join button: members can always leave, but only open societies take new members
  const joined = isJoined(society.id);
  const status = getSocietyStatus(society.id);
  const canJoin = joined || status === 'active';
  const joinDisabled = isPreview || !canJoin;
  const joinLabel = joined
    ? 'Joined'
    : status === 'archived'
      ? 'Archived'
      : status === 'closed'
        ? 'Not taking members'
        : 'Join society';
  const announcements = getAnnouncementsForSociety(society.id);

  return (
    <View style={styles.screen}>
      {/* Top Teal SU Header */}
      <View style={styles.topHeader}>
        <View style={styles.suBadge}>
          <Text style={styles.suText}>SU</Text>
        </View>
      </View>

      {/* Shown only in preview mode (president dashboard)*/}
      {isPreview && (
        <View style={styles.previewBanner}>
          <Ionicons name="eye-outline" size={15} color="#92400E" />
          <Text style={styles.previewBannerText}>
            Preview · This is what students see
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Banner */}
        <View style={[styles.hero, { backgroundColor: society.bg }]}>
          <Image
            source={society.image}
            style={styles.heroImage}
            resizeMode="contain"
          />

          {/* Top Floating Controls */}
          <View style={styles.heroControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to societies"
              // Nothing to go back to (e.g. page refreshed on web): go to the societies list
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/clubs'))}
              style={styles.circleBtn}
            >
              <Ionicons name="chevron-back" size={20} color="#111" />
            </Pressable>
            <Pressable
              onPress={() => setSaved((prev) => !prev)}
              style={styles.circleBtn}
            >
              <Ionicons
                name={saved ? 'heart' : 'heart-outline'}
                size={20}
                color="#26B5A8"
              />
            </Pressable>
          </View>

          {/* Bottom Title + Campus Pill Overlay */}
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>{society.name}</Text>
            <View style={styles.campusPill}>
              <Text style={styles.campusText}>{society.campus} campus</Text>
            </View>
          </View>
        </View>

        {/* Body Content */}
        <View style={styles.body}>
          {/* Price + Join Button Row */}
          <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>
                {society.price === 0 ? 'Free' : `£${society.price.toFixed(2)}`}
              </Text>
              <Text style={styles.priceSub}>Membership · per year</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: joined, disabled: joinDisabled }}
              disabled={joinDisabled}
              onPress={() => toggleJoin(society.id)}
              style={[
                styles.joinBtn,
                joined && styles.joinBtnJoined,
                (isPreview || (!joined && !canJoin)) && styles.joinBtnPreview,
              ]}
            >
              <Text
                style={[
                  styles.joinBtnText,
                  joined && styles.joinBtnTextJoined,
                  (isPreview || (!joined && !canJoin)) && styles.joinBtnTextPreview,
                ]}
              >
                {joined ? '✓ ' : ''}
                {joinLabel}
              </Text>
            </Pressable>
          </View>

          {/* About */}
          <Text style={styles.sectionHeading}>About</Text>
          <Text style={styles.aboutText}>{society.about}</Text>

          {/* Announcements: latest 2, the rest on the list screen */}
          {announcements.length > 0 && (
            <>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionHeading}>Announcements</Text>
                {announcements.length > 2 && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={isPreview}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/clubs/announcements/[societyId]',
                        params: { societyId: society.id },
                      })
                    }
                    style={styles.seeAll}
                  >
                    <Text style={styles.seeAllText}>See all ({announcements.length})</Text>
                    <Ionicons name="chevron-forward" size={16} color="#0F766E" />
                  </Pressable>
                )}
              </View>
              <View style={styles.announcementList}>
                {announcements.slice(0, 2).map((a) => (
                  <AnnouncementCard key={a.id} announcement={a} />
                ))}
              </View>
            </>
          )}

          {/* Upcoming Events */}
          <Text style={styles.sectionHeading}>Upcoming events</Text>
          {events.length === 0 ? (
            <View style={styles.emptyEvents}>
              <Text style={styles.emptyTitle}>No events posted yet</Text>
              <Text style={styles.emptySub}>
                We&apos;ll let you know as soon as one is added
              </Text>
            </View>
          ) : (
            events.map((ev) => (
              <Pressable
                key={ev.id}
                disabled={isPreview}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/explore/[eventId]',
                    params: { eventId: ev.id },
                  })
                }
                style={({ pressed }) => [
                  styles.eventRow,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Image
                  source={ev.image}
                  style={styles.eventThumb}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.eventTitle}>{ev.title}</Text>
                  <Text style={styles.eventMeta}>{formatEventDate(ev.startsAt)} · {ev.venue} · {ev.price === 0 ? 'Free' :
                    `£${ev.price.toFixed(2)}`}
                  </Text>
                </View>
                {!isPreview && <Ionicons name="chevron-forward" size={18} color="#888" />}
              </Pressable>
            ))
          )}

          {/* Event Reminders Card */}
          <View style={styles.reminderCard}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.reminderTitle}>Event reminders</Text>
              <Text style={styles.reminderSub}>
                Get notified before this society&apos;s events
              </Text>
            </View>
            <Switch
              value={reminders}
              onValueChange={setReminders}
              trackColor={{ false: '#D1D5DB', true: '#26B5A8' }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topHeader: {
    backgroundColor: '#3EC1B3',
    paddingTop: 52,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  suBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  suText: { color: '#3EC1B3', fontWeight: '800', fontSize: 13 },
  scrollContent: { paddingBottom: 120 },
  hero: {
    height: 210,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  heroImage: { width: '85%', height: '85%' },
  heroControls: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  campusPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#26B5A8',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  campusText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  body: { padding: 18 },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  price: { fontSize: 20, fontWeight: '800', color: '#111' },
  priceSub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  joinBtn: {
    backgroundColor: '#26B5A8',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 22,
  },
  joinBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  // Joined: outlined so it reads as done, tap again to leave
  joinBtnJoined: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#26B5A8' },
  joinBtnTextJoined: { color: '#0F6E64' },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
    marginTop: 8,
    marginBottom: 8,
  },
  aboutText: { fontSize: 13.5, lineHeight: 20, color: '#4B5563', marginBottom: 16 },
  emptyEvents: { paddingVertical: 6, marginBottom: 16 },
  emptyTitle: { fontSize: 13.5, fontWeight: '600', color: '#374151' },
  emptySub: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  eventThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#1F2937',
  },
  eventTitle: { fontSize: 14, fontWeight: '700', color: '#111' },
  eventMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
  },
  reminderTitle: { fontSize: 14, fontWeight: '700', color: '#111' },
  reminderSub: { fontSize: 12, color: '#6B7280', marginTop: 2 },

  previewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
  },
  previewBannerText: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  joinBtnPreview: { backgroundColor: '#CFEFEC' },
  joinBtnTextPreview: { color: '#0F6E64' },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44 },
  seeAllText: { fontSize: 13, fontWeight: '600', color: '#0F766E' },
  announcementList: { gap: 10, marginBottom: 16 },

});