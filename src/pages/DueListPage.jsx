// Seçilen ayda bütün üyelerin aidatlarını listeler; ekleme, durum değiştirme ve silme yapar.
import { useCallback, useState } from 'react';
import { studioDate } from '../api.js';
import { createDue, deleteDue, getDues } from '../services/due.service.js';
import { getMembers, updateMemberDue } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import DueTable from '../components/DueTable.jsx';
import Icon from '../components/Icon.jsx';

function NewDue({ period, onSaved, onCancel }) {
  const members = useResource(getMembers);
  return (
    <section className="panel form-panel">
      <h2>Yeni aidat</h2>
      <Resource resource={members} empty="Aidat eklemek için önce üye ekleyin.">
        {(items) => (
          <EditForm
            initial={{ memberId: '', period, amount: '', isPaid: false }}
            fields={[
              {
                name: 'memberId',
                label: 'Üye',
                type: 'select',
                required: true,
                options: items.map((member) => ({ id: member.id, name: `${member.name} · #${member.id}` })),
              },
              { name: 'period', label: 'Dönem', type: 'month', required: true, placeholder: 'yyyy-aa', pattern: '\\d{4}-\\d{2}' },
              amountField('amount', 'Tutar (₺)'),
              { name: 'isPaid', label: 'Ödendi', type: 'checkbox' },
            ]}
            label="Aidatı ekle"
            onCancel={onCancel}
            onSave={async (values) => onSaved(await createDue(values))}
          />
        )}
      </Resource>
    </section>
  );
}

export default function DueListPage() {
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const loadDues = useCallback((options) => getDues(period, options), [period]);
  const dues = useResource(loadDues);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  async function changeStatus(due) {
    setError(null);
    setNotice('');
    try {
      await updateMemberDue(due.memberId, due.period, { amount: due.amount, isPaid: !due.isPaid });
      setNotice(`${due.memberName}: ${due.isPaid ? 'bekliyor' : 'ödendi'} olarak işaretlendi.`);
      dues.reload();
    } catch (failure) {
      setError(failure);
    }
  }

  return (
    <>
      <PageHeading title="Aidat Takibi" description="Seçilen ayın aidatlarını ekleyin, ödeme durumunu değiştirin.">
        <button className="button secondary" onClick={dues.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => { setAdding(true); setNotice(''); }}>
          <Icon name="plus" size={18} />
          Yeni aidat
        </button>
      </PageHeading>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      {adding && (
        <NewDue
          key={period}
          period={period}
          onCancel={() => setAdding(false)}
          onSaved={(saved) => {
            setAdding(false);
            setNotice('Aidat kaydedildi.');
            setPeriod(saved.period);
            dues.reload();
          }}
        />
      )}
      <section className="panel filter-panel">
        <label className="field">
          <span>Dönem</span>
          <input
            type="month"
            value={period}
            // Alan temizlenirse geçersiz istek göndermemek için eski dönem korunur.
            onChange={(e) => e.target.value && setPeriod(e.target.value)}
          />
        </label>
      </section>
      <section className="panel">
        <div className="panel-heading"><h2>{period} aidatları</h2></div>
        <Resource resource={dues} empty="Bu dönemde aidat kaydı yok. Yeni aidat butonuyla ekleyebilirsiniz.">
          {(data) => (
            <DueTable
              dues={data}
              renderActions={(due) => (
                <>
                  <button className="text-button" onClick={() => changeStatus(due)}>
                    {due.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}
                  </button>
                  <a className="text-button" href={`#dues/${due.memberId}`}>Düzenle</a>
                  <DeleteButton
                    question={`${due.memberName} üyesinin ${due.period} aidat kaydı silinsin mi?`}
                    onError={setError}
                    onDelete={async () => {
                      setNotice('');
                      await deleteDue(due.memberId, due.period);
                      setNotice('Aidat kaydı silindi.');
                      dues.reload();
                    }}
                  />
                </>
              )}
            />
          )}
        </Resource>
      </section>
    </>
  );
}
