CREATE DATABASE IF NOT EXISTS agrotech_db


USE agrotech_db;

CREATE TABLE IF NOT EXISTS registro_historico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha_evento DATETIME NOT NULL,
    cultivo VARCHAR(100) NOT NULL DEFAULT 'Orquídeas',
    tipo_evento VARCHAR(60) NOT NULL, -- Ej: 'Riego programado', 'Recordatorio de riego'
    humedad DECIMAL(5,2) NULL,
    temperatura DECIMAL(4,1) NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'Completado',
    observacion VARCHAR(255) NULL
);

INSERT INTO registro_historico (fecha_evento, cultivo, tipo_evento, humedad, temperatura, estado, observacion)
VALUES
('2026-11-28 22:33:00', 'Orquídeas', 'Riego programado', 74.0, 21.5, 'Completado', 'Riego ejecutado según calendario'),
('2026-11-28 22:29:00', 'Orquídeas', 'Recordatorio de riego', 71.2, 21.6, 'Completado', 'Notificación mostrada al usuario'),
('2026-11-28 22:22:00', 'Orquídeas', 'Recordatorio de riego', 65.0, 22.0, 'Completado', 'Notificación mostrada al usuario'),
('2026-11-28 22:19:00', 'Orquídeas', 'Recordatorio de riego', 58.4, 23.1, 'Completado', 'Notificación mostrada al usuario');