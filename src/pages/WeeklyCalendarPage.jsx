// Bir haftanın oturumlarını pazartesiden pazara yedi sütunda gösterir.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, studioDate } from '../api.js';
import { getWeeklySessions } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';

const dayNames = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

export default function WeeklyCalendarPage() {
  const [date, setDate] = useState(studioDate());
  const loadWeek = useCallback((options) => getWeeklySessions(date, options), [date]);
  const week = useResource(loadWeek);

  return (
    <>
      <PageHeading title="Haftalık Takvim" description="Haftanın bütün oturumlarını tek ekranda görün.">
        <button className="button secondary" onClick={() => setDate(addDays(date, -7))}>Önceki hafta</button>
        <button className="button secondary" onClick={() => setDate(studioDate())}>Bu hafta</button>
        <button className="button secondary" onClick={() => setDate(addDays(date, 7))}>Sonraki hafta</button>
      </PageHeading>
      <Resource resource={week}>
        {(data) => (
          <div className="week-grid">
            {dayNames.map((dayName, index) => {
              const day = addDays(data.weekStart, index);
              const sessions = data.sessions.filter((session) => session.date === day);
              return (
                <section key={day} className={`panel week-day ${day === studioDate() ? 'today' : ''}`}>
                  <h2>{dayName}</h2>
                  <p className="muted">{dateLabel(day)}</p>
                  {sessions.length === 0 && <p className="muted">Oturum yok</p>}
                  {sessions.map((session) => (
                    <a key={session.id} className="week-session" href={`#session-members/${session.id}`}>
                      <strong>{session.time} · {session.lesson}</strong>
                      <span>{session.room} · {session.trainer}</span>
                    </a>
                  ))}
                </section>
              );
            })}
          </div>
        )}
      </Resource>
    </>
  );
}
