import { useState } from 'react';
import { useItems } from '../hooks.ts';
import { CATEGORY_LABELS, type Category } from '../types.ts';
import ItemCard from '../components/ItemCard.tsx';

type Filter = Category | 'ALL';

export default function ItemsPage() {
  const [category, setCategory] = useState<Filter>('ALL');
  const { data, isPending, isError, isPlaceholderData } = useItems(
    category === 'ALL' ? undefined : category,
  );

  let status: string;
  if (isPending) status = 'Chargement des objets...';
  else if (isError) status = '';
  else if (data.total === 0) status = 'Aucun objet ne correspond.';
  else status = `${data.total} objet(s) trouvé(s)`;

  return (
    <>
      <h1>Matériel disponible au prêt</h1>
      <fieldset className="filters">
        <legend>Filtrer par catégorie</legend>
        {(['ALL', 'LAPTOP', 'CAMERA', 'AUDIO'] as const).map((c) => (
          <label key={c}>
            <input
              type="radio" name="category" value={c}
              checked={category === c} onChange={() => setCategory(c)}
            />
            {c === 'ALL' ? 'Tous' : CATEGORY_LABELS[c]}
          </label>
        ))}
      </fieldset>
      <p role="status">{status}</p>
      {isError && <p role="alert">Impossible de charger les objets. Réessayez plus tard.</p>}
      <ul className="grid" aria-busy={isPlaceholderData}>
        {data?.data.map((item) => (
          <li key={item.id}><ItemCard item={item} /></li>
        ))}
      </ul>
    </>
  );
}
