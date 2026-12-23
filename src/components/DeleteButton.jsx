// Onay sorar, silme isteğini çalıştırır, hata olursa sayfaya bildirir. Bütün sayfalar bunu kullanır.
import { useState } from 'react';

export default function DeleteButton({ question, onDelete, onError, label = 'Sil', ariaLabel }) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!window.confirm(question)) return;
    setBusy(true);
    onError(null);
    try {
      await onDelete();
    } catch (error) {
      onError(error);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="text-button danger" disabled={busy} onClick={handleClick} aria-label={ariaLabel}>
      {busy ? 'Siliniyor…' : label}
    </button>
  );
}
