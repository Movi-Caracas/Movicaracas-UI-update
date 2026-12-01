# 🔗 Plan de Integración de Funcionalidades (Repo Base)

Este documento coordina la incorporación modular de las funcionalidades de la aplicación base (`movi-caracas-organizado-fix.html` y repositorio legado) hacia la arquitectura desacoplada en `frontend/`, evitando conflictos de estilos y pérdida de lógica.

---

## 🎯 Estrategia de Integración

Trabajamos por **módulos aislados**:

1. **Auditar:** Identificar cada bloque funcional (autenticación, rutas/GeoJSON, validador QR/NFC, telemetría y sincronización).
2. **Desacoplar:** Extraer la lógica de negocio hacia `frontend/assets/js/legacy-modules/`.
3. **Conectar:** Vincular eventos e interacciones usando `data-*` y `window.MoviLegacy` sin depender de selectores frágiles.
4. **Validar:** Probar que toda la UI de pasajero y conductor siga operativa sin alterar el sistema visual en `tokens.css` y `components.css`.

---

## 📋 Tablero de Migración de Funcionalidades

| ID | Funcionalidad | Origen | Destino | Estado | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Autenticación / Perfil Pasajero y Sesiones PBKDF2 | `movi-unc-piloto` (`functions/_lib/auth.js`, `functions/api/auth/*`, `src/core.jsx`) | `frontend/assets/js/legacy-modules/auth.js` + `backend/src/routes/auth.js` + `supabase/migrations/002_legacy_auth_sessions.sql` | ✅ Integrado | `@equipo` |
| `F-02` | Validación y Controles UI | `movi-caracas-organizado-fix.html` | `frontend/assets/js/ui.js` | ✅ Integrado | `@equipo` |
| `F-03` | Cliente API / Supabase & Railway | `movi-unc-piloto` (`functions/api/*`, `src/core.jsx`) | `frontend/assets/js/legacy-modules/api.js` | ✅ Integrado | `@equipo` |
| `F-04` | Sincronización de Lotes / Telemetría GPS + BLE `BUS_GPS` | `movi-unc-piloto` (`src/gps-ble.jsx`, `backend/migrations/002_gps_telemetry_supabase.sql`) | `frontend/assets/js/legacy-modules/telemetry.js` + `supabase/migrations/003_gps_telemetry.sql` | ✅ Integrado | `@equipo` |
| `F-05` | Dataset GeoJSON Caracas / Metro | `movi-caracas-organizado-fix.html` | `frontend/assets/js/mc-data.js` + `data/geojson/` | ✅ Extraído | `@equipo` |
| `F-06` | Aforo Transaccional, Paradas Solicitadas y Geofencing GPS | `movi-unc-piloto` (`backend/app/services/occupancy.py`, `src/core.jsx`, `001_transactional_occupancy.sql`) | `frontend/assets/js/legacy-modules/occupancy.js` + `backend/src/services/occupancy.js` + `backend/src/routes/occupancy.js` + `supabase/migrations/004_transactional_occupancy.sql` | ✅ Integrado | `@equipo` |
| `F-07` | Pases QR HMAC-SHA256 (`MUNC2`/`MUNC1`), Lector HID y Padrón CSV | `movi-unc-piloto` (`src/core.jsx`) | `frontend/assets/js/legacy-modules/qr-validation.js` | ✅ Integrado | `@equipo` |
| `F-08` | Planificador de Rutas, ETA y Parser Fonético de Destinos | `movi-unc-piloto` (`src/destination-parser.jsx`, `src/route-planner.jsx`) | `frontend/assets/js/legacy-modules/route-planner.js` | ✅ Integrado | `@equipo` |
| `F-09` | Navegación Híbrida por Voz (Web Speech + Transcripción) | `movi-unc-piloto` (`src/voice-service.jsx`) | `frontend/assets/js/legacy-modules/voice.js` | ✅ Integrado | `@equipo` |
| `F-10` | Asistente IA FAQ Seguro + OpenRouter | `movi-unc-piloto` (`functions/_lib/ai/*`, `functions/api/ai/assist.js`) | `frontend/assets/js/legacy-modules/ai-assist.js` + `backend/src/lib/aiFaq.js` + `backend/src/routes/ai.js` | ✅ Integrado | `@equipo` |

---

## ⚠️ Reglas para Evitar Conflictos

* **No importar hojas de estilo antiguas:** Todo estilo nuevo o migrado debe ir en `frontend/assets/css/components.css` consumiendo variables de `tokens.css`.
* **Aislamiento de scripts:** Cada módulo importado vive en `frontend/assets/js/legacy-modules/` documentando en cabecera su origen.
* **Ramas dedicadas:** Cada funcionalidad migrada debe desarrollarse en su propia rama `feat/integracion-<nombre>`.
