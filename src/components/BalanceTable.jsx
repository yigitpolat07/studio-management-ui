// Üyeleri denge puanına göre listeler; puanı düşük olan üsttedir.
export default function BalanceTable({ balances }) {
  return (
    <div className="table-scroll" role="region" aria-label="Üye dengeleri" tabIndex="0">
      <table>
        <thead><tr><th>Üye</th><th>Denge</th><th>En az çalışan bölge</th><th>İşlem</th></tr></thead>
        <tbody>
          {balances.map((item) => (
            <tr key={item.memberId}>
              <td className="lesson-name">{item.memberName}</td>
              <td><span className="time-pill">{item.balance}</span></td>
              <td>{item.weakestRegion}</td>
              <td><a className="text-button" href={`#body-map/${item.memberId}`}>Haritayı aç</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
