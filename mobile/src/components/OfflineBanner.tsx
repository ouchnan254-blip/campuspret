import { StyleSheet, Text } from 'react-native';

const fmt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

export default function OfflineBanner({ savedAt }: { savedAt: number }) {
  return (
    <Text style={styles.banner} accessibilityRole="alert">
      Hors ligne : données enregistrées le {fmt.format(new Date(savedAt))}
    </Text>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#fef3c7', color: '#78350f', padding: 10, textAlign: 'center' },
});
