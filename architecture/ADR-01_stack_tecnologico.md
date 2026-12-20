# ADR-01 · Stack tecnológico del frontend y backend

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se requiere definir la pila tecnológica para construir una SPA responsive, elegante y minimalista de gestión integral de activos financieros, con backend Supabase y 24 requisitos funcionales distribuidos en 8 sprints.

## 2. Decisión
Se adoptan las siguientes versiones validadas (consultadas en registros públicos el 19/12/2026):

| Capa | Tecnología | Versión | Rol |
|---|---|---|---|
| Frontend UI | React | 19.3.1 | Interfaz declarativa y componentes |
| Servidor de desarrollo/build | Vite | 8.4.4 | Servidor de desarrollo y empaquetado (Rolldown) |
| Estilos | Tailwind CSS | 4.3.5 | Sistema de estilos utility-first, plugin `@tailwindcss/vite` |
| Iconografía | Lucide React | 1.94.0 | Iconos SVG tree-shakeable, accesibles |
| Backend | Supabase | Última estable | PostgreSQL, Auth, RLS, Realtime, Edge Functions, Storage |
| Node.js | 20.19+ / 22.12+ | Requisito de Vite 8 |

## 3. Justificación
- React 19 permite reutilizar código del dashboard AURUM existente.
- Vite 8 usa Rolldown, ofrece HMR rápido y exige Node 20.19+ o 22.12+.
- Tailwind 4 se instala como plugin de Vite y se importa con `@import "tailwindcss"`, sin archivo de configuración tradicional.
- Lucide exporta cada icono como componente React optimizado, tree-shakeable y con soporte TypeScript y accesibilidad.
- Supabase entrega PostgreSQL completo con Auth, Storage, Realtime y Edge Functions en un solo servicio, reduciendo el tiempo de construcción del backend.

## 4. Consecuencias
- Fijar versiones exactas en `package.json` y usar lockfile para reproducibilidad.
- El equipo conoce React y Tailwind por proyectos previos; se capacita en Supabase en Sprint 2.
- Node 20.19+ o 22.12+ requerido en entornos de desarrollo y CI.

## 5. Relación con otros ADR
- ADR-02: define la arquitectura de 4 capas que usa este stack.
- ADR-03: define el modelo de datos sobre Supabase Postgres.
- ADR-04: define autenticación y autorización sobre Supabase Auth + RLS.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19  
**Checkpoint:** Gate E (Sprint 0) — Cerrado