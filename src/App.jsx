// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { navigation } from './components/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import MemberRecordsPage from './pages/MemberRecordsPage.jsx';
import SessionMembersPage from './pages/SessionMembersPage.jsx';
import WeeklyCalendarPage from './pages/WeeklyCalendarPage.jsx';
import DueListPage from './pages/DueListPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import BodyMapPage from './pages/BodyMapPage.jsx';
import LessonEffectsPage from './pages/LessonEffectsPage.jsx';
import ProgramMapPage from './pages/ProgramMapPage.jsx';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'home');
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || 'home'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  // Örnek: #dues/3 → page = 'dues', param = '3' (üye no). #session-members/5 → param = '5' (oturum no).
  const [page, param] = route.split('/');
  useEffect(() => { document.title = `${navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı'} · Denge`; }, [page]);
  let content;
  if (page === 'home') content = <HomePage/>;
  else if (['rooms', 'trainers', 'lessons'].includes(page)) content = <CatalogPage key={page} kind={page}/>;
  else if (page === 'sessions') content = <SessionsPage key={route} startCreating={param === 'new'}/>;
  else if (page === 'members') content = <MembersPage key={route} startCreating={param === 'new'}/>;
  else if (page === 'session-members') content = <SessionMembersPage key={param} sessionId={param}/>;
  else if (page === 'body-map') content = <BodyMapPage memberId={param}/>;
  else if (page === 'lesson-effects') content = <LessonEffectsPage lessonTypeId={param}/>;
  else if (page === 'program-map') content = <ProgramMapPage/>;
  else if (page === 'calendar') content = <WeeklyCalendarPage/>;
  else if (page === 'due-list') content = <DueListPage/>;
  else if (page === 'reports') content = <ReportsPage/>;
  else if (['registrations', 'dues'].includes(page)) content = <MemberRecordsPage key={page} kind={page} memberId={param}/>;
  else content = <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  return <DashboardLayout page={page}>{content}</DashboardLayout>;
}
