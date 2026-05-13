-- ==========================================
-- KMT - Shop Floor Control System
-- Script de Datos Maestros (Seed Data)
-- ==========================================

USE KRCP_ShopFloor;
GO

-- 1. Insertar Roles de Usuario
INSERT INTO AppUserRole (Name)
VALUES 
    ('Técnico / Operador'),
    ('Ingeniería / Admin');
GO

-- 2. Insertar Usuario Técnico de Prueba
INSERT INTO AppUser (AppUserRoleId, FullName, Email, IsActive)
VALUES 
    (1, 'Carlos Mendoza (Técnico Líder)', 'carlos.mendoza@komatsu-mitsui.test', 1),
    (2, 'Admin de Planificación', 'admin.kmt@komatsu-mitsui.test', 1);
GO

-- 3. Insertar Equipos
INSERT INTO Equipment (SerialNumber, Model)
VALUES 
    ('SN-PC210-9901', 'Excavadora PC210'),
    ('SN-930E-8802', 'Camión Minero 930E'),
    ('SN-WA900-7703', 'Cargador Frontal WA900');
GO

-- 4. Insertar Catálogo de Motivos de Parada
-- Paradas No Planificadas (Unplanned)
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Falta de repuesto', 'Unplanned', 'almacen@komatsu-mitsui.test');
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Máquina no disponible / Falla', 'Unplanned', 'mantenimiento@komatsu-mitsui.test');
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Falta de personal', 'Unplanned', 'rrhh@komatsu-mitsui.test');

-- Paradas Planificadas (Planned)
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Inspección de calidad', 'Planned', 'calidad@komatsu-mitsui.test');
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Prueba de flexión y estrés', 'Planned', 'ingenieria@komatsu-mitsui.test');
INSERT INTO DowntimeReason (Name, Type, NotifyEmails) VALUES ('Espera de aprobación del cliente', 'Planned', 'comercial@komatsu-mitsui.test');
GO

-- 5. Insertar Órdenes de Servicio Iniciales (Para poblar el Kanban)
-- Nota: Usamos las IDs de Equipo y Usuario que acabamos de insertar
INSERT INTO ServiceOrder (EquipmentId, AssignedAppUserId, Code, Status, CurrentStage, IsAstApproved, CreatedAt)
VALUES 
    (1, 1, 'OS-2026-001', 'TODO', 'Lavado Inicial', 1, GETDATE()),
    (2, 1, 'OS-2026-002', 'TODO', 'Desensamble', 0, GETDATE()),
    (3, 1, 'OS-2026-003', 'TODO', 'Evaluación', 1, GETDATE());
GO

PRINT '¡Datos maestros y órdenes de prueba insertados con éxito!';
