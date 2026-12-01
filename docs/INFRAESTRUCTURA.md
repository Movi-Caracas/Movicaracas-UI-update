# Plan de Maquetación, Funcionalidad e Infraestructura

Este documento define la arquitectura de interfaz, el flujo de datos geoespaciales (GeoJSON) y el plan de despliegue utilizando **Supabase**, **Railway**, **Visual Studio Code** y **GitHub / GitHub Desktop**.

---

## 1. Plan de Maquetación (UI/UX y Estructura de Vistas)

Enfoque **Map-First** con paneles modulares y responsivos:
1. **Vista Principal (Mapa Interactivo):** Lienzo Leaflet/MapLibre, búsqueda superior, panel lateral / bottom sheet de rutas, botones rápidos (centrar, reportar incidencia, tráfico/tema).
2. **Panel de Gestión de Rutas y Capas (GeoJSON):** Selector de capas (rutas, paradas, Metro de Caracas, municipios) y carga `.geojson`.
3. **Módulo de Usuario y Perfil:** Autenticación, historial, saldo QR/NFC.
4. **Kit a Bordo / Dashboard:** Conteo de pasajeros, validador, lotes sincronizados con Supabase.

---

## 2. Funcionalidad Core y Manejo de Datos GeoJSON

* **Almacenamiento Híbrido:** `.geojson` crudos en Supabase Storage (`geojson-uploads`) y geometrías parseadas en PostGIS.
* **Consultas Espaciales Dinámicas (Bounding Box):** Solo se solicitan rutas dentro del viewport visible (`GET /api/routes?bbox=minLon,minLat,maxLon,maxLat`).
* **Flujo en Tiempo Real:** Suscripciones Supabase Realtime / WebSockets para posiciones e incidencias.

---

## 3. Supabase (Base de Datos y Auth)

Implementado en [`supabase/migrations/001_init_postgis.sql`](../supabase/migrations/001_init_postgis.sql):
* Extensión `postgis` habilitada.
* Tablas: `profiles`, `routes_geojson` (con índice espacial `GIST`), `user_telemetry`, `route_events`.
* Bucket `geojson-uploads` y políticas **Row Level Security (RLS)**.

---

## 4. Railway (Backend, API y Procesamiento)

Implementado en [`backend/`](../backend/):
* **API Gateway (`src/server.js`):** Caché en Redis + consultas PostGIS + proxy hacia la IA Orquestadora.
* **Worker GeoJSON (`src/worker.js`):** Validación GeoJSON, simplificación Douglas-Peucker (`src/lib/douglasPeucker.js`) e inserción en PostGIS.
* **Variables de Entorno (`backend/.env.example`):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `REDIS_URL`, `AI_ORCHESTRATOR_API_KEY`, `FRONTEND_URL`.
