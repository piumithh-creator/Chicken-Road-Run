import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Screen, Title, Input, Button, ErrorText, Card } from '../components/UI';
import { useAuth, friendlyError } from '../contexts/AuthContext';
import { colors } from '../utils/theme';
import type { RegisterScreenProps } from '../types';

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    // Form validation
    if (username.trim().length < 3) return setError('Username must have at least 3 characters.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Please enter a valid email.');
    if (password.length < 6) return setError('Password must have at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');

    setError('');
    setLoading(true);
    try {
      await register(email.trim(), password, username.trim());
    } catch (e) {
      setError(friendlyError(e));
      setLoading(false);
    }
  }

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Title>Create account</Title>
      <Card>
        <Input placeholder="Username" value={username} onChangeText={setUsername} maxLength={16} />
        <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Input placeholder="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry onSubmitEditing={handleRegister} />
        <ErrorText>{error}</ErrorText>
        <Button title="Register" onPress={handleRegister} loading={loading} />
      </Card>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={{ textAlign: 'center', color: colors.primaryDark, fontWeight: '700' }}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </Screen>
  );
}
