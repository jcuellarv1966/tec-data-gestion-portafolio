# 📊 Reporte de Cobertura de Pruebas — RNF-04

**Requisito:** RNF-04 · Cobertura de pruebas automatizadas ≥ 85 % de lógica crítica  
**Herramienta:** Vitest 3.2.7 + `@vitest/coverage-v8@3.2.7`  
**Fecha:** 23 de diciembre de 2026  
**Estado:** ⚠️ **PARCIAL** — Reporte de cobertura generado; umbral ≥ 85 % **no alcanzado a nivel global**

---

## 1. Resumen Ejecutivo

Se instaló `@vitest/coverage-v8@3.2.7` (alineado con Vitest 3.2.7) y se generó por primera vez el reporte de cobertura del frontend con `npx vitest run --coverage`.

| Métrica | Valor global | Meta RNF-04 | Estado |
|---------|--------------|-------------|--------|
| Statements | 12,69 % | ≥ 85 % | ❌ |
| Branches | 35,55 % | ≥ 85 % | ❌ |
| Functions | 24,24 % | ≥ 85 % | ❌ |
| Lines | 12,69 % | ≥ 85 % | ❌ |

**Pruebas ejecutadas:** 1 archivo · 8/8 pruebas pasadas (4 base + 4 del Sprint 5).

---

## 2. Cobertura por Archivo (archivos con pruebas)

| Archivo | Statements | Branches | Functions | Lines |
|---------|-----------|----------|-----------|-------|
| `Dashboard.tsx` | 100 % | 100 % | 100 % | 100 % |
| `PaginaNoEncontrada.tsx` | 100 % | 100 % | 100 % | 100 % |
| `mockData.js` | 100 % | 100 % | 100 % | 100 % |
| `Preferencias.tsx` | 94,28 % | 53,84 % | 100 % | 94,28 % |
| `RecuperarContrasena.tsx` | 87,95 % | 60 % | 100 % | 87,95 % |
| `Login.tsx` | 83,89 % | 63,63 % | 66,66 % | 83,89 % |
| `NuevaCartera.tsx` | 72,43 % | 60 % | 25 % | 72,43 % |

Los 24 archivos restantes (`Carteras.tsx`, `Clientes.tsx`, `Mercado.tsx`, `EstadoFuentes.tsx`, `NuevoCliente.tsx`, hooks, etc.) registran **0 %** de cobertura porque aún no tienen pruebas unitarias dedicadas, aunque varios están cubiertos por pruebas E2E de Playwright (8/8 en verde).

---

## 3. Interpretación Honesta

- El **reporte de cobertura ya existe y es reproducible** (`npx vitest run --coverage`), lo que cierra la brecha de ausencia de medición.
- El **umbral ≥ 85 % de lógica crítica NO se cumple**: la cobertura global es 12,69 % de statements.
- La cobertura sí alcanza 72–100 % en los 7 archivos que tienen pruebas unitarias, pero el resto del código crítico (especialmente `Carteras.tsx` con la valoración, `NuevoCliente.tsx` con KYC y `useLiveMarketData.ts` con proveedores) carece de pruebas unitarias.
- Las pruebas E2E (Playwright) validan flujos en navegador real pero **no se contabilizan en la cobertura de V8**.

---

## 4. Plan para Alcanzar RNF-04 ≥ 85 %

Se recomienda incorporar pruebas unitarias para la lógica crítica en el Sprint 6 o S7:

| Prioridad | Archivo | Casos mínimos sugeridos |
|-----------|---------|-------------------------|
| Alta | `Carteras.tsx` | Cálculo de valoración desde `holdings`, desde `transactions` + `quotes`, y rentabilidad desde costo base |
| Alta | `useLiveMarketData.ts` | Caché TTL, rate limiting, `fallbackMock`, normalización es-ES |
| Alta | `NuevoCliente.tsx` | Validación de campos, consentimiento, inserción en `clients` |
| Media | `EstadoFuentes.tsx` | Clasificación `Operativa` / `No disponible` / `Sin credenciales` |
| Media | `NuevaAlerta.tsx`, `NuevoMovimiento.tsx` | Validaciones de umbral y cálculo de importe/comisión |
| Media | Configurar `vitest.config.ts` | Umbral `thresholds` y `include` acotado a lógica crítica |

> Nota: La meta del plan habla de *"≥ 85 % de lógica crítica"*, no de todo el código. Al acotar el universo a los módulos de lógica crítica y añadir sus pruebas, el umbral es alcanzable sin exigir cobertura de componentes puramente presentacionales.

---

## 5. Archivos Generados / Modificados

- `app/package.json` y `app/package-lock.json` — `@vitest/coverage-v8@3.2.7` agregado como devDependency
- `app/coverage/coverage-final.json` — Evidencia cruda de cobertura (no versionada; ver `.gitignore`)
- `auditoria/reportes/22_cobertura_pruebas_RNF04.md` — Este reporte

---

**Veredicto:** ⚠️ **Medición de cobertura habilitada**. RNF-04 permanece parcial hasta alcanzar ≥ 85 % sobre la lógica crítica.
