// Bir oturumun katılımcılarını yönetir. sessionId adresten gelir: #session-members/5 → App.jsx → bu sayfa.
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getMembers } from '../services/member.service.js';
import {
  addSessionMember, deleteSessionMember, getSessionById, getSessionMembers, updateAttendance,
} from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm from '../components/EditForm.jsx';
import DeleteButton from '../components/DeleteButton.jsx';

export default function SessionMembersPage({ sessionId }) {
  const loadSession = useCallback((options) => getSessionById(sessionId, options), [sessionId]);
  const loadParticipants = useCallback((options) => getSessionMembers(sessionId, options), [sessionId]);
  const session = useResource(loadSession);
  const participants = useResource(loadParticipants);
  const members = useResource(getMembers);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  async function changeAttendance(member) {
    setError(null);
    setNotice('');
    try {
      await updateAttendance(sessionId, member.id, !member.attended);
      setNotice(`${member.name}: ${member.attended ? 'gelmedi' : 'geldi'} olarak işaretlendi. Vücut haritası güncellendi.`);
      participants.reload();
    } catch (failure) {
      setError(failure);
    }
  }

  return (
    <>
      <PageHeading title="Oturum Katılımcıları" description="Üyeyi oturuma kaydedin, yoklama alın veya yanlış kaydı kaldırın.">
        <a className="button secondary" href="#sessions">Ders programına dön</a>
      </PageHeading>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      <Resource resource={session}>
        {(data) => (
          <>
            <section className="panel form-panel">
              <h2>{data.lesson} · {data.time}</h2>
              <p className="muted">{dateLabel(data.date)} · {data.room} · {data.trainer}</p>
              <Resource resource={members} empty="Önce Üyeler sayfasından üye ekleyin.">
                {(items) => (
                  <EditForm
                    initial={{ memberId: '' }}
                    fields={[
                      {
                        name: 'memberId',
                        label: 'Eklenecek üye',
                        type: 'select',
                        required: true,
                        options: items.map((member) => ({ id: member.id, name: `${member.name} · #${member.id}` })),
                      },
                    ]}
                    label="Oturuma ekle"
                    onSave={async (values) => {
                      setNotice('');
                      setError(null);
                      await addSessionMember(sessionId, values.memberId);
                      participants.reload();
                    }}
                  />
                )}
              </Resource>
            </section>
            <section className="panel">
              <div className="panel-heading"><h2>Katılımcılar</h2></div>
              <Resource resource={participants} empty="Bu oturuma henüz üye eklenmedi.">
                {(list) => (
                  <div className="table-scroll" role="region" aria-label="Katılımcı listesi" tabIndex="0">
                    <table>
                      <thead><tr><th>Üye</th><th>Üye no</th><th>Yoklama</th><th>İşlemler</th></tr></thead>
                      <tbody>
                        {list.map((member) => (
                          <tr key={member.id}>
                            <td className="lesson-name">{member.name}</td>
                            <td>#{member.id}</td>
                            <td>
                              <span className={`badge ${member.attended ? 'paid' : 'unrecorded'}`}>
                                {member.attended ? 'Geldi' : 'İşaretlenmedi'}
                              </span>
                            </td>
                            <td>
                              <div className="row-actions">
                              <button className="text-button" onClick={() => changeAttendance(member)}>
                                {member.attended ? 'Gelmedi yap' : 'Geldi yap'}
                              </button>
                              <a className="text-button" href={`#body-map/${member.id}`}>Harita</a>
                              <DeleteButton
                                label="Kaydı kaldır"
                                question={`${member.name} (#${member.id}) bu oturumdan çıkarılsın mı? Üye ve oturum silinmez.`}
                                onError={setError}
                                onDelete={async () => {
                                  setNotice('');
                                  await deleteSessionMember(sessionId, member.id);
                                  setNotice('Kayıt kaldırıldı. Üye ve oturum duruyor.');
                                  participants.reload();
                                }}
                              />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Resource>
            </section>
          </>
        )}
      </Resource>
    </>
  );
}
