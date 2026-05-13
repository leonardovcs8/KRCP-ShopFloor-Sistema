-- ==========================================
-- KMT - Shop Floor Control System (Final v5)
-- Motor: Microsoft SQL Server (T-SQL)
-- ==========================================

USE KRCP_ShopFloor;
GO

-- --------------------------------------------------
-- 1. CREACIÓN DE TABLAS
-- --------------------------------------------------

-- --- SEGREGACIÓN Y SEGURIDAD (RF-04) ---
CREATE TABLE AppUserRole (
    AppUserRoleId INT IDENTITY(1,1) PRIMARY KEY,
    Name VARCHAR(50) NOT NULL -- 'Taller (Operator), Ingeniería (Admin)'
);
GO

CREATE TABLE AppUser (
    AppUserId INT IDENTITY(1,1) PRIMARY KEY,
    AppUserRoleId INT NOT NULL,
    FullName VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

-- --- ACTIVOS Y CONFIGURACIÓN (NORMALIZACIÓN) ---
CREATE TABLE Equipment (
    EquipmentId INT IDENTITY(1,1) PRIMARY KEY,
    SerialNumber VARCHAR(50) NOT NULL UNIQUE,
    Model VARCHAR(50)
);
GO

CREATE TABLE DowntimeReason (
    DowntimeReasonId INT IDENTITY(1,1) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Type VARCHAR(20) NOT NULL, -- 'Planned / Unplanned'
    NotifyEmails VARCHAR(250)  -- Lista de correos para alertas automáticas
);
GO

-- --- NÚCLEO TRANSACCIONAL (ESCALABILIDAD) ---
CREATE TABLE ServiceOrder (
    ServiceOrderId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EquipmentId INT NOT NULL,
    AssignedAppUserId INT NOT NULL, -- Técnico responsable
    Code VARCHAR(20) NOT NULL UNIQUE, -- 'OS-2026-XXXX'
    Status VARCHAR(20) NOT NULL DEFAULT 'TODO', -- 'TODO, IN-PROCESS, DONE'
    CurrentStage VARCHAR(20), -- 'Disassembly, Assembly'
    IsAstApproved BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- --- HISTORIALES Y EVENTOS (SEGREGACIÓN DE DATOS PESADOS) ---
CREATE TABLE ServiceOrderStageHistory (
    ServiceOrderStageHistoryId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ServiceOrderId BIGINT NOT NULL,
    StageName VARCHAR(20) NOT NULL,
    StartTime DATETIME NOT NULL,
    EndTime DATETIME NULL
);
GO

CREATE TABLE DowntimeEvent (
    DowntimeEventId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ServiceOrderId BIGINT NOT NULL,
    DowntimeReasonId INT NOT NULL,
    StartTime DATETIME NOT NULL,
    EndTime DATETIME NULL,
    Comments NVARCHAR(MAX)
);
GO

CREATE TABLE RescheduleHistory (
    RescheduleHistoryId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ServiceOrderId BIGINT NOT NULL,
    ReasonText NVARCHAR(500) NOT NULL,
    NotifiedToPlanning BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- --- COMPONENTE DE INTELIGENCIA (RF-05 - INTEGRACIÓN REAL) ---
CREATE TABLE AiDiagnosticLog (
    AiDiagnosticLogId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ServiceOrderId BIGINT NOT NULL,
    InputSymptom NVARCHAR(MAX) NOT NULL, -- Lo que el técnico escribió
    AiSuggestion NVARCHAR(MAX) NOT NULL, -- Lo que Gemini/OpenAI respondió
    ConfidenceScore DECIMAL(5,2),
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);
GO

-- --------------------------------------------------
-- 2. CREACIÓN DE LLAVES FORÁNEAS (RELACIONES)
-- --------------------------------------------------

ALTER TABLE AppUser 
ADD CONSTRAINT FK_AppUser_AppUserRole 
FOREIGN KEY (AppUserRoleId) REFERENCES AppUserRole(AppUserRoleId);
GO

ALTER TABLE ServiceOrder 
ADD CONSTRAINT FK_ServiceOrder_Equipment 
FOREIGN KEY (EquipmentId) REFERENCES Equipment(EquipmentId);
GO

ALTER TABLE ServiceOrder 
ADD CONSTRAINT FK_ServiceOrder_AppUser 
FOREIGN KEY (AssignedAppUserId) REFERENCES AppUser(AppUserId);
GO

ALTER TABLE ServiceOrderStageHistory 
ADD CONSTRAINT FK_StageHistory_ServiceOrder 
FOREIGN KEY (ServiceOrderId) REFERENCES ServiceOrder(ServiceOrderId);
GO

ALTER TABLE DowntimeEvent 
ADD CONSTRAINT FK_DowntimeEvent_ServiceOrder 
FOREIGN KEY (ServiceOrderId) REFERENCES ServiceOrder(ServiceOrderId);
GO

ALTER TABLE DowntimeEvent 
ADD CONSTRAINT FK_DowntimeEvent_DowntimeReason 
FOREIGN KEY (DowntimeReasonId) REFERENCES DowntimeReason(DowntimeReasonId);
GO

ALTER TABLE RescheduleHistory 
ADD CONSTRAINT FK_RescheduleHistory_ServiceOrder 
FOREIGN KEY (ServiceOrderId) REFERENCES ServiceOrder(ServiceOrderId);
GO

ALTER TABLE AiDiagnosticLog 
ADD CONSTRAINT FK_AiDiagnosticLog_ServiceOrder 
FOREIGN KEY (ServiceOrderId) REFERENCES ServiceOrder(ServiceOrderId);
GO

PRINT '¡Base de datos KRCP_ShopFloor generada con éxito!';