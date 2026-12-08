import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { UploadCloud, File, AlertCircle } from 'lucide-react';
import api, { getSessionUser } from '../api';

export default function UploadEvidence() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = getSessionUser();
  const [caseId, setCaseId] = useState(id || searchParams.get('case') || '');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [clientHash, setClientHash] = useState('');
  const [error, setError] = useState('');
  const parentEvidenceId = searchParams.get('parentEvidenceId');

  useEffect(() => { if (id) setCaseId(id); }, [id]);
  const generateClientHash = async (fileObj) => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', await fileObj.arrayBuffer());
    setClientHash(Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join(''));
  };
  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    if (selected) { setFile(selected); setError(''); generateClientHash(selected); }
  };
  const handleUpload = async (event) => {
    event.preventDefault();
    if (!caseId.trim()) return setError('Enter a case ID before uploading.');
    if (!file) return setError('Please select an evidence file.');
    setLoading(true); setError('');
    const formData = new FormData();
    formData.append('file', file);
    if (parentEvidenceId) formData.append('parentEvidenceId', parentEvidenceId);
    try {
      const { data } = await api.post(`/cases/${encodeURIComponent(caseId.trim())}/evidence`, formData);
      navigate(`/case/${encodeURIComponent(caseId.trim())}`, { state: { notice: `Evidence secured. Transaction: ${data.txHash}` } });
    } catch (err) {
      setError(err.response?.status === 404 ? 'Case not found.' : err.response?.data?.error || 'Evidence upload failed. Check the case ID and try again.');
    } finally { setLoading(false); }
  };
  if (!['POLICE', 'FORENSICS'].includes(user?.role)) return <div className="text-center p-8">Only Police and assigned Forensics users can upload evidence.</div>;

  return <div className="max-w-3xl mx-auto">
    <h1 className="text-3xl font-bold text-gold mb-2">Upload Evidence</h1>
    <p className="text-parchment/75 mb-8">Link a file to a case and permanently record its SHA-256 fingerprint.</p>
    <div className="bg-slate rounded-xl shadow-lg border border-slate/80 p-8">
      {error && <div role="alert" className="bg-red-900/30 border border-red-500/60 text-red-100 p-3 rounded-lg flex gap-2 mb-6"><AlertCircle className="h-5 w-5 shrink-0" /><div><span>{error}</span>{error === 'Case not found.' && user?.role === 'POLICE' && <button type="button" onClick={() => navigate(`/dashboard?createCase=${encodeURIComponent(caseId.trim())}`)} className="block mt-2 text-gold underline">Create this case</button>}{error === 'Case not found.' && user?.role === 'FORENSICS' && <p className="mt-2 text-sm">Ask a police officer to create this case first.</p>}</div></div>}
      <form onSubmit={handleUpload} className="space-y-6">
        <div><label className="block text-sm font-bold text-parchment/80 mb-2">Case ID</label><input value={caseId} onChange={(e) => setCaseId(e.target.value.toUpperCase())} required placeholder="e.g. NYA-1104" className="w-full border border-slate-light bg-midnight text-parchment rounded p-3 font-mono focus:ring-gold" /><p className="text-xs text-parchment/60 mt-1">Enter the case ID exactly as registered; it will be validated by the server.</p></div>
        <div><label className="block text-sm font-bold text-parchment/80 mb-2">Select file</label><div className="flex justify-center px-6 pt-5 pb-6 border-2 border-slate-light border-dashed rounded-lg hover:bg-midnight/80 cursor-pointer relative"><div className="space-y-1 text-center"><UploadCloud className="mx-auto h-12 w-12 text-parchment/60" /><span className="text-sm text-gold">Upload a file or drag and drop</span><p className="text-xs text-parchment/60">PNG, JPG, PDF, MP4 up to 50MB</p></div><input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} required /></div></div>
        {file && <div className="bg-midnight/80 p-4 rounded-lg border border-slate-light"><div className="flex items-center gap-3 mb-3"><File className="h-8 w-8 text-gold" /><div><p className="font-bold">{file.name}</p><p className="text-xs text-parchment/60">{(file.size / 1024 / 1024).toFixed(2)} MB</p></div></div><p className="text-xs font-bold text-parchment/75 uppercase">Generated SHA-256</p><p className="font-mono text-xs text-gold break-all">{clientHash || 'Generating...'}</p></div>}
        <div className="flex justify-end gap-4"><button type="button" onClick={() => navigate(id ? `/case/${id}` : '/dashboard')} className="px-6 py-3 text-parchment/75 hover:bg-midnight/80 rounded">Cancel</button><button type="submit" disabled={!file || loading} className="px-6 py-3 bg-navy hover:bg-navy-light text-white font-bold rounded shadow disabled:opacity-50">{loading ? 'Recording on Chain...' : 'Submit to Blockchain'}</button></div>
      </form>
    </div>
  </div>;
}
