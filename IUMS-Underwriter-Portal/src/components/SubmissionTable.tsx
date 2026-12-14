import type { Submission } from '../services/submissionService';

interface SubmissionTableProps { submissions: Submission[]; onSelect: (submission: Submission) => void; variant?: 'dashboard' | 'directory'; onEdit?: (submission: Submission) => void; onDelete?: (submission: Submission) => void; }

function SubmissionTable({ submissions, onSelect, variant = 'dashboard', onEdit, onDelete }: SubmissionTableProps) {
  const getStatusClass = (status: string) => status.toLowerCase().replaceAll(' ', '-');
  const isDirectory = variant === 'directory';
  const hasActions = isDirectory && (onEdit || onDelete);
  return <div className="table-container"><table className={`submission-table ${isDirectory ? 'submission-directory-table' : ''}`}><thead><tr><th>SUBMISSION REFERENCE</th><th>INSURED ACCOUNT</th>{isDirectory && <th>BROKERAGE</th>}<th>BROKER</th>{isDirectory && <th>UNDERWRITER</th>}<th>LINE OF BUSINESS</th>{isDirectory && <th>PRIORITY</th>}<th>RISK RATING</th><th>STATUS</th><th>PREMIUM</th>{isDirectory && <th>RECEIVED DATE</th>}{hasActions && <th>ACTIONS</th>}</tr></thead><tbody>{submissions.length > 0 ? submissions.map((submission) => <tr key={submission.id} onClick={() => onSelect(submission)} className="clickable-row"><td><span className="submission-reference">{submission.reference}</span></td><td><strong className="account-name">{submission.insuredAccount}</strong></td>{isDirectory && <td>{submission.brokerage ?? 'Not provided'}</td>}<td>{submission.broker}</td>{isDirectory && <td>{submission.assignedUnderwriter ?? 'Not provided'}</td>}<td>{submission.lineOfBusiness}</td>{isDirectory && <td>{submission.priority}</td>}<td><span className={`risk-badge risk-${submission.riskRating.toLowerCase()}`}><span className="badge-dot" />{submission.riskRating}</span></td><td><span className={`status-badge status-${getStatusClass(submission.status)}`}>{submission.status}</span></td><td className="premium-value">₹{submission.premium.toLocaleString('en-IN')}</td>{isDirectory && <td>{submission.receivedDate}</td>}{hasActions && <td><div className="table-actions"><button className="secondary-button" type="button" onClick={(event) => { event.stopPropagation(); onEdit?.(submission); }}>Edit</button><button className="danger-button" type="button" onClick={(event) => { event.stopPropagation(); onDelete?.(submission); }}>Delete</button></div></td>}</tr>) : <tr><td colSpan={hasActions ? 12 : isDirectory ? 11 : 7} className="empty-state">No submissions found.</td></tr>}</tbody></table></div>;
}

export default SubmissionTable;

