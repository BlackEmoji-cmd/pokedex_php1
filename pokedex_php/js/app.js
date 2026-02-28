/**
 * ========================================
 * POKEDEX APPLICATION
 * ========================================
 */

// ========================================
// CONFIGURATION
// ========================================
const CONFIG = {

  POKEMON_LIMIT: 20,
  MAX_POKEMON: 151,
  SPRITE_BASE: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'
};

// ========================================
// APPLICATION STATE
// ========================================
const state = {
  allPokemon: [],
  filteredPokemon: [],
  loadedCount: 0,
  isLoading: false,
  activeType: 'all',
  searchQuery: '',
  selectedPokemon: null
};

// ========================================
// DOM ELEMENTS CACHE
// ========================================
const elements = {};

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', init);

function init() {
  cacheElements();
  initParticles();
  initEventListeners();
  loadPokemonBatch();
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
  elements.pokemonCount = document.getElementById('pokemon-count');
  elements.filteredCount = document.getElementById('filtered-count');
  elements.particlesCanvas = document.getElementById('particles-canvas');
}

// ========================================
// PARTICLES BACKGROUND
// ========================================
function initParticles() {
  const canvas = elements.particlesCanvas;
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let particles = [];
  let animationId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.max(1, Math.random() * 2),
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.2
    };
  }

  function initParticlesArray() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 15000);
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
      const alpha = Math.max(0, Math.min(1, p.opacity));
      ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
      ctx.fill();
    });

    animationId = requestAnimationFrame(animate);
  }

  resize();
  initParticlesArray();
  animate();

  window.addEventListener('resize', () => {
    resize();
    initParticlesArray();
  });
}

// ========================================
// EVENT LISTENERS
// ========================================
function initEventListeners() {
  // Search input
  if (elements.searchInput) {
    elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
  }

  // Clear search button
  if (elements.clearSearch) {
    elements.clearSearch.addEventListener('click', clearSearch);
  }

  // Type filters
  if (elements.typeFilters) {
    elements.typeFilters.addEventListener('click', handleTypeFilter);
  }

  // Modal overlay click
  if (elements.modalOverlay) {
    elements.modalOverlay.addEventListener('click', handleModalClick);
  }

  // Keyboard events
  document.addEventListener('keydown', handleKeydown);

  // Infinite scroll
  window.addEventListener('scroll', handleScroll);

  // Pokemon grid clicks
  if (elements.grid) {
    elements.grid.addEventListener('click', handleCardClick);
  }
}

// ========================================
// DATA FETCHING
// ========================================
async function loadPokemonBatch() {
  if (state.isLoading || state.loadedCount >= CONFIG.MAX_POKEMON) return;

  state.isLoading = true;
  showLoading(true);

  const offset = state.loadedCount;
  const limit = Math.min(CONFIG.POKEMON_LIMIT, CONFIG.MAX_POKEMON - offset);

  try {
   const response = await fetch(
  `api.php?action=list&limit=${limit}&offset=${offset}`
);
    if (!response.ok) throw new Error('Failed to fetch');
    
    const data = await response.json();

    const pokemonDetails = await Promise.all(
      data.results.map(pokemon => fetchPokemonDetails(pokemon.url))
    );

    const validPokemon = pokemonDetails.filter(p => p !== null);

    state.allPokemon = [...state.allPokemon, ...validPokemon];
    state.loadedCount += validPokemon.length;

    applyFilters();
    updateCounters();

  } catch (error) {
    console.error('Error loading Pokemon:', error);
  } finally {
    state.isLoading = false;
    showLoading(false);
  }
}

async function fetchPokemonDetails(url) {
  try {
    const response = await fetch(
  `api.php?action=detail&url=${encodeURIComponent(url)}`
);
    if (!response.ok) throw new Error('Failed to fetch details');
    return await response.json();
  } catch (error) {
    console.error('Error fetching Pokemon details:', error);
    return null;
  }
}

// ========================================
// RENDERING
// ========================================
function renderPokemon(pokemonList) {
  if (!elements.grid) return;

  if (pokemonList.length === 0 && !state.isLoading) {
    elements.grid.innerHTML = '';
    showNoResults(true);
    return;
  }

  showNoResults(false);

  const fragment = document.createDocumentFragment();

  pokemonList.forEach((pokemon, index) => {
    const card = createPokemonCard(pokemon, index);
    fragment.appendChild(card);
  });

  elements.grid.innerHTML = '';
  elements.grid.appendChild(fragment);
}

function createPokemonCard(pokemon, index) {
  const card = document.createElement('article');
  card.className = 'pokemon-card fade-in-up';
  card.style.animationDelay = `${Math.min(index * 0.05, 0.5)}s`;
  card.dataset.pokemonId = pokemon.id;

  const types = pokemon.types.map(t => t.type.name);
  const spriteUrl = `${CONFIG.SPRITE_BASE}/${pokemon.id}.png`;

  card.innerHTML = `
    <div class="pokemon-card-header">
      <span class="pokemon-number">#${String(pokemon.id).padStart(3, '0')}</span>
      <div class="pokemon-types">
        ${types.map(t => `<span class="type-badge type-${t}">${translateType(t)}</span>`).join('')}
      </div>
    </div>
    <div class="pokemon-image-wrapper">
      <img 
        src="${spriteUrl}" 
        alt="${pokemon.name}"
        class="pokemon-image"
        loading="lazy"
        onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png'"
      />
    </div>
    <h3 class="pokemon-name">${pokemon.name}</h3>
  `;

  return card;
}

// ========================================
// FILTERING
// ========================================
function applyFilters() {
  let filtered = [...state.allPokemon];

  // Filter by type
  if (state.activeType !== 'all') {
    filtered = filtered.filter(pokemon =>
      pokemon.types.some(t => t.type.name === state.activeType)
    );
  }

  // Filter by search query
  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(pokemon =>
      pokemon.name.toLowerCase().includes(query) ||
      String(pokemon.id).includes(query)
    );
  }

  state.filteredPokemon = filtered;
  renderPokemon(filtered);
  updateCounters();
}

// ========================================
// EVENT HANDLERS
// ========================================
function handleSearch(e) {
  state.searchQuery = e.target.value.trim();
  
  if (elements.clearSearch) {
    elements.clearSearch.classList.toggle('hidden', !state.searchQuery);
  }

  applyFilters();
}

function clearSearch() {
  if (elements.searchInput) {
    elements.searchInput.value = '';
  }
  state.searchQuery = '';
  
  if (elements.clearSearch) {
    elements.clearSearch.classList.add('hidden');
  }

  applyFilters();
}

function handleTypeFilter(e) {
  const btn = e.target.closest('.type-btn');
  if (!btn) return;

  const type = btn.dataset.type;
  
  // Update active state
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  state.activeType = type;
  applyFilters();
}

function handleCardClick(e) {
  const card = e.target.closest('.pokemon-card');
  if (!card) return;

  const pokemonId = parseInt(card.dataset.pokemonId);
  const pokemon = state.allPokemon.find(p => p.id === pokemonId);

  if (pokemon) {
    openModal(pokemon);
  }
}

function handleModalClick(e) {
  if (e.target === elements.modalOverlay) {
    closeModal();
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape') {
    closeModal();
  }
}

function handleScroll() {
  if (state.isLoading || state.activeType !== 'all' || state.searchQuery) return;

  const scrollPosition = window.innerHeight + window.scrollY;
  const documentHeight = document.documentElement.offsetHeight;

  if (scrollPosition >= documentHeight - 500) {
    loadPokemonBatch();
  }
}

// ========================================
// MODAL
// ========================================
function openModal(pokemon) {
  if (!elements.modalOverlay || !elements.modalBody) return;

  state.selectedPokemon = pokemon;
  const spriteUrl = `${CONFIG.SPRITE_BASE}/${pokemon.id}.png`;
  const types = pokemon.types.map(t => t.type.name);

  elements.modalBody.innerHTML = `
    <div class="modal-header type-${types[0]}">
      <button class="modal-close" onclick="closeModal()" aria-label="Cerrar">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
      <div class="modal-header-content">
        <div>
          <span class="modal-number">#${String(pokemon.id).padStart(3, '0')}</span>
          <h2 id="modal-title" class="modal-title">${pokemon.name}</h2>
        </div>
        <div class="modal-types">
          ${types.map(t => `<span class="type-badge type-${t}">${translateType(t)}</span>`).join('')}
        </div>
      </div>
    </div>

    <div class="modal-image-wrapper">
      <img 
        src="${spriteUrl}" 
        alt="${pokemon.name}"
        class="modal-image"
      />
    </div>

    <div class="modal-body">
      <div class="modal-stats">
        <div class="modal-stat">
          <p class="modal-stat-label">Altura</p>
          <p class="modal-stat-value">${(pokemon.height / 10).toFixed(1)} m</p>
        </div>
        <div class="modal-stat">
          <p class="modal-stat-label">Peso</p>
          <p class="modal-stat-value">${(pokemon.weight / 10).toFixed(1)} kg</p>
        </div>
      </div>

      <div class="modal-section">
        <h3 class="modal-section-title">Habilidades</h3>
        <div class="modal-abilities">
          ${pokemon.abilities.map(a => `
            <span class="modal-ability">${a.ability.name.replace('-', ' ')}</span>
          `).join('')}
        </div>
      </div>

      <div class="modal-section">
        <h3 class="modal-section-title">Estadisticas</h3>
        <div class="modal-stats-list">
          ${pokemon.stats.map(stat => `
            <div class="stat-row">
              <span class="stat-name">${translateStat(stat.stat.name)}</span>
              <div class="stat-bar">
                <div class="stat-fill ${getStatClass(stat.stat.name)}" style="width: ${Math.min(100, (stat.base_stat / 150) * 100)}%"></div>
              </div>
              <span class="stat-value-small">${stat.base_stat}</span>
            </div>
          `).join('')}
        </div>
        <div class="modal-total">
          <span class="modal-total-label">Total</span>
          <span class="modal-total-value">${pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)}</span>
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
  state.selectedPokemon = null;
}

// ========================================
// UI HELPERS
// ========================================
function showLoading(show) {
  if (elements.loadingIndicator) {
    elements.loadingIndicator.classList.toggle('hidden', !show);
  }
}

function showNoResults(show) {
  if (elements.noResults) {
    elements.noResults.classList.toggle('hidden', !show);
  }
}

function updateCounters() {
  if (elements.pokemonCount) {
    elements.pokemonCount.textContent = state.loadedCount;
  }
  if (elements.filteredCount) {
    elements.filteredCount.textContent = state.filteredPokemon.length;
  }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function translateType(type) {
  const translations = {
    normal: 'Normal',
    fire: 'Fuego',
    water: 'Agua',
    electric: 'Electrico',
    grass: 'Planta',
    ice: 'Hielo',
    fighting: 'Lucha',
    poison: 'Veneno',
    ground: 'Tierra',
    flying: 'Volador',
    psychic: 'Psiquico',
    bug: 'Bicho',
    rock: 'Roca',
    ghost: 'Fantasma',
    dragon: 'Dragon',
    dark: 'Siniestro',
    steel: 'Acero',
    fairy: 'Hada'
  };
  return translations[type] || type;
}

function translateStat(statName) {
  const translations = {
    'hp': 'PS',
    'attack': 'Ataque',
    'defense': 'Defensa',
    'special-attack': 'At. Esp',
    'special-defense': 'Def. Esp',
    'speed': 'Velocidad'
  };
  return translations[statName] || statName;
}

function getStatClass(statName) {
  const classes = {
    'hp': 'hp',
    'attack': 'attack',
    'defense': 'defense',
    'special-attack': 'sp-attack',
    'special-defense': 'sp-defense',
    'speed': 'speed'
  };
  return classes[statName] || 'hp';
}