import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FilePlus2, FileText, UserPlus } from 'lucide-react';
import api, { getSessionUser } from '../api';

export default function Dashboard() {
  const user = getSessionUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [cases, setCases] = useState([]);
  const [users, setUsers] = useState([]);
  const [caseId, setCaseId] = useState('');
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [leadOfficerName, setLeadOfficerName] = useState('');
  const [victimName, setVictimName] = useState('');
  const [victimPhone, setVictimPhone] = useState('');
  const [newUser, setNewUser] = useState({ username: '', verificationId: '', category: 'POLICE', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [oversight, setOversight] = useState(null);
  const [roster, setRoster] = useState([]);

  const load = async () => {
    try { const { data } = await api.get('/cases'); setCases(data); } catch (err) { setError(err.response?.data?.error || 'Unable to load cases.'); }
    if (user?.role === 'DSP') try { const { data } = await api.get('/cases/dashboard/region'); setOversight(data); } catch (err) { setError(err.response?.data?.error || 'Unable to load regional dashboard.'); }
    if (user?.role === 'POLICE') try { const { data } = await api.get('/cases/dashboard/station'); setOversight(data); setRoster(data.roster || []); } catch (err) { setError(err.response?.data?.error || 'Unable to load station dashboard.'); }
    if (user?.role === 'ADMIN') try { const { data } = await api.get('/auth/users'); setUsers(data); } catch (err) { setError(err.response?.data?.error || 'Unable to load users.'); }
  };
  useEffect(() => { if (user) load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const requestedCaseId = searchParams.get('createCase');
    if (user?.role === 'POLICE' && requestedCaseId) {
      setCaseId(requestedCaseId);
      setShowNewCaseModal(true);
    }
  }, [searchParams, user?.role]);
  if (!user) return <div className="text-center p-8">Please sign in first.</div>;

  const handleCreateCase = async (event) => {
    event.preventDefault(); setError('');
    try { const { data } = await api.post('/cases', { caseId: caseId.trim() || undefined, title: newTitle, description: newDesc, leadOfficerName, victimName, victimPhone }); setCases([data.db, ...cases]); setShowNewCaseModal(false); setCaseId(''); setNewTitle(''); setNewDesc(''); setLeadOfficerName(''); setVictimName(''); setVictimPhone(''); setNotice(`Case ${data.db.caseId} registered on chain. Status link: ${data.statusUrl}`); }
    catch (err) { setError(err.response?.data?.error || 'Error creating case.'); }
  };
  const createUser = async (event) => {
    event.preventDefault(); setError('');
    try { const { data } = await api.post('/auth/users', newUser); setUsers([data, ...users]); setNewUser({ username: '', verificationId: '', category: 'POLICE', password: '' }); setNotice('User created.'); }
    catch (err) { setError(err.response?.data?.error || 'Unable to create user.'); }
  };
  const toggleUser = async (entry) => {
    try { const { data } = await api.patch(`/auth/users/${entry.id}`, { active: !entry.active }); setUsers(users.map((item) => item.id === data.id ? data : item)); }
    catch (err) { setError(err.response?.data?.error || 'Unable to update user.'); }
  };
  const assignCase = async (entry, field, value) => {
    try { const { data } = await api.patch(`/cases/${entry.caseId}/assign`, { [field]: value }); setCases(cases.map((item) => item.caseId === data.caseId ? data : item)); setNotice('Case assignments updated and assignees notified.'); }
    catch (err) { setError(err.response?.data?.error || 'Unable to assign case.'); }
  };
  const scopedCases = user.role === 'JUDGE' ? cases.filter((entry) => entry.assignedJudgeId === user.id) : user.role === 'FORENSICS' ? cases.filter((entry) => entry.assignedForensicsId === user.id) : cases;
  const counts = ['Open', 'Pending', 'Docked', 'Closed'].reduce((result, status) => ({ ...result, [status]: scopedCases.filter((entry) => entry.status === status).length }), {});
  const statusStyles = { Open: 'bg-sky-900/60 text-sky-200', Pending: 'bg-amber-900/60 text-amber-200', Docked: 'bg-violet-900/60 text-violet-200', Closed: 'bg-slate-dark text-parchment/80' };

  return <div>
    <div className="flex flex-wrap justify-between items-center gap-4 mb-8"><div><p className="text-gold font-mono text-xs tracking-widest">NYAYA CHAIN V2</p><h1 className="text-3xl font-bold text-gold">{user.role === 'DSP' ? 'DSP Regional Oversight' : user.role === 'ADMIN' ? 'Administration Dashboard' : user.role === 'POLICE' ? 'Police Dashboard' : user.role === 'FORENSICS' ? 'Forensics Dashboard' : 'Court Dashboard'}</h1><p className="text-parchment/75">Welcome, {user.username}{user.rank ? ` | ${user.rank}` : ''}{user.station ? ` | ${user.station}` : ''}</p></div>{user.role === 'POLICE' && user.rank !== 'Constable' && <button onClick={() => setShowNewCaseModal(true)} className="flex items-center gap-2 bg-teal hover:bg-teal/90 text-white py-2 px-4 rounded"><FilePlus2 className="h-5 w-5" />Register New Case</button>}</div>
    {error && <p role="alert" className="mb-4 bg-red-900/30 border border-red-500/60 p-3 rounded text-red-100">{error}</p>}{notice && <p className="mb-4 bg-emerald-900/30 border border-emerald-500/60 p-3 rounded text-emerald-100">{notice}</p>}
    {(user.role === 'JUDGE' || user.role === 'ADMIN' || user.role === 'FORENSICS' || user.role === 'DSP' || user.role === 'POLICE') && <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">{['Open', 'Pending', 'Docked', 'Closed'].map((status) => <div key={status} className={`p-4 rounded border border-slate/80 ${statusStyles[status]}`}><p className="text-sm">{status}</p><p className="text-3xl font-bold">{oversight?.counts?.[status] ?? counts[status]}</p></div>)}</div>}
    {(user.role === 'POLICE' || user.role === 'FORENSICS') && <div className="bg-slate rounded-xl border border-slate/80 p-5 mb-8"><h2 className="font-bold text-lg mb-2">Upload evidence to a case</h2><div className="flex gap-3"><input value={caseId} onChange={(e) => setCaseId(e.target.value.toUpperCase())} placeholder="Enter case ID (e.g. NYA-1104)" className="flex-grow border border-slate-light bg-midnight p-2 rounded font-mono" /><button onClick={() => caseId.trim() ? navigate(`/evidence/upload?case=${caseId}`) : setError('Enter a case ID first.')} className="bg-gold text-navy font-bold px-4 rounded">Continue</button></div></div>}
    <div className="bg-slate rounded-xl shadow-sm border border-slate/80 overflow-x-auto"><table className="w-full text-left"><thead><tr className="bg-midnight border-b border-slate/80 text-sm uppercase text-parchment/70"><th className="p-4">Case ID</th><th className="p-4">Title</th><th className="p-4">Registered</th><th className="p-4">Status</th><th className="p-4">Action</th>{user.role === 'ADMIN' && <th className="p-4">Assign Judge</th>}{user.role === 'ADMIN' && <th className="p-4">Assign Forensics</th>}</tr></thead><tbody>{scopedCases.map((entry) => <tr key={entry.caseId} className="border-b border-slate/60 hover:bg-midnight/60"><td className="p-4 font-mono">{entry.caseId}</td><td className="p-4">{entry.title}</td><td className="p-4 text-parchment/75">{new Date(entry.createdAt).toLocaleDateString()}</td><td className="p-4"><span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${statusStyles[entry.status] || statusStyles.Open}`}>{entry.status}</span></td><td className="p-4"><Link to={`/case/${entry.caseId}`} className="text-gold hover:text-gold-light font-medium flex items-center gap-1"><FileText className="h-4 w-4" />View Details</Link></td>{user.role === 'ADMIN' && <><td className="p-4"><select value={entry.assignedJudge?.verificationId || ''} onChange={(event) => assignCase(entry, 'judgeId', event.target.value ? users.find((candidate) => candidate.verificationId === event.target.value)?.id : '')} className="bg-midnight border border-slate-light p-2 rounded"><option value="">Unassigned</option>{users.filter((candidate) => candidate.role === 'JUDGE' && candidate.active).map((judge) => <option key={judge.id} value={judge.verificationId}>{judge.username} ({judge.verificationId})</option>)}</select></td><td className="p-4"><select value={entry.assignedForensics?.verificationId || ''} onChange={(event) => assignCase(entry, 'forensicsId', event.target.value ? users.find((candidate) => candidate.verificationId === event.target.value)?.id : '')} className="bg-midnight border border-slate-light p-2 rounded"><option value="">Unassigned</option>{users.filter((candidate) => candidate.role === 'FORENSICS' && candidate.active).map((officer) => <option key={officer.id} value={officer.verificationId}>{officer.username} ({officer.verificationId})</option>)}</select></td></>}</tr>)}{scopedCases.length === 0 && <tr><td colSpan={user.role === 'ADMIN' ? 7 : 5} className="p-8 text-center text-parchment/75">No cases found.</td></tr>}</tbody></table></div>
    {user.role === 'ADMIN' && <section className="mt-10"><h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2"><UserPlus className="h-5 w-5" />User Management</h2><Link to="/admin/activity" className="inline-block text-gold underline mb-4">Open activity and authorization trail</Link><form onSubmit={createUser} className="bg-slate border border-slate/80 p-5 rounded-xl grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5"><input required placeholder="Full name" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="border border-slate-light bg-midnight p-2 rounded" /><input required placeholder="Verification ID" value={newUser.verificationId} onChange={(e) => setNewUser({ ...newUser, verificationId: e.target.value.toUpperCase() })} className="border border-slate-light bg-midnight p-2 rounded font-mono" /><select value={newUser.category} onChange={(e) => setNewUser({ ...newUser, category: e.target.value })} className="border border-slate-light bg-midnight p-2 rounded">    <option value="POLICE">Police</option><option value="FORENSICS">Forensics</option><option value="JUDGE">Judge</option><option value="ADMIN">Admin</option></select><input required type="password" placeholder="Temporary password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="border border-slate-light bg-midnight p-2 rounded" /><button className="bg-gold text-navy font-bold rounded px-3">Create User</button></form><div className="bg-slate rounded-xl border border-slate/80 overflow-hidden"><table className="w-full text-left"><thead><tr className="bg-midnight text-sm uppercase text-parchment/70"><th className="p-3">User</th><th className="p-3">Verification ID</th><th className="p-3">Role</th><th className="p-3">State</th><th className="p-3">Action</th></tr></thead><tbody>{users.map((entry) => <tr key={entry.id} className="border-t border-slate/60"><td className="p-3">{entry.username}</td><td className="p-3 font-mono">{entry.verificationId}</td><td className="p-3">{entry.role}</td><td className="p-3">{entry.active ? 'Active' : 'Inactive'}</td><td className="p-3"><button onClick={() => toggleUser(entry)} className="text-gold underline">{entry.active ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div></section>}
    {showNewCaseModal && <div className="fixed inset-0 bg-midnight/70 flex items-center justify-center z-50"><div className="bg-slate rounded-xl p-6 w-full max-w-md border border-slate-light"><h2 className="text-2xl font-bold text-gold mb-4">Register New Case</h2><form onSubmit={handleCreateCase} className="space-y-4"><input value={caseId} onChange={(e) => setCaseId(e.target.value.toUpperCase())} placeholder="Case ID (optional)" className="w-full border border-slate-light bg-midnight p-2 rounded font-mono" /><input required placeholder="Case title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full border border-slate-light bg-midnight p-2 rounded" /><textarea required rows="3" placeholder="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full border border-slate-light bg-midnight p-2 rounded" /><input required placeholder="Victim name" value={victimName} onChange={(e) => setVictimName(e.target.value)} className="w-full border border-slate-light bg-midnight p-2 rounded" /><input required pattern="\+91[0-9]{10}" placeholder="Victim phone (+919876543210)" value={victimPhone} onChange={(e) => setVictimPhone(e.target.value)} className="w-full border border-slate-light bg-midnight p-2 rounded" /><select required value={leadOfficerName} onChange={(e) => setLeadOfficerName(e.target.value)} className="w-full border border-slate-light bg-midnight p-2 rounded"><option value="">Select Lead Officer</option>{roster.map((officer) => <option key={officer.name} value={officer.name}>{officer.name} ({officer.rank})</option>)}</select><div className="flex justify-end gap-3"><button type="button" onClick={() => setShowNewCaseModal(false)} className="px-4 py-2">Cancel</button><button className="px-4 py-2 bg-navy text-white rounded">Register on Blockchain</button></div></form></div></div>}
  </div>;
}
