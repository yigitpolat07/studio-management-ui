// Sol menü bağlantılarını gruplar ve açık sayfayı işaretler.
import Icon from './Icon.jsx';

const groups = [
  { label: 'Vücut haritası', links: [
    ['body-map', 'Üye Haritası', 'body'], ['program-map', 'Program Dengesi', 'report'], ['lesson-effects', 'Ders Etkileri', 'lessons'],
  ] },
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'], ['calendar', 'Haftalık Takvim', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['due-list', 'Aidat Takibi', 'dues'], ['dues', 'Üye Aidatı', 'dues'],
    ['reports', 'Raporlar', 'report'],
  ] },
  { label: 'Stüdyo ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

// Katılımcılar sayfası menüde yoktur ama başlığı buradan okunur.
export const navigation = [...groups.flatMap((group) => group.links), ['session-members', 'Oturum Katılımcıları']];

export default function Sidebar({ page, onNavigate, open }) {
  return <aside id="main-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
    <a className="brand" href="#home" onClick={onNavigate}>
      <span className="brand-mark"><Icon name="body" size={25} /></span>
      <span>Denge<span className="brand-caption">VÜCUT HARİTASI</span></span>
    </a>
    <nav aria-label="Ana menü">
      {groups.map(({ label, links }) => <div className="nav-group" key={label}>
        <p className="nav-label">{label}</p>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
          <Icon name={icon} />{linkLabel}
        </a>)}
      </div>)}
    </nav>
    <div className="sidebar-bottom"><Icon name="studio" size={19} /><span>Stüdyo yönetim paneli</span></div>
  </aside>;
}
