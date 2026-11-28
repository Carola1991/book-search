/* Phrases shown in the picture frames on the wall */
/* In the web page, clicking a frame also lets you type your own phrase for the language currently selected (it is remembered in the browser) */
export const QUOTES = {
  q1: { author: 'Marcel Proust', en: 'Every reader, when reading, reads their own self.', it: 'Ogni lettore, quando legge, legge se stesso.', fr: 'Chaque lecteur, quand il lit, est le lecteur de soi-même.', de: 'Jeder Leser liest, wenn er liest, sich selbst.', es: 'Todo lector, cuando lee, se lee a sí mismo.' },
  q2: { author: 'J.K. Rowling', en: 'If you don’t like reading, you haven’t found the right book yet.', it: 'Se non ti piace leggere, non hai ancora trovato il libro giusto.', fr: 'Si tu n’aimes pas lire, tu n’as pas encore trouvé le bon livre.', de: 'Wenn du nicht gern liest, hast du das richtige Buch noch nicht gefunden.', es: 'Si no te gusta leer, aún no has encontrado el libro adecuado.' },
  q3: { author: 'Italo Calvino', en: 'Reading is going toward something that is about to be, and no one yet knows what it will be.', it: 'Leggere è andare incontro a qualcosa che sta per essere e ancora nessuno sa cosa sarà.', fr: 'Lire, c’est aller à la rencontre de quelque chose qui est sur le point d’être, et dont personne ne sait encore ce que ce sera.', de: 'Lesen heißt, etwas entgegenzugehen, das im Begriff ist zu sein, und von dem noch niemand weiß, was es sein wird.', es: 'Leer es ir al encuentro de algo que está a punto de ser y que aún nadie sabe qué será.' },
  q4: { author: 'Stephen King', en: 'Books are a uniquely portable magic.', it: 'I libri sono una magia portatile unica.', fr: 'Les livres sont une magie portative unique.', de: 'Bücher sind eine einzigartige tragbare Magie.', es: 'Los libros son una magia portátil única.' },
}; 

const STORE = 'reading-study-quotes';

/* Text of a frame in a language: custom phrase, else the translation, else English */
export const quoteText = (id, lang, custom = {}) => custom[`${id}:${lang}`] || QUOTES[id]?.[lang] || QUOTES[id]?.en || '';

/* Author shown under the phrase; hidden when the phrase was typed by the user */
export const quoteAuthor = (id, lang, custom = {}) => (custom[`${id}:${lang}`] ? '' : QUOTES[id]?.author ?? '');

/* Font size (px) that lets text fit a w x h box */
export const quoteFontSize = (text, w, h) => {
  const n = Math.max(1, [...String(text)].length);
  return Math.round(Math.min(28, Math.max(9, Math.sqrt((w * h) / (n * 0.62 * 1.4)))));
};

export const loadCustom = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
export const saveCustom = (custom) => { try { localStorage.setItem(STORE, JSON.stringify(custom)); } catch { /* storage unavailable */ } };
