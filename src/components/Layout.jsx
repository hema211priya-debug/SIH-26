import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Scale, LogOut, FolderLock, ChevronDown, Bell } from 'lucide-react';
import api, { getSessionUser } from '../api';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const user = getSessionUser();
  const isLandingPage = location.pathname === '/';
  useEffect(() => {
    if (!user) return;
    api.get('/auth/notifications').then(({ data }) => setNotifications(data)).catch(() => {});
  }, [user?.id, location.pathname]);
  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch { /* token cleanup remains authoritative */ }
    localStorage.removeItem('token'); navigate('/');
  };

  return (
    <div className="min-h-screen bg-midnight text-parchment flex flex-col font-sans">
      <nav className="bg-midnight text-parchment shadow-md border-b border-slate/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-2"><Scale className="h-8 w-8 text-gold" /><Link to="/" className="font-serif text-2xl font-bold tracking-wide">Nyaya<span className="text-gold">Chain</span><sup className="text-xs text-gold ml-1">v2</sup></Link></div>
          {!isLandingPage && <><div className="hidden md:flex space-x-6 items-center">
            <div className="relative"><button onClick={() => setEvidenceOpen(!evidenceOpen)} className="flex items-center gap-1 hover:text-gold"><FolderLock className="h-4 w-4" />Evidence<ChevronDown className="h-3 w-3" /></button>
              {evidenceOpen && <div className="absolute right-0 mt-2 w-48 bg-slate border border-slate-light rounded shadow-xl z-20"><Link onClick={() => setEvidenceOpen(false)} to="/evidence/upload" className="block px-4 py-2 hover:bg-midnight">Upload Evidence</Link></div>}
            </div>
            {user && <Link to="/dashboard" className="hover:text-gold">Dashboard</Link>}
          </div><div className="flex items-center space-x-4">{user ? <div className="flex items-center space-x-4">
            <div className="relative"><button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative p-2 hover:bg-slate/80 rounded" title="Notifications"><Bell className="h-5 w-5" />{notifications.some((entry) => !entry.read) && <span className="absolute -right-1 -top-1 bg-gold text-navy text-xs font-bold min-w-4 h-4 px-1 rounded">{notifications.filter((entry) => !entry.read).length}</span>}</button>
              {notificationsOpen && <div className="absolute right-0 mt-2 w-80 bg-slate border border-slate-light rounded shadow-xl z-20 p-2">{notifications.length ? notifications.map((entry) => <Link key={entry.id} to={`/case/${entry.caseId}`} onClick={() => { api.patch(`/auth/notifications/${entry.id}/read`); setNotifications(notifications.map((item) => item.id === entry.id ? { ...item, read: true } : item)); setNotificationsOpen(false); }} className={`block p-3 rounded hover:bg-midnight ${entry.read ? 'opacity-70' : ''}`}>{entry.message}<span className="block text-xs text-parchment/50 mt-1">{new Date(entry.createdAt).toLocaleString()}</span></Link>) : <p className="p-3 text-sm text-parchment/70">No notifications.</p>}</div>}
            </div><div className="text-sm text-right text-parchment/80"><span className="block">{user.username}</span><span className="text-xs text-gold">{user.role?.replaceAll('_', ' ').toLowerCase()}</span></div><button onClick={handleLogout} className="p-2 hover:bg-slate/80 rounded" title="Logout"><LogOut className="h-5 w-5" /></button></div> : <Link to="/" className="bg-gold hover:bg-gold-light text-navy font-semibold py-2 px-4 rounded">Login</Link>}</div></>}
        </div></div>
      </nav>
      <main key={location.pathname} className="page-transition flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><Outlet /></main>
      <footer className="bg-midnight-dark text-parchment/70 py-6 text-center text-sm border-t border-slate/50"><p>Nyaya Chain v2</p><p className="mt-1">Powered by Ethereum & SQLite</p>{isLandingPage && <p className="mt-3 space-x-4"><Link className="text-gold hover:text-gold-light" to="/privacy-policy">Privacy Policy</Link><Link className="text-gold hover:text-gold-light" to="/terms-and-conditions">Terms and Conditions</Link></p>}</footer>
    </div>
  );
}
