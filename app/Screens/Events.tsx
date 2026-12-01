import React, { useCallback, useContext, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { Chip, EmptyState, Screen } from '../Components/UI';
import { cardTints, colors, radius, shadow } from '../theme';

const cityOf = (e: any): string =>
  typeof e?.event_location === 'string' ? e.event_location : e?.event_location?.city ?? '';

const spotsLeft = (e: any): number => {
  const taken = Array.isArray(e?.event_Participants) ? e.event_Participants.length : 0;
  return Number(e?.maxParticipants ?? 0) - taken;
};

export default function Events() {
  const { fetchEvents } = useContext<any>(MainContext);
  const navigation = useNavigation<any>();

  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [showCities, setShowCities] = useState(false);
  const [kosherOnly, setKosherOnly] = useState(false);

  const loadEvents = useCallback(async () => {
    const fetched = await fetchEvents();
    const sorted = [...(fetched ?? [])].sort(
      (a: any, b: any) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
    );
    setEvents(sorted);
  }, [fetchEvents]);

  // Reload whenever the tab gets focus (e.g. after creating or joining an event).
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        await loadEvents();
        if (alive) setLoading(false);
      })();
      return () => {
        alive = false;
      };
    }, [loadEvents])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  // Only offer cities that actually have events.
  const cityOptions = useMemo(
    () => Array.from(new Set(events.map(cityOf).filter(Boolean))).sort(),
    [events]
  );

  // Filters are derived from state, so they are always in sync (no "one step behind" results).
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const city = cityOf(e);
      if (selectedCity && city !== selectedCity) return false;
      if (kosherOnly && String(e.event_kosher) !== 'true') return false;
      if (selectedDate && new Date(e.event_date).toDateString() !== selectedDate.toDateString()) return false;
      if (!q) return true;
      const haystack = [
        e.event_name,
        city,
        e.event_hostFName,
        e.event_hostLName,
        e.event_foodType,
        new Date(e.event_date).toLocaleDateString('en-GB'),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [events, searchQuery, selectedCity, kosherOnly, selectedDate]);

  const hasFilters = !!(searchQuery || selectedCity || kosherOnly || selectedDate);
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setKosherOnly(false);
    setSelectedDate(null);
    setShowCities(false);
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const tint = cardTints[index % cardTints.length];
    const left = spotsLeft(item);
    const kosher = String(item.event_kosher) === 'true';
    const price = Number(item.event_price);
    return (
      <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Event', { event: item })}>
        <View style={styles.card}>
          <View style={[styles.stripe, { backgroundColor: tint }]} />
          <View style={styles.cardBody}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.event_name || 'Untitled event'}
              </Text>
              <View style={[styles.pricePill, { backgroundColor: tint }]}>
                <Text style={styles.priceText}>{price > 0 ? `₪${price}` : 'Free'}</Text>
              </View>
            </View>
            <Text style={styles.host} numberOfLines={1}>
              Hosted by {item.event_hostFName} {item.event_hostLName}
            </Text>

            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={16} color={colors.inkSoft} />
              <Text style={styles.metaText}>
                {new Date(item.event_date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                {item.event_time ? ` · ${item.event_time}` : ''}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={16} color={colors.inkSoft} />
              <Text style={styles.metaText} numberOfLines={1}>
                {cityOf(item) || 'Location TBD'}
              </Text>
            </View>

            <View style={styles.badges}>
              {!!item.event_foodType && <Badge text={`🍴 ${item.event_foodType}`} />}
              <Badge text={kosher ? '✡️ Kosher' : 'Non-kosher'} />
              <Badge
                text={left <= 0 ? 'Full' : left <= 3 ? `Only ${left} left` : `${left} spots`}
                color={left <= 0 ? '#FFD9DA' : undefined}
              />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item: any, i) => String(item._id ?? i)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.heading}>Where to eat{'\n'}& meet next? 🍝</Text>

            <View style={styles.searchBox}>
              <Ionicons name="search" size={20} color={colors.inkSoft} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search events, cities, cuisines…"
                placeholderTextColor={colors.inkSoft}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {!!searchQuery && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={10}>
                  <Ionicons name="close-circle" size={20} color={colors.inkSoft} />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
              <Chip
                icon="calendar-outline"
                label={selectedDate ? selectedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Date'}
                active={!!selectedDate}
                onPress={() => (selectedDate ? setSelectedDate(null) : setShowDatePicker(true))}
              />
              <Chip
                icon="location-outline"
                label={selectedCity || 'City'}
                active={!!selectedCity}
                onPress={() => (selectedCity ? setSelectedCity('') : setShowCities((s) => !s))}
              />
              <Chip icon="checkmark-circle-outline" label="Kosher" active={kosherOnly} onPress={() => setKosherOnly((k) => !k)} />
              {hasFilters && <Chip icon="refresh" label="Clear" onPress={clearFilters} />}
            </ScrollView>

            {showCities && !selectedCity && (
              <View style={styles.cityPanel}>
                {cityOptions.length === 0 ? (
                  <Text style={styles.metaText}>No cities yet</Text>
                ) : (
                  cityOptions.map((c) => (
                    <Chip
                      key={c}
                      label={c}
                      onPress={() => {
                        setSelectedCity(c);
                        setShowCities(false);
                      }}
                    />
                  ))
                )}
              </View>
            )}

            {showDatePicker && (
              <DateTimePicker
                value={selectedDate || new Date()}
                mode="date"
                minimumDate={new Date(new Date().setHours(0, 0, 0, 0))}
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                onChange={(_e: any, date?: Date) => {
                  setShowDatePicker(false);
                  if (date) setSelectedDate(date);
                }}
              />
            )}

            {!loading && (
              <Text style={styles.count}>
                {filtered.length} {filtered.length === 1 ? 'event' : 'events'} {hasFilters ? 'match' : 'coming up'}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ marginTop: 60 }} size="large" color={colors.accent} />
          ) : hasFilters ? (
            <EmptyState emoji="🔍" title="No events match" text="Try removing a filter or searching for something else." />
          ) : (
            <EmptyState emoji="🍽️" title="No upcoming events yet" text="Be the first — host a meal from the Host tab!" />
          )
        }
      />
    </Screen>
  );
}

function Badge({ text, color }: { text: string; color?: string }) {
  return (
    <View style={[styles.badge, color ? { backgroundColor: color } : null]}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 20, paddingBottom: 30, paddingTop: 8 },
  heading: { fontSize: 32, fontWeight: '800', color: colors.ink, letterSpacing: -0.5, marginTop: 10, marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    height: 52,
    ...shadow,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: colors.ink },
  chips: { flexDirection: 'row', gap: 8, paddingVertical: 14 },
  cityPanel: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  count: { fontSize: 14, fontWeight: '700', color: colors.inkSoft, marginBottom: 10, marginLeft: 4 },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginBottom: 16,
    overflow: 'hidden',
    ...shadow,
  },
  stripe: { width: 10 },
  cardBody: { flex: 1, padding: 16 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: colors.ink, marginRight: 10 },
  pricePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill },
  priceText: { fontSize: 14, fontWeight: '800', color: colors.ink },
  host: { fontSize: 14, color: colors.inkSoft, marginTop: 2, marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  metaText: { marginLeft: 6, fontSize: 15, color: colors.ink, flexShrink: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  badge: { backgroundColor: colors.yellow, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.ink },
});
