# 🎨 Guía Visual y de Maquetación

Este documento está diseñado para que cualquier integrante del equipo pueda entender, modificar y escalar la parte visual de `frontend/` de forma rápida, ordenada y sin romper el diseño existente.

---

## 🧱 1. Anatomía del Documento HTML

El archivo `frontend/index.html` respeta la separación semántica de bloques:

```text
<body>
 ├── <header class="site-header">     → Navegación y barra superior
 ├── <main class="site-main">         → Contenedor principal (#root de la app)
 └── <footer class="site-footer">     → Pie institucional / metadatos
```

> 💡 **Regla de oro:** Usa comentarios delimitadores en el HTML para facilitar la lectura visual:
> ```html
> <!-- ==================== INICIO: CONTENEDOR PRINCIPAL ==================== -->
> ...
> <!-- ==================== FIN: CONTENEDOR PRINCIPAL ==================== -->
> ```

---

## 🎨 2. Sistema de Diseño (Design Tokens)

Todos los colores, tipografías y espaciados están centralizados en `frontend/assets/css/tokens.css` (con soporte automático y manual `[data-theme="dark"]`). **Nunca escribas colores hexadecimales sueltos** en `components.css`; usa siempre las variables CSS definidas.

### Paleta de Tokens Activa (Movi-Caracas) + Base Semántica

| Token CSS | Uso Recomendado | Referencia Visual |
| :--- | :--- | :--- |
| `--brand` / `--color-primary` | Botones principales, enlaces activos | `#0A7F6E` (Verde Movi) / `#2563EB` |
| `--ok` / `--color-secondary` | Estados óptimos, acentos | `#10B981` (Verde) |
| `--bg` / `--color-bg` | Fondo general de la página | `#F4F7F6` / `#F8FAFC` |
| `--card` / `--color-surface` | Tarjetas, modales, contenedores | `#FFFFFF` (Blanco) |
| `--ink` / `--color-text` | Texto principal | `#0B1F1A` / `#0F172A` |
| `--muted` / `--color-muted` | Subtítulos, textos de ayuda | `#4A625D` / `#64748B` |

### Tipografía y Escala

* **Fuente Principal:** `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif` (`--f-sans`)
* **Fuente Monoespaciada:** `'JetBrains Mono', ui-monospace, monospace` (`--f-mono`)
* **Escala de Espaciados:** Múltiplos de `4px` (`--space-1: 4px`, `--space-2: 8px`, `--space-4: 16px`, `--space-6: 24px`).

---

## 🧩 3. Convención de Clases CSS (BEM Simplificado)

* **Bloque:** `.card` (componente independiente)
* **Elemento:** `.card__title`, `.card__image` (partes internas)
* **Modificador:** `.card--featured`, `.btn--disabled` (variaciones de estado/estilo)

### Estados Visuales vs. Lógica JS
* Las clases visuales usan nombres descriptivos (`.btn-brand`, `.btn-ghost`).
* Los ganchos para JavaScript usan prefijos `js-` o atributos `data-*` (ej. `data-action`, `data-tour`, `data-theme`). **No apliques estilos CSS a clases `js-`**.

---

## 🖼️ 4. Optimización de Recursos (`frontend/assets/img/`)

1. Usa formato **WebP** para fotografías y **SVG** para íconos y logotipos.
2. Nombra los archivos en minúsculas y separados por guiones (ej. `logo-movicaracas.svg`).
3. Incluye siempre el atributo `alt=""` descriptivo en cada etiqueta `<img>`.

---

## 📱 5. Puntos de Quiebre (Responsive)

Enfoque **Mobile-First**:

| Dispositivo | Breakpoint | Uso |
| :--- | :--- | :--- |
| **Móvil (Base)** | `< 640px` | Estilos por defecto y vista nativa PWA |
| **Tablet** | `@media (min-width: 768px)` | Ajuste de grillas y contenedores |
| **Escritorio** | `@media (min-width: 1024px)` | Vista dividida Pasajero + Kit a bordo |
