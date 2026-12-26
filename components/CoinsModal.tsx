import { Coins } from 'lucide-react';
import { useState } from 'react';
import { useApp, useTry } from '../lib/app';
import { api } from '../services/api';
import { Button } from './Button';
import { Modal } from './Modal';

export const CoinsModal = ({ onClose }: { onClose: () => void }) => {
  const { me, setMe } = useApp(), attempt = useTry(), [busy, setBusy] = useState(false);
  return (
    <Modal isOpen onClose={onClose} title="Your coins" size="sm">
      <p className="mb-5 flex items-center gap-3 text-4xl font-extrabold text-slate-900 dark:text-white"><Coins size={36} className="text-honey-400" />{me.coins}</p>
      <Button variant="honey" className="w-full" disabled={!me.coinsToday} isLoading={busy} onClick={async () => { setBusy(true); const m = await attempt(() => api.users.collectCoins(), '20 coins collected.'); if (m) setMe(m); setBusy(false); }}>{me.coinsToday ? 'Collect 20 coins for today' : 'Collected. Come back tomorrow.'}</Button>
      <ul className="mt-6 list-disc space-y-1.5 pl-5 text-sm">
        <li>Give 10, 50 or 100 coins to somebody whose post you liked.</li><li>Spend 50 to keep your post at the top of the feed for a day.</li><li>Coins cost nothing and cannot be bought or sold.</li>
      </ul>
    </Modal>
  );
};
