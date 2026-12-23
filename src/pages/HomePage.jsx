// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { dateLabel, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { getMemberBalances, getProgramMap } from '../services/bodyMap.service.js';
import { Resource } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import BalanceTable from '../components/BalanceTable.jsx';
import BodyFigure from '../components/BodyFigure.jsx';
import Icon from '../components/Icon.jsx';

const loadThisWeek = (options) => getProgramMap(studioDate(), options);

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return <>
    <div className="schedule-controls">
      <label className="field">
        <span>Salona göre filtrele</span>
        <select value={room} onChange={(event) => onRoomChange(event.target.value)}>
          <option value="">Tüm salonlar</option>
          {rooms.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <p className="schedule-count" aria-live="polite">
        {room ? `${visible.length} / ${sessions.length} oturum` : `${sessions.length} oturum`}
      </p>
    </div>
    <ScheduleTable sessions={visible} />
  </>;
}

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(getTodaySessions);
  const program = useResource(loadThisWeek);
  const balances = useResource(getMemberBalances);

  return <>
    <section className="studio-welcome" aria-labelledby="home-title">
      <div className="studio-welcome-copy">
        <p className="studio-kicker"><span /> {dateLabel(studioDate())}</p>
        <h1 id="home-title">Her kasın hakkını ver</h1>
        <p>Denge, üyelerin geldiği derslerden kas haritası çıkarır ve eksik kalan bölgeye göre ders önerir.</p>
        <div className="studio-actions">
          <a className="button studio-action-solid" href="#body-map"><Icon name="body" size={18} /> Üye haritaları</a>
          <a className="button studio-action-outline" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
        </div>
      </div>
      <div className="hero-figure">
        <Resource resource={program}>{(data) => <BodyFigure regions={data.regions} legend={false} />}</Resource>
        <p>Bu haftanın programı neyi çalıştırıyor?</p>
      </div>
    </section>

    <section aria-label="Stüdyo özeti" className="studio-overview">
      <Resource resource={summary}>{(data) => <div className="stats-grid">
        <StatCard label="Salon" value={data.rooms} icon="rooms" tone="purple" href="#rooms" />
        <StatCard label="Üye" value={data.members} icon="members" tone="blue" href="#members" />
        <StatCard label="Eğitmen" value={data.trainers} icon="trainers" tone="green" href="#trainers" />
      </div>}</Resource>
    </section>

    <section className="panel schedule-panel" aria-labelledby="today-title">
      <div className="panel-heading">
        <div><span className="eyebrow">DERS PROGRAMI</span><h2 id="today-title">Bugünkü oturumlar</h2></div>
        <div className="schedule-actions">
          <button className="icon-button schedule-refresh" type="button" aria-label="Genel bakışı yenile" title="Genel bakışı yenile" onClick={() => { summary.reload(); sessions.reload(); }}><Icon name="refresh" size={19} /></button>
          <a className="button secondary" href="#sessions">Tüm program <Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <Resource resource={sessions} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
        {(data) => <TodaySchedule sessions={data} selectedRoom={selectedRoom} onRoomChange={setSelectedRoom} />}
      </Resource>
      <div className="panel-footnote">Saatler Türkiye saatine göre gösterilir.<span className="mobile-table-note"> Tabloyu yana kaydırabilirsiniz.</span></div>
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div><h2>İlgi bekleyen üyeler</h2><p className="muted">Son 30 günde denge puanı en düşük 5 üye.</p></div>
        <a className="button secondary" href="#program-map">Tümü <Icon name="arrow" size={16} /></a>
      </div>
      <Resource resource={balances} empty="Henüz üye yok.">{(data) => <BalanceTable balances={data.slice(0, 5)} />}</Resource>
    </section>
  </>;
}
