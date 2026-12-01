import React, { useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, FlatList, useWindowDimensions, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

const pages = [
  {
    imageUri: require('../Images/one.jpg'),
    title: 'Welcome to Eat N Meet!',
    text: 'A social platform connecting people through a love of food.',
    backgroundColor: '#F9C194',
  },
  {
    imageUri: require('../Images/two.jpg'),
    title: 'Find your table',
    text: 'Join events based on your taste: Italian night, sushi party, or a picnic with global cuisine.',
    backgroundColor: '#F598B6',
  },
  {
    imageUri: require('../Images/three.jpg'),
    title: 'Host & share',
    text: 'Host guests for home-cooked meals, enjoy new flavors and make new friends.',
    backgroundColor: '#1DC8C0',
  },
  {
    imageUri: require('../Images/four.jpg'),
    title: "Let's get started",
    text: 'Create an account, add your interests, and start exploring.',
    backgroundColor: '#8B9FE8',
  },
];

export default function OnBoarding() {
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const navigation = useNavigation<any>();
  const last = currentIndex === pages.length - 1;

  const finish = () => navigation.replace('Home');

  const next = () => {
    if (last) return finish();
    listRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
  };

  const size = Math.min(width * 0.72, 320);

  return (
    <View style={{ flex: 1, backgroundColor: pages[currentIndex].backgroundColor }}>
      <FlatList
        ref={listRef}
        data={pages}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onMomentumScrollEnd={(e) => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.page, { width }]}>
            <View style={[styles.imageContainer, { width: size, height: size, borderRadius: size / 2 }]}>
              <Image source={item.imageUri} style={styles.image} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
      />

      <SafeAreaView edges={['bottom', 'top']} style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topRow} pointerEvents="box-none">
          {!last && (
            <TouchableOpacity onPress={finish} hitSlop={12}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.bottom}>
          <View style={styles.dots}>
            {pages.map((_, i) => (
              <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
            ))}
          </View>
          <TouchableOpacity style={styles.cta} onPress={next} activeOpacity={0.85}>
            <Text style={styles.ctaText}>{last ? "Let's go" : 'Next'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, paddingBottom: 120 },
  imageContainer: {
    overflow: 'hidden',
    marginBottom: 36,
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  title: { fontSize: 32, textAlign: 'center', color: '#fff', fontWeight: '800', marginBottom: 12 },
  text: { fontSize: 17, textAlign: 'center', color: 'rgba(255,255,255,0.95)', lineHeight: 24 },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between' },
  topRow: { alignItems: 'flex-end', paddingHorizontal: 28, paddingTop: 12, height: 44 },
  skipText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  bottom: { alignItems: 'center', paddingBottom: 28 },
  dots: { flexDirection: 'row', marginBottom: 22 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.45)', marginHorizontal: 4 },
  dotActive: { width: 24, backgroundColor: '#fff' },
  cta: {
    backgroundColor: colors.white,
    paddingVertical: 15,
    paddingHorizontal: 54,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  ctaText: { color: colors.accent, fontSize: 17, fontWeight: '800' },
});
