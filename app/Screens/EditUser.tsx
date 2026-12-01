import React, { useContext, useMemo, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { BackButton, Button, Card, Field, Screen, Title, ToggleRow } from '../Components/UI';
import CityField from '../Components/CityField';
import DateField from '../Components/DateField';
import { colors } from '../theme';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/ee/79/2b/ee792b23230f5071ba8a105cddc592af.jpg';

const str = (v: any) => (v === undefined || v === null ? '' : String(v));

export default function EditUser() {
  const { EditUser: editUser, currentUser, setCurrentUser } = useContext<any>(MainContext);
  const navigation = useNavigation<any>();

  const addr = currentUser?.user_address ?? {};
  const [form, setForm] = useState({
    user_image: str(currentUser?.user_image),
    user_firstName: str(currentUser?.user_firstName),
    user_lastName: str(currentUser?.user_lastName),
    user_email: str(currentUser?.user_email),
    user_phoneNumber: str(currentUser?.user_phoneNumber),
    user_allergies: str(currentUser?.user_allergies),
    user_kosher: str(currentUser?.user_kosher) === 'true',
    city: str(addr.city),
    street_Name: str(addr.street_Name),
    street_Num: str(addr.street_Num),
    appartment_Num: str(addr.appartment_Num),
    appartment_Floor: str(addr.appartment_Floor),
  });
  const [birthdate, setBirthdate] = useState<Date | null>(
    currentUser?.user_birthdate ? new Date(currentUser.user_birthdate) : null
  );
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (value: any) => setForm((f) => ({ ...f, [key]: value }));

  const maxBirthdate = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d;
  }, []);
  const minBirthdate = useMemo(() => new Date(1930, 0, 1), []);

  const goToProfile = () =>
    navigation.reset({ index: 0, routes: [{ name: 'Users', params: { screen: 'Profile' } }] });

  const handleSubmit = async () => {
    if (!form.user_firstName.trim() || !form.user_lastName.trim()) {
      Alert.alert('Almost there', 'First and last name are required.');
      return;
    }
    if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(form.user_email.trim())) {
      Alert.alert('Almost there', 'Please enter a valid email address.');
      return;
    }

    const updated = {
      ...currentUser,
      user_image: form.user_image.trim() || DEFAULT_AVATAR,
      user_firstName: form.user_firstName.trim(),
      user_lastName: form.user_lastName.trim(),
      user_email: form.user_email.trim(),
      user_phoneNumber: form.user_phoneNumber.trim(),
      user_allergies: form.user_allergies.trim() || 'None',
      user_kosher: form.user_kosher ? 'true' : 'false',
      user_birthdate: birthdate ?? currentUser?.user_birthdate,
      user_address: {
        city: form.city.trim(),
        street_Name: form.street_Name.trim(),
        street_Num: parseInt(form.street_Num, 10) || 0,
        appartment_Num: parseInt(form.appartment_Num, 10) || 0,
        appartment_Floor: parseInt(form.appartment_Floor, 10) || 0,
      },
    };

    setLoading(true);
    try {
      const data = await editUser(currentUser._id, updated);
      // "modifiedCount" is 0 when nothing actually changed — that is still a successful save.
      const ok = !!data && (!!data.user || typeof data.result?.modifiedCount === 'number');
      if (ok) {
        // Keep the app in sync even if the server doesn't send the updated user back.
        if (!data.user) setCurrentUser({ ...updated });
        Alert.alert('Saved ✓', 'Your profile has been updated.');
        goToProfile();
      } else {
        Alert.alert('Update failed', 'Please try again.');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      Alert.alert('Update failed', 'An error occurred. Please try again!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <BackButton onPress={() => (navigation.canGoBack() ? navigation.goBack() : goToProfile())} />
      <View style={{ height: 24 }} />
      <Title sub="Keep your details up to date">Edit profile</Title>

      <Card>
        <View style={styles.avatarWrap}>
          <Image source={{ uri: form.user_image.trim() || DEFAULT_AVATAR }} style={styles.avatar} />
        </View>
        <Field
          label="Profile image (URL)"
          placeholder="https://…"
          value={form.user_image}
          onChangeText={set('user_image')}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />

        <Text style={styles.section}>About you</Text>
        <Field label="First name" value={form.user_firstName} onChangeText={set('user_firstName')} />
        <Field label="Last name" value={form.user_lastName} onChangeText={set('user_lastName')} />
        <DateField
          label="Birthdate"
          placeholder="Select your birthdate"
          value={birthdate}
          onChange={setBirthdate}
          minimumDate={minBirthdate}
          maximumDate={maxBirthdate}
        />
        <Field
          label="Email"
          value={form.user_email}
          onChangeText={set('user_email')}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label="Phone number"
          value={form.user_phoneNumber}
          onChangeText={set('user_phoneNumber')}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Text style={styles.section}>Address</Text>
        <CityField value={form.city} onChange={set('city')} />
        <Field label="Street name" value={form.street_Name} onChangeText={set('street_Name')} />
        <View style={styles.row3}>
          <Field style={styles.third} label="Street no." keyboardType="number-pad" maxLength={3} value={form.street_Num} onChangeText={set('street_Num')} />
          <Field style={styles.third} label="Apt." keyboardType="number-pad" maxLength={2} value={form.appartment_Num} onChangeText={set('appartment_Num')} />
          <Field style={styles.third} label="Floor" keyboardType="number-pad" maxLength={2} value={form.appartment_Floor} onChangeText={set('appartment_Floor')} />
        </View>

        <Text style={styles.section}>Food preferences</Text>
        <Field label="Allergies" placeholder="Any allergies?" value={form.user_allergies} onChangeText={set('user_allergies')} />
        <ToggleRow
          label={form.user_kosher ? 'Kosher 🕎' : 'Non-kosher'}
          value={form.user_kosher}
          onValueChange={set('user_kosher')}
        />

        <View style={styles.buttons}>
          <Button title="Cancel" variant="secondary" onPress={goToProfile} style={{ flex: 1 }} />
          <Button title="Save" onPress={handleSubmit} loading={loading} style={{ flex: 1 }} />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarWrap: { alignItems: 'center', marginBottom: 14 },
  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 4, borderColor: colors.pink, backgroundColor: colors.line },
  section: { fontSize: 13, fontWeight: '800', color: colors.accent, textTransform: 'uppercase', letterSpacing: 1.2, marginTop: 8, marginBottom: 10, marginLeft: 6 },
  row3: { flexDirection: 'row', gap: 8 },
  third: { flex: 1 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
