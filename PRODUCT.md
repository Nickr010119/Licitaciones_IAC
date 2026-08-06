# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Empresas de ingeniería, infraestructura y construcción en Colombia y Latinoamérica; específicamente el equipo directivo, gerentes de licitaciones, ingenieros BIM y analistas legales/financieros de **INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.)**, NIT 811.004.721-2.

## Product Purpose

Optimizar y acelerar el ciclo completo de licitaciones públicas y privadas mediante Inteligencia Artificial (Gemini RAG) y analítica CRM. El sistema audita de forma instantánea pliegos de condiciones contra la capacidad real certificada en el RUP 2026, Estados Financieros 2025 y experiencia corporativa, generando diagnósticos de viabilidad Go/No-Go, matrices RAG de cumplimiento, cartas de observaciones NTC-ISO 19650, cotizaciones oficiales Bentley Systems y un pipeline CRM con métricas en tiempo real.

## Positioning

Único SaaS CRM en el mercado colombiano que integra evaluación RAG corporativa con la normativa **NTC-ISO 19650 (BIM Forum Colombia / Camacol)** y la Suite Tecnológica **Bentley Systems** (*OpenBuildings, MicroStation, SYNCHRO 4D, ProjectWise CDE*), respaldado por la experiencia de IAC S.A.S.

## Operating Context

- **Revisión de pliegos de condiciones**: Carga masiva de documentos en formato PDF y TXT.
- **Evaluación Go/No-Go**: Cálculo automatizado del Score de Viabilidad (0 - 100 puntos) con sustento RAG.
- **Gestión CRM de Pipeline**: Clasificación de procesos licitatorios en estado *Activo*, *Cerrado Ganado* (con justificación de adjudicación) y *Cerrado Perdido* (con causales de pérdida).
- **Entregables descargables/exportables**: Matriz RAG, Carta de Observaciones en Markdown y Cotización detallada de licenciamiento BIM.

## Capabilities and Constraints

- **Backend**: FastAPI (Python 3.13) con motor RAG (Google Gemini 2.5 Flash), lectura de PDFs (`pypdf`), persistencia local JSON (`data/processes.json`) y sincronización con Supabase PostgreSQL.
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons, diseño responsivo optimizado para alta densidad de información.
- **Trazabilidad & Métricas**: Win Rate %, Pipeline Activo ($ COP), Cuantía Adjudicada ($ COP), Desglose por Tier de Viabilidad y Motivos de Cierre CRM.

## Brand Commitments

- **Nombre Corporativo**: INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.), NIT 811.004.721-2.
- **Estándar Técnico**: Norma NTC-ISO 19650, Códigos UNSPSC 43.23.15, 43.23.26, 81.10.17, 81.11.22.
- **Partner Tecnológico**: Bentley Systems (OpenBuildings, SYNCHRO 4D, OpenRoads, ProjectWise).

## Evidence on Hand

- `Certificados_Experiencia_Bentley.pdf`
- `Estados_Financieros_IAC_2025_2024.pdf`
- `RUP_IAC_2026.pdf`
- `Gestion_Informacion_BIM_ISO19650.pdf`
- `precios_bim.csv`

## Product Principles

1. **Precisión sin Ambigüedad**: Toda afirmación de cumplimiento debe estar respaldada por folios, numerales del pliego y certificados del RUP.
2. **Operación de Alta Velocidad (Operate Mode)**: Interfaz sin fricción, rápida y clara para la toma de decisiones estratégicas Go/No-Go.
3. **Transparencia Financiera & Legal**: Claridad absoluta en cuantías, presupuestos BIM y causales de cierre CRM.
4. **Diseño Corporativo Minimalista**: Alto contraste, tipografía nítida y jerarquía clara para lectura intensiva de pliegos y datos.
