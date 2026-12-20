# ADR-02 · Arquitectura de 4 capas y componentes del sistema

**Fecha:** 2026-12-19  
**Estado:** Aprobado  
**Autor:** Piloto del Sistema  
**Sprint:** S0 · Tarea T0.1  

## 1. Contexto
Se debe definir la arquitectura general de la aplicación integral de gestión de activos financieros, separando fuentes de datos, lógica de negocio, base de datos y interfaz de usuario.

## 2. Decisión
Se adopta una arquitectura de 4 capas:

```
Capa 1 (Fuentes)  →  Capa 2 (Edge Functions)  →  Capa 3 (Supabase)  →  Capa 4 (SPA React)
   Twelve Data         Deno / TypeScript          PostgreSQL +          React 19 + Vite 8
   Gold API            (lógica de negocio)         Auth + RLS +          Tailwind 4 + Lucide
   Binance WS          (oculta claves)             Realtime + Edge       + Supabase JS
   Alpha Vantage       (sin credenciales cliente)  Functions + Storage   (SPA responsive)
```

- **Fuentes:** proveedores de datos de mercado (oro, cripto, acciones, índices) y Meta Graph API para publicaciones.
- **Edge Functions:** TypeScript sobre Deno, distribuidas globalmente; consultan proveedores, ocultan claves y responden webhooks.
- **Postgres/Auth/Realtime/Storage:** base de datos completa con políticas RLS fila por fila, autenticación JWT, cambios en tiempo real y almacenamiento de documentos KYC/reportes.
- **SPA React:** aplicación de página única, responsive, elegante y minimalista; despliegue estático.

## 3. Justificación
- Supabase reduce el tiempo de construcción del backend al proveer Postgres completo, API REST automática, autenticación JWT, Realtime y funciones edge en un solo servicio.
- La separación permite que la capa 2 (razonamiento/LLM) no ejecute lógica de negocio improvisada; solo razona, enruta y documenta.
- El código es determinista: el modelo razona, las capas 1 y 3 escriben lógica escrita.

## 4. Consecuencias
- Las Edge Functions son el único lugar donde se usa `service_role`; nunca en el cliente.
- Las cotizaciones y cambios de cartera se reflejan sin recargar mediante Supabase Realtime.
- Los documentos KYC y reportes se almacenan en Storage con políticas RLS; requieren plan de respaldo propio (no incluidos en backups de base de datos).

## 5. Relación con otros ADR
- ADR-01: define el stack tecnológico usado en cada capa.
- ADR-03: define el modelo de datos de la capa 3 (Postgres).
- ADR-04: define autenticación y autorización en la capa 3 y 4.
- ADR-05: define la ingesta de datos entre capas 1 y 2.

---
**Aprobado por:** Product Owner y Arquitecto · **Fecha:** 2026-12-19  
**Checkpoint:** Gate E (Sprint 0) — Cerrado