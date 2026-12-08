import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getSessionUser } from '../api';

export default function AdminActivity() {
  const user = getSessionUser();
  const [logs, setLogs] = useState([]);
  const [smsLogs, setSmsLogs] = useState([]);
  const [filters, setFilters] = useState({ user: '', caseId: '', action: '' });
  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    api.get('/auth/activity', { params: filters }).then(({ data }) => setLogs(data)).catch(() => setLogs([]));
    api.get('/auth/sms-logs').then(({ data }) => setSmsLogs(data)).catch(() => setSmsLogs([]));
  }, [user?.role, filters]);
  if (user?.role !== 'ADMIN') return <p className="text-center p-12">Only System Administrators can view this trail.</p>;
  return <section>
    <Link to="/dashboard" className="text-gold underline">Back to dashboard</Link>
    <h1 className="text-3xl font-bold text-gold mt-6 mb-6">Activity and Authorization Trail</h1>
    <div className="grid md:grid-cols-3 gap-3 mb-6"><input placeholder="Verification ID" value={filters.user} onChange={(e) => setFilters({ ...filters, user: e.target.value })} className="bg-midnight border border-slate-light p-2 rounded" /><input placeholder="Case ID" value={filters.caseId} onChange={(e) => setFilters({ ...filters, caseId: e.target.value })} className="bg-midnight border border-slate-light p-2 rounded" /><input placeholder="Action, for example EVIDENCE_UPLOAD" value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} className="bg-midnight border border-slate-light p-2 rounded" /></div>
    <div className="bg-slate border border-slate/80 rounded overflow-x-auto"><table className="w-full text-left"><thead className="bg-midnight text-sm uppercase text-parchment/70"><tr><th className="p-3">Time</th><th className="p-3">Verification ID</th><th className="p-3">Role</th><th className="p-3">Action</th><th className="p-3">Target</th></tr></thead><tbody>{logs.map((log) => <tr key={log.id} className="border-t border-slate/60"><td className="p-3">{new Date(log.createdAt).toLocaleString()}</td><td className="p-3 font-mono">{log.verificationId}</td><td className="p-3">{log.role}</td><td className="p-3">{log.action}</td><td className="p-3">{log.caseId || log.evidenceId || '-'}</td></tr>)}{!logs.length && <tr><td colSpan="5" className="p-8 text-center text-parchment/70">No activity entries match these filters.</td></tr>}</tbody></table></div>
    <section className="mt-10"><h2 className="text-2xl font-bold text-gold mb-4">Mock SMS Log</h2><div className="bg-slate border border-slate/80 rounded overflow-x-auto"><table className="w-full text-left"><thead className="bg-midnight text-sm uppercase text-parchment/70"><tr><th className="p-3">Time</th><th className="p-3">Case</th><th className="p-3">Recipient</th><th className="p-3">Message</th></tr></thead><tbody>{smsLogs.map((log) => <tr key={log.id} className="border-t border-slate/60"><td className="p-3">{new Date(log.createdAt).toLocaleString()}</td><td className="p-3">{log.caseId}</td><td className="p-3">{log.recipient}</td><td className="p-3">{log.message}</td></tr>)}{!smsLogs.length && <tr><td colSpan="4" className="p-8 text-center text-parchment/70">No SMS messages logged.</td></tr>}</tbody></table></div></section>
  </section>;
}
