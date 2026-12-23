// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom,
  getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import Icon from '../components/Icon.jsx';

// Sayfa türüne göre başlık ve kullanılacak servis fonksiyonları seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    itemName: 'Salon',
    load: getRooms,
    create: createRoom,
    update: updateRoom,
    remove: deleteRoom,
    description: 'Spor salonunuzdaki antrenman alanları.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    itemName: 'Eğitmen',
    load: getTrainers,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    itemName: 'Ders türü',
    load: getLessonTypes,
    create: createLessonType,
    update: updateLessonType,
    remove: deleteLessonType,
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
  },
};
function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}
export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  // null: form kapalı, {}: yeni kayıt, { id, name }: düzenlenen kayıt.
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);
  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => { setEditing({}); setNotice(''); }}>
          <Icon name="plus" size={18} />
          Yeni {config.itemName.toLocaleLowerCase('tr-TR')}
        </button>
      </PageHeading>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      {editing && (
        <section className="panel form-panel">
          <h2>{config.itemName} {editing.id ? 'düzenle' : 'ekle'}</h2>
          <EditForm
            key={editing.id || 'new'}
            initial={{ name: editing.name || '' }}
            fields={[{ ...nameField, label: `${config.itemName} adı` }]}
            label="Kaydet"
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              const saved = await (editing.id ? config.update(editing.id, values.name) : config.create(values.name));
              setEditing(null);
              setSelected(null);
              setError(null);
              setNotice(`${saved.name} kaydedildi.`);
              items.reload();
            }}
          />
        </section>
      )}
      <Resource resource={items}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon">
                  <Icon name={config.icon} size={25} />
                </span>
                <h2>{item.name}</h2>
                {kind === 'trainers' && (
                  <button
                    className="button secondary"
                    onClick={() => setSelected(item)}
                    aria-pressed={selected?.id === item.id}
                  >
                    {selected?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                  </button>
                )}
                <div className="row-actions">
                  <button
                    className="text-button"
                    aria-label={`${item.name} kaydını düzenle`}
                    onClick={() => {
                      setEditing(item);
                      setNotice('');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Düzenle
                  </button>
                  <DeleteButton
                    ariaLabel={`${item.name} kaydını sil`}
                    question={`${item.name} silinsin mi?`}
                    onError={setError}
                    onDelete={async () => {
                      setNotice('');
                      await config.remove(item.id);
                      if (editing?.id === item.id) setEditing(null);
                      if (selected?.id === item.id) setSelected(null);
                      setNotice(`${item.name} silindi.`);
                      items.reload();
                    }}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
    </>
  );
}
