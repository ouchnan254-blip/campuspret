import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  kind: 'loading' | 'error' | 'empty';
  message?: string;
  onRetry?: () => void;
}

export default function StateView({ kind, message, onRetry }: Props) {
  return (
    <View style={styles.box} accessibilityRole={kind === 'error' ? 'alert' : undefined}>
      {kind === 'loading' && <ActivityIndicator size="large" accessibilityLabel="Chargement" />}
      {kind !== 'loading' && <Text style={styles.text}>{message}</Text>}
      {kind === 'error' && onRetry && (
        <Pressable style={styles.btn} onPress={onRetry} accessibilityRole="button">
          <Text style={styles.btnText}>Réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 24, alignItems: 'center', gap: 12 },
  text: { fontSize: 16, textAlign: 'center', color: '#111827' },
  btn: { backgroundColor: '#1d4ed8', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600' },
});
