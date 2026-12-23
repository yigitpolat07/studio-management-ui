// Haftalık programın hangi kasları çalıştırdığını ve üyelerin denge sıralamasını gösterir.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, studioDate } from '../api.js';
import { getMemberBalances, getProgramMap } from '../services/bodyMap.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import BalanceScore from '../components/BalanceScore.jsx';
import BalanceTable from '../components/BalanceTable.jsx';
import BodyFigure from '../components/BodyFigure.jsx';
import RegionBars from '../components/RegionBars.jsx';

export default function ProgramMapPage() {
  const [date, setDate] = useState(studioDate());
  const load = useCallback((options) => getProgramMap(date, options), [date]);
  const program = useResource(load);
  const balances = useResource(getMemberBalances);

  return (
    <>
      <PageHeading title="Program Dengesi" description="Haftanın dersleri vücudun hangi bölgelerini ihmal ediyor?">
        <button className="button secondary" onClick={() => setDate(addDays(date, -7))}>Önceki hafta</button>
        <button className="button secondary" onClick={() => setDate(studioDate())}>Bu hafta</button>
        <button className="button secondary" onClick={() => setDate(addDays(date, 7))}>Sonraki hafta</button>
      </PageHeading>
      <Resource resource={program}>
        {(data) => {
          const weakest = [...data.regions].sort((a, b) => a.points - b.points)[0];
          return (
            <section className="panel map-panel">
              <BodyFigure regions={data.regions} />
              <div>
                <h2>{dateLabel(data.start)} – {dateLabel(data.end)}</h2>
                <BalanceScore value={data.balance} />
                {data.balance === 0
                  ? <p className="muted">Bu hafta etkisi girilmiş ders yok.</p>
                  : <p className="selection-summary">En az çalışan bölge: <strong>{weakest.name}</strong>. Bu bölgeyi çalıştıran bir <a href="#sessions/new"><u>oturum ekleyin</u></a>.</p>}
                <RegionBars regions={data.regions} />
              </div>
            </section>
          );
        }}
      </Resource>
      <section className="panel">
        <div className="panel-heading"><div><h2>Üye dengeleri</h2><p className="muted">Son 30 gün. İlgilenilmesi gereken üyeler üstte.</p></div></div>
        <Resource resource={balances} empty="Henüz üye yok.">{(data) => <BalanceTable balances={data} />}</Resource>
      </section>
    </>
  );
}
