import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Tabs } from 'expo-router';
import { AuthProvider } from '../features/auth';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Tabs screenOptions={{ headerStyle: { backgroundColor: '#1d4ed8' }, headerTintColor: '#fff' }}>
          <Tabs.Screen name="index" options={{ title: 'Objets', tabBarLabel: 'Objets' }} />
          <Tabs.Screen name="loans" options={{ title: 'Mes prêts', tabBarLabel: 'Mes prêts' }} />
          <Tabs.Screen name="login" options={{ title: 'Connexion', tabBarLabel: 'Compte' }} />
        </Tabs>
      </AuthProvider>
    </QueryClientProvider>
  );
}
