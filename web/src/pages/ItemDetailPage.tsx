import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, userMessage } from '../api.ts';
import { useAuth } from '../auth.tsx';
import { useBorrow, useItem } from '../hooks.ts';
import { CATEGORY_LABELS } from '../types.ts';

export default function ItemDetailPage() {
  const { itemId } = useParams();
  const id = Number(itemId); // useParams renvoie une chaîne : on convertit et valide
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const query = useItem(id);
  const borrow = useBorrow();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (query.isPending) return <p role="status">Chargement...</p>;
  if (query.isError) {
    return (
      <>
        <p role="alert">{userMessage(query.error)}</p>
        <p><Link to="/">Retour à la liste</Link></p>
      </>
    );
  }
  const item = query.data;

  function onBorrow() {
    if (!user) return void navigate('/login');
    borrow.mutate(id, {
      onSuccess: () => setMessage({ ok: true, text: 'Emprunt confirmé : retour sous 7 jours.' }),
      onError: (err) => {
        setMessage({ ok: false, text: userMessage(err) });
        if (err instanceof ApiError && err.status === 401) {
          signOut(); // jeton expiré
          void navigate('/login');
        }
      },
    });
  }

  return (
    <>
      <p><Link to="/">← Tous les objets</Link></p>
      <h1>{item.name}</h1>
      <p>Catégorie : {CATEGORY_LABELS[item.category]}</p>
      <p className={item.available ? 'ok' : 'busy'}>
        {item.available ? 'Disponible' : 'Déjà prêté'}
      </p>
      <button type="button" className="primary" onClick={onBorrow}
        disabled={borrow.isPending || (!item.available && !!user)}>
        {user ? 'Emprunter' : 'Se connecter pour emprunter'}
      </button>
      <div aria-live="polite">
        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={message.ok ? 'ok' : 'error'}>
            {message.text}
          </p>
        )}
      </div>
    </>
  );
}
