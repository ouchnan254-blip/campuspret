import { Link } from 'react-router';
import { CATEGORY_LABELS, type Item } from '../types.ts';

export default function ItemCard({ item }: { item: Item }) {
  return (
    <article className="card">
      <span className="badge">{CATEGORY_LABELS[item.category]}</span>
      <h2><Link to={`/items/${item.id}`}>{item.name}</Link></h2>
      <p className={item.available ? 'ok' : 'busy'}>
        {item.available ? 'Disponible' : 'Déjà prêté'}
      </p>
    </article>
  );
}
