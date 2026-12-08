import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CaseDetail from './pages/CaseDetail';
import UploadEvidence from './pages/UploadEvidence';
import PublicCaseStatus from './pages/PublicCaseStatus';
import Layout from './components/Layout';
import NotFound from './pages/NotFound';
import LegalPage from './pages/LegalPage';
import AdminActivity from './pages/AdminActivity';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="case-status/:token" element={<PublicCaseStatus />} />
          <Route path="evidence/upload" element={<UploadEvidence />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="case/:id" element={<CaseDetail />} />
          <Route path="case/:id/upload" element={<UploadEvidence />} />
          <Route path="privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="terms-and-conditions" element={<LegalPage type="terms" />} />
          <Route path="admin/activity" element={<AdminActivity />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
