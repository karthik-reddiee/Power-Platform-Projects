import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import InsuredAccountsPage from './components/InsuredAccountsPage';
import BrokeragesPage from './components/BrokeragesPage';
import BrokersPage from './components/BrokersPage';
import SubmissionsPage from './components/SubmissionsPage';
import RiskAssessmentsPage from './components/RiskAssessmentsPage';
import PoliciesPage from './components/PoliciesPage';
import UnderwritingReviewsPage from './components/UnderwritingReviewsPage';
import IntegrationDiagnosticsPage from './components/IntegrationDiagnosticsPage';
import SubmissionDetailsPage from './components/SubmissionDetailsPage';
import './App.css';
import UnderwritersPage from './components/UnderwritersPage';
import RiskLocationsPage from './components/RiskLocationsPage';
import CoveragesPage from './components/CoveragesPage';
import SubmissionCoveragesPage from './components/SubmissionCoveragesPage';
import SubmissionDocumentsPage from './components/SubmissionDocumentsPage';
import SubmissionActivitiesPage from './components/SubmissionActivitiesPage';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const handleNavigate = (page: string) => { setActivePage(page); setSelectedSubmissionId(null); };
  const openSubmission = (id: string) => { setSelectedSubmissionId(id); setActivePage('Submissions'); };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={handleNavigate} />
      <main className="main-area">
        <Header activePage={selectedSubmissionId ? 'Submission Details' : activePage} searchTerm={searchTerm} onSearch={setSearchTerm} />
        {selectedSubmissionId ? <SubmissionDetailsPage submissionId={selectedSubmissionId} onBack={() => setSelectedSubmissionId(null)} /> : activePage === 'Dashboard' ? <Dashboard searchTerm={searchTerm} onSelectSubmission={(submission) => openSubmission(submission.id)} /> : activePage === 'Submissions' ? <SubmissionsPage searchTerm={searchTerm} onSelectSubmission={(submission) => openSubmission(submission.id)} /> : activePage === 'Insured Accounts' ? <InsuredAccountsPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Brokerages' ? <BrokeragesPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Brokers' ? <BrokersPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Underwriters' ? <UnderwritersPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Risk Assessments' ? <RiskAssessmentsPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Underwriting Reviews' ? <UnderwritingReviewsPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Risk Locations' ? <RiskLocationsPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Coverages' ? <CoveragesPage searchTerm={searchTerm} /> : activePage === 'Submission Coverages' ? <SubmissionCoveragesPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Submission Documents' ? <SubmissionDocumentsPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Submission Activities' ? <SubmissionActivitiesPage searchTerm={searchTerm} onOpenSubmission={openSubmission} /> : activePage === 'Policies' ? <PoliciesPage searchTerm={searchTerm} /> : activePage === 'Integration Diagnostics' ? <IntegrationDiagnosticsPage /> : <PlaceholderPage page={activePage} onReturn={() => setActivePage('Dashboard')} />}
      </main>
    </div>
  );
}

function PlaceholderPage({ page, onReturn }: { page: string; onReturn: () => void }) {
  return <div className="dashboard-content"><div className="page-heading"><div><div className="page-eyebrow">IUMS WORKSPACE</div><h1>{page}</h1><p>This section will be implemented as part of the IUMS Underwriter Portal.</p></div></div><div className="panel placeholder-panel"><span className="placeholder-icon">▤</span><h2>{page}</h2><p>The {page} module is planned for a future development phase.</p><button className="primary-button" onClick={onReturn} type="button">Return to Dashboard</button></div></div>;
}

export default App;

