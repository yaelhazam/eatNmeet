import React, { useState, useCallback, useContext } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { EmptyState, Screen } from '../Components/UI';
import { cardTints, colors, radius, shadow } from '../theme';

export default function Calendar() {
  const { registeredEvents, RemoveUserFromEvent, currentUser } = useContext<any>(MainContext);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const navigation = useNavigation<any>();

  const loadEvents = useCallback(async () => {
    const fetched = await registeredEvents(currentUser?._id);
    if (!Array.isArray(fetched)) {
      setEvents([]);
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = fetched
      .filter((e: any) => new Date(e.event_date) >= today)
      .sort((a: any, b: any) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());
    setEvents(upcoming);
  }, [registeredEvents, currentUser?._id]);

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

  const removeMe = async (eventId: string) => {
    setRemovingId(eventId);
    try {
      const response = await RemoveUserFromEvent(eventId, currentUser._id);
      if (response?.success) {
        await loadEvents();
      } else {
        Alert.alert('Could not cancel', response?.msg || 'Please try again.');
      }
    } catch (error: any) {
      console.error('Error while removing user:', error);
      Alert.alert('Could not cancel', error?.message || 'Unknown error');
    } finally {
      setRemovingId(null);
    }
  };

  const confirmRemove = (item: any) =>
    Alert.alert('Not coming?', `Cancel your spot at "${item.event_name || 'this event'}"?`, [
      { text: 'Keep my spot', style: 'cancel' },
      { text: 'Cancel my spot', style: 'destructive', onPress: () => removeMe(item._id) },
    ]);

  const renderEvent = ({ item, index }: { item: any; index: number }) => {
    const d = new Date(item.event_date);
    const tint = cardTints[index % cardTints.length];
    return (
      <View style={styles.card}>
        <TouchableOpacity style={styles.main} activeOpacity={0.85} onPress={() => navigation.navigate('Event', { event: item })}>
          <View style={[styles.dateBox, { backgroundColor: tint }]}>
            <Text style={styles.dateDay}>{d.getDate()}</Text>
            <Text style={styles.dateMonth}>{d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {item.event_name || 'Event'}
            </Text>
            <View style={styles.meta}>
              <Ionicons name="time-outline" size={15} color={colors.inkSoft} />
              <Text style={styles.metaText}>{item.event_time || '—'}</Text>
            </View>
            <View style={styles.meta}>
              <Ionicons name="location-outline" size={15} color={colors.inkSoft} />
              <Text style={styles.metaText} numberOfLines={1}>
                {item.event_location?.city || '—'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.inkSoft} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancel} onPress={() => confirmRemove(item)} disabled={removingId === item._id}>
          {removingId === item._id ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Text style={styles.cancelText}>Not coming?</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Screen>
      <FlatList
        data={events}
        renderItem={renderEvent}
        keyExtractor={(item, i) => String(item._id ?? i)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.header}>My events 🗓️</Text>
            {!loading && events.length > 0 && <Text style={styles.sub}>You have {events.length} coming up</Text>}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ marginTop: 60 }} size="large" color={colors.accent} />
          ) : (
            <EmptyState
              emoji="🥗"
              title="Nothing on your calendar"
              text="Join an event from the Explore tab and it will show up here."
            />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingBottom: 30, paddingTop: 8 },
  header: { fontSize: 32, fontWeight: '800', color: colors.ink, letterSpacing: -0.5, marginTop: 10 },
  sub: { fontSize: 15, color: colors.inkSoft, marginTop: 4, marginBottom: 6 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, marginTop: 14, padding: 14, ...shadow },
  main: { flexDirection: 'row', alignItems: 'center' },
  dateBox: { width: 62, height: 66, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  dateDay: { fontSize: 24, fontWeight: '800', color: colors.ink, lineHeight: 28 },
  dateMonth: { fontSize: 12, fontWeight: '800', color: colors.ink, letterSpacing: 1 },
  name: { fontSize: 18, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  metaText: { marginLeft: 5, fontSize: 14, color: colors.inkSoft, flexShrink: 1 },
  cancel: { alignSelf: 'flex-end', marginTop: 10, paddingVertical: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: '#FFF0F0', minWidth: 100, alignItems: 'center' },
  cancelText: { color: colors.danger, fontWeight: '800', fontSize: 13 },
});
