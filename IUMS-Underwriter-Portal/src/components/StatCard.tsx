interface StatCardProps { title: string; value: string; description: string; icon: string; color: string; trend?: string; }

function StatCard({ title, value, description, icon, color, trend }: StatCardProps) {
  return <div className="stat-card"><div className="stat-card-top"><span className="stat-title">{title}</span><div className={`stat-icon ${color}`}>{icon}</div></div><div className="stat-value">{value}</div><div className="stat-description">{trend && <span className="stat-trend">{trend}</span>}<span>{description}</span></div></div>;
}

export default StatCard;

