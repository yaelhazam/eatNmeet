import React, { useContext, useMemo, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { BackButton, Button, Card, Field, Screen, Title, ToggleRow } from '../Components/UI';
import CityField from '../Components/CityField';
import DateField from '../Components/DateField';
import { colors } from '../theme';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/ee/79/2b/ee792b23230f5071ba8a105cddc592af.jpg';

const emptyForm = {
  user_id: '',
  user_firstName: '',
  user_lastName: '',
  user_email: '',
  user_password: '',
  user_phoneNumber: '',
  user_image: '',
  user_allergies: '',
  user_kosher: 'false',
  city: '',
  street_Name: '',
  street_Num: '',
  appartment_Num: '',
  appartment_Floor: '',
};

export default function Register() {
  const { userRegister } = useContext<any>(MainContext);
  const navigation = useNavigation<any>();
  const [form, setForm] = useState(emptyForm);
  const [birthdate, setBirthdate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof emptyForm) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  // Must be 18+.
  const maxBirthdate = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d;
  }, []);
  const minBirthdate = useMemo(() => new Date(1930, 0, 1), []);

  const validate = (): string | null => {
    if (!form.user_firstName.trim()) return 'Please enter your first name.';
    if (!form.user_lastName.trim()) return 'Please enter your last name.';
    if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(form.user_email.trim())) return 'Please enter a valid email address.';
    if (!form.user_password) return 'Please choose a password (up to 12 characters).';
    if (!form.user_id.trim()) return 'Please enter your ID number.';
    if (!form.user_phoneNumber.trim()) return 'Please enter your phone number.';
    if (!birthdate) return 'Please select your birthdate.';
    if (!form.city.trim()) return 'Please enter your city.';
    if (!form.street_Name.trim()) return 'Please enter your street name.';
    return null;
  };

  const handleAddUser = async () => {
    const problem = validate();
    if (problem) {
      Alert.alert('Almost there', problem);
      return;
    }
    const payload = {
      user_id: form.user_id.trim(),
      user_firstName: form.user_firstName.trim(),
      user_lastName: form.user_lastName.trim(),
      user_email: form.user_email.trim(),
      user_password: form.user_password,
      user_birthdate: birthdate,
      user_image: form.user_image.trim() || DEFAULT_AVATAR,
      user_phoneNumber: form.user_phoneNumber.trim(),
      user_allergies: form.user_allergies.trim() || 'None',
      user_kosher: form.user_kosher,
      user_address: {
        city: form.city.trim(),
        street_Name: form.street_Name.trim(),
        street_Num: form.street_Num,
        appartment_Num: form.appartment_Num,
        appartment_Floor: form.appartment_Floor,
      },
    };

    setLoading(true);
    try {
      // userRegister validates, shows its own success/failure alert and returns the created user (or null).
      const res = await userRegister(payload);
      if (res) {
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Registration failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <BackButton onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))} />
      <View style={{ height: 24 }} />
      <Title sub="Join the table — it only takes a minute">Create account ✨</Title>

      <Card>
        <View style={styles.avatarWrap}>
          <Image source={{ uri: form.user_image.trim() || DEFAULT_AVATAR }} style={styles.avatar} />
        </View>
        <Field
          label="Profile image (URL, optional)"
          placeholder="https://…"
          value={form.user_image}
          onChangeText={set('user_image')}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />

        <Text style={styles.section}>About you</Text>
        <Field label="First name" placeholder="First name" value={form.user_firstName} onChangeText={set('user_firstName')} />
        <Field label="Last name" placeholder="Last name" value={form.user_lastName} onChangeText={set('user_lastName')} />
        <DateField
          label="Birthdate"
          placeholder="Select your birthdate"
          value={birthdate}
          onChange={setBirthdate}
          minimumDate={minBirthdate}
          maximumDate={maxBirthdate}
        />
        <Field
          label="ID number"
          placeholder="9 digits"
          value={form.user_id}
          onChangeText={set('user_id')}
          keyboardType="number-pad"
          maxLength={9}
        />
        <Field
          label="Phone number"
          placeholder="05XXXXXXXX"
          value={form.user_phoneNumber}
          onChangeText={set('user_phoneNumber')}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Text style={styles.section}>Login details</Text>
        <Field
          label="Email"
          placeholder="you@example.com"
          value={form.user_email}
          onChangeText={set('user_email')}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label="Password"
          placeholder="Up to 12 characters"
          value={form.user_password}
          onChangeText={set('user_password')}
          secureTextEntry
          autoCapitalize="none"
          maxLength={12}
        />

        <Text style={styles.section}>Address</Text>
        <CityField value={form.city} onChange={set('city')} />
        <Field label="Street name" placeholder="Street name" value={form.street_Name} onChangeText={set('street_Name')} />
        <View style={styles.row3}>
          <Field
            style={styles.third}
            label="Street no."
            placeholder="12"
            value={form.street_Num}
            onChangeText={set('street_Num')}
            keyboardType="number-pad"
            maxLength={3}
          />
          <Field
            style={styles.third}
            label="Apt."
            placeholder="4"
            value={form.appartment_Num}
            onChangeText={set('appartment_Num')}
            keyboardType="number-pad"
            maxLength={2}
          />
          <Field
            style={styles.third}
            label="Floor"
            placeholder="2"
            value={form.appartment_Floor}
            onChangeText={set('appartment_Floor')}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>

        <Text style={styles.section}>Food preferences</Text>
        <Field
          label="Allergies"
          placeholder="Any allergies? (optional)"
          value={form.user_allergies}
          onChangeText={set('user_allergies')}
        />
        <ToggleRow
          label={form.user_kosher === 'true' ? 'Kosher 🕎' : 'Non-kosher'}
          value={form.user_kosher === 'true'}
          onValueChange={(v) => setForm((f) => ({ ...f, user_kosher: v ? 'true' : 'false' }))}
        />

        <Button title="Create account" onPress={handleAddUser} loading={loading} style={{ marginTop: 8 }} />
        <TouchableOpacity onPress={() => navigation.replace('Login')} style={{ marginTop: 16 }}>
          <Text style={styles.switchText}>
            Already have an account? <Text style={{ color: colors.accent, fontWeight: '800' }}>Log in</Text>
          </Text>
        </TouchableOpacity>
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
  switchText: { textAlign: 'center', fontSize: 15, color: colors.inkSoft },
});
