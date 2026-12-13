// Écran « Objets » : liste, et emprunt d'un objet disponible.
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ApiError, userMessage } from '../api/client';
import { useBorrow, useItems } from '../api/queries';
import { CATEGORY_LABELS } from '../api/types';
import { useAuth } from '../features/auth';
import OfflineBanner from '../components/OfflineBanner';
import StateView from '../components/StateView';

export default function ItemsScreen() {
  const query = useItems();
  const borrow = useBorrow();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  if (query.isPending) return <StateView kind="loading" />;
  if (query.isError) {
    return <StateView kind="error" message={userMessage(query.error)}
      onRetry={() => void query.refetch()} />;
  }
  const { data: page, source, savedAt } = query.data;

  function onBorrow(id: number) {
    if (!user) return router.push('/login');
    borrow.mutate(id, {
      onSuccess: () => setMessage('Emprunt confirmé : retour sous 7 jours.'),
      onError: (err) => {
        setMessage(userMessage(err));
        if (err instanceof ApiError && err.status === 401) {
          void signOut();
          router.push('/login');
        }
      },
    });
  }

  return (
    <View style={styles.screen}>
      {source === 'cache' && <OfflineBanner savedAt={savedAt} />}
      {message && <Text style={styles.message} accessibilityRole="alert">{message}</Text>}
      <FlatList
        data={page.data}
        keyExtractor={(i) => String(i.id)}
        ListEmptyComponent={<StateView kind="empty" message="Aucun objet." />}
        refreshControl={<RefreshControl refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.badge}>{CATEGORY_LABELS[item.category]}</Text>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={item.available ? styles.ok : styles.busy}>
              {item.available ? 'Disponible' : 'Déjà prêté'}
            </Text>
            <Pressable
              style={[styles.btn, !item.available && styles.btnOff]}
              disabled={!item.available || borrow.isPending}
              onPress={() => onBorrow(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Emprunter ${item.name}`}>
              <Text style={styles.btnText}>{user ? 'Emprunter' : 'Se connecter'}</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f9fafb' },
  card: { backgroundColor: '#fff', margin: 8, padding: 14, borderRadius: 10, gap: 6,
    borderWidth: 1, borderColor: '#d1d5db' },
  badge: { color: '#1e3a8a', fontSize: 13 },
  title: { fontSize: 17, fontWeight: '600' },
  ok: { color: '#166534', fontWeight: '600' },
  busy: { color: '#b91c1c', fontWeight: '600' },
  btn: { backgroundColor: '#1d4ed8', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnOff: { backgroundColor: '#4b5563' },
  btnText: { color: '#fff', fontWeight: '600' },
  message: { padding: 10, textAlign: 'center', color: '#111827', backgroundColor: '#e5e7eb' },
});
