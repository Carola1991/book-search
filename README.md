# Book Search

>  **Link to the online application:** https://carola1991.github.io/book-search/


## What it is
**Book Search** is a web app for discovering books. It feels like walking into a 3D home studio.
 Click the monitor to search a **category** (for example *fantasy*); the bookcase comes forward and shows the books of that category on its spines, with title and author. Click a spine to open the book's **full description**.
 The data comes from the [Open Library](https://openlibrary.org/developers/api) API.

## Features
- Search by category, with a paged shelf (24 books per page) and alphabetical order by title.
- Spines sized to their text: the title is always complete; with several authors only the first one is shown, followed by "…" (full names are in the tooltip and on the book page).
- Description of the book with a heart to save the title to your **favorites**; the treasure chest on the web page at the bottom right shows how many there are and opens the list.
- Five languages: English, Italian, French, German and Spanish.
- The wall pictures show phrases in the selected language (edit them in `src/JS/quotes.js` or click a picture).
- Responsive scene with animated elements.

## Getting started
Requirements: [Node.js](https://nodejs.org/) 18 or later.

```bash
npm install      # install the dependencies
npm run dev      # start the development server (address shown in the terminal, usually http://localhost:5173)
```

Do not open `index.html` by double-clicking it: the Vite server is required.

| Command | What it does |
| --- | --- |
| `npm run dev` | development server with live reload |
| `npm test` | runs all the tests (Vitest) |
| `npm run test:watch` | tests that rerun on every change |
| `npm run build` | creates the optimized version in `dist/` |
| `npm run preview` | previews the `dist/` version locally |

## Technologies
- JavaScript (ES6+) with native ES modules
- [Vite](https://vite.dev/): development server and bundler
- [Vitest](https://vitest.dev/): unit and integration tests
- [Axios](https://axios-http.com/): HTTP requests to Open Library
- [lodash-es](https://lodash.com/): safe data access (`get`, `map`)
- 3D CSS (`transform-style: preserve-3d`), CSS animations and inline SVG
- Fraunces and Work Sans fonts (Google Fonts)
- GitHub Actions and GitHub Pages for deployment

## Project structure
```
book-search/
├─ public/                           static files (favicon)
├─ src/
│  ├─ CSS/                           styles 
│  │  └─ style.css
│  └─ JS/                            ES modules and unit tests 
│     ├─ main.js         		          startup and interface
│     ├─ scene.js        		          room in 3D
│     ├─ sky.js          		          sky
│     ├─ bookService.js  		          analytics service
│     ├─ openLibraryRepository.js 	  Repository
│     ├─ bookLayout.js       		      book characteristics
│     ├─ traslations.js 		           translations into the 5 languages 
│     ├─ quotes.js			                pictures phrases
│     ├─ favorites.js			             favorites list
│     └─ *.test.js       		          unit tests
├─ tests/                            integration tests
├─ .github/workflows/                automatic deployment to GitHub Pages
├─ .gitignore                        files Git must not track
├─ index.html                        entry point
├─ package.json                      scripts and dependencies
└─ vite.config.js                    Vite and Vitest configuration
```


## Development notes
- **Design pattern**: *Repository + Service*. `openLibraryRepository.js` is the only file that knows the Open Library URLs; `bookService.js` prepares requests and normalizes data; the interface (`main.js`) never makes requests directly. The HTTP client (Axios) is injected, so tests use a simulated client, with no network.
- **Tests**: unit tests sit next to the sources in `src/JS`; integration tests (from the Open Library response to the spines) are in `tests/`.
- **Endpoints used**: `/subjects/{category}.json` (list, with `limit` and `offset`), `/search.json` (category in alphabetical order) and `/works/{id}.json` (description).
- **Local data**: favorites and custom picture phrases are stored in the browser (`localStorage`).
- Animations are switched off when the system has "reduce motion" enabled.


## Author
Carola D'Orsi
