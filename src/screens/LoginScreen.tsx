import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Screen, Title, Input, Button, ErrorText, Card } from '../components/UI';
import Chicken from '../components/Chicken';
import { useAuth, friendlyError } from '../contexts/AuthContext';
import { colors } from '../utils/theme';
import type { LoginScreenProps } from '../types';

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) return setError('Please enter your email and password.');
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password); // the navigator opens Home when login works
    } catch (e) {
      setError(friendlyError(e));
      setLoading(false);
    }
  }

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', marginBottom: 12 }}><Chicken size={80} /></View>
      <Title style={{ textAlign: 'center' }}>Chicken Road Run</Title>
      <Card>
        <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={handleLogin} />
        <ErrorText>{error}</ErrorText>
        <Button title="Log In" onPress={handleLogin} loading={loading} />
      </Card>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={{ textAlign: 'center', color: colors.primaryDark, fontWeight: '700' }}>No account? Register</Text>
      </TouchableOpacity>
    </Screen>
  );
}
