// Ders türünün hangi kası ne kadar çalıştırdığını figüre tıklayarak ayarlar.
import { useCallback, useState } from 'react';
import { getLessonEffects, getRegions, updateLessonEffects } from '../services/bodyMap.service.js';
import { getLessonTypes } from '../services/catalog.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import BodyFigure from '../components/BodyFigure.jsx';

const levelNames = ['Yok', 'Hafif', 'Orta', 'Yoğun'];

function EffectEditor({ lesson, regions, effects }) {
  // levels: { bölgeNo: 0-3 }
  const [levels, setLevels] = useState(() => Object.fromEntries(effects.map((effect) => [effect.regionId, effect.intensity])));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  function setLevel(regionId, level) {
    setLevels({ ...levels, [regionId]: level });
    setNotice('');
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = regions
        .filter((region) => levels[region.id])
        .map((region) => ({ regionId: region.id, intensity: levels[region.id] }));
      await updateLessonEffects(lesson.id, body);
      setNotice(`${lesson.name} etkileri kaydedildi. Bütün üye haritaları buna göre hesaplanır.`);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel map-panel">
      <BodyFigure
        regions={regions.map((region) => ({ ...region, level: levels[region.id] || 0 }))}
        onSelect={(region) => setLevel(region.id, (region.level + 1) % 4)}
      />
      <div>
        <h2>{lesson.name}</h2>
        <p className="muted">Figürde kasa tıkladıkça yoğunluk artar. Listeden de seçebilirsiniz.</p>
        <div className="effect-list">
          {regions.map((region) => (
            <label key={region.id} className="field">
              <span>{region.name}</span>
              <select value={levels[region.id] || 0} onChange={(e) => setLevel(region.id, Number(e.target.value))}>
                {levelNames.map((name, level) => <option key={name} value={level}>{name}</option>)}
              </select>
            </label>
          ))}
        </div>
        {notice && <p className="success" role="status">{notice}</p>}
        <ErrorMessage error={error} />
        <div className="form-actions">
          <button className="button primary" disabled={busy} onClick={save}>{busy ? 'Kaydediliyor…' : 'Etkileri kaydet'}</button>
        </div>
      </div>
    </section>
  );
}

function LessonEffects({ lesson, regions }) {
  const load = useCallback((options) => getLessonEffects(lesson.id, options), [lesson.id]);
  const effects = useResource(load);
  // Boş liste burada hata değil, "henüz etki girilmedi" demektir. Bu yüzden Resource'a { list } verilir.
  const resource = { ...effects, data: effects.data && { list: effects.data } };
  return <Resource resource={resource}>{(data) => <EffectEditor lesson={lesson} regions={regions} effects={data.list} />}</Resource>;
}

export default function LessonEffectsPage({ lessonTypeId }) {
  const lessons = useResource(getLessonTypes);
  const regions = useResource(getRegions);
  return (
    <>
      <PageHeading title="Ders Etkileri" description="Her ders türünün çalıştırdığı kasları belirleyin." />
      <Resource resource={lessons} empty="Önce Ders Türleri sayfasından ders ekleyin.">
        {(items) => {
          const selected = items.find((lesson) => lesson.id === Number(lessonTypeId)) || items[0];
          return (
            <>
              <nav className="lesson-tabs" aria-label="Ders türü seçimi">
                {items.map((lesson) => (
                  <a key={lesson.id} href={`#lesson-effects/${lesson.id}`} aria-current={lesson.id === selected.id ? 'page' : undefined}>
                    {lesson.name}
                  </a>
                ))}
              </nav>
              <Resource resource={regions}>
                {(data) => <LessonEffects key={selected.id} lesson={selected} regions={data} />}
              </Resource>
            </>
          );
        }}
      </Resource>
    </>
  );
}
