import { View, Text, Switch, StyleSheet } from 'react-native';
import { Screen, Title, Card, Button } from '../components/UI';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { colors } from '../utils/theme';
import type { Settings } from '../types';

export default function SettingsScreen() {
  const { settings, toggle, resetSettings } = useSettings();
  const { logout } = useAuth();

  const options: [keyof Settings, string][] = [
    ['sound', 'Sound'],
    ['music', 'Music'],
    ['vibration', 'Vibration'],
  ];

  return (
    <Screen>
      <Title>Settings</Title>
      <Card>
        {options.map(([key, label]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Switch value={settings[key]} onValueChange={() => toggle(key)} trackColor={{ true: colors.primary }} />
          </View>
        ))}
      </Card>
      <Button title="Reset Preferences" onPress={resetSettings} color="#457b9d" style={{ marginBottom: 10 }} />
      <Button title="Log Out" onPress={logout} color={colors.danger} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { fontSize: 18, fontWeight: '700', color: colors.ink },
});
