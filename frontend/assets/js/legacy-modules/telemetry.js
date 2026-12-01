/**
 * Módulo F-04: Cola local y sincronización de lotes de telemetría / transacciones hacia Supabase.
 * Origen: movi-caracas-organizado-fix.html (adaptado según docs/INTEGRACION_LEGACY.md).
 */
(function (global) {
  'use strict';

  const MoviTelemetry = {
    queue: [],

    enqueue(eventRecord) {
      this.queue.push({ ...eventRecord, queuedAt: new Date().toISOString() });
      return this.queue.length;
    },

    async flushBatch(apiBaseUrl) {
      if (!this.queue.length) return { flushed: 0 };
      const batch = this.queue.splice(0, this.queue.length);
      if (!apiBaseUrl) return { flushed: batch.length, mode: 'local-demo', batch };
      const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/telemetry/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: batch })
      });
      if (!res.ok) {
        this.queue.unshift(...batch);
        throw new Error(`Telemetry sync failed: ${res.status}`);
      }
      return res.json();
    }
  };

  global.MoviLegacy = Object.assign(global.MoviLegacy || {}, { telemetry: MoviTelemetry });
})(window);
