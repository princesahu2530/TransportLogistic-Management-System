function StatCard({ label, value, detail, accent = 'blue' }) {
  return (
    <article className={`stat-tile accent-${accent}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

export default StatCard
