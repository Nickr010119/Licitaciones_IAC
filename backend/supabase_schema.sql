-- Script de Creación de Tabla en Supabase para SaaS CRM Licitaciones IA (IAC S.A.S.)

CREATE TABLE IF NOT EXISTS procesos_licitatorios (
    id TEXT PRIMARY KEY,
    estado_proceso TEXT DEFAULT 'Activo',
    fecha_cierre TEXT,
    motivo_cierre TEXT,
    titulo_licitacion TEXT NOT NULL,
    entidad_licitante TEXT NOT NULL,
    cuantia_estimada_cop NUMERIC,
    score_viabilidad_go_nogo INT,
    resumen_ejecutivo TEXT,
    requisitos JSONB,
    carta_observaciones_markdown TEXT,
    cotizacion_bim JSONB,
    cronograma_gantt JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Políticas RLS opcionales para acceso público de lectura/escritura (si RLS está habilitado)
ALTER TABLE procesos_licitatorios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir lectura pública" ON procesos_licitatorios
    FOR SELECT USING (true);

CREATE POLICY "Permitir inserción pública" ON procesos_licitatorios
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Permitir actualización pública" ON procesos_licitatorios
    FOR UPDATE USING (true);
