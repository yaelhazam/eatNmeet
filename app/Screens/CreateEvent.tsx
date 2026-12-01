import React, { useContext, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { Button, Card, Field, Screen, Title, ToggleRow } from '../Components/UI';
import CityField from '../Components/CityField';
import DateField from '../Components/DateField';
import { colors, radius } from '../theme';

const CUISINES = [
  'party snacks', 'Afghan', 'Albanian', 'American', 'Armenian', 'Asian', 'Austrian', 'Azerbaijani', 'Bangladeshi',
  'Belgian', 'Belarusian', 'Bolivian', 'Bosnian', 'Brazilian', 'Bulgarian', 'Caribbean', 'Chilean', 'Chinese',
  'Colombian', 'Croatian', 'Czech', 'Danish', 'Dominican', 'Dutch', 'Egyptian', 'Emirati', 'Eritrean', 'Estonian',
  'Ethiopian', 'Filipino', 'Finnish', 'French', 'Georgian', 'German', 'Greek', 'Haitian', 'Hungarian', 'Icelandic',
  'Indian', 'Indonesian', 'Iranian', 'Iraqi', 'Irish', 'Israeli', 'Italian', 'Japanese', 'Jordanian', 'Kazakh',
  'Korean', 'Latvian', 'Lebanese', 'Lithuanian', 'Malaysian', 'Mexican', 'Moldovan', 'Mongolian', 'Moroccan',
  'Nepalese', 'Norwegian', 'Omani', 'Pakistani', 'Palestinian', 'Paraguayan', 'Peruvian', 'Polish', 'Portuguese',
  'Puerto Rican', 'Qatari', 'Romanian', 'Russian', 'Saudi Arabian', 'Scottish', 'Serbian', 'Slovak', 'Spanish',
  'Sri Lankan', 'Sudanese', 'Swedish', 'Swiss', 'Syrian', 'Thai', 'Tibetan', 'Tunisian', 'Turkish', 'Ukrainian',
  'Uruguayan', 'Uzbek', 'Venezuelan', 'Vietnamese', 'Welsh', 'Yemeni',
];

const pad = (n: number) => String(n).padStart(2, '0');
const toHHMM = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// Default to a sensible "next full hour" so the form is valid even if the user never touches the time picker.
const defaultTime = () => {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d;
};

const emptyForm = {
  name: '',
  description: '',
  warning: '',
  foodType: CUISINES[0],
  kosher: false,
  city: '',
  street_Name: '',
  street_Num: '',
  appartment_Num: '',
  appartment_Floor: '',
  price: '',
  maxParticipants: '',
};

export default function CreateEvent() {
  const { EventMaker, currentUser } = useContext<any>(MainContext);
  const navigation = useNavigation<any>();
  const [form, setForm] = useState(emptyForm);
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState<Date>(defaultTime);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof emptyForm) => (value: any) => setForm((f) => ({ ...f, [key]: value }));

  const maxDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d;
  }, []);
  const today = useMemo(() => new Date(new Date().setHours(0, 0, 0, 0)), []);

  const validate = (): string | null => {
    if (!form.name.trim()) return 'Give your event a name.';
    if (!form.city.trim()) return 'Please enter the city.';
    if (!form.street_Name.trim()) return 'Please enter the street name.';
    const max = Number(form.maxParticipants);
    if (!form.maxParticipants || isNaN(max) || max < 1) return 'How many people can join? (at least 1)';
    return null;
  };

  const handleAddEvent = async () => {
    const problem = validate();
    if (problem) {
      Alert.alert('Almost there', problem);
      return;
    }

    // Combine the chosen day and time so "upcoming" filtering is exact.
    const when = new Date(date);
    when.setHours(time.getHours(), time.getMinutes(), 0, 0);
    if (when.getTime() < Date.now()) {
      Alert.alert('That time has passed', 'Please pick a date and time in the future.');
      return;
    }

    const payload = {
      event_description: form.description.trim(),
      event_name: form.name.trim(),
      event_Participants: [],
      maxParticipants: form.maxParticipants,
      event_hostLName: currentUser?.user_lastName,
      event_hostFName: currentUser?.user_firstName,
      event_userId: currentUser?._id,
      event_date: when,
      event_time: toHHMM(time),
      event_kosher: form.kosher ? 'true' : 'false',
      event_foodType: form.foodType,
      event_location: {
        city: form.city.trim(),
        street_Name: form.street_Name.trim(),
        street_Num: form.street_Num,
        appartment_Num: form.appartment_Num,
        appartment_Floor: form.appartment_Floor,
      },
      event_price: form.price || '0',
      event_warning: form.warning.trim(),
    };

    setLoading(true);
    try {
      const result = await EventMaker(payload);
      if (result?.success) {
        Alert.alert('Event created 🎉', 'Your event is live — time to cook!');
        setForm(emptyForm);
        setDate(new Date());
        setTime(defaultTime());
        navigation.navigate('Users', { screen: 'Events' });
      } else if (result?.error === 'API request failed') {
        // Validation errors are already reported by the context; only network/server errors need a message here.
        Alert.alert('Could not create event', 'Something went wrong on our side. Your details are still here — please try again.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Could not create event', 'Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <Title sub="Invite people to your table">Host an event 👩‍🍳</Title>

      <Card>
        <Field label="Event name" placeholder="e.g. Sushi night at Dana's" value={form.name} onChangeText={set('name')} maxLength={50} />

        <DateField label="Date" value={date} onChange={setDate} minimumDate={today} maximumDate={maxDate} />
        <DateField label="Time" mode="time" value={time} onChange={setTime} />

        <Text style={styles.label}>Food type</Text>
        <View style={styles.pickerWrap}>
          <Picker selectedValue={form.foodType} onValueChange={set('foodType')} style={styles.picker} dropdownIconColor={colors.ink}>
            {CUISINES.map((c) => (
              <Picker.Item key={c} label={c} value={c} color={colors.ink} />
            ))}
          </Picker>
        </View>

        <ToggleRow label={form.kosher ? 'Kosher 🕎' : 'Non-kosher'} value={form.kosher} onValueChange={set('kosher')} />

        <Text style={styles.section}>Where</Text>
        <CityField value={form.city} onChange={set('city')} />
        <Field label="Street name" placeholder="Street name" value={form.street_Name} onChangeText={set('street_Name')} />
        <View style={styles.row3}>
          <Field style={styles.third} label="Street no." placeholder="12" keyboardType="number-pad" maxLength={3} value={form.street_Num} onChangeText={set('street_Num')} />
          <Field style={styles.third} label="Apt." placeholder="4" keyboardType="number-pad" maxLength={2} value={form.appartment_Num} onChangeText={set('appartment_Num')} />
          <Field style={styles.third} label="Floor" placeholder="2" keyboardType="number-pad" maxLength={2} value={form.appartment_Floor} onChangeText={set('appartment_Floor')} />
        </View>

        <Text style={styles.section}>Details</Text>
        <View style={styles.row3}>
          <Field style={{ flex: 1 }} label="Price (₪)" placeholder="0 = free" keyboardType="number-pad" maxLength={3} value={form.price} onChangeText={set('price')} />
          <Field style={{ flex: 1 }} label="Guests" placeholder="How many?" keyboardType="number-pad" maxLength={3} value={form.maxParticipants} onChangeText={set('maxParticipants')} />
        </View>
        <Field label="About the event" placeholder="Tell people what to expect…" multiline maxLength={100} value={form.description} onChangeText={set('description')} />
        <Field label="Heads-up (optional)" placeholder="e.g. contains nuts, bring a jacket" maxLength={50} value={form.warning} onChangeText={set('warning')} />

        <Button title="Create event" onPress={handleAddEvent} loading={loading} style={{ marginTop: 4 }} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 6, marginLeft: 6 },
  section: { fontSize: 13, fontWeight: '800', color: colors.accent, textTransform: 'uppercase', letterSpacing: 1.2, marginTop: 8, marginBottom: 10, marginLeft: 6 },
  pickerWrap: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    marginBottom: 16,
    overflow: 'hidden',
  },
  picker: { color: colors.ink },
  row3: { flexDirection: 'row', gap: 8 },
  third: { flex: 1 },
});
