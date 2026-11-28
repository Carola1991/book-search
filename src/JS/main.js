import '../CSS/style.css';
import axios from 'axios';
import { OpenLibraryRepository } from './openLibraryRepository.js';
import { BookService } from './bookService.js';
import { buildScene } from './scene.js';
import { fitSpine, packRows, authorLabel, commonHeight } from './bookLayout.js';
import { t, setLanguage, getLanguage, applyTranslations } from './translations.js';
import { quoteText, quoteAuthor, quoteFontSize, loadCustom, saveCustom } from './quotes.js';
import { loadFavorites, saveFavorites, isFavorite, toggleFavorite } from './favorites.js';
import { skyAt } from './sky.js';

const $ = (id) => document.getElementById(id);
const service = new BookService(
  new OpenLibraryRepository(axios.create({ baseURL: 'https://openlibrary.org', timeout: 10000 }))
);

buildScene(document.querySelector('.room'));
const scene = $('scene');
let view = 'study', lastCategory = '', lastBooks = [], lastPage = 0, lastPages = 1, lastTotal = 0, lastSort = 'default', bookFrom = 'shelf';

/* Wall frames with translatable phrases */
let custom = loadCustom();
const renderQuotes = () => {
  document.querySelectorAll('.art').forEach((el) => {
    const id = el.dataset.quote, lang = getLanguage();
    const text = quoteText(id, lang, custom);
    const by = quoteAuthor(id, lang, custom);
    el.firstElementChild.textContent = text;
    el.lastElementChild.textContent = by ? `— ${by}` : '';
    el.style.fontSize = `${quoteFontSize(text, el.offsetWidth * 0.84, el.offsetHeight * (by ? 0.56 : 0.7))}px`;
    el.title = by ? `${text} — ${by}` : text;
  });
};
const syncUi = () => {
  applyTranslations();
  renderQuotes();
  syncSort();
  syncFav();
  renderFavorites();
};
document.querySelectorAll('.art').forEach((el) => el.addEventListener('click', () => {
  const key = `${el.dataset.quote}:${getLanguage()}`;
  const next = window.prompt(t('editQuote'), quoteText(el.dataset.quote, getLanguage(), custom));
  if (next === null) return;
  if (next.trim()) custom[key] = next.trim().slice(0, 140); else delete custom[key];
  saveCustom(custom);
  renderQuotes();
}));

/* Responsive: scale the whole room to the viewport */
const fitScene = () => {
  const w = window.innerWidth, h = window.innerHeight;
  const portrait = w < h * 0.9;
  const s = Math.max(0.3, Math.min(portrait ? w / 780 : Math.min(w / 1400, h / 820), 1.6));
  scene.style.setProperty('--s', s.toFixed(3));
  const extra = portrait ? 0 : Math.min(600, Math.max(0, w / 2 / s - 700)); // extra view width on wide screens
  scene.style.setProperty('--shift', `${Math.round(extra * 1.25)}px`);
  scene.style.setProperty('--tx', portrait ? `${Math.round(300 * s)}px` : '0px');
};

/* Camera: zoom the scene onto an element (works in 3D) */
const restRect = (el) => {
  const prev = scene.style.transform, tr = scene.style.transition;
  scene.style.transition = 'none';
  scene.style.transform = '';
  const r = el.getBoundingClientRect();
  scene.style.transform = prev;
  scene.getBoundingClientRect();
  scene.style.transition = tr;
  return r;
};
const zoomTo = (el, fill = 0.9) => {
  if (!el) { scene.style.transform = ''; return; }
  const r = restRect(el);
  const w = scene.clientWidth, h = scene.clientHeight;
  const s = Math.min(w / r.width, h / r.height) * fill;
  const tx = w / 2 - (r.left + r.width / 2) * s;
  const ty = h / 2 - (r.top + r.height / 2) * s;
  scene.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
};

const show = (next) => {
  view = next;
  $('searchPanel').hidden = next !== 'search';
  $('bookPanel').hidden = next !== 'book';
  $('shelfPanel').hidden = !(next === 'shelf' || (next === 'book' && bookFrom === 'shelf'));
  $('favPanel').hidden = !(next === 'favs' || (next === 'book' && bookFrom === 'favs'));
  $('chestBtn').hidden = next !== 'study';
  $('backBtn').hidden = next === 'study';
  scene.classList.toggle('dimmed', next === 'search' || next === 'book' || next === 'favs');
  if (next === 'study') zoomTo(null);
  if (next === 'search') zoomTo($('monitor'), 0.55);
  if (next === 'shelf') zoomTo($('bookcase'), 0.8);
  if (next === 'search') setTimeout(() => $('category').focus(), 450);
};

/* Filler books in the room */
const PALETTE = [
  ['#e0414f', '#fff'], ['#16a58f', '#fff'], ['#f2b134', '#2a160d'], ['#7b5cd6', '#fff'],
  ['#2fb457', '#fff'], ['#ee6c2d', '#fff'], ['#2f80ed', '#fff'], ['#d9488f', '#fff'], ['#fff0c2', '#2a160d'],
];
const fillerShelves = () => {
  const rows = $('fillerRows');
  rows.replaceChildren();
  for (let r = 0; r < 5; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    for (let i = 0; i < 18; i++) {
      const n = r * 7 + i;
      const b = document.createElement('div');
      b.className = 'spine';
      b.style.backgroundColor = PALETTE[n % PALETTE.length][0];
      b.style.height = `${68 + ((n * 17) % 30)}%`;
      b.style.flexBasis = `${11 + ((n * 7) % 14)}px`;
      row.append(b);
    }
    rows.append(row);
  }
};

/* Frontal shelf: every spine sized to fit its own text */
const liveSpine = (bk, i, m, fullAuthors) => {
  const [bg, fg] = PALETTE[i % PALETTE.length];
  const b = document.createElement('button');
  b.className = 'spine live';
  b.style.cssText = `background-color:${bg};color:${fg};width:${m.width}px;min-height:${m.height}px`;
  const column = (tag, lines, size) => {
    const el = document.createElement(tag);
    el.style.fontSize = `${size}px`;
    lines.forEach((l) => { const s = document.createElement('span'); s.textContent = l; el.append(s); });
    return el;
  };
  b.append(column('b', m.titleLines, m.titleSize), column('i', m.authorLines, m.authorSize));
  b.title = `${bk.title} — ${fullAuthors}`;
  b.addEventListener('click', () => openBook(bk));
  return b;
};
const renderShelf = (books) => {
  const rows = $('shelfRows');
  rows.replaceChildren();
  const baseRow = Math.min(300, Math.max(190, (window.innerHeight - 300) / 3));
  const maxW = Math.min(1250, window.innerWidth * 0.94) - 120;
  const items = books.map((bk) => {
    const full = bk.authors.join(', ') || t('unknownAuthor');
    return { bk, full, label: authorLabel(bk.authors, t('unknownAuthor')) };
  });
  
  const rowPx = commonHeight(items.map((x) => fitSpine(x.bk.title, x.label, baseRow)), baseRow);
  items.forEach((x) => { x.m = fitSpine(x.bk.title, x.label, rowPx); });
  packRows(items.map((x) => x.m.width), maxW, 10).forEach((idxs) => {
    const row = document.createElement('div');
    row.className = 'row live-row';
    row.style.minHeight = `${Math.max(...idxs.map((k) => items[k].m.height))}px`;
    idxs.forEach((k) => row.append(liveSpine(items[k].bk, k, items[k].m, items[k].full)));
    rows.append(row);
  });
  const h = $('shelfTitle');
  h.hidden = false;
  h.textContent = `${t('shelf', { category: lastCategory })}${lastSort === 'title' ? ' · A–Z' : ''}`;
};

/* Flows */
const renderPager = () => {
  $('pager').hidden = lastPages <= 1;
  $('pageLabel').textContent = t('page', { page: lastPage + 1, pages: lastPages, total: lastTotal });
  $('prevBtn').disabled = lastPage === 0;
  $('nextBtn').disabled = lastPage >= lastPages - 1;
};

const syncSort = () => {
  const on = lastSort === 'title';
  $('sortBtn').textContent = t(on ? 'sortDefault' : 'sortAz');
  $('sortBtn').setAttribute('aria-pressed', String(on));
};

const loadPage = async (category, page, sort = 'default') => {
  const paging = view === 'shelf';
  if (paging) {
    $('pageLabel').textContent = t('loading');
    $('prevBtn').disabled = $('nextBtn').disabled = $('sortBtn').disabled = true;
  } else {
    $('status').textContent = t('loading');
  }
  try {
    const res = await service.searchByCategory(category, page, sort);
    if (!res.books.length) {
      if (paging) renderPager(); else $('status').textContent = t('empty');
      return;
    }
    lastCategory = category; lastBooks = res.books; lastSort = sort;
    lastPage = res.page; lastPages = res.pages; lastTotal = res.total;
    $('status').textContent = '';
    renderShelf(res.books);
    renderPager();
    syncSort();
    show('shelf');
  } catch {
    if (paging) { renderPager(); $('pageLabel').textContent = t('error'); }
    else $('status').textContent = t('error');
  } finally {
    $('sortBtn').disabled = false;
  }
};

const onSearch = (e) => {
  e.preventDefault();
  const category = $('category').value.trim();
  if (category) loadPage(category, 0);
};

/* Favorites */
let favorites = loadFavorites();
let currentBook = null;
const syncFav = () => {
  const on = Boolean(currentBook) && isFavorite(favorites, currentBook.key);
  const label = t(on ? 'favRemove' : 'favAdd');
  $('favBtn').setAttribute('aria-pressed', String(on));
  $('favBtn').setAttribute('aria-label', label);
  $('favBtn').title = label;
  $('chestCount').textContent = favorites.length;
  $('chestBtn').title = `${t('chestLabel')}: ${favorites.length}`;
  $('chestBtn').setAttribute('aria-label', `${t('chestLabel')}: ${favorites.length}`);
};
const renderFavorites = () => {
  const list = $('favList');
  list.replaceChildren();
  $('favEmpty').hidden = favorites.length > 0;
  favorites.forEach((bk) => {
    const li = document.createElement('li');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'fav-item';
    const title = document.createElement('b');
    title.textContent = bk.title;
    const authors = document.createElement('span');
    authors.textContent = bk.authors.join(', ') || t('unknownAuthor');
    open.append(title, authors);
    open.addEventListener('click', () => openBook(bk, 'favs'));
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'fav-remove';
    del.textContent = '×';
    del.title = t('favRemove');
    del.setAttribute('aria-label', t('favRemove'));
    del.addEventListener('click', () => {
      favorites = favorites.filter((f) => f.key !== bk.key);
      saveFavorites(favorites);
      renderFavorites();
      syncFav();
    });
    li.append(open, del);
    list.append(li);
  });
};
$('favBtn').addEventListener('click', () => {
  if (!currentBook) return;
  favorites = toggleFavorite(favorites, currentBook);
  saveFavorites(favorites);
  syncFav();
  renderFavorites();
});
$('chestBtn').addEventListener('click', () => { renderFavorites(); show('favs'); });

const openBook = async (bk, from = 'shelf') => {
  currentBook = bk;
  bookFrom = from;
  syncFav();
  $('bookTitle').textContent = bk.title;
  $('bookAuthors').textContent = bk.authors.join(', ') || t('unknownAuthor');
  $('bookDesc').textContent = t('loadingDesc');
  show('book');
  try {
    $('bookDesc').textContent = (await service.getDescription(bk.key)) || t('noDesc');
  } catch {
    $('bookDesc').textContent = t('error');
  }
};

$('monitor').addEventListener('click', () => show('search'));
$('searchForm').addEventListener('submit', onSearch);
$('prevBtn').addEventListener('click', () => loadPage(lastCategory, lastPage - 1, lastSort));
$('nextBtn').addEventListener('click', () => loadPage(lastCategory, lastPage + 1, lastSort));
$('sortBtn').addEventListener('click', () => loadPage(lastCategory, 0, lastSort === 'title' ? 'default' : 'title'));
$('backBtn').addEventListener('click', () => show(view === 'book' ? bookFrom : 'study'));
$('lang').addEventListener('change', (e) => {
  setLanguage(e.target.value);
  syncUi();
  if (lastBooks.length) { renderShelf(lastBooks); renderPager(); }
});
window.addEventListener('resize', () => {
  fitScene();
  if (lastBooks.length) renderShelf(lastBooks);
  if (view === 'shelf') zoomTo($('bookcase'), 0.8);
  if (view === 'search') zoomTo($('monitor'), 0.55);
});

fitScene();

/* Sky */
const applySky = () => {
  const preview = new URLSearchParams(window.location.search).get('hour');
  const now = new Date();
  const hour = preview !== null && preview !== '' && !Number.isNaN(Number(preview)) ? Number(preview) : now.getHours() + now.getMinutes() / 60;
  const k = skyAt(hour);
  const set = (name, value) => scene.style.setProperty(name, value);
  set('--sky-top', k.top); set('--sky-bottom', k.bottom); set('--stars', k.stars); set('--dark', k.dark);
  set('--cloud', k.cloud); set('--cloud-o', k.cloudO); set('--bird-o', k.birdO);
  set('--sun-x', k.sun.x); set('--sun-y', k.sun.y); set('--sun-o', k.sun.o);
  set('--moon-x', k.moon.x); set('--moon-y', k.moon.y); set('--moon-o', k.moon.o);
};
applySky();
setInterval(applySky, 60000);

fillerShelves();
syncUi();
