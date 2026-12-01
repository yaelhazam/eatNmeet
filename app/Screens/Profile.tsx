import React, { useCallback, useContext, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { Button, Card, Screen } from '../Components/UI';
import { cardTints, colors, radius } from '../theme';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/ee/79/2b/ee792b23230f5071ba8a105cddc592af.jpg';

export default function Profile() {
  const { currentUser, logout, registeredEvents, SearchFilteredEvents } = useContext<any>(MainContext);
  const [joined, setJoined] = useState<any[]>([]);
  const [hosted, setHosted] = useState<any[]>([]);
  const [tab, setTab] = useState<'joined' | 'hosted'>('joined');
  const navigation = useNavigation<any>();

  // Reload both lists every time the tab is focused so they never go stale.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        try {
          const [j, h] = await Promise.all([
            registeredEvents(currentUser?._id),
            SearchFilteredEvents({ event_userId: currentUser?._id }),
          ]);
          if (!alive) return;
          setJoined(Array.isArray(j) ? j : []);
          setHosted(Array.isArray(h) ? h : []);
        } catch (error) {
          console.error('Error loading profile events:', error);
        }
      })();
      return () => {
        alive = false;
      };
    }, [currentUser?._id])
  );

  const handleLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          logout();
          navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
        },
      },
    ]);

  const list = tab === 'joined' ? joined : hosted;
  const fullName = `${currentUser?.user_firstName ?? ''} ${currentUser?.user_lastName ?? ''}`.trim();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Image source={{ uri: currentUser?.user_image || DEFAULT_AVATAR }} style={styles.avatar} />
        <Text style={styles.name}>{fullName || 'Your profile'}</Text>
        {!!currentUser?.user_address?.city && (
          <View style={styles.cityRow}>
            <Ionicons name="location" size={15} color={colors.inkSoft} />
            <Text style={styles.city}>{currentUser.user_address.city}</Text>
          </View>
        )}
        <View style={styles.stats}>
          <Stat n={joined.length} label="Joined" />
          <View style={styles.statDivider} />
          <Stat n={hosted.length} label="Hosted" />
        </View>
      </View>

      <View style={styles.segment}>
        <Segment label="Events I joined" active={tab === 'joined'} onPress={() => setTab('joined')} />
        <Segment label="Events I host" active={tab === 'hosted'} onPress={() => setTab('hosted')} />
      </View>

      {list.length === 0 ? (
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 40 }}>{tab === 'joined' ? '🥘' : '👩‍🍳'}</Text>
          <Text style={styles.emptyText}>
            {tab === 'joined' ? "You haven't joined any events yet." : "You haven't hosted any events yet."}
          </Text>
        </Card>
      ) : (
        list.map((item, i) => (
          <TouchableOpacity
            key={String(item._id ?? i)}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Event', { event: item })}
            style={[styles.row, { borderLeftColor: cardTints[i % cardTints.length] }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {item.event_name}
              </Text>
              <Text style={styles.rowMeta}>
                {new Date(item.event_date).toLocaleDateString('en-GB')} · {item.event_location?.city || '—'}
              </Text>
            </View>
            {tab === 'joined' && Number(item.event_price) > 0 && <Text style={styles.price}>₪{item.event_price}</Text>}
            <Ionicons name="chevron-forward" size={18} color={colors.inkSoft} />
          </TouchableOpacity>
        ))
      )}

      <View style={{ marginTop: 24, gap: 12 }}>
        <Button title="Edit profile" icon="create-outline" variant="secondary" onPress={() => navigation.navigate('EditUser')} />
        <Button title="Log out" icon="log-out-outline" variant="danger" onPress={handleLogout} />
      </View>
    </Screen>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 80 }}>
      <Text style={styles.statNum}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Segment({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.segBtn, active && styles.segActive]} onPress={onPress} activeOpacity={0.85}>
      <Text style={[styles.segText, active && { color: colors.white }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginBottom: 22 },
  avatar: { width: 130, height: 130, borderRadius: 65, borderWidth: 5, borderColor: colors.white, backgroundColor: colors.line },
  name: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: 12, textTransform: 'capitalize', textAlign: 'center' },
  cityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  city: { marginLeft: 4, fontSize: 15, color: colors.inkSoft },
  stats: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: 12, marginTop: 16 },
  statDivider: { width: 1.5, height: 30, backgroundColor: colors.line },
  statNum: { fontSize: 22, fontWeight: '800', color: colors.accent },
  statLabel: { fontSize: 13, color: colors.inkSoft, fontWeight: '700' },
  segment: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.pill, padding: 4, marginBottom: 16 },
  segBtn: { flex: 1, paddingVertical: 11, borderRadius: radius.pill, alignItems: 'center' },
  segActive: { backgroundColor: colors.accent },
  segText: { fontSize: 14, fontWeight: '800', color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, padding: 14, marginBottom: 10, borderLeftWidth: 8 },
  rowTitle: { fontSize: 17, fontWeight: '800', color: colors.ink },
  rowMeta: { fontSize: 14, color: colors.inkSoft, marginTop: 2 },
  price: { fontSize: 15, fontWeight: '800', color: colors.ink, marginRight: 8 },
  emptyText: { marginTop: 8, fontSize: 15, color: colors.inkSoft, textAlign: 'center' },
});
