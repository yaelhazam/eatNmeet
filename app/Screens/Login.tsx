import React, { useContext, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MainContext } from '../Context/MainContext';
import { BackButton, Button, Card, Field, Screen, Title } from '../Components/UI';
import { colors } from '../theme';

export default function Login() {
  const { login } = useContext<any>(MainContext);
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      // login() shows its own alert on failure and returns null.
      const res = await login(email.trim(), password);
      if (res) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Users', params: { screen: 'Profile' } }],
        });
      }
    } catch {
      Alert.alert('Oops', 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <BackButton onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))} />
      <View style={{ height: 24 }} />
      <Title sub="Log in to find your next meal">Welcome back 👋</Title>

      <Card>
        <Field
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <Field
          ref={passwordRef}
          label="Password"
          placeholder="Your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
        />
        <Button title="Log in" onPress={handleSubmit} loading={loading} />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New here? </Text>
        <Text style={styles.link} onPress={() => navigation.replace('Register')}>
          Create an account
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 15, color: colors.inkSoft },
  link: { fontSize: 15, fontWeight: '800', color: colors.accent },
});
