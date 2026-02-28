<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DexEntry</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@300;400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
  <link rel="icon" href="logo.ico" >
</head>
<body>
  
  <canvas id="particles-canvas"></canvas>

  <div class="main-wrapper">
    
    <!-- Header -->
    <header class="header">
      <div class="container">
        
        <!-- Logo & Title -->
        <div class="header-title fade-in-up">
          <div class="title-decoration">
            <span class="dot pulse"></span>
            <h1 class="logo-text">DexEntry</h1>
            <span class="dot pulse"></span>
          </div>
          <p class="subtitle">Explora el universo de Pokemon - Base de datos completa</p>
          <div class="glow-line"></div>
        </div>

        <!-- Search & Filters -->
        <div class="search-section fade-in-up" style="animation-delay: 0.2s;">
          
          <!-- Search Bar -->
          <div class="search-container">
            <div class="search-wrapper">
              <svg class="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input 
                type="text" 
                id="search-input" 
                placeholder="Buscar por nombre o numero..."
                class="search-input"
                aria-label="Buscar Pokemon"
              >
              <button id="clear-search" class="clear-btn hidden" aria-label="Limpiar busqueda">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Type Filters -->
          <div class="type-filters" id="type-filters">
            <button class="type-btn bg-gray" data-type="all">Todos</button>
            <button class="type-btn type-normal" data-type="normal">Normal</button>
            <button class="type-btn type-fire" data-type="fire">Fuego</button>
            <button class="type-btn type-water" data-type="water">Agua</button>
            <button class="type-btn type-electric" data-type="electric">Electrico</button>
            <button class="type-btn type-grass" data-type="grass">Planta</button>
            <button class="type-btn type-ice" data-type="ice">Hielo</button>
            <button class="type-btn type-fighting" data-type="fighting">Lucha</button>
            <button class="type-btn type-poison" data-type="poison">Veneno</button>
            <button class="type-btn type-ground" data-type="ground">Tierra</button>
            <button class="type-btn type-flying" data-type="flying">Volador</button>
            <button class="type-btn type-psychic" data-type="psychic">Psiquico</button>
            <button class="type-btn type-bug" data-type="bug">Bicho</button>
            <button class="type-btn type-rock" data-type="rock">Roca</button>
            <button class="type-btn type-ghost" data-type="ghost">Fantasma</button>
            <button class="type-btn type-dragon" data-type="dragon">Dragon</button>
            <button class="type-btn type-dark" data-type="dark">Siniestro</button>
            <button class="type-btn type-steel" data-type="steel">Acero</button>
            <button class="type-btn type-fairy" data-type="fairy">Hada</button>
          </div>
        </div>

        <!-- Stats Counter -->
        <div class="stats-counter">
          <div class="stat-item">
            <span class="stat-value cyan" id="pokemon-count">0</span>
            <p class="stat-label">Cargados</p>
          </div>
          <div class="stat-item">
            <span class="stat-value green" id="filtered-count">0</span>
            <p class="stat-label">Mostrados</p>
          </div>
        </div>

      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <div class="container">
        
        <!-- Pokemon Grid -->
        <div id="pokemon-grid" class="pokemon-grid">
          <!-- Cards will be inserted here -->
        </div>

        <!-- Loading Indicator -->
        <div id="loading-indicator" class="loading-indicator">
          <div class="loader"></div>
          <p class="loading-text">Cargando Pokemon...</p>
        </div>

        <!-- No Results -->
        <div id="no-results" class="no-results hidden">
          <svg class="no-results-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <p class="no-results-title">No se encontraron Pokemon</p>
          <p class="no-results-subtitle">Intenta con otra busqueda</p>
        </div>

      </div>
    </main>

  </div>

  <!-- Modal -->
  <div id="modal-overlay" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-content">
      <div id="modal-body">
        <!-- Modal content will be inserted here -->
      </div>
    </div>
  </div>
  <script src="js/app.js"></script>

</body>
</html>