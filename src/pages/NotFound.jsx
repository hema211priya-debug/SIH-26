import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { getSessionUser } from '../api';

export default function NotFound() {
  const user = getSessionUser();
  return <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
    <Scale className="h-16 w-16 text-gold mb-6" />
    <p className="text-gold font-mono tracking-widest">404</p>
    <h1 className="text-4xl font-serif font-bold text-gold mt-2">Page not found</h1>
    <p className="text-parchment/75 mt-3 mb-8">The page you requested does not exist.</p>
    <Link to={user ? '/dashboard' : '/'} className="bg-gold text-navy font-bold px-5 py-3 rounded">Return home</Link>
  </div>;
}
