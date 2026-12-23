// API’de hesaplanan tahsilatı ve bekleyen aidatı ayrı kartlarda gösterir; tabloyu Excel’e aktarır.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { downloadCsv } from '../csv.js';
import { getReport } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import DueTable from '../components/DueTable.jsx';
import Icon from '../components/Icon.jsx';

function ReportCard({ label, amount, note }) {
  return (
    <div className="stat-card">
      <div>
        <span className="stat-label">{label}</span>
        <strong className="report-amount">{money(amount)}</strong>
        <span className="report-note">{note}</span>
      </div>
    </div>
  );
}

function exportReport(report) {
  const rows = [...report.payments, ...report.pendingDues].map((due) => [
    due.memberId,
    due.memberName,
    due.period,
    String(due.amount).replace('.', ','),
    due.isPaid ? 'Ödendi' : 'Bekliyor',
    due.paidDate || '',
  ]);
  const header = ['Üye no', 'Üye', 'Dönem', 'Tutar (TL)', 'Durum', 'Ödeme günü'];
  downloadCsv(`rapor-${report.monthStart.slice(0, 7)}.csv`, [header, ...rows]);
}

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const loadReport = useCallback((options) => getReport(date, options), [date]);
  const report = useResource(loadReport);

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen ve bekleyen aidatları ayrı ayrı görün.">
        <button className="button secondary" onClick={report.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" disabled={!report.data} onClick={() => exportReport(report.data)}>
          Excel’e aktar (CSV)
        </button>
      </PageHeading>
      <section className="panel filter-panel">
        <label className="field">
          <span>Rapor tarihi</span>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
      </section>
      <Resource resource={report}>
        {(data) => (
          <>
            <div className="stats-grid report-grid">
              <ReportCard
                label="Haftalık tahsilat"
                amount={data.weekCollected}
                note={`${dateLabel(data.weekStart)} – ${dateLabel(data.weekEnd)}`}
              />
              <ReportCard
                label="Aylık tahsilat"
                amount={data.monthCollected}
                note={`${dateLabel(data.monthStart)} – ${dateLabel(data.monthEnd)}`}
              />
              <ReportCard label="Bekleyen aidat" amount={data.pending} note="Tüm dönemler · Tahsilata dahil değildir" />
            </div>
            <section className="panel">
              <div className="panel-heading"><h2>Bu ay tahsil edilenler</h2></div>
              {data.payments.length ? <DueTable dues={data.payments} /> : <div className="feedback empty">Bu ay tahsilat yok.</div>}
            </section>
            <section className="panel">
              <div className="panel-heading"><h2>Bekleyen aidatlar</h2></div>
              {data.pendingDues.length ? <DueTable dues={data.pendingDues} /> : <div className="feedback empty">Bekleyen aidat yok.</div>}
            </section>
          </>
        )}
      </Resource>
    </>
  );
}
