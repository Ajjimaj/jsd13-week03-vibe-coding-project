(function () {
  'use strict';

  const API_KEY = window.__NASA_API_KEY__ || 'DEMO_KEY';
  const APOD_URL = 'https://api.nasa.gov/planetary/apod';
  const NASA_IMAGE_URL = 'https://images-api.nasa.gov/search';

  const APOD_START = new Date('1995-06-16');

  const datePicker = document.getElementById('date-picker');
  const exploreBtn = document.getElementById('explore-btn');
  const surpriseBtn = document.getElementById('surprise-btn');
  const loader = document.getElementById('loader');
  const apodResult = document.getElementById('apod-result');
  const placeholder = document.getElementById('placeholder');
  const errorEl = document.getElementById('error');
  const errorMessage = document.getElementById('error-message');
  const mediaContainer = document.getElementById('media-container');
  const titleEl = document.getElementById('title');
  const dateDisplay = document.getElementById('date-display');
  const explanationEl = document.getElementById('explanation');

  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const searchLoader = document.getElementById('search-loader');
  const searchResults = document.getElementById('search-results');
  const searchPlaceholder = document.getElementById('search-placeholder');
  const searchError = document.getElementById('search-error');

  datePicker.max = todayISO();
  datePicker.min = '1995-06-16';

  function todayISO() {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }

  function randomDate(start, end) {
    const diff = end.getTime() - start.getTime();
    const rand = new Date(start.getTime() + Math.random() * diff);
    return rand.toISOString().split('T')[0];
  }

  /* ── APOD ── */

  async function fetchAPOD(date) {
    const params = new URLSearchParams({ api_key: API_KEY });
    if (date) params.set('date', date);

    const res = await fetch(`${APOD_URL}?${params}`);

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error(
          'NASA rate limit reached (429). Standard keys allow 1,000 req/h; DEMO_KEY allows 30 req/h per IP. ' +
          'Set NASA_API_KEY=DEMO_KEY in apps/.env or wait for the hourly reset.'
        );
      }
      if (res.status === 400 || res.status === 404) {
        throw new Error('No APOD available for this date. The archive starts on June 16, 1995.');
      }
      throw new Error(`Request failed with status ${res.status}`);
    }

    return res.json();
  }

  function renderAPOD(data) {
    mediaContainer.innerHTML = '';

    if (data.media_type === 'video') {
      const iframe = document.createElement('iframe');
      iframe.src = data.url;
      iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.title = data.title;
      mediaContainer.appendChild(iframe);
    } else {
      const img = document.createElement('img');
      img.src = data.hdurl || data.url;
      img.alt = data.title;
      img.loading = 'lazy';
      mediaContainer.appendChild(img);
    }

    titleEl.textContent = data.title;
    dateDisplay.textContent = data.date;
    explanationEl.textContent = data.explanation;
  }

  function showLoader(visible) {
    loader.classList.toggle('hidden', !visible);
    apodResult.classList.toggle('hidden', visible);
    placeholder.classList.add('hidden');
    errorEl.classList.add('hidden');
  }

  function showResult() {
    loader.classList.add('hidden');
    apodResult.classList.remove('hidden');
    placeholder.classList.add('hidden');
    errorEl.classList.add('hidden');
  }

  function showPlaceholder() {
    loader.classList.add('hidden');
    apodResult.classList.add('hidden');
    placeholder.classList.remove('hidden');
    errorEl.classList.add('hidden');
  }

  function showError(msg) {
    loader.classList.add('hidden');
    apodResult.classList.add('hidden');
    placeholder.classList.add('hidden');
    errorEl.classList.remove('hidden');
    errorMessage.textContent = msg;
  }

  async function loadAPOD(date) {
    showLoader(true);

    try {
      const data = await fetchAPOD(date);
      renderAPOD(data);
      showResult();
    } catch (err) {
      console.error('APOD fetch error:', err);
      showError(err.message);
    }
  }

  function handleExplore() {
    loadAPOD(datePicker.value || '');
  }

  function handleSurprise() {
    const rand = randomDate(APOD_START, new Date());
    datePicker.value = rand;
    loadAPOD(rand);
  }

  /* ── Cosmic Search ── */

  async function fetchNASAImages(query) {
    const params = new URLSearchParams({
      q: query,
      media_type: 'image',
    });

    const res = await fetch(`${NASA_IMAGE_URL}?${params}`);

    if (!res.ok) {
      throw new Error(`Search request failed with status ${res.status}`);
    }

    return res.json();
  }

  function renderSearchResults(data) {
    searchResults.innerHTML = '';

    const items = data.collection?.items || [];
    const top = items.slice(0, 6);

    if (top.length === 0) {
      showSearchPlaceholder('No images found for that query. Try something else!');
      return;
    }

    top.forEach((item) => {
      const imgSrc = item.links?.[0]?.href;
      const title = item.data?.[0]?.title || 'Untitled';

      if (!imgSrc) return;

      const card = document.createElement('div');
      card.className = 'search-card';

      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = title;
      img.loading = 'lazy';

      const caption = document.createElement('div');
      caption.className = 'search-card-title';
      caption.textContent = title;

      card.appendChild(img);
      card.appendChild(caption);
      searchResults.appendChild(card);
    });

    showSearchResults();
  }

  function showSearchLoader(visible) {
    searchLoader.classList.toggle('hidden', !visible);
    searchResults.classList.add('hidden');
    searchPlaceholder.classList.add('hidden');
    searchError.classList.add('hidden');
  }

  function showSearchResults() {
    searchLoader.classList.add('hidden');
    searchResults.classList.remove('hidden');
    searchPlaceholder.classList.add('hidden');
    searchError.classList.add('hidden');
  }

  function showSearchPlaceholder(msg) {
    searchLoader.classList.add('hidden');
    searchResults.classList.add('hidden');
    searchPlaceholder.classList.remove('hidden');
    searchPlaceholder.innerHTML = `<p>${msg}</p>`;
    searchError.classList.add('hidden');
  }

  function showSearchError(msg) {
    searchLoader.classList.add('hidden');
    searchResults.classList.add('hidden');
    searchPlaceholder.classList.add('hidden');
    searchError.classList.remove('hidden');
    searchError.textContent = msg;
  }

  async function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) {
      showSearchPlaceholder('Please enter a search term.');
      return;
    }

    showSearchLoader(true);

    try {
      const data = await fetchNASAImages(query);
      renderSearchResults(data);
    } catch (err) {
      console.error('NASA Image search error:', err);
      showSearchError(err.message);
    }
  }

  /* ── Init ── */

  function init() {
    showPlaceholder();

    exploreBtn.addEventListener('click', handleExplore);
    surpriseBtn.addEventListener('click', handleSurprise);

    datePicker.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleExplore();
    });

    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSearch();
    });

    loadAPOD();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
