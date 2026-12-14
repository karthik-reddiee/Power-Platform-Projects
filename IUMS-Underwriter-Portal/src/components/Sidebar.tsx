interface SidebarProps { activePage: string; onNavigate: (page: string) => void; }

const navigation = [
  { heading: 'WORKSPACE', items: [{ label: 'Dashboard', icon: '▦' }, { label: 'Submissions', icon: '▤' }, { label: 'Insured Accounts', icon: '◉' }, { label: 'Brokerages', icon: '▥' }, { label: 'Brokers', icon: '♧' }] },
  { heading: 'UNDERWRITING', items: [{ label: 'Underwriters', icon: '♙' }, { label: 'Risk Assessments', icon: '◈' }, { label: 'Underwriting Reviews', icon: '☷' }, { label: 'Risk Locations', icon: '⌖' }, { label: 'Coverages', icon: '◇' }, { label: 'Submission Coverages', icon: '◫' }] },
  { heading: 'OPERATIONS', items: [{ label: 'Submission Documents', icon: '▧' }, { label: 'Submission Activities', icon: '◌' }, { label: 'Policies', icon: '▣' }, { label: 'Integration Diagnostics', icon: '⌁' }] },
];

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return <aside className="sidebar"><div className="sidebar-brand"><div className="brand-icon">I</div><div><h2>IUMS</h2><span>Underwriting Suite</span></div></div><div className="sidebar-environment"><span className="environment-dot" /><span>Underwriting Workspace</span></div><nav className="sidebar-navigation" aria-label="Primary navigation">{navigation.map((section) => <div className="nav-section" key={section.heading}><p className="nav-heading">{section.heading}</p>{section.items.map((item) => <button key={item.label} className={`nav-item ${activePage === item.label ? 'active' : ''}`} onClick={() => onNavigate(item.label)} type="button"><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span></button>)}</div>)}</nav><div className="sidebar-bottom"><button className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`} onClick={() => onNavigate('Settings')} type="button"><span className="nav-icon" aria-hidden="true">⚙</span><span>Settings</span></button><div className="sidebar-version"><span>IUMS Portal</span><span>Version 1.0.0</span></div></div></aside>;
}

export default Sidebar;

