# 🤝 Guía de Contribución y Buenas Prácticas

Seguir estas normas garantiza que el historial de Git sea limpio y que el trabajo en equipo fluya sin fricciones.

---

## 🌿 1. Flujo de Ramas (Git Flow Simplificado)

Nunca hagas commits directamente a `main`. Crea siempre una rama desde `develop` (o `main` si no existe `develop`):

| Prefijo | Cuándo usarlo | Ejemplo |
| :--- | :--- | :--- |
| `ui/` | Cambios visuales, HTML, CSS o assets | `ui/ajustar-header-movil` |
| `feat/` | Nuevas funcionalidades o migración del repo base | `feat/integracion-login` |
| `fix/` | Corrección de errores visuales o lógicos | `fix/desbordamiento-tabla` |
| `docs/` | Actualizaciones en archivos Markdown | `docs/actualizar-guia-visual` |

---

## 📝 2. Formato de Commits (Conventional Commits)

```text
<tipo>(<alcance>): <descripción breve>
```

**Ejemplos correctos:**
* `style(css): agregar variables de color en tokens.css`
* `feat(legacy): integrar módulo de validación de formularios`
* `fix(html): corregir jerarquía de encabezados en sección hero`
* `docs(visual): documentar breakpoints responsive`

---

## ✅ 3. Checklist antes de abrir un Pull Request (PR)

- [ ] El documento `frontend/index.html` valida sin etiquetas abiertas o mal cerradas.
- [ ] Los cambios visuales se ven correctamente en **Móvil, Tablet y Escritorio**.
- [ ] No se han incluido colores o fuentes fijas fuera de `frontend/assets/css/tokens.css`.
- [ ] Si se integró código del repositorio anterior, se actualizó la tabla en `docs/INTEGRACION_LEGACY.md`.
- [ ] Se incluyeron **capturas de pantalla (Antes / Después)** en la descripción del PR si hubo cambios visuales.
