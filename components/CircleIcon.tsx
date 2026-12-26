import { Atom, BookOpen, Camera, Code2, Dumbbell, Hexagon, Mountain, Music, Palette, Soup } from 'lucide-react';

const ICONS: Record<string, typeof Camera> = { General: Hexagon, Photography: Camera, Tech: Code2, Art: Palette, Music, Outdoors: Mountain, Science: Atom, Books: BookOpen, Sport: Dumbbell, Food: Soup };
const COLORS: Record<string, string> = { General: 'bg-indigo-600 text-white', Photography: 'bg-slate-700 text-white', Tech: 'bg-sky-700 text-white', Art: 'bg-rose-700 text-white', Music: 'bg-indigo-200 text-indigo-900', Outdoors: 'bg-emerald-700 text-white', Science: 'bg-indigo-800 text-white', Books: 'bg-orange-200 text-orange-900', Sport: 'bg-honey-300 text-honey-900', Food: 'bg-red-700 text-white' };
const SIZES = { sm: ['h-9 w-9', 17], md: ['h-14 w-14', 24], lg: ['h-24 w-24', 40] } as const;
export const CircleIcon = ({ name, size = 'md' }: { name: string; size?: keyof typeof SIZES }) => { const Icon = ICONS[name] ?? Hexagon, [box, px] = SIZES[size]; return <span aria-hidden="true" className={`hex flex shrink-0 items-center justify-center ${box} ${COLORS[name] ?? COLORS.General}`}><Icon size={px} /></span>; };
