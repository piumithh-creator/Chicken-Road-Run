import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import Chicken from '../components/Chicken';
import { colors } from '../utils/theme';

export default function SplashScreen() {
  return (
    <View style={styles.page}>
      <Chicken size={110} />
      <Text style={styles.logo}>Chicken Road Run</Text>
      <ActivityIndicator color="#fff" style={{ marginTop: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.grass, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 36, fontWeight: '900', color: '#fff', marginTop: 12, textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 4 },
});
