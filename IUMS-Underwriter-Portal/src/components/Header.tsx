interface HeaderProps { activePage: string; searchTerm: string; onSearch: (value: string) => void; }

function Header({ activePage, searchTerm, onSearch }: HeaderProps) {
  const searchLabel = activePage === 'Dashboard' ? 'submissions' : activePage.toLowerCase();
  return <header className="top-header"><div className="breadcrumb"><span>IUMS</span><span className="breadcrumb-separator">/</span><strong>{activePage}</strong></div><div className="header-actions"><label className="search-box"><span aria-hidden="true">⌕</span><input type="search" placeholder={`Search ${searchLabel}...`} value={searchTerm} onChange={(event) => onSearch(event.target.value)} aria-label={`Search ${searchLabel}`} /><kbd>⌘ K</kbd></label><button className="notification-button" aria-label="Notifications" type="button">♧<span className="notification-dot" /></button><div className="header-profile"><div className="profile-avatar">KR</div><div className="profile-details"><strong>Karthik Reddy</strong><span>Underwriter</span></div><span className="profile-arrow">⌄</span></div></div></header>;
}

export default Header;

