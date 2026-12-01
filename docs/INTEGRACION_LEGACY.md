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
| `F-01` | Autenticación / Perfil Pasajero | `movi-caracas-organizado-fix.html` | `frontend/assets/js/legacy-modules/auth.js` | 🔄 Base Modular Creada | `@equipo` |
| `F-02` | Validación y Controles UI | `movi-caracas-organizado-fix.html` | `frontend/assets/js/ui.js` | ✅ Integrado | `@equipo` |
| `F-03` | Cliente API / Supabase & Railway | `movi-caracas-organizado-fix.html` | `frontend/assets/js/legacy-modules/api.js` | 🔄 Base Modular Creada | `@equipo` |
| `F-04` | Sincronización de Lotes / Telemetría | `movi-caracas-organizado-fix.html` | `frontend/assets/js/legacy-modules/telemetry.js` | 🔄 Base Modular Creada | `@equipo` |
| `F-05` | Dataset GeoJSON Caracas / Metro | `movi-caracas-organizado-fix.html` | `frontend/assets/js/mc-data.js` + `data/geojson/` | ✅ Extraído | `@equipo` |

---

## ⚠️ Reglas para Evitar Conflictos

* **No importar hojas de estilo antiguas:** Todo estilo nuevo o migrado debe ir en `frontend/assets/css/components.css` consumiendo variables de `tokens.css`.
* **Aislamiento de scripts:** Cada módulo importado vive en `frontend/assets/js/legacy-modules/` documentando en cabecera su origen.
* **Ramas dedicadas:** Cada funcionalidad migrada debe desarrollarse en su propia rama `feat/integracion-<nombre>`.
