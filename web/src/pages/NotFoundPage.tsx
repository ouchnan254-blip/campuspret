import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <>
      <h1>Page introuvable</h1>
      <p><Link to="/">Retour à la liste des objets</Link></p>
    </>
  );
}
