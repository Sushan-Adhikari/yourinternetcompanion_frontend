import React, { useState } from 'react';
import { Modal } from './Modal';
import { Coins, Check, CreditCard } from 'lucide-react';
import { Button } from './Button';

interface CoinStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (amount: number, cost: number) => void;
  currentBalance: number;
}

export const CoinStoreModal: React.FC<CoinStoreModalProps> = ({ isOpen, onClose, onPurchase, currentBalance }) => {
  const [loading, setLoading] = useState<string | null>(null);

  const packages = [
      { id: 'pack_1', coins: 100, cost: 0.99, popular: false },
      { id: 'pack_2', coins: 550, cost: 4.99, popular: true },
      { id: 'pack_3', coins: 1200, cost: 9.99, popular: false },
      { id: 'pack_4', coins: 3000, cost: 24.99, popular: false },
  ];

  const handleBuy = (pack: typeof packages[0]) => {
      setLoading(pack.id);
      setTimeout(() => {
          onPurchase(pack.coins, pack.cost);
          setLoading(null);
          onClose();
      }, 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Coin Store">
        <div className="text-center mb-6">
            <p className="text-slate-500 dark:text-slate-400 mb-2">Current Balance</p>
            <div className="flex items-center justify-center gap-2 text-3xl font-bold text-amber-500">
                <Coins size={32} fill="currentColor" /> {currentBalance.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400 mt-2">Use coins to boost posts, tip creators, and unlock premium features.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
            {packages.map(pack => (
                <div 
                    key={pack.id} 
                    className={`relative border rounded-2xl p-4 flex flex-col items-center cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg ${pack.popular ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`}
                    onClick={() => handleBuy(pack)}
                >
                    {pack.popular && (
                        <div className="absolute -top-3 bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Best Value
                        </div>
                    )}
                    <Coins className="text-amber-500 mb-2" size={32} />
                    <h4 className="font-bold text-lg text-slate-900 dark:text-white">{pack.coins} Coins</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">${pack.cost}</p>
                    <Button 
                        size="sm" 
                        variant={pack.popular ? 'primary' : 'outline'} 
                        className="w-full"
                        isLoading={loading === pack.id}
                        icon={loading !== pack.id ? <CreditCard size={14} /> : undefined}
                    >
                        {loading === pack.id ? 'Processing' : 'Buy Now'}
                    </Button>
                </div>
            ))}
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-6">
            Secure payments processed by Stripe. Terms and conditions apply.
        </p>
    </Modal>
  );
};