// OMDb has no "trending/popular" endpoint — only search.
// So each "row" is built from a search term instead.
const ROWS = [
  { title: 'Batman', query: 'batman' },
  { title: 'Marvel', query: 'avengers' },
  { title: 'Harry Potter', query: 'harry potter' },
  { title: 'Star Wars', query: 'star wars' }
];

async function searchMovies(query) {
  const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.Response === 'False') throw new Error(data.Error || 'No results found');
  return data.Search || [];
}

async function getMovieDetails(imdbID) {
  const url = `${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&i=${imdbID}&plot=full`;
  const res = await fetch(url);
  return await res.json();
}

function createMovieCard(movie) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  const poster = movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/200x300?text=No+Image';
  card.innerHTML = `<img src="${poster}" alt="${movie.Title}" loading="lazy" />`;
  card.addEventListener('click', () => openModal(movie.imdbID));
  return card;
}

async function renderRow(rowEl, rowInfo) {
  try {
    const movies = await searchMovies(rowInfo.query);
    rowEl.innerHTML = `<h3 class="row-title">${rowInfo.title}</h3><div class="row-items"></div>`;
    const container = rowEl.querySelector('.row-items');
    movies.forEach((movie) => container.appendChild(createMovieCard(movie)));
    return movies;
  } catch (err) {
    rowEl.innerHTML = `<h3 class="row-title">${rowInfo.title}</h3><p class="error-msg">${err.message}</p>`;
    return [];
  }
}

async function setHero(movie) {
  const details = await getMovieDetails(movie.imdbID);
  document.getElementById('heroTitle').textContent = details.Title;
  document.getElementById('heroOverview').textContent = details.Plot || '';
  const hero = document.getElementById('hero');
  if (details.Poster && details.Poster !== 'N/A') {
    hero.style.backgroundImage = `linear-gradient(to top, rgba(20,20,20,1) 0%, rgba(20,20,20,0.2) 60%, rgba(20,20,20,0.6) 100%), url(${details.Poster})`;
  }
}

async function openModal(imdbID) {
  const movie = await getMovieDetails(imdbID);
  document.getElementById('modalImg').src =
    movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image';
  document.getElementById('modalTitle').textContent = movie.Title;
  document.getElementById('modalOverview').textContent = movie.Plot || 'No description available.';
  document.getElementById('modal').classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', async () => {
  const main = document.querySelector('main');
  main.innerHTML = ''; // clear any hardcoded rows in index.html

  let heroSet = false;

  for (const rowInfo of ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'row';
    main.appendChild(rowEl);

    const movies = await renderRow(rowEl, rowInfo);
    if (!heroSet && movies.length > 0) {
      await setHero(movies[0]);
      heroSet = true;
    }
  }

  document.getElementById('modalClose').addEventListener('click', () => {
    document.getElementById('modal').classList.add('hidden');
  });
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') document.getElementById('modal').classList.add('hidden');
  });
});