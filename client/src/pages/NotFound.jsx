import { Link } from 'react-router';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFound() {
  return (
    <EmptyState className="mt-8" title="Page not found" text="This page doesn't exist. The link may be old or mistyped.">
      <title>Parcel | Page not found</title>
      <Link className="btn" to="/">Back to shop</Link>
    </EmptyState>
  );
}
