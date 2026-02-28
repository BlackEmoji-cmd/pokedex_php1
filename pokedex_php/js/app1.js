/**
 * ========================================
 * POKEDEX APPLICATION - FULL PHP BACKEND
 * ========================================
 */

const CONFIG = {
  API_BASE: 'api',
  POKEMON_LIMIT: 20
};

const state = {
  displayedPokemon: [], // Solo lo que se ve en pantalla
  isLoading: false,
  activeType: 'all',
  searchQuery: '',
  offset: 0,
  total: 0
};

const elements = {};

document.addEventListener('DOMContentLoaded', init);

function init() {
  cacheElements();
  initParticles();
  initEventListeners();
  fetchPokemon(true); // Primera carga
}

function cacheElements() {
  elements.grid = document.getElementById('pokemon-grid');
  elements.searchInput = document.getElementById('search-input');
  elements.clearSearch = document.getElementById('clear-search');
  elements.typeFilters = document.getElementById('type-filters');
  elements.loadingIndicator = document.getElementById('loading-indicator');
  elements.noResults = document.getElementById('no-results');
  elements.modalOverlay = document.getElementById('modal-overlay');
  elements.modalBody = document.getElementById('modal-body');
  elements.pokemonCount = document.getElementById('pokemon-count'); // Mostrará total de BD
  elements.filteredCount = document.getElementById('filtered-count'); // Mostrará filtrados
  elements.particlesCanvas = document.getElementById('particles-canvas');
}

// ========================================
// PARTICLES (Sin cambios)
// ========================================
function initParticles() {
  const canvas = elements.particlesCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let particles = [];
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  function createParticle() { return { x: Math.random() * canvas.width, y: Math.random() * canvas.height, size: Math.max(1, Math.random() * 2), speedX: (Math.random() - 0.5) * 0.5, speedY: (Math.random() - 0.5) * 0.5, opacity: Math.random() * 0.5 + 0.2 }; }
  function initParticlesArray() { particles = []; const count = Math.floor((canvas.width * canvas.height) / 15000); for (let i = 0; i < count; i++) particles.push(createParticle()); }
  function animate() { ctx.clearRect(0, 0, canvas.width, canvas.height); particles.forEach(p => { p.x += p.speedX; p.y += p.speedY; if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0; if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2); ctx.fillStyle = `rgba(0, 240, 255, ${Math.max(0, Math.min(1, p.opacity))})`; ctx.fill(); }); requestAnimationFrame(animate); }
  resize(); initParticlesArray(); animate();
  window.addEventListener('resize', () => { resize(); initParticlesArray(); });
}

// ========================================
// EVENT LISTENERS
// ========================================
function initEventListeners() {
  if (elements.searchInput) elements.searchInput.addEventListener('input', debounce(handleSearch, 400));
  if (elements.clearSearch) elements.clearSearch.addEventListener('click', clearSearch);
  if (elements.typeFilters) elements.typeFilters.addEventListener('click', handleTypeFilter);
  if (elements.modalOverlay) elements.modalOverlay.addEventListener('click', (e) => { if (e.target === elements.modalOverlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('scroll', handleScroll);
  if (elements.grid) elements.grid.addEventListener('click', handleCardClick);
}

// ========================================
// DATA FETCHING (PHP)
// ========================================
async function fetchPokemon(reset = false) {
  if (state.isLoading) return;

  // Si reseteamos (nueva busqueda/filtro), volvemos a offset 0
  if (reset) {
    state.offset = 0;
    elements.grid.innerHTML = '';
    state.displayedPokemon = [];
  }

  state.isLoading = true;
  showLoading(true);

  try {
    const params = new URLSearchParams({
      limit: CONFIG.POKEMON_LIMIT,
      offset: state.offset,
      search: state.searchQuery,
      type: state.activeType
    });

    const response = await fetch(`${CONFIG.API_BASE}/getPokemon.php?${params.toString()}`);
    if (!response.ok) throw new Error('Error en el servidor');
    
    const data = await response.json();

    if (data.results) {
      renderPokemon(data.results, reset);
      state.displayedPokemon = reset ? data.results : [...state.displayedPokemon, ...data.results];
      state.total = data.total;
      // Aumentamos el offset para la siguiente página
      state.offset += CONFIG.POKEMON_LIMIT;
      updateCounters();
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    state.isLoading = false;
    showLoading(false);
  }
}

// ========================================
// RENDERING
// ========================================
function renderPokemon(pokemonList, reset) {
  if (!elements.grid) return;

  if (reset && pokemonList.length === 0) {
    showNoResults(true);
    return;
  }
  showNoResults(false);

  const fragment = document.createDocumentFragment();
  pokemonList.forEach((pokemon, index) => {
    const card = createPokemonCard(pokemon, index);
    fragment.appendChild(card);
  });

  if (reset) {
    elements.grid.innerHTML = '';
  }
  elements.grid.appendChild(fragment);
}

function createPokemonCard(pokemon, index) {
  const card = document.createElement('article');
  card.className = 'pokemon-card fade-in-up';
  card.style.animationDelay = `${index * 0.05}s`;
  card.dataset.pokemonId = pokemon.id;

  const types = pokemon.types; // Ya viene como array desde PHP
  const spriteUrl = pokemon.sprites.other['official-artwork'].front_default;

  card.innerHTML = `
    <div class="pokemon-card-header">
      <span class="pokemon-number">#${String(pokemon.id).padStart(3, '0')}</span>
      <div class="pokemon-types">
        ${types.map(t => `<span class="type-badge type-${t}">${translateType(t)}</span>`).join('')}
      </div>
    </div>
    <div class="pokemon-image-wrapper">
      <img src="${spriteUrl}" alt="${pokemon.name}" class="pokemon-image" loading="lazy"/>
    </div>
    <h3 class="pokemon-name">${pokemon.name}</h3>
  `;
  return card;
}

// ========================================
// EVENT HANDLERS
// ========================================
function handleSearch(e) {
  state.searchQuery = e.target.value.trim();
  if (elements.clearSearch) elements.clearSearch.classList.toggle('hidden', !state.searchQuery);
  fetchPokemon(true); // Siempre reinicia en búsqueda
}

function clearSearch() {
  if (elements.searchInput) elements.searchInput.value = '';
  state.searchQuery = '';
  if (elements.clearSearch) elements.clearSearch.classList.add('hidden');
  fetchPokemon(true);
}

function handleTypeFilter(e) {
  const btn = e.target.closest('.type-btn');
  if (!btn) return;
  const type = btn.dataset.type;
  
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  state.activeType = type;
  fetchPokemon(true); // Siempre reinicia al cambiar filtro
}

function handleCardClick(e) {
  const card = e.target.closest('.pokemon-card');
  if (!card) return;
  const pokemonId = parseInt(card.dataset.pokemonId);
  // Buscamos en los datos ya cargados para abrir el modal
  const pokemon = state.displayedPokemon.find(p => p.id === pokemonId);
  if (pokemon) openModal(pokemon);
}

function handleScroll() {
  if (state.isLoading) return;
  
  // Lógica de scroll infinito
  // Solo cargamos más si no hay búsqueda activa (opcional) o si quedan más resultados
  if (state.displayedPokemon.length < state.total) {
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.offsetHeight;
    if (scrollPosition >= documentHeight - 500) {
      fetchPokemon(false); // Cargar siguiente página
    }
  }
}

// ========================================
// MODAL (Igual que antes pero adaptado)
// ========================================
function openModal(pokemon) {
  if (!elements.modalOverlay || !elements.modalBody) return;
  const types = pokemon.types;
  const spriteUrl = pokemon.sprites.other['official-artwork'].front_default;

  elements.modalBody.innerHTML = `
    <div class="modal-header type-${types[0]}">
      <button class="modal-close" onclick="closeModal()" aria-label="Cerrar">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
      <div class="modal-header-content">
        <div>
          <span class="modal-number">#${String(pokemon.id).padStart(3, '0')}</span>
          <h2 class="modal-title">${pokemon.name}</h2>
        </div>
        <div class="modal-types">${types.map(t => `<span class="type-badge type-${t}">${translateType(t)}</span>`).join('')}</div>
      </div>
    </div>
    <div class="modal-image-wrapper"><img src="${spriteUrl}" alt="${pokemon.name}" class="modal-image"/></div>
    <div class="modal-body">
      <div class="modal-stats">
        <div class="modal-stat"><p class="modal-stat-label">Altura</p><p class="modal-stat-value">${(pokemon.height / 10).toFixed(1)} m</p></div>
        <div class="modal-stat"><p class="modal-stat-label">Peso</p><p class="modal-stat-value">${(pokemon.weight / 10).toFixed(1)} kg</p></div>
      </div>
      <div class="modal-section">
        <h3 class="modal-section-title">Habilidades</h3>
        <div class="modal-abilities">
          ${pokemon.abilities.map(a => `<span class="modal-ability">${a.ability.name.replace('-', ' ')}</span>`).join('')}
        </div>
      </div>
      <div class="modal-section">
        <h3 class="modal-section-title">Estadisticas</h3>
        <div class="modal-stats-list">
          ${pokemon.stats.map(stat => `
            <div class="stat-row">
              <span class="stat-name">${translateStat(stat.stat.name)}</span>
              <div class="stat-bar"><div class="stat-fill ${getStatClass(stat.stat.name)}" style="width: ${Math.min(100, (stat.base_stat / 150) * 100)}%"></div></div>
              <span class="stat-value-small">${stat.base_stat}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  elements.modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  if (!elements.modalOverlay) return;
  elements.modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// ========================================
// HELPERS
// ========================================
function showLoading(show) { if (elements.loadingIndicator) elements.loadingIndicator.classList.toggle('hidden', !show); }
function showNoResults(show) { if (elements.noResults) elements.noResults.classList.toggle('hidden', !show); }
function updateCounters() {
  if (elements.pokemonCount) elements.pokemonCount.textContent = state.total; // Total en BD/Filtro
  if (elements.filteredCount) elements.filteredCount.textContent = state.displayedPokemon.length; // Cargados en pantalla
}
function debounce(func, wait) { let timeout; return function(...args) { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); }; }

// Traducciones
function translateType(type) { const t = { normal: 'Normal', fire: 'Fuego', water: 'Agua', electric: 'Electrico', grass: 'Planta', ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra', flying: 'Volador', psychic: 'Psiquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragon', dark: 'Siniestro', steel: 'Acero', fairy: 'Hada' }; return t[type] || type; }
function translateStat(statName) { const t = { 'hp': 'PS', 'attack': 'Ataque', 'defense': 'Defensa', 'special-attack': 'At. Esp', 'special-defense': 'Def. Esp', 'speed': 'Velocidad' }; return t[statName] || statName; }
function getStatClass(statName) { const c = { 'hp': 'hp', 'attack': 'attack', 'defense': 'defense', 'special-attack': 'sp-attack', 'special-defense': 'sp-defense', 'speed': 'speed' }; return c[statName] || 'hp'; }