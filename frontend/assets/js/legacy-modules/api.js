/**
 * Módulo F-03: Cliente API desacoplado para Backend Railway + Supabase PostGIS.
 * Origen: movi-caracas-organizado-fix.html (adaptado según docs/INTEGRACION_LEGACY.md).
 */
(function (global) {
  'use strict';

  const DEFAULT_API_BASE = '';

  const MoviApi = {
    baseUrl: DEFAULT_API_BASE,

    configure({ baseUrl } = {}) {
      if (typeof baseUrl === 'string') this.baseUrl = baseUrl.replace(/\/$/, '');
    },

    async fetchRoutesByBbox(bbox) {
      if (!this.baseUrl) {
        return { source: 'local-cache', data: global.MC_GEO || null };
      }
      const query = Array.isArray(bbox) ? `?bbox=${bbox.join(',')}` : '';
      const res = await fetch(`${this.baseUrl}/api/routes${query}`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      return res.json();
    },

    async dispatchOrchestratorTask(payload) {
      if (!this.baseUrl) {
        return { status: 'offline-demo', payload };
      }
      const res = await fetch(`${this.baseUrl}/api/orchestrator`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Orchestrator error ${res.status}`);
      return res.json();
    }
  };

  global.MoviLegacy = Object.assign(global.MoviLegacy || {}, { api: MoviApi });
})(window);
