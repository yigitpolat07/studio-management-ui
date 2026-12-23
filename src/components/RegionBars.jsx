// Bölge puanlarını azdan çoğa çubuklarla listeler.
export default function RegionBars({ regions }) {
  const max = Math.max(1, ...regions.map((region) => region.points));
  const sorted = [...regions].sort((a, b) => a.points - b.points);
  return (
    <ul className="region-bars">
      {sorted.map((region) => (
        <li key={region.id}>
          <span>{region.name}</span>
          <span className="bar"><i className={`level-${region.level}`} style={{ width: `${(region.points / max) * 100}%` }} /></span>
          <strong>{region.points}</strong>
        </li>
      ))}
    </ul>
  );
}
