// Üyenin kas haritası, ders önerileri, hedef bölgeleri ve ders geçmişi.
// memberId adresten gelir: #body-map/3 → App.jsx → bu sayfa.
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getMemberMap, getRecommendations, updateMemberRegions } from '../services/bodyMap.service.js';
import { getMembers } from '../services/member.service.js';
import { addSessionMember } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import BalanceScore from '../components/BalanceScore.jsx';
import BodyFigure from '../components/BodyFigure.jsx';
import RegionBars from '../components/RegionBars.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';

function Recommendations({ memberId }) {
  const load = useCallback((options) => getRecommendations(memberId, options), [memberId]);
  const recommendations = useResource(load);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  async function join(session) {
    setError(null);
    setNotice('');
    try {
      await addSessionMember(session.id, memberId);
      setNotice(`${session.lesson} oturumuna kaydedildi.`);
      recommendations.reload();
    } catch (failure) {
      setError(failure);
    }
  }

  return (
    <section className="panel form-panel no-print">
      <h2>Sıradaki en uygun dersler</h2>
      <p className="muted">Az çalışan ve hedeflenen bölgelere göre, önümüzdeki 14 günden seçilir.</p>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      <Resource resource={recommendations} empty="Uygun oturum yok. Programa yeni oturum ekleyin veya Ders Etkileri sayfasını doldurun.">
        {(list) => (
          <ol className="recommendations">
            {list.map(({ session, reason, warning }) => (
              <li key={session.id}>
                <div>
                  <strong>{session.lesson}</strong>
                  <span className="muted">{dateLabel(session.date)} · {session.time} · {session.room} · {session.trainer}</span>
                  <p>{reason}</p>
                  {warning && <p className="care-text">{warning}</p>}
                </div>
                <button className="button secondary" onClick={() => join(session)}>Oturuma kaydet</button>
              </li>
            ))}
          </ol>
        )}
      </Resource>
    </section>
  );
}

// Figüre her tıklamada bölge sırayla değişir: boş → hedef → dikkat → boş.
function RegionChoices({ map, onSaved }) {
  const [marks, setMarks] = useState(() => ({
    ...Object.fromEntries(map.focusRegionIds.map((id) => [id, 'focus'])),
    ...Object.fromEntries(map.careRegionIds.map((id) => [id, 'care'])),
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const next = { undefined: 'focus', focus: 'care', care: undefined };
  const idsOf = (kind) => map.current.regions.filter((region) => marks[region.id] === kind).map((region) => region.id);
  const namesOf = (kind) => map.current.regions.filter((region) => marks[region.id] === kind).map((region) => region.name).join(', ') || 'yok';

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await updateMemberRegions(map.memberId, idsOf('focus'), idsOf('care'));
      onSaved();
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <section className="panel form-panel no-print">
      <h2>Hedef ve dikkat bölgeleri</h2>
      <p className="muted">Bölgeye tıkladıkça değişir: hedef, dikkat, boş. Tıbbi tavsiye değildir.</p>
      <BodyFigure
        regions={map.current.regions.map((region) => ({ ...region, level: 0 }))}
        marks={marks}
        legend={false}
        onSelect={(region) => setMarks({ ...marks, [region.id]: next[marks[region.id]] })}
      />
      <p><span className="mark-dot focus" /> Hedef: <strong>{namesOf('focus')}</strong></p>
      <p><span className="mark-dot care" /> Dikkat: <strong>{namesOf('care')}</strong></p>
      <ErrorMessage error={error} />
      <button className="button primary" disabled={busy} onClick={save}>{busy ? 'Kaydediliyor…' : 'Bölgeleri kaydet'}</button>
    </section>
  );
}

function MemberMap({ memberId }) {
  const [days, setDays] = useState(30);
  const [notice, setNotice] = useState('');
  // Bölgeler kaydedilince öneriler de yeniden istensin diye değişir.
  const [revision, setRevision] = useState(0);
  const load = useCallback((options) => getMemberMap(memberId, days, options), [memberId, days]);
  const map = useResource(load);

  return (
    <Resource resource={map}>
      {(data) => (
        <>
          {notice && <p className="success no-print" role="status">{notice}</p>}
          <section className="panel map-panel">
            <BodyFigure regions={data.current.regions} />
            <div>
              <h2>{data.memberName}</h2>
              <div className="day-buttons no-print" role="group" aria-label="Dönem">
                {[7, 30, 90].map((value) => (
                  <button key={value} className="button secondary" aria-pressed={days === value} onClick={() => setDays(value)}>
                    {value} gün
                  </button>
                ))}
              </div>
              <BalanceScore value={data.current.balance} previous={data.previousBalance} />
              <p className="muted">
                {dateLabel(data.current.start)} – {dateLabel(data.current.end)} · {data.attendedCount} derse geldi
              </p>
              <RegionBars regions={data.current.regions} />
            </div>
          </section>
          <div className="dues-grid">
            <Recommendations key={revision} memberId={memberId} />
            <RegionChoices
              map={data}
              onSaved={() => {
                setNotice('Bölgeler kaydedildi, öneriler yenilendi.');
                setRevision((value) => value + 1);
                map.reload();
              }}
            />
          </div>
          <section className="panel">
            <div className="panel-heading"><h2>Geldiği dersler</h2></div>
            {data.history.length
              ? <ScheduleTable sessions={data.history} showDate />
              : <div className="feedback empty">Bu dönemde yoklaması alınmış ders yok.</div>}
          </section>
        </>
      )}
    </Resource>
  );
}

export default function BodyMapPage({ memberId }) {
  const members = useResource(getMembers);
  return (
    <>
      <PageHeading title="Üye Haritası" description="Üyenin geldiği derslerin hangi kasları çalıştırdığını görün.">
        <button className="button secondary no-print" onClick={() => window.print()}>Vücut karnesini yazdır / PDF</button>
      </PageHeading>
      <Resource resource={members} empty="Önce Üyeler sayfasından üye ekleyin.">
        {(items) => {
          const selected = memberId ? items.find((member) => member.id === Number(memberId)) : items[0];
          return (
            <>
              <section className="panel filter-panel no-print">
                <label className="field member-picker">
                  <span>Üye</span>
                  <select value={selected?.id || ''} onChange={(e) => { window.location.hash = `body-map/${e.target.value}`; }}>
                    <option value="" disabled>Üye seçin</option>
                    {items.map((member) => <option key={member.id} value={member.id}>{member.name} · #{member.id}</option>)}
                  </select>
                </label>
              </section>
              {selected
                ? <MemberMap key={selected.id} memberId={selected.id} />
                : <div className="feedback empty">İstenen üye bulunamadı. Listeden bir üye seçin.</div>}
            </>
          );
        }}
      </Resource>
    </>
  );
}
