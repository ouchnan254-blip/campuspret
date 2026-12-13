import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { userMessage } from '../api.ts';
import { useAuth } from '../auth.tsx';

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      if (mode === 'login') await signIn(email, password);
      else await signUp(name, email, password);
      void navigate('/');
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <h1>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</h1>
      <form onSubmit={onSubmit} className="form">
        {mode === 'register' && (
          <div>
            <label htmlFor="name">Nom complet</label>
            <input id="name" autoComplete="name" required minLength={2}
              value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div>
          <label htmlFor="email">Adresse e-mail</label>
          <input id="email" type="email" autoComplete="email" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password">Mot de passe</label>
          <input id="password" type="password" required minLength={mode === 'register' ? 8 : 1}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="primary" disabled={pending}>
          {mode === 'login' ? 'Se connecter' : "S'inscrire"}
        </button>
      </form>
      <p>
        <button type="button" className="link"
          onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); }}>
          {mode === 'login' ? 'Pas de compte ? Créer un compte' : 'Déjà un compte ? Se connecter'}
        </button>
      </p>
    </>
  );
}
