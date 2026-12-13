import { useState } from 'react';
import { Link } from 'react-router';
import { userMessage } from '../api.ts';
import { useAuth } from '../auth.tsx';
import { useMyLoans, useReturn } from '../hooks.ts';

const fmt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

export default function LoansPage() {
  const { user } = useAuth();
  const query = useMyLoans(!!user);
  const giveBack = useReturn();
  const [message, setMessage] = useState<string | null>(null);

  if (!user) {
    return (
      <>
        <h1>Mes prêts</h1>
        <p><Link to="/login">Connectez-vous</Link> pour voir vos prêts.</p>
      </>
    );
  }
  if (query.isPending) return <p role="status">Chargement...</p>;
  if (query.isError) return <p role="alert">{userMessage(query.error)}</p>;

  const active = query.data.filter((l) => !l.returnedAt);
  const history = query.data.filter((l) => l.returnedAt);

  return (
    <>
      <h1>Mes prêts</h1>
      <div aria-live="polite">{message && <p role="alert" className="error">{message}</p>}</div>
      <h2>En cours ({active.length}/2)</h2>
      {active.length === 0 && <p>Aucun prêt en cours.</p>}
      <ul className="loans">
        {active.map((l) => (
          <li key={l.id} className="card">
            <h3>{l.item.name}</h3>
            <p>À rendre avant le <time dateTime={l.dueAt}>{fmt.format(new Date(l.dueAt))}</time></p>
            <button type="button" className="primary" disabled={giveBack.isPending}
              onClick={() => {
                setMessage(null);
                giveBack.mutate(l.id, { onError: (e) => setMessage(userMessage(e)) });
              }}>
              Rendre
            </button>
          </li>
        ))}
      </ul>
      {history.length > 0 && (
        <>
          <h2>Historique</h2>
          <ul className="loans">
            {history.map((l) => (
              <li key={l.id}>
                {l.item.name}, rendu le{' '}
                <time dateTime={l.returnedAt!}>{fmt.format(new Date(l.returnedAt!))}</time>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
