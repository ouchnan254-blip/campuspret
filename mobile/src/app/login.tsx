import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { userMessage } from '../api/client';
import { useAuth } from '../features/auth';

export default function LoginScreen() {
  const { user, signIn, signOut } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (user) {
    return (
      <View style={styles.screen}>
        <Text style={styles.label}>Connecté : {user.name}</Text>
        <Pressable style={styles.btn} onPress={() => void signOut()} accessibilityRole="button">
          <Text style={styles.btnText}>Déconnexion</Text>
        </Pressable>
      </View>
    );
  }

  async function submit() {
    setError(null);
    setPending(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (e) {
      setError(userMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Adresse e-mail</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail}
        autoCapitalize="none" keyboardType="email-address" autoComplete="email"
        accessibilityLabel="Adresse e-mail" />
      <Text style={styles.label}>Mot de passe</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword}
        secureTextEntry autoComplete="password" accessibilityLabel="Mot de passe" />
      {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
      <Pressable style={styles.btn} onPress={() => void submit()} disabled={pending}
        accessibilityRole="button">
        <Text style={styles.btnText}>Se connecter</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 8, backgroundColor: '#f9fafb' },
  label: { fontWeight: '600', fontSize: 16 },
  input: { borderWidth: 1, borderColor: '#6b7280', borderRadius: 8, padding: 10, fontSize: 16, backgroundColor: '#fff' },
  error: { color: '#b91c1c', fontWeight: '600' },
  btn: { backgroundColor: '#1d4ed8', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontWeight: '600' },
});
