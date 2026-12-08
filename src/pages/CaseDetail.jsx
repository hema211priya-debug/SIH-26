import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { FilePlus, CheckCircle, Clock, ShieldCheck, ArrowLeft } from 'lucide-react';
import api, { getSessionUser } from '../api';

export default function CaseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = getSessionUser();
  const roots = (caseData?.evidences || []).filter((entry) => !entry.parentEvidenceId);
  const [error, setError] = useState('');
  const [closeNote, setCloseNote] = useState('');
  const [hearingAt, setHearingAt] = useState('');
  const [hearingNote, setHearingNote] = useState('');
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const statusStyles = { Open: 'bg-sky-900/60 text-sky-200 border-sky-400/60', Pending: 'bg-amber-900/60 text-amber-200 border-amber-400/60', Docked: 'bg-violet-900/60 text-violet-200 border-violet-400/60', Closed: 'bg-slate-dark text-parchment/80 border-slate-light' };
  const refreshCase = async () => { const { data } = await api.get(`/cases/${id}`); setCaseData(data); };
  const closeCase = async (event) => {
    event.preventDefault();
    try { await api.post(`/cases/${id}/close`, { note: closeNote }); setCloseNote(''); await refreshCase(); }
    catch (err) { setError(err.response?.data?.error || 'Unable to close this case.'); }
  };
  const addHearing = async (event) => {
    event.preventDefault();
    try { await api.post(`/cases/${id}/hearings`, { hearingAt, note: hearingNote }); setHearingAt(''); setHearingNote(''); await refreshCase(); }
    catch (err) { setError(err.response?.data?.error || 'Unable to add hearing date.'); }
  };
  const completeJob = async () => {
    try { await api.post(`/cases/${id}/complete-job`); await refreshCase(); }
    catch (err) { setError(err.response?.data?.error || 'Unable to complete the forensics job.'); }
  };
  const download = async (evidence) => {
    try {
      const response = await api.get(`/cases/${id}/evidence/${evidence.id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data); const link = document.createElement('a');
      link.href = url; link.download = evidence.filename; link.click(); URL.revokeObjectURL(url);
    } catch { setError('Unable to download this evidence file.'); }
  };
  const downloadReport = async () => {
    try {
      const response = await api.get(`/cases/${id}/report?format=csv`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data); const link = document.createElement('a');
      link.href = url; link.download = `${id}-evidence-report.csv`; link.click(); URL.revokeObjectURL(url);
    } catch { setError('Unable to generate the case report.'); }
  };
  const summarizeCase = async () => {
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const { data } = await api.post(`/cases/${encodeURIComponent(id)}/summarize`);
      setSummary(data.summary);
    } catch (err) {
      setSummaryError(err.response?.data?.error || 'Summary could not be generated, please try again');
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const res = await api.get(`/cases/${id}`);
        setCaseData(res.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch case.');
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  if (loading) return <div className="text-center p-12">Loading case data from chain...</div>;
  if (error) return <div role="alert" className="text-center p-12 text-red-200">{error}</div>;
  if (!caseData) return <div className="text-center p-12">Case not found.</div>;

  return (
    <div className="text-parchment">
      <div className="mb-6">
        <Link to="/dashboard" className="text-gold hover:text-gold-light flex items-center space-x-1 font-medium">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {user?.role === 'JUDGE' && caseData.assignedJudgeId === user.id && caseData.status === 'Docked' && <form onSubmit={closeCase} className="bg-slate border border-slate/80 rounded p-5 mb-6"><h2 className="text-xl font-bold text-gold mb-3">Close case</h2><textarea required value={closeNote} onChange={(event) => setCloseNote(event.target.value)} placeholder="Required closing note or verdict summary" className="w-full bg-midnight border border-slate-light p-3 rounded mb-3" /><button className="bg-navy text-white font-bold px-4 py-2 rounded">Close case</button></form>}
      {user?.role === 'JUDGE' && caseData.assignedJudgeId === user.id && caseData.status === 'Pending' && <form onSubmit={addHearing} className="bg-slate border border-slate/80 rounded p-5 mb-6"><h2 className="text-xl font-bold text-gold mb-3">Add hearing date</h2><div className="grid md:grid-cols-2 gap-3"><input required type="datetime-local" value={hearingAt} onChange={(event) => setHearingAt(event.target.value)} className="bg-midnight border border-slate-light p-3 rounded" /><input value={hearingNote} onChange={(event) => setHearingNote(event.target.value)} placeholder="Short note (optional)" className="bg-midnight border border-slate-light p-3 rounded" /></div><button className="mt-3 bg-navy text-white font-bold px-4 py-2 rounded">Add hearing</button></form>}
      {user?.role === 'FORENSICS' && caseData.assignedForensicsId === user.id && caseData.status === 'Pending' && <button onClick={completeJob} className="bg-violet-700 text-white font-bold px-4 py-2 rounded mb-6">Complete Job</button>}
      {caseData.status === 'Closed' && <p className="bg-slate border border-slate/80 rounded p-4 mb-6 text-parchment/80">Closed by {caseData.closedByVerificationId} on {new Date(caseData.closedAt).toLocaleString()}. {caseData.closingNote}</p>}

      <div className="bg-slate rounded-xl shadow-lg border border-slate/80 overflow-hidden mb-8">
        <div className="bg-midnight p-6 text-parchment flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold font-serif mb-2 text-gold">{caseData.title}</h1>
            <p className="text-parchment/75 mb-4">{caseData.description}</p>
            <div className="flex space-x-4 text-sm font-mono text-parchment/60">
              <span>ID: {caseData.caseId}</span><span>Assigned Station: {caseData.assignedStationId || 'Not assigned'}</span><span>Lead Officer: {caseData.leadOfficerName || 'Not recorded'}</span>
              <span>Registered: {new Date(caseData.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div>
            <span className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded text-sm font-medium border ${statusStyles[caseData.status] || statusStyles.Open}`}>
                {caseData.status === 'Closed' ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                <span>{caseData.status}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gold">Chain of Custody Timeline</h2>{location.state?.notice && <p className="text-emerald-300 text-sm mt-1">{location.state.notice}</p>}</div>
        <div className="flex gap-2">{user?.role === 'JUDGE' && <button onClick={downloadReport} className="border border-gold text-gold px-3 py-2 rounded">Download report</button>}
        {(user?.role === 'POLICE' || (user?.role === 'FORENSICS' && caseData.assignedForensicsId === user.id)) && !['Docked', 'Closed'].includes(caseData.status) && (
          <Link
            to={`/case/${id}/upload`}
            className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-navy font-bold py-2 px-4 rounded shadow transition-colors"
          >
            <FilePlus className="h-5 w-5" />
            <span>Upload Evidence</span>
          </Link>
        )}</div>
      </div>

      <div className="space-y-6">
        {roots.length > 0 ? (
          roots.map((ev, idx) => (
            <div key={ev.id} className="bg-slate p-6 rounded-xl shadow-sm border border-slate/80 flex space-x-4 relative text-parchment">
              {idx !== caseData.evidences.length - 1 && (
                <div className="absolute left-10 top-16 bottom-[-24px] w-0.5 bg-slate/70"></div>
              )}
              <div className="bg-gold/10 p-3 rounded-full h-fit z-10">
                <ShieldCheck className="h-6 w-6 text-gold" />
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-parchment">{ev.filename} <span className="text-xs text-gold ml-2">_v{ev.version || 1}</span></h3>
                  <span className="text-xs text-parchment/70 font-mono bg-midnight/80 px-2 py-1 rounded">
                    {new Date(ev.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-midnight/80 p-3 rounded border border-slate/60">
                    <p className="text-xs font-bold text-parchment/75 uppercase mb-1">SHA-256 Hash (On-Chain)</p>
                    <p className="font-mono text-xs text-parchment break-all">{ev.evidenceHash}</p>
                  </div>
                  {user?.role === 'JUDGE' && <button onClick={() => download(ev)} className="bg-gold text-navy font-bold p-3 rounded text-center hover:bg-gold-light">Download file</button>}
                  {['POLICE', 'FORENSICS'].includes(user?.role) && caseData.status !== 'Closed' && <Link to={`/case/${id}/upload?parentEvidenceId=${ev.id}`} className="bg-navy text-white font-bold p-3 rounded text-center hover:bg-navy-light">Add new version</Link>}
                  <div className="bg-midnight/80 p-3 rounded border border-slate/60">
                    <p className="text-xs font-bold text-parchment/75 uppercase mb-1">Submitted By (Custodian)</p>
                    <p className="font-mono text-xs text-parchment break-all">{ev.custodian}</p>
                  </div>
                  {(caseData.evidences || []).filter((version) => version.parentEvidenceId === ev.id).length > 0 && <div className="mt-5 border-t border-slate/60 pt-4"><p className="text-xs uppercase tracking-wide text-gold mb-2">Version history</p><div className="space-y-2">{caseData.evidences.filter((version) => version.parentEvidenceId === ev.id).map((version) => <div key={version.id} className="flex flex-wrap justify-between gap-2 text-sm text-parchment/75"><span>{version.filename} <span className="text-gold">_v{version.version}</span></span><span className="font-mono text-xs">{new Date(version.createdAt).toLocaleString()}</span>{user?.role === 'JUDGE' && <button onClick={() => download(version)} className="text-gold underline">Download</button>}</div>)}</div></div>}
                </div>

                {user?.role === 'JUDGE' && caseData.assignedJudgeId === user.id && <section className="bg-slate border border-slate/80 rounded-xl p-5 mt-8">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div><h2 className="text-xl font-bold text-gold">AI case summary</h2><p className="text-sm text-parchment/70">Generated on demand from case-level facts and supported evidence content. Victim personal details are excluded.</p></div>
                    <button type="button" onClick={summarizeCase} disabled={summaryLoading} className="bg-gold text-navy font-bold px-4 py-2 rounded disabled:opacity-50">{summaryLoading ? 'Generating...' : 'Summarize Case'}</button>
                  </div>
                  {summaryError && <p role="alert" className="mt-4 text-red-200">{summaryError}</p>}
                  {summary && <p className="mt-4 whitespace-pre-wrap leading-7 text-parchment/85">{summary}</p>}
                </section>}

                {caseData.hearings?.length > 0 && <section className="bg-slate border border-slate/80 rounded p-5 mb-6"><h2 className="text-xl font-bold text-gold mb-3">Hearing dates</h2><div className="space-y-2">{caseData.hearings.map((hearing, index) => <div key={hearing.id} className="flex justify-between gap-4 border-b border-slate/60 py-2"><span>Hearing {caseData.hearings.length - index}: {new Date(hearing.hearingAt).toLocaleString()}</span><span className="text-parchment/70">{hearing.note || ''}</span></div>)}</div></section>}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center p-8 bg-slate rounded-xl border border-slate/80 text-parchment/75">
            No evidence recorded for this case yet.
          </div>
        )}
      </div>
    </div>
  );
}
