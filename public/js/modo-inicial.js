/* Se carga antes de pintar para que el modo oscuro no parpadee. Acepta también cómo lo guardaba la versión anterior (sin comillas). */
try { if (['"dark"', 'dark'].includes(localStorage.ccMode)) document.documentElement.dataset.mode = 'dark'; } catch {}
