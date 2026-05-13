# KRCP ShopFloor Management System 🚀

**Komatsu-Mitsui Remanufacturing Center Project (KRCP)**

El **KRCP ShopFloor Management System** es una solución de gestión de piso de taller de grado industrial diseñada específicamente para Komatsu-Mitsui. Su propósito es digitalizar el control de mantenimiento y ensamble, ofreciendo un tablero Kanban en tiempo real, seguimiento de KPIs de eficiencia y un asistente de Inteligencia Artificial integrado para ayudar a los técnicos en el diagnóstico de equipos pesados.

---

## 🛠️ Guía de Instalación Rápida

Sigue estos pasos para desplegar el sistema localmente en tu entorno de desarrollo:

### 1. Base de Datos (SQL Server)
1. Abre tu gestor de base de datos (SSMS o Azure Data Studio).
2. Ejecuta el archivo `docs/Creacion_Tablas.sql` para construir el esquema relacional.
3. Ejecuta el archivo `docs/datos_maestros.sql` para insertar la data semilla (Equipos, Usuarios, Motivos de Parada y Órdenes Iniciales).

### 2. Backend (.NET 8)
1. Navega al directorio del backend: `cd KRCP_ShopFloorAPI`
2. Configura las credenciales: Crea un archivo `.env` en la raíz de `KRCP_ShopFloorAPI` tomando como base `.env.example`.
   ```env
   # Ejemplo de .env
   CONNECTION_STRING="Server=TU_SERVIDOR;Database=KRCP_ShopFloor;Trusted_Connection=True;TrustServerCertificate=True;"
   GROQ_API_KEY="tu_llave_de_groq_aqui"
   RESEND_API_KEY="tu_llave_de_resend_aqui"
   ```
3. Ejecuta el servidor: `dotnet run` (el backend se levantará en `http://localhost:5086`).

### 3. Frontend (React + Vite)
1. Navega al directorio del frontend: `cd frontend`
2. Instala las dependencias: `npm install`
3. Configura las variables de entorno del cliente: Crea un archivo `.env` en la raíz de la carpeta `frontend` y establece la ruta del backend:
   ```env
   VITE_API_BASE_URL="http://localhost:5086/api"
   ```
4. Inicia la aplicación: `npm run dev` (el frontend se levantará en `http://localhost:5173`).

---

## 🚀 Despliegue Manual (Producción Local sin Contenedores)

Si deseas desplegar el sistema directamente sobre la máquina host para un entorno de producción local, sigue este flujo:

1. **Paso 1: Restaurar dependencias**
   * En el Backend: Ejecuta `dotnet restore` para descargar todas las dependencias NuGet.
   * En el Frontend: Ejecuta `npm install` para instalar los paquetes de Node.js.

2. **Paso 2: Configuración de Entorno**
   * El sistema está optimizado para funcionar sobre un servidor **SQL Server local**. Asegúrate de que el servicio esté corriendo.
   * **Backend:** Copia el archivo `.env.example` en la raíz de `KRCP_ShopFloorAPI`, renómbralo a `.env` y rellena las credenciales (`CONNECTION_STRING`, `GROQ_API_KEY`, `RESEND_API_KEY`).
   * **Frontend:** Crea un archivo `.env` en la raíz de `frontend` y configura la ruta pública de tu API de producción (ej: `VITE_API_BASE_URL="http://mi-servidor.local:5086/api"`).

3. **Paso 3: Compilación y Ejecución (Release)**
   * **Backend:** Ejecuta `dotnet build -c Release` seguido de `dotnet run -c Release`. La API quedará escuchando las peticiones en el puerto configurado. La comunicación entre Frontend y Backend ya está gestionada mediante políticas CORS flexibles establecidas en `Program.cs`.
   * **Frontend:** Ejecuta `npm run build` para generar la carpeta estática `dist/` que podrás servir utilizando IIS, Nginx o simplemente instalando el paquete `serve` de npm (`npx serve -s dist`).

---

## 📋 Matriz de Requerimientos Funcionales (RF)

| ID | Funcionalidad | Descripción de la Implementación |
| :--- | :--- | :--- |
| **RF-01** | Tablero Kanban | Panel interactivo con columnas TO DO, IN-PROCESS y DONE para gestionar órdenes. |
| **RF-02** | Control de Paradas | Sistema de "Stop" con categorización de motivos (Planificados y No Planificados). |
| **RF-03** | Dashboard de KPIs | Tarjetas indicadoras de OS Activas, Eficiencia, Paradas Hoy y Tiempo Ciclo Promedio. |
| **RF-04** | Exportación de Datos | Reporte transaccional descargable en formato CSV compatible con MS Excel (UTF-8 BOM). |
| **RF-05** | Asistente IA | Integración de IA Predictiva con Llama-3 (Groq API) para diagnósticos de fallas de maquinaria. |
| **RF-06** | Notificaciones Push | Integración de Resend API para alertar vía email sobre reprogramaciones del taller. |

---

## 🔒 Notas de Seguridad

El sistema sigue los más estrictos estándares de la industria en cuanto a gestión de secretos:
* **Desacoplamiento de Credenciales:** Todas las claves de API (Groq, Resend) y Cadenas de Conexión se han extraído del código fuente y del archivo rastreado `appsettings.json`.
* **Uso de `.env`:** El entorno lee los secretos exclusivamente desde las variables del sistema en tiempo de ejecución (mediante `DotNetEnv`), previniendo fugas de credenciales en repositorios de Git.
* **Consultas SQL Parametrizadas:** El patrón de inyección de `Dapper` protege el núcleo transaccional contra vulnerabilidades de *SQL Injection*.

---

## 📚 Documentación y Modelado de Datos

Toda la estructura arquitectónica de la base de datos ha sido rigurosamente documentada. En el directorio `/docs` de este repositorio encontrarás los siguientes recursos fundamentales para la ingeniería del sistema:

* **Modelo Entidad-Relación:** `docs/Modelo Entidad-Relacion.png` (Diagrama visual del esquema de la base de datos).
* **Diccionario de Datos:** `docs/KRCP_Diccionario_de_Datos.docx` (Definición exhaustiva de tablas, campos, tipos de datos y constraints).

---

## 🏗️ Arquitectura de Integración

Este sistema aprovecha un diseño limpio (Clean Architecture) implementando un patrón de inyección de dependencias transitorio y de ámbito (Scoped) en .NET 8. 
Las integraciones externas no acoplan la lógica del negocio:
* **Groq API (IA):** El `ServiceOrderService` se comunica mediante `HttpClient` al motor de *Llama-3*, persistiendo el log del diagnóstico sugerido directamente a la base de datos SQL Server sin entorpecer el hilo del controlador.
* **Resend API (Emails):** Cuenta con una interfaz dedicada `IEmailService` que se dispara asíncronamente en el endpoint de reprogramación. Así, el sistema notifica de inmediato al equipo de supervisión garantizando un flujo transaccional fluido en la interfaz del operario.
