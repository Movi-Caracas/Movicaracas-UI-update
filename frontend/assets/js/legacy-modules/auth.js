/**
 * Módulo F-01: Autenticación y perfil de pasajero/conductor (conector Supabase Auth).
 * Origen: movi-caracas-organizado-fix.html (adaptado según docs/INTEGRACION_LEGACY.md).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'movi_session';

  const MoviAuth = {
    getSession() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    },

    saveSession(session) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } catch (_) {}
      return session;
    },

    clearSession() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
    }
  };

  global.MoviLegacy = Object.assign(global.MoviLegacy || {}, { auth: MoviAuth });
})(window);
