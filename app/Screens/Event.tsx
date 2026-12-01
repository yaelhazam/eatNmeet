import React, { useContext, useEffect, useState } from 'react';
import { Alert, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { BackButton, Button, Card, Screen } from '../Components/UI';
import { colors, radius } from '../theme';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/ee/79/2b/ee792b23230f5071ba8a105cddc592af.jpg';

export default function Event() {
  const { FetchUserById, AddParticipantToEventId, currentUser } = useContext<any>(MainContext);
  const [hostUser, setHostUser] = useState<any>(null);
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { event } = route.params;

  const participants: any[] = Array.isArray(event.event_Participants) ? event.event_Participants : [];
  const spotsLeft = Number(event.maxParticipants ?? 0) - participants.length;
  const isHost = !!currentUser && currentUser._id === event.event_userId;
  const alreadyIn =
    joined || (!!currentUser && participants.some((p: any) => p === currentUser._id || p?._id === currentUser._id));
  const kosher = String(event.event_kosher) === 'true';
  const price = Number(event.event_price);
  const loc = event.event_location ?? {};

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const user = await FetchUserById(event.event_userId);
        if (alive) setHostUser(user);
      } catch (error) {
        console.error('Error fetching host user:', error);
      }
    })();
    return () => {
      alive = false;
    };
  }, [event.event_userId]);

  const goBack = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Users', { screen: 'Events' });

  const handleRegister = async () => {
    if (!currentUser) {
      Alert.alert('Please log in', 'You need to log in to join an event.');
      return;
    }
    setJoining(true);
    try {
      const res = await AddParticipantToEventId(event._id, currentUser._id);
      if (res && res.success) {
        setJoined(true);
        Alert.alert("You're in! 🎉", res.message || 'See you there.');
        navigation.navigate('Users', { screen: 'Calendar' });
      } else {
        Alert.alert('Could not join', res?.message || 'Failed to register for the event.');
      }
    } catch (error: any) {
      console.error('Error while registering for the event:', error?.message);
      Alert.alert('Something went wrong', 'An unexpected error occurred. Please try again later.');
    } finally {
      setJoining(false);
    }
  };

  const address = [loc.street_Name, loc.street_Num].filter(Boolean).join(' ');

  let cta = { title: 'Join this event', disabled: false };
  if (isHost) cta = { title: "You're hosting this event", disabled: true };
  else if (alreadyIn) cta = { title: "You're signed up ✓", disabled: true };
  else if (spotsLeft <= 0) cta = { title: 'Event is full', disabled: true };

  return (
    <Screen scroll>
      <BackButton onPress={goBack} />
      <View style={{ height: 16 }} />

      <Card>
        <Text style={styles.title}>{event.event_name}</Text>

        <View style={styles.hostRow}>
          <Image source={{ uri: hostUser?.user_image || DEFAULT_AVATAR }} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.hostLabel}>Hosted by</Text>
            <Text style={styles.hostName}>
              {event.event_hostFName} {event.event_hostLName}
            </Text>
          </View>
          {!!hostUser?.user_phoneNumber && (
            <TouchableOpacity style={styles.callBtn} onPress={() => Linking.openURL(`tel:${hostUser.user_phoneNumber}`)} accessibilityLabel="Call host">
              <Ionicons name="call" size={20} color={colors.ink} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoGrid}>
          <Info icon="calendar" label="Date" value={new Date(event.event_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} />
          <Info icon="time" label="Time" value={event.event_time || '—'} />
          <Info icon="location" label="Where" value={[loc.city, address].filter(Boolean).join(', ') || '—'} />
          <Info icon="pricetag" label="Price" value={price > 0 ? `₪${price} per person` : 'Free'} />
          <Info icon="restaurant" label="Food" value={event.event_foodType || '—'} />
          <Info icon="checkmark-circle" label="Kosher" value={kosher ? 'Yes' : 'No'} />
        </View>

        <View style={styles.about}>
          <Text style={styles.aboutTitle}>About the event</Text>
          <Text style={styles.aboutText}>{event.event_description || 'A wonderful event awaits you!'}</Text>
        </View>

        {!!event.event_warning && (
          <View style={styles.warning}>
            <Ionicons name="warning" size={18} color="#B26A00" style={{ marginRight: 8 }} />
            <Text style={styles.warningText}>{event.event_warning}</Text>
          </View>
        )}

        <View style={styles.spots}>
          <Text style={styles.spotsText}>
            {spotsLeft > 0 ? `${spotsLeft} ${spotsLeft === 1 ? 'place' : 'places'} remaining` : 'No places left'}
          </Text>
        </View>

        <Button
          title={cta.title}
          onPress={handleRegister}
          loading={joining}
          disabled={cta.disabled}
          style={{ marginTop: 14 }}
        />
      </Card>
    </Screen>
  );
}

function Info({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.info}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={colors.ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginBottom: 16, letterSpacing: -0.4 },
  hostRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 12, backgroundColor: colors.line, borderWidth: 3, borderColor: colors.pink },
  hostLabel: { fontSize: 12, color: colors.inkSoft, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  hostName: { fontSize: 18, fontWeight: '800', color: colors.ink },
  callBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  infoGrid: { gap: 12 },
  info: { flexDirection: 'row', alignItems: 'center' },
  infoIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.lightPink, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoLabel: { fontSize: 12, color: colors.inkSoft, fontWeight: '700' },
  infoValue: { fontSize: 16, color: colors.ink, fontWeight: '600' },
  about: { backgroundColor: colors.yellow, borderRadius: radius.md, padding: 14, marginTop: 20 },
  aboutTitle: { fontSize: 15, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  aboutText: { fontSize: 16, lineHeight: 22, color: colors.ink },
  warning: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF1D6', borderRadius: radius.md, padding: 12, marginTop: 12 },
  warningText: { flex: 1, color: '#7A4A00', fontSize: 14, fontWeight: '600' },
  spots: { alignItems: 'center', backgroundColor: colors.lightPink, borderRadius: radius.pill, paddingVertical: 10, marginTop: 16 },
  spotsText: { fontSize: 15, color: colors.accent, fontWeight: '800' },
});
