// Aidat kayıtlarını tabloda gösterir. İşlem düğmelerini isteyen sayfa renderActions ile verir.
import { dateLabel, money } from '../api.js';

export default function DueTable({ dues, renderActions }) {
  return (
    <div className="table-scroll" role="region" aria-label="Aidat tablosu" tabIndex="0">
      <table>
        <thead>
          <tr>
            <th>Üye</th>
            <th>Dönem</th>
            <th>Tutar</th>
            <th>Durum</th>
            <th>Ödeme günü</th>
            {renderActions && <th>İşlemler</th>}
          </tr>
        </thead>
        <tbody>
          {dues.map((due) => (
            <tr key={`${due.memberId}-${due.period}`}>
              <td className="lesson-name">{due.memberName} · #{due.memberId}</td>
              <td>{due.period}</td>
              <td>{money(due.amount)}</td>
              <td>
                <span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span>
              </td>
              <td>{due.paidDate ? dateLabel(due.paidDate) : '—'}</td>
              {renderActions && <td><div className="row-actions">{renderActions(due)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
