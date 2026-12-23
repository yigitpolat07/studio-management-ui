// 0-100 arası denge puanını ve varsa önceki döneme göre farkı gösterir.
export default function BalanceScore({ value, previous }) {
  const difference = value - previous;
  return (
    <div className="balance-score">
      <strong>{value}</strong>
      <span>/ 100 denge puanı</span>
      {previous !== undefined && (
        <p>{difference === 0 ? 'Önceki dönemle aynı' : `Önceki döneme göre ${difference > 0 ? '+' : ''}${difference}`}</p>
      )}
    </div>
  );
}
