import type { Language } from '../types';

// The home page in six languages. The first five come from the 2025 version; Nepali is new.
interface Words { morning: string; afternoon: string; evening: string; subtitle: string; pulse: string; circles: string; upcoming: string; create: string; recent: string; popular: string; more: string }
const en: Words = { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', subtitle: 'Here is what is happening in your circles.', pulse: 'Community pulse', circles: 'Your circles', upcoming: 'Upcoming events', create: 'Share what’s on your mind…', recent: 'Recent', popular: 'Popular', more: 'Show older posts' };
const all: Record<Language, Words> = {
  'en-US': en, 'en-GB': en,
  es: { morning: 'Buenos días', afternoon: 'Buenas tardes', evening: 'Buenas noches', subtitle: 'Aquí está lo que pasa en tus círculos hoy.', pulse: 'Pulso de la comunidad', circles: 'Tus círculos', upcoming: 'Próximos eventos', create: 'Comparte lo que piensas…', recent: 'Reciente', popular: 'Popular', more: 'Ver publicaciones anteriores' },
  fr: { morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir', subtitle: 'Voici ce qui se passe dans vos cercles aujourd’hui.', pulse: 'Pouls de la communauté', circles: 'Vos cercles', upcoming: 'Événements à venir', create: 'Partagez ce que vous pensez…', recent: 'Récent', popular: 'Populaire', more: 'Voir les publications précédentes' },
  hi: { morning: 'सुप्रभात', afternoon: 'नमस्ते', evening: 'शुभ संध्या', subtitle: 'आज आपके मंडलों में क्या हो रहा है।', pulse: 'सामुदायिक हलचल', circles: 'आपके मंडल', upcoming: 'आगामी कार्यक्रम', create: 'अपने विचार साझा करें…', recent: 'हाल का', popular: 'लोकप्रिय', more: 'पुरानी पोस्ट देखें' },
  ne: { morning: 'शुभ प्रभात', afternoon: 'नमस्ते', evening: 'शुभ सन्ध्या', subtitle: 'आज तपाईंका समूहहरूमा के भइरहेको छ।', pulse: 'समुदायको हलचल', circles: 'तपाईंका समूहहरू', upcoming: 'आगामी कार्यक्रमहरू', create: 'आफ्ना विचार साझा गर्नुहोस्…', recent: 'भर्खरका', popular: 'लोकप्रिय', more: 'पुराना पोस्टहरू हेर्नुहोस्' },
};
export const LANGUAGES: [Language, string][] = [['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['es', 'Español'], ['fr', 'Français'], ['hi', 'हिन्दी'], ['ne', 'नेपाली']];
export const wordsFor = (l: Language) => all[l] ?? en;
