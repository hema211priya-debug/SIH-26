import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

export default function PublicCaseStatus() {
  const { token } = useParams();
  const [phone, setPhone] = useState('');
  const [caseData, setCaseData] = useState(null);
  const [error, setError] = useState('');
  const viewCase = async (event) => {
    event.preventDefault();
    setError('');
    try { const { data } = await api.post(`/public/case-status/${token}`, { phone }); setCaseData(data); }
    catch (err) { setCaseData(null); setError(err.response?.data?.error || 'Unable to find this case.'); }
  };
  return <div className="max-w-2xl mx-auto"><h1 className="text-3xl font-bold text-gold mb-3">Case status</h1><p className="text-parchment/75 mb-6">Enter the victim phone number to view the current case status.</p>{!caseData && <form onSubmit={viewCase} className="bg-slate border border-slate/80 rounded-xl p-6 space-y-4"><input required pattern="\+91[0-9]{10}" placeholder="+919876543210" value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full bg-midnight border border-slate-light p-3 rounded" /><button className="bg-gold text-navy font-bold px-4 py-2 rounded">View case</button>{error && <p role="alert" className="text-red-200">{error}</p>}</form>}{caseData && <div className="bg-slate border border-slate/80 rounded-xl p-6 space-y-6"><div><p className="text-sm text-parchment/70">Case {caseData.caseId}</p><p className="text-3xl font-bold text-gold">{caseData.status}</p></div><section><h2 className="font-bold text-gold mb-2">Hearing dates</h2>{caseData.hearings.length ? <ul className="space-y-1">{caseData.hearings.map((hearing) => <li key={hearing.hearingAt}>{new Date(hearing.hearingAt).toLocaleString()}</li>)}</ul> : <p className="text-parchment/70">No hearing dates scheduled.</p>}</section><section><h2 className="font-bold text-gold mb-2">Evidence</h2>{caseData.evidences.length ? <ul className="space-y-2">{caseData.evidences.map((evidence) => <li key={evidence.filename} className="flex justify-between gap-4"><span>{evidence.filename}</span><span className={evidence.verified ? 'text-emerald-300' : 'text-red-300'}>{evidence.verified ? 'Verified' : 'Tampered'}</span></li>)}</ul> : <p className="text-parchment/70">No evidence recorded.</p>}</section></div>}</div>;
}
