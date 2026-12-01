# 🚀 Movi-Caracas

> **Breve descripción:** Repositorio oficial para la gestión, estilizado y evolución de **Movi-Caracas**, combinando la PWA del pasajero y kit a bordo con una arquitectura modular escalable hacia **Supabase (PostGIS)**, **Railway (API + Worker + Redis)** y un ecosistema de **IA Orquestadora y Subagentes**.

![Estado](https://img.shields.io/badge/Estado-En%20Desarrollo-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![PostGIS](https://img.shields.io/badge/Supabase-PostGIS-3ECF8E?logo=supabase&logoColor=white)
![Git](https://img.shields.io/badge/Git-Workflow-F05032?logo=git&logoColor=white)

---

## 🧭 Navegación Rápida

Si eres nuevo en el equipo, lee estos documentos en orden:

1. 🎨 **[Guía Visual y de Maquetación (`docs/GUIA_VISUAL.md`)](./docs/GUIA_VISUAL.md)** — *Sistema de diseño, tokens CSS, BEM y maquetación.*
2. 🔗 **[Plan de Integración con el Repo Base (`docs/INTEGRACION_LEGACY.md`)](./docs/INTEGRACION_LEGACY.md)** — *Migración modular de funcionalidades sobre `frontend/`.*
3. 🤝 **[Guía de Contribución y Git (`CONTRIBUTING.md`)](./CONTRIBUTING.md)** — *Reglas de ramas, Conventional Commits y Pull Requests.*
4. 🗺️ **[Plan de Infraestructura (`docs/INFRAESTRUCTURA.md`)](./docs/INFRAESTRUCTURA.md)** — *Arquitectura Map-First, Supabase/PostGIS y despliegue en Railway.*
5. 🤖 **[Arquitectura de IA Orquestadora (`docs/ARQUITECTURA_IA.md`)](./docs/ARQUITECTURA_IA.md)** — *Orquestador central, 5 subagentes especializados y contrato JSON.*

---

## 📂 Estructura del Repositorio (Monorepo Unificado)

```text
Movicaracas-UI-update/
├── 📁 frontend/                    # Capa visual, mapas Leaflet y PWA interactiva
│   ├── 📄 index.html               # Documento HTML principal
│   └── 📁 assets/
│       ├── 📁 css/
│       │   ├── 📄 tokens.css       # Variables de colores, tema oscuro, fuentes
│       │   ├── 📄 base.css         # Reset, safe-areas y estilos globales
│       │   └── 📄 components.css   # Componentes UI, teléfono, validador y mapa
│       ├── 📁 js/
│       │   ├── 📄 app.jsx          # Aplicación principal React/Leaflet extraída
│       │   ├── 📄 ui.js            # Interacciones visuales y utilidades DOM
│       │   ├── 📄 mc-data.js       # Dataset geoespacial embebible para modo local
│       │   └── 📁 legacy-modules/  # Módulos desacoplados (auth, api, telemetry)
│       └── 📁 img/                 # Íconos y recursos SVG/WebP
├── 📁 backend/                     # API Gateway y Worker GeoJSON para Railway
├── 📁 agents/                      # IA Orquestadora, subagentes y contratos JSON
├── 📁 supabase/                    # Migraciones SQL + PostGIS, RLS y Storage
├── 📁 data/
│   └── 📁 geojson/                 # Archivos GeoJSON y datos geográficos base
├── 📁 docs/                        # Documentación técnica y guías del proyecto
├── 📄 CONTRIBUTING.md              # Buenas prácticas de Git y equipo
├── 📄 .gitignore                   # Archivos excluidos del repositorio
└── 📄 README.md                    # Este archivo
```

---

## ⚡ Inicio Rápido

1. **Levanta el frontend estático:**
   ```bash
   npx serve ./frontend
   ```
   O abre `frontend/index.html` con **Live Server** en VS Code.

2. **Base de datos (Supabase):**
   Ejecuta `supabase/migrations/001_init_postgis.sql` en el SQL Editor de Supabase.

3. **Backend y Agentes (Railway / Local):**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm start
   ```

4. **Crea tu rama de trabajo** desde `develop` antes de modificar archivos (ver [`CONTRIBUTING.md`](./CONTRIBUTING.md)).

---

## 👥 Equipo y Responsabilidades

| Rol | Área Principal |
| :--- | :--- |
| **Diseño / Maquetación** | `frontend/index.html`, `frontend/assets/css/`, `frontend/assets/img/` |
| **Integración / Lógica** | `frontend/assets/js/legacy-modules/` |
| **Infraestructura & IA** | `supabase/`, `backend/`, `agents/` |
| **Revisión / Maintainer** | Pull Requests, ramas `develop` / `main` y despliegues |
