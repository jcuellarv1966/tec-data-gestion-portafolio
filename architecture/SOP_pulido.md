# SOP · Pulido de salidas y accesibilidad

** Versión:** 1.0.0 · **Fecha:** 2026-12-19 · **Dueño:** Piloto del Sistema
** Referencia:** `gemini.md` §7 (Formato de carga útil), `gemini.md` §4 (Invariante de accesibilidad WCAG 2.2 AA), `architecture/ADR-06_seguridad_secretos.md` (Aviso de riesgo RF-22)

> Este SOP se actualiza **antes** que el código. Si las reglas de formateo o accesibilidad cambian, editar este archivo primero.

---

## 1. Objetivo

Garantizar que todas las salidas del proyecto (JSON, Markdown, HTML) estén correctamente formateadas según `gemini.md` §7, y que la interfaz de usuario cumpla con los requisitos de accesibilidad WCAG 2.2 AA.

---

## 2. Entradas

- `gemini.md` §7 (Formato de carga útil: JSON, Markdown, Números, Moneda, Fechas).
- `gemini.md` §4 (Invariante de accesibilidad WCAG 2.2 AA).
- Archivos generados en `.tmp/` (JSON de pruebas y validación).
- Código fuente del frontend en `diseno_tecdat/frontend/src/`.

---

## 3. Reglas de formateo JSON

| Regla | Especificación |
|-------|----------------|
| Codificación | UTF-8 sin BOM |
| Claves | Ordenadas alfabéticamente |
| Indentación | 2 espacios |
| Comentarios | Prohibidos |
| Decimales | Como string (ej. `"3657.75"`) |
| `null` | Solo cuando la ausencia es semántica |
| Emojis | Prohibidos en salidas JSON |
| `schema_version` | Obligatorio en todo documento |

---

## 4. Reglas de formateo Markdown

| Regla | Especificación |
|-------|----------------|
| Sabor | GFM (GitHub Flavored Markdown) |
| Encabezados | Jerárquicos `#` / `##` / `###` |
| Tablas | Alineadas, sin celdas vacías sin marcar |
| HTML embebido | Prohibido salvo `<br/>` en celdas de tabla |

---

## 5. Reglas de presentación para humanos

| Tipo | Formato |
|------|---------|
| Números | Agrupador de miles como espacio fino; decimal como coma |
| Moneda | ISO-4217 + importe, ej. `USD 3,657.75` |
| Fechas legibles | `19 de diciembre de 2026` |
| Fechas máquina | `2026-12-19T00:00:00Z` |

---

## 6. Reglas de accesibilidad WCAG 2.2 AA (interfaz)

| Requisito | Verificación |
|-----------|--------------|
| Contraste de texto | Ratio mínimo 4.5:1 para texto normal, 3:1 para texto grande |
| Navegación por teclado | Todos los elementos interactivos alcanzables con Tab |
| Etiquetas de formulario | Todo `<input>` tiene `<label>` asociado o `aria-label` |
| Imágenes | Todo `` tiene `alt` descriptivo o `alt=""` si decorativa |
| Idioma de página | Atributo `lang` en `<html>` |
| Títulos de página | Cada página tiene `<title>` descriptivo |
| Estados de foco | Indicador visible de foco en elementos interactivos |
| Tamaño de toque mínimo | 44×44 px para elementos interactivos táctiles |
| Reducción de movimiento | Respetar `prefers-reduced-motion` |
| Aviso de riesgo visible | Datos pueden tener retraso; no es asesoramiento financiero (RF-22) |

---

## 7. Casos extremos

| Caso | Acción |
|------|--------|
| JSON con claves desordenadas | Re-serializar con `sort_keys=True` |
| Salida JSON con emoji | Eliminar emoji; registrar en `findings.md` §11 |
| Elemento sin contraste suficiente | Ajustar colores Tailwind para cumplir 4.5:1 |
| Input sin label | Agregar `<label>` o `aria-label` |
| Página sin `<title>` | Agregar título descriptivo |

---

## 8. Salidas esperadas

- Archivos JSON en `.tmp/` validados como correctamente formateados.
- Documentación Markdown en el proyecto con formato GFM consistente.
- Páginas del frontend con accesibilidad WCAG 2.2 AA verificable.
- Registro de cumplimiento en `progress.md` y `findings.md` §11.

---

## 9. Auto-templado

Cualquier fallo de cumplimiento de este SOP se corrige aquí primero, luego en el código o archivo afectado, y se registra en `findings.md` §11 con: fecha, error, causa, parche y prevención.

---

**Aprobado por:** Piloto del Sistema · **Fecha:** 2026-12-19  
**Fase:** P (Pulido) · **Estado:** Creado bajo Nivel Verde
