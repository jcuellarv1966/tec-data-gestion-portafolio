# 📖 Manual de Usuario — Tec Data

**Sistema de Gestión Integral de Activos Financieros**  
**Versión:** 1.0.0 · **Fecha:** 23 de diciembre de 2026  
**URL de producción:** https://tec-data-gestion-portafolio-r1ym.vercel.app/  
**Sprint:** S4 · H4 · Producto · Tarea T4.3 (Documentación de usuario final)

---

## 1. Introducción

Tec Data es una aplicación web para la gestión integral de activos financieros. Permite consultar cotizaciones en tiempo real, gestionar carteras de inversión, registrar movimientos transaccionales, configurar alertas de precios, generar reportes y administrar clientes con verificación KYC.

La aplicación está construida con React 19, Vite, Tailwind CSS y Supabase, y está desplegada en Vercel.

---

## 2. Acceso al Sistema

### 2.1 Inicio de Sesión (Login)

**Ruta:** `/login`

1. Abra la aplicación en su navegador.
2. Ingrese su **correo electrónico** en el campo correspondiente.
3. Ingrese su **contraseña**.
4. Opcional: marque **"Recordar sesión"** si desea mantener la sesión activa.
5. Haga clic en **"Entrar"**.

También puede iniciar sesión con **Google Workspace** usando el botón correspondiente.

> **Nota:** Si no tiene una cuenta activa, contacte al administrador del sistema para crear su perfil.

### 2.2 Verificación en Dos Pasos (MFA)

**Ruta:** `/login/verify`

Después de ingresar sus credenciales, el sistema solicitará un **código TOTP de 6 dígitos**:

1. Abra su aplicación de autenticación (Google Authenticator, Authy, etc.).
2. Obtenga el código de 6 dígitos.
3. Ingrese cada dígito en los campos individuales (el cursor se mueve automáticamente al siguiente campo).
4. Haga clic en **"Verificar y Acceder"**.

Si no recibe el código, puede solicitar que se **reenvíe** haciendo clic en el enlace correspondiente.

### 2.3 Recuperar Contraseña

**Ruta:** `/login/recover`

Si olvidó su contraseña:

1. Haga clic en **"¿Olvidaste tu contraseña?"** en la pantalla de login.
2. Ingrese su correo electrónico registrado.
3. Haga clic en **"Enviar enlace de recuperación"**.
4. Revise su bandeja de entrada y siga las instrucciones del enlace (válido por 60 minutos).

---

## 3. Panel de Mercado (Dashboard)

**Ruta:** `/`

El dashboard es la pantalla principal del sistema y muestra una visión general de sus carteras y cotizaciones activas.

### 3.1 Resumen de Carteras

Cada tarjeta muestra:
- **Nombre de la cartera** (ej. Cartera Principal, Conservadora, Agresiva).
- **Valor actual** en USD.
- **Rentabilidad** (porcentaje y tendencia al alza o a la baja).
- **Progreso hacia el objetivo** (barra de progreso y meta en USD).

### 3.2 Cotizaciones en Vivo

Tabla de activos con:
- **Símbolo** (ej. XAU/USD, BTC/USD, AAPL).
- **Precio actual** en USD.
- **Variación 24h** con indicador visual de subida (▲ verde) o bajada (▼ rojo).
- **Estado** (en vivo / simulado).

> **Aviso:** Los datos pueden mostrarse en modo simulación si no hay una licencia comercial de datos vigente. Los precios de referencia no constituyen asesoramiento financiero.

---

## 4. Mercado y Cotizaciones en Tiempo Real

**Ruta:** `/mercado`

Esta pantalla muestra el listado completo de activos disponibles con cotizaciones obtenidas de proveedores de mercado (Gold API, Binance, Twelve Data, Finnhub).

### 4.1 Filtros por Categoría

Puede filtrar los activos por:
- **Todos** — Muestra todos los activos.
- **Materias primas** — Oro, plata, cobre, petróleo.
- **Cripto** — Bitcoin, Ethereum.
- **Índices** — S&P 500, NASDAQ.
- **Acciones** — Apple, Microsoft, Alphabet, Amazon, NVIDIA, Meta, Tesla.

### 4.2 Búsqueda de Activos

Use el campo de búsqueda para encontrar un activo por su **símbolo** o **nombre** (ej. "AAPL", "Oro", "Bitcoin").

### 4.3 Detalle de Activo

Haga clic en cualquier símbolo para ver el detalle del activo (**Ruta:** `/mercado/:symbol`):

- Gráfico de velas/líneas/puntos con rangos temporales.
- Precio actual, apertura, máximo y mínimo del día.
- Variación 24h y volatilidad.
- Rangos de precio del día.

### 4.4 Refrescar Datos

Haga clic en el botón **"Refrescar APIs"** para actualizar manualmente las cotizaciones de todos los activos.

---

## 5. Carteras de Inversión

**Ruta:** `/carteras`

Esta pantalla permite gestionar sus portafolios de inversión y ver las posiciones consolidadas.

### 5.1 Resumen de Carteras

Cada tarjeta de cartera muestra:
- Nombre de la cartera.
- Valor actual en USD.
- Rentabilidad (porcentaje).
- Progreso hacia el objetivo (barra visual y meta en USD).
- Estado (al alza / a la baja).

Haga clic en una tarjeta para filtrar las posiciones por esa cartera específica.

### 5.2 Valor Total Consolidado

Muestra el valor total de todas las carteras combinadas, con:
- Rentabilidad global.
- Número de posiciones activas.

### 5.3 Posiciones en Cartera

Tabla de posiciones con:
- **Activo** (enlace al detalle del activo).
- **Cantidad** poseída.
- **Precio medio** de compra.
- **Precio último** (cotización actual).
- **Valor total** de la posición.
- **P&L** (Ganancia/Pérdida) con indicador de color.

### 5.4 Exportar Datos

Haga clic en **"Exportar CSV"** para descargar las posiciones en formato de hoja de cálculo.

### 5.5 Nuevo Movimiento

**Ruta:** `/carteras/:id/nuevo-movimiento`

Para registrar una compra o venta:

1. Seleccione la cartera desde el listado.
2. Haga clic en **"Nuevo movimiento"**.
3. Complete el formulario con:
   - Activo (símbolo).
   - Tipo (Compra / Venta).
   - Cantidad.
   - Precio por unidad.
   - Fecha del movimiento.
4. Haga clic en **"Guardar y continuar"**.

---

## 6. Clientes y KYC

**Ruta:** `/clientes`  
**Nuevo cliente:** `/clientes/nuevo`

Esta sección permite administrar los clientes del sistema, incluyendo su proceso de verificación KYC (Conozca a su Cliente).

### 6.1 Listado de Clientes

Cada cliente muestra:
- Nombre completo.
- Correo electrónico.
- Perfil de riesgo (Conservador, Moderado, Agresivo).
- Estado KYC (Pendiente, Verificado, Rechazado).
- Estado general (Activo, Bloqueado).
- Fecha de último contacto.

### 6.2 Crear Nuevo Cliente

1. Haga clic en **"Nuevo cliente"**.
2. Complete los pasos del formulario KYC (4 pasos):
   - **Paso 1:** Datos personales (nombres, correo, documento de identidad).
   - **Paso 2:** Perfil de riesgo y contacto.
   - **Paso 3:** País de residencia.
   - **Paso 4:** Documentos KYC (identificación oficial y comprobante de domicilio).
3. Marque la casilla de **consentimiento** para tratamiento de datos personales.
4. Haga clic en **"Guardar y continuar"**.

---

## 7. Alertas y Notificaciones

**Ruta:** `/alertas`  
**Nueva alerta:** `/alertas/nueva`

Configure reglas para recibir notificaciones cuando se cumplan condiciones de precio.

### 7.1 Reglas de Alerta Existentes

Cada regla muestra:
- **Activo** (ej. BTC/USD, XAU/USD).
- **Condición** (Precio >, Variación 24h >, Volatilidad >, etc.).
- **Umbral** (valor de activación).
- **Estado** (Activa / Disparada).
- **Notificación** (Correo, In-app, Correo + in-app).
- **Último disparo** (fecha y hora o "—").

### 7.2 Crear Nueva Alerta

1. Haga clic en **"Nueva alerta"**.
2. Seleccione el activo.
3. Elija la condición de activación.
4. Ingrese el umbral de precio o porcentaje.
5. Seleccione el método de notificación.
6. Guarde la regla.

---

## 8. Reportes y Exportación

**Ruta:** `/reportes`  
**Vista previa:** `/reportes/:id/preview`

Genere y descargue reportes en formato PDF y CSV.

### 8.1 Tipos de Reporte

- **Estado de cartera** (PDF) — Resumen de valor y rentabilidad.
- **Movimientos** (CSV) — Listado de transacciones.
- **Auditoría de accesos** (PDF) — Registro de acciones de usuarios.
- **Valoración mensual** (PDF) — Valoración de posiciones por mes.

### 8.2 Generar un Reporte

1. Seleccione el tipo de reporte deseado.
2. Configure los filtros de fecha (desde / hasta) si aplica.
3. Haga clic en **"Generar reporte"**.
4. Una vez listo, haga clic en **"Descargar"** para obtener el archivo.

---

## 9. Auditoría y Seguridad

**Ruta:** `/auditoria`

Esta sección muestra el registro de actividades del sistema para fines de cumplimiento y seguridad.

### 9.1 Registro de Auditoría

Cada entrada muestra:
- **Hora** de la acción.
- **Actor** (usuario que realizó la acción).
- **Acción** (Consulta cartera, Alerta disparada, Creó cliente, Rotó secreto, etc.).
- **Tabla** afectada en la base de datos.

Todas las mutaciones generan un registro automático en `audit_log` (triggers de Supabase).

### 9.2 Control de Acceso (RBAC)

El sistema implementa control de acceso basado en roles:
- **admin** — Acceso completo al sistema.
- **gestor** — Gestión de carteras, clientes y alertas.
- **cliente** — Consulta de propias carteras y activos.

Las políticas de Row Level Security (RLS) protegen el acceso a los datos en Supabase.

### 9.3 Autenticación de Dos Pasos (MFA)

El sistema soporta autenticación TOTP para mayor seguridad. Cada inicio de sesión requiere el código de verificación además de la contraseña.

---

## 10. Ajustes y Preferencias

**Ruta:** `/ajustes`  
**Modo oscuro:** `/ajustes/tema`

### 10.1 Perfil de Usuario

Configure:
- **Idioma** (Español / Inglés).
- **Moneda de presentación** (USD, EUR, CRC).
- **Tema de interfaz** (Claro / Oscuro).

### 10.2 Umbrales de Alerta Predeterminados

Configure los umbrales por defecto para nuevas alertas:
- Variación de precio.
- Volatilidad diaria.
- Caída acumulada (5 días).

### 10.3 Seguridad

Verifique el estado de la **autenticación en dos pasos (MFA)** (TOTP activado/desactivado).

---

## 11. Aviso de Riesgo y Licencias

**Ruta:** `/aviso-riesgo`

### 11.1 Aviso Legal

Los datos de mercado mostrados en la aplicación:
- Pueden tener retraso respecto al precio vigente.
- No constituyen asesoramiento financiero.
- Son de referencia y pueden estar en modo simulación sin licencia comercial vigente.

### 11.2 Licencias de Datos

| Proveedor | Tipo de datos | Licencia |
|-----------|--------------|----------|
| Gold API | Oro, plata, cobre | Pública (sin clave) |
| Binance | Criptomonedas | Pública (sin clave) |
| Twelve Data | Acciones, índices | Requiere plan comercial |
| Finnhub | Acciones, índices | Requiere clave de API |

> **Importante:** Sin una licencia comercial vigente de Twelve Data, algunos precios de acciones se muestran en modo simulación.

---

## 12. Utilidades

### 12.1 Búsqueda Global

**Ruta:** `/busqueda`

Busque en todo el sistema: clientes, activos, movimientos y carteras.

### 12.2 Estado de Fuentes

**Ruta:** `/fuentes`

Vea el estado de cada proveedor de datos de mercado (conectado, última actualización, tipo de datos).

### 12.3 CRM Leads

**Ruta:** `/leads`

Gestione oportunidades de negocio (leads) con estado, valor estimado y gestor asignado.

### 12.4 Publicaciones

**Ruta:** `/publicaciones`

Programe y gestione publicaciones en redes sociales (Facebook) sobre oportunidades de inversión y análisis de mercado.

### 12.5 Panel Móvil

**Ruta:** `/movil`  
**Clientes móvil:** `/movil/clientes`

Vista optimizada para dispositivos móviles con las funciones principales del sistema.

---

## 13. Preguntas Frecuentes (FAQ)

| Pregunta | Respuesta |
|----------|-----------|
| ¿Cómo accedo al sistema? | Use su correo y contraseña en `/login`, luego el código MFA de 6 dígitos. |
| ¿Qué hago si olvidé mi contraseña? | Use la opción "Recuperar contraseña" y siga el enlace enviado a su correo. |
| ¿Los precios son en tiempo real? | Depende del proveedor y la licencia. Algunos datos pueden estar en modo simulación. |
| ¿Cómo exporto mis posiciones? | En Carteras, haga clic en "Exportar CSV". |
| ¿Cómo creo una alerta de precio? | Vaya a Alertas > Nueva alerta y configure la condición y umbral. |
| ¿Quién puede ver mis datos? | Solo usuarios con roles autorizados (RLS en Supabase protege el acceso). |
| ¿Cómo descargo un reporte? | En Reportes, seleccione el tipo, genere y haga clic en Descargar. |

---

## 14. Soporte

Para asistencia técnica o consultas sobre el uso del sistema, contacte al administrador del proyecto o al responsable de soporte de Tec Data.

---

**Fin del manual de usuario**  
*Generado automáticamente como parte de la tarea T4.3 del Sprint 4 (H4 · Producto).*
