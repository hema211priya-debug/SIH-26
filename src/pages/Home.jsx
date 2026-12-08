import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import api from '../api';

const categories = [
  ['POLICE', 'Police'],
  ['DSP', 'DSP / ACP'],
  ['FORENSICS', 'Forensics'],
  ['JUDGE', 'Judge'],
  ['ADMIN', 'System Admin']
];

export default function Home() {
  const [category, setCategory] = useState('POLICE');
  const [verificationId, setVerificationId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', { category, verificationId, password });
      localStorage.setItem('token', data.token);
      navigate('/dashboard');
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-parchment">
      <div className="text-center max-w-2xl mb-12">
        <p className="text-gold font-mono text-sm tracking-widest mb-3">NYAYA CHAIN V2</p>
        <h1 className="text-5xl font-serif font-bold text-gold mb-6">Judicial Evidence Chain of Custody</h1>
        <p className="text-lg text-parchment/80">A tamper-proof, blockchain-backed platform ensuring the integrity of court records and digital evidence.</p>
      </div>
      <div className="w-full max-w-xl">
        <div className="bg-slate p-8 rounded-xl shadow-lg border border-slate/80">
          <div className="flex items-center justify-center mb-6"><div className="bg-gold/10 p-4 rounded-full"><Shield className="h-8 w-8 text-gold" /></div></div>
          <h2 className="text-2xl font-bold mb-6 text-center">V2 System Login</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div><label className="block text-sm font-medium text-parchment/80 mb-1">Account category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate/80 bg-midnight text-parchment rounded-md p-2 focus:ring-gold">
                {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-medium text-parchment/80 mb-1">Verification ID</label>
              <input required value={verificationId} onChange={(e) => setVerificationId(e.target.value.toUpperCase())} placeholder="e.g. PS001" className="w-full border border-slate/80 bg-midnight text-parchment rounded-md p-2 focus:ring-gold" />
            </div>
            <div><label className="block text-sm font-medium text-parchment/80 mb-1">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-slate/80 bg-midnight text-parchment rounded-md p-2 focus:ring-gold" />
            </div>
            {error && <p role="alert" className="rounded bg-red-900/30 border border-red-500/50 p-2 text-sm text-red-200">{error}</p>}
            <button type="submit" className="w-full bg-gold hover:bg-gold-light text-navy font-bold py-3 px-4 rounded-lg">Login to Dashboard</button>
          </form>
          <p className="text-xs text-parchment/50 mt-4">Demo IDs: PS001, FR001, JD001, SYS001 (see the v2 README for passwords).</p>
        </div>
      </div>
    </div>
  );
}
