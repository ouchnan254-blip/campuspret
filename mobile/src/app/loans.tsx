// Écran « Mes prêts » : prêts en cours (bouton Rendre), copie hors ligne.
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { userMessage } from '../api/client';
import { useMyLoans, useReturn } from '../api/queries';
import { useAuth } from '../features/auth';
import OfflineBanner from '../components/OfflineBanner';
import StateView from '../components/StateView';

const fmt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

export default function LoansScreen() {
  const { user, ready } = useAuth();
  const query = useMyLoans();
  const giveBack = useReturn();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  if (!ready) return <StateView kind="loading" />;
  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Connectez-vous pour voir vos prêts.</Text>
        <Pressable style={styles.btn} onPress={() => router.push('/login')} accessibilityRole="button">
          <Text style={styles.btnText}>Connexion</Text>
        </Pressable>
      </View>
    );
  }
  if (query.isPending) return <StateView kind="loading" />;
  if (query.isError) {
    return <StateView kind="error" message={userMessage(query.error)}
      onRetry={() => void query.refetch()} />;
  }
  const { data, source, savedAt } = query.data;
  const active = data.filter((l) => !l.returnedAt);

  return (
    <View style={styles.screen}>
      {source === 'cache' && <OfflineBanner savedAt={savedAt} />}
      {message && <Text style={styles.message} accessibilityRole="alert">{message}</Text>}
      <FlatList
        data={active}
        keyExtractor={(l) => String(l.id)}
        ListEmptyComponent={<StateView kind="empty" message="Aucun prêt en cours." />}
        refreshControl={<RefreshControl refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()} />}
        renderItem={({ item: l }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{l.item.name}</Text>
            <Text style={styles.text}>À rendre avant le {fmt.format(new Date(l.dueAt))}</Text>
            <Pressable style={styles.btn} disabled={giveBack.isPending}
              accessibilityRole="button" accessibilityLabel={`Rendre ${l.item.name}`}
              onPress={() => {
                setMessage(null);
                giveBack.mutate(l.id, { onError: (e) => setMessage(userMessage(e)) });
              }}>
              <Text style={styles.btnText}>Rendre</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f9fafb' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  card: { backgroundColor: '#fff', margin: 8, padding: 14, borderRadius: 10, gap: 6,
    borderWidth: 1, borderColor: '#d1d5db' },
  title: { fontSize: 17, fontWeight: '600' },
  text: { fontSize: 15, color: '#111827' },
  btn: { backgroundColor: '#1d4ed8', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  message: { padding: 10, textAlign: 'center', backgroundColor: '#fee2e2', color: '#7f1d1d' },
});
