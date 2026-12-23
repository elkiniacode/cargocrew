/* Se carga antes de pintar para que el modo oscuro no parpadee. */
try { if (localStorage.ccMode === 'dark') document.documentElement.dataset.mode = 'dark'; } catch {}
