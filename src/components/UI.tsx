import { ReactNode } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ActivityIndicator, ScrollView, StyleSheet,
  StyleProp, ViewStyle, TextStyle, TextInputProps,
} from 'react-native';
import { colors } from '../utils/theme';
import useLayout from '../utils/useLayout';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

// Page wrapper: centers the content and limits its width on big screens
export function Screen({ children, scroll = true, style }: ScreenProps) {
  const { maxWidth } = useLayout();
  const inner = [styles.inner, { maxWidth }, style];
  if (!scroll) return <View style={styles.page}><View style={inner}>{children}</View></View>;
  return (
    <ScrollView style={styles.page} contentContainerStyle={{ alignItems: 'center', flexGrow: 1 }}>
      <View style={inner}>{children}</View>
    </ScrollView>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const { fontScale } = useLayout();
  return <Text style={[styles.title, { fontSize: 28 * fontScale }, style]}>{children}</Text>;
}

interface ButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ title, onPress, color = colors.primary, loading, disabled, small, style }: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.button, small && styles.buttonSmall, { backgroundColor: color, opacity: disabled ? 0.5 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{title}</Text>}
    </TouchableOpacity>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Input(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} autoCapitalize="none" {...props} style={[styles.input, props.style]} />;
}

export function ErrorText({ children }: { children?: ReactNode }) {
  return children ? <Text style={styles.error}>{children}</Text> : null;
}

export function Loading() {
  return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  inner: { width: '100%', padding: 16, flexGrow: 1 },
  title: { fontWeight: '900', color: colors.ink, marginBottom: 12 },
  button: { paddingVertical: 14, paddingHorizontal: 22, borderRadius: 16, alignItems: 'center', justifyContent: 'center', minHeight: 48, borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.2)' },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 36 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  input: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderColor: '#d8e3ee', paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, marginBottom: 10, color: colors.ink },
  error: { color: colors.danger, marginBottom: 10, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sky },
});
