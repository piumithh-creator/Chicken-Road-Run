import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Screen, Title, Card, Button, Input, ErrorText, Loading } from '../components/UI';
import Chicken from '../components/Chicken';
import { usePlayer } from '../contexts/PlayerContext';
import { characters, colors, getCharacter } from '../utils/theme';

export default function ProfileScreen() {
  const {
    profile,
    loading,
    error,
    changeUsername,
    changeProfileImage,
    selectCharacter,
  } = usePlayer();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');

  if (loading) return <Loading />;
  if (!profile) {
    return (
      <Screen>
        <ErrorText>{error ?? 'Your profile is unavailable.'}</ErrorText>
      </Screen>
    );
  }

  async function saveName() {
    if (name.trim().length < 3) return setMessage('Username must have at least 3 characters.');
    try {
      await changeUsername(name.trim());
      setEditing(false);
      setMessage('');
    } catch (e) {
      setMessage('Could not update the username.');
    }
  }

  async function pickImage() {
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.2, base64: true,
    });
    if (picked.canceled) return;
    const data = 'data:image/jpeg;base64,' + picked.assets[0].base64;
    // Firestore documents are limited to 1 MB, so keep the picture small
    if (data.length > 600000) return setMessage('That picture is too big. Pick a smaller one.');
    try {
      await changeProfileImage(data);
      setMessage('');
    } catch (e) {
      setMessage('Could not save the picture.');
    }
  }

  return (
    <Screen>
      <Title>Profile</Title>
      <Card style={{ alignItems: 'center' }}>
        <TouchableOpacity onPress={pickImage} style={styles.avatar}>
          {profile.profileImage ? (
            <Image source={{ uri: profile.profileImage }} style={styles.avatarImage} />
          ) : (
            <Chicken color={getCharacter(profile.selectedCharacter).color} size={80} />
          )}
        </TouchableOpacity>
        <Text style={styles.hint}>Tap the picture to change it</Text>

        {editing ? (
          <View style={{ width: '100%', marginTop: 8 }}>
            <Input value={name} onChangeText={setName} maxLength={16} placeholder="New username" />
            <View style={{ flexDirection: 'row' }}>
              <Button small title="Save" onPress={saveName} color="#2a9d8f" />
              <Button small title="Cancel" onPress={() => setEditing(false)} color={colors.muted} style={{ marginLeft: 8 }} />
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.name}>{profile.username}</Text>
            <Button small title="Edit username" onPress={() => { setName(profile.username); setEditing(true); }} color="#457b9d" />
          </>
        )}
        <Text style={styles.email}>{profile.email}</Text>
        <ErrorText>{message}</ErrorText>
      </Card>

      <Card>
        <Text style={styles.line}>Best score: {profile.bestScore}</Text>
        <Text style={styles.line}>Total games: {profile.totalGames}</Text>
        <Text style={styles.line}>Coins now: 🪙 {profile.coins}</Text>
        <Text style={styles.line}>Total coins collected: {profile.totalCoins}</Text>
      </Card>

      <Card>
        <Text style={styles.line}>Selected character</Text>
        <View style={styles.chars}>
          {characters.filter((c) => profile.unlockedCharacters.includes(c.id)).map((c) => (
            <TouchableOpacity key={c.id} onPress={() => selectCharacter(c.id)} style={[styles.charBox, profile.selectedCharacter === c.id && { borderColor: colors.primary }]}>
              <Chicken color={c.color} size={50} />
            </TouchableOpacity>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 110, height: 110, borderRadius: 55, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 3, borderColor: colors.primary },
  avatarImage: { width: 110, height: 110 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 4 },
  name: { fontSize: 24, fontWeight: '900', color: colors.ink, marginVertical: 6 },
  email: { color: colors.muted, marginTop: 8 },
  line: { fontSize: 17, color: colors.ink, fontWeight: '600', marginBottom: 4 },
  chars: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  charBox: { padding: 6, marginRight: 8, borderRadius: 14, borderWidth: 3, borderColor: 'transparent' },
});
