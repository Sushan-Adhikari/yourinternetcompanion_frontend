import { useLayoutEffect, useRef, useState } from 'react';
import type { Interest } from '../types';

/** Hobbies as cells of a honeycomb. Rows take turns being one cell shorter, so the cells fit together. Only full rows are shown. */
export const Honeycomb = ({ hobbies, picked, onToggle }: { hobbies: Interest[]; picked: number[]; onToggle: (hobby: number) => void }) => {
  const ref = useRef<HTMLDivElement>(null), [wide, setWide] = useState(600);
  useLayoutEffect(() => { const o = new ResizeObserver(e => setWide(e[0].contentRect.width)); o.observe(ref.current!); return () => o.disconnect(); }, []);
  const across = wide >= 540 ? 6 : wide >= 420 ? 5 : 4, cell = Math.min(116, wide / across), rows: Interest[][] = [];
  for (let i = 0; i < hobbies.length && !(across === 4 && rows.length === 4);) { const n = rows.length % 2 ? across - 1 : across; if (hobbies.length - i < n) break; rows.push(hobbies.slice(i, i + n)); i += n; }
  return (
    <div ref={ref} className="min-w-0 overflow-hidden" role="group" aria-label="Hobbies">
      <div className="mx-auto" style={{ width: cell * across }}>
        {rows.map((row, y) => (
          <div key={y} className="flex justify-center" style={{ marginTop: y ? cell * -0.289 : 0 }}>
            {row.map(h => {
              const on = picked.includes(h.hobby!);
              return (
                <button key={h.id} type="button" aria-pressed={on} onClick={() => onToggle(h.hobby!)} style={{ width: cell, height: cell * 1.155, fontSize: Math.max(10.5, cell * 0.118) }} className="group p-[3px] font-semibold leading-tight">
                  <span className={`hex flex h-full w-full items-center justify-center px-[13%] text-center transition-colors duration-200 ${on ? 'bg-honey-400 text-honey-900' : 'bg-indigo-100 text-indigo-900 group-hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-100 dark:group-hover:bg-indigo-800'}`}>{h.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
