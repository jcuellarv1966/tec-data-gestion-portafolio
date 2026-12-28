# TEC DATA — Manual de Usuario

## 1. Introducción

TEC DATA es una plataforma de Gestión Integral de Activos Financieros diseñada para ayudar a gestores de cartera y asesores financieros a monitorear, analizar y administrar activos de inversión en tiempo real.

Este manual cubre las funcionalidades principales de la aplicación y los pasos para realizar las operaciones más comunes.

---

## 2. Acceso al Sistema

### 2.1 Inicio de Sesión

1. Abre la aplicación en tu navegador web.
2. En la página de inicio de sesión, ingresa tu **correo electrónico** y **contraseña**.
3. Haz clic en el botón **"Entrar"**.
4. Si olvidaste tu contraseña, haz clic en **"¿Olvidaste tu contraseña?"** para iniciar el proceso de recuperación.

### 2.2 Autenticación de Dos Factores (2FA)

Si tu cuenta tiene habilitada la autenticación de dos factores, después de ingresar tus credenciales se te solicitará un código de verificación. Ingresa el código generado por tu aplicación de autenticación (ej. Google Authenticator) y haz clic en **Verificar**.

---

## 3. Panel Principal (Dashboard)

Al iniciar sesión, serás redirigido al panel principal donde encontrarás:

### 3.1 Resumen de Carteras

Visualiza el valor total y rentabilidad de cada cartera que administras:
- **Cartera Principal**
- **Cartera Conservadora**
- **Cartera Agresiva**

Cada tarjeta muestra:
- Nombre de la cartera
- Rentabilidad actual (%)
- Valor total en USD
- Progreso hacia el objetivo

### 3.2 Tabla de Cotizaciones

La tabla de cotizaciones muestra los activos del mercado en tiempo real:

| Columna | Descripción |
|---------|-------------|
| Símbolo | Identificador del activo (ej. AAPL, BTC/USD, XAU/USD) |
| Precio | Precio actual en USD |
| Variación 24h | Cambio porcentual en las últimas 24 horas |
| Estado | Estado del activo (live/delayed) |

**Colores:**
- ▲ Verde: Precio al alza
- ▼ Rojo: Precio a la baja

---

## 4. Mercado

La sección de mercado permite explorar activos en detalle:

### 4.1 Filtros

Puedes filtrar los activos por:
- **Categoría:** Todos, Materias primas, Cripto, Índices, Acciones  
  La categoría **Acciones** incluye tanto las acciones semilla como las dadas de alta en la base de datos (por ejemplo `ANT` Anthropic y `SHOP` Shopify).
- **Búsqueda:** Busca por símbolo o nombre de activo
- **Limpiar caché / Refrescar APIs:** «Limpiar caché» descarta el snapshot local y reinicia los respaldos; «Refrescar APIs» vuelve a consultar los proveedores (con un breve throttle de 10 s).

### 4.2 Detalle de Activo

Al hacer clic en un activo, accedes a su página de detalle donde encontrarás:

- **Precio actual** en tiempo real
- **Variación 24h** con indicador visual de tendencia
- **Gráfico interactivo** con tres modos de visualización:
  - **Líneas:** Gráfico de línea continua
  - **Velas:** Gráfico de velas (OHLC)
  - **Puntos:** Gráfico de puntos dispersos
- **Rangos temporales:** 1D, 1S, 1M, 1A
- **Datos OHLC:** Apertura, Máximo, Mínimo, Cierre

### 4.3 Acciones Rápidas

Desde la página de detalle puedes:
- **Comprar:** Iniciar una orden de compra del activo
- **Vender:** Iniciar una orden de venta del activo
- **Actualizar precio:** Refrescar los datos de mercado manualmente

---

## 5. Carteras

La sección de carteras permite administrar tus portafolios de inversión:

### 5.1 Ver Cartera

Desde la lista de carteras, puedes:
- Ver el valor total y rentabilidad de cada cartera
- Acceder al detalle de una cartera específica haciendo clic en su nombre

### 5.2 Detalle de Cartera

En la página de detalle de una cartera encontrarás:

- **Posiciones:** Lista de activos que componen la cartera con su cantidad, precio medio y valor actual
- **P&L:** Ganancia o pérdida no realizada por posición
- **Datos OHLC:** Información de apertura, máximo, mínimo y cierre

### 5.3 Nuevo Movimiento

Para registrar una compra o venta:

1. Ve a **Carteras** y selecciona una cartera
2. Haz clic en **"Nuevo movimiento"**
3. Selecciona el activo, tipo (Compra/Venta), cantidad y precio
4. Revisa los datos y confirma el movimiento

---

## 6. Alertas

La sección de alertas permite configurar notificaciones cuando un activo alcance cierto precio:

### 6.1 Crear Alerta

1. Ve a la sección **Alertas**
2. Haz clic en **"Nueva alerta"**
3. Selecciona el activo y la condición (ej. "Precio superior a")
4. Ingresa el umbral de precio
5. Selecciona el método de notificación (Correo, In-app, o ambos)
6. Guarda la alerta

### 6.2 Gestión de Alertas

Desde la lista de alertas puedes:
- Ver el estado de cada alerta (Activa, Disparada)
- Editar o eliminar alertas existentes
- Ver cuándo se disparó por última vez una alerta

---

## 7. Preferencias

Desde el menú de ajustes puedes configurar:

### 7.1 Modo Oscuro

Activa o desactiva el modo oscuro para mejorar la legibilidad en entornos con poca luz.

### 7.2 Configuración de Cuenta

Gestiona tu información de perfil y preferencias de notificación.

---

## 8. Auditoría

La sección de auditoría muestra un registro de acciones realizadas en el sistema:

- **Consultas de cartera:** Cuándo y quién consultó cada cartera
- **Alertas disparadas:** Cuándo se activó una alerta de precio
- **Rotación de secretos:** Cuándo se actualizaron las claves de API

Esta información es útil para auditorías de seguridad y cumplimiento.

---

## 9. Accesibilidad

TEC DATA está diseñado siguiendo las pautas de accesibilidad WCAG 2.2 AA:

- Navegación completa por teclado
- Etiquetas descriptivas en todos los campos de formulario
- Texto alternativo en iconos y elementos gráficos
- Contraste de colores adecuado
- Soporte para lectores de pantalla

---

## 10. Soporte

Si experimentas problemas o tienes preguntas sobre el uso de TEC DATA, contacta a tu gestor de cuenta o al equipo de soporte técnico.

---

**Última actualización:** 22 de diciembre de 2026  
**Versión:** 1.0.0
