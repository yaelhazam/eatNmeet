import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen, Button } from '../Components/UI';
import { colors } from '../theme';

const logoImages = [
  require('../Images/logos/logo1.png'),
  require('../Images/logos/logo2.png'),
  require('../Images/logos/logo3.png'),
  require('../Images/logos/logo4.png'),
  require('../Images/logos/logo5.png'),
];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  // Pick once per mount (no extra render / flash of an empty logo).
  const logo = useMemo(() => logoImages[Math.floor(Math.random() * logoImages.length)], []);

  return (
    <Screen edges={['top', 'bottom']} contentStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heading}>Welcome to</Text>
        <Image source={logo} style={styles.logoImage} />
        <Text style={styles.tagline}>Good food. Great company. 🍽️</Text>
      </View>

      <View style={styles.buttons}>
        <Button title="Create an account" onPress={() => navigation.navigate('Register')} />
        <Button
          title="I already have an account"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
          style={{ marginTop: 12 }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', padding: 28 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 22, fontWeight: '700', color: colors.inkSoft, letterSpacing: 3, textTransform: 'uppercase' },
  logoImage: { width: 280, height: 90, resizeMode: 'contain', marginVertical: 14 },
  tagline: { fontSize: 17, color: colors.ink, marginTop: 6 },
  buttons: { paddingBottom: 10 },
});
