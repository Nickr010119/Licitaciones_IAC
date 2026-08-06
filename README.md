# Licitaciones AI SaaS CRM - "IA en el ciclo de la licitación"

MVP Funcional del SaaS CRM de Licitaciones para análisis inteligente de pliegos de condiciones, auditoría de cumplimiento RAG, cotización automática de catálogo BIM Bentley Systems, carta de observaciones radicables y cronograma Gantt.

---

## 📁 Estructura del Proyecto

```
licitaciones-crm/
├── frontend/
│   ├── .env.local             # NEXT_PUBLIC_API_URL=http://localhost:8000
│   ├── .env.example
│   ├── package.json
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   └── components/
│       ├── Header.tsx          # Barra superior corporativa & badges
│       ├── FileUpload.tsx      # US-001: Drag & Drop PDF uploader
│       ├── ViabilityScore.tsx  # US-002: Radial Score (0-100) & Go/No-Go
│       ├── ComplianceMatrix.tsx# US-002: Matriz RAG con badges Emerald/Rose/Amber
│       ├── ObservationLetter.tsx# US-003: Carta de observaciones en Markdown con botón copiar
│       ├── BimBudgetTable.tsx  # US-004: Cotizador automático Catálogo Bentley BIM
│       └── GanttTimeline.tsx   # US-005: Gantt con banderas de alertas críticas
└── backend/
    ├── .env                    # GEMINI_API_KEY & USE_MOCK_DATA
    ├── .env.example
    ├── main.py                 # Servidor FastAPI y motor RAG/Gemini
    ├── schemas.py              # Esquemas Pydantic exactos del contrato
    ├── requirements.txt
    └── rag_docs/
        ├── perfil_empresa.txt  # [Reemplazable por tu perfil_empresa.pdf]
        ├── guia_gestion_bim.txt# [Reemplazable por tu guia_gestion_bim.pdf]
        └── precios_bim.csv     # Catálogo completo de 15 productos y servicios Bentley BIM
```

---

## 🚀 Guía de Inicio Rápido

### 1. Ejecutar el Backend (FastAPI)

1. Abrir terminal en la carpeta `/backend`:
   ```bash
   cd backend
   ```
2. Instalar dependencias (ya instaladas):
   ```bash
   pip install -r requirements.txt
   ```
3. Iniciar el servidor Uvicorn:
   ```bash
   python main.py
   ```
   El backend estará disponible en `http://localhost:8000` (documentación Swagger en `http://localhost:8000/docs`).

---

### 2. Ejecutar el Frontend (Next.js)

1. Abrir terminal en la carpeta `/frontend`:
   ```bash
   cd frontend
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Accede a la interfaz en `http://localhost:3000`.

---

## 📑 ¿Dónde subir tus propios archivos PDF de RAG?

Para que el sistema RAG utilice tus propios archivos de la empresa y guías técnicas:
1. Copia tu archivo de Perfil de Empresa en: `/backend/rag_docs/perfil_empresa.pdf` (o `.txt`).
2. Copia tu Guía Técnica BIM en: `/backend/rag_docs/guia_gestion_bim.pdf` (o `.txt`).
3. El motor RAG leerá automáticamente estos documentos para justificar las observaciones técnicas y evaluar el cumplimiento habilitante del consorcio.

---

## 🛍️ Catálogo Bentley Systems BIM (`precios_bim.csv`)

El archivo `/backend/rag_docs/precios_bim.csv` contiene 15 ítems oficiales de la suite Bentley Systems:
* `BEN-001`: Bentley OpenBuildings Designer (Software BIM Edificación)
* `BEN-002`: Bentley MicroStation SELECT (Software CAD/BIM)
* `BEN-003`: Bentley SYNCHRO 4D Construction Management (Planificación 4D)
* `BEN-004`: Bentley iTwin Experience (Gemelos Digitales Cloud)
* `BEN-005`: Bentley ContextCapture Center (Modelado de Realidad 3D)
* `BEN-006`: Bentley OpenRoads Designer (Infraestructura Vial)
* `BEN-007`: Bentley OpenBridge Modeler (Infraestructura Puentes)
* `BEN-008`: Bentley PLAXIS 3D (Geotecnia y Estructuras)
* `BEN-009`: Bentley ProStructures (Estructuras Acero/Concreto)
* `BEN-010`: Bentley ProjectWise Design Integration (CDE)
* `BEN-011`: Bentley STAAD.Pro Advanced (Análisis Estructural)
* `BEN-012`: Bentley OpenFlows WaterCAD (Simulación Hidráulica)
* `BEN-013`: Bentley AssetWise Reliability (Gestión de Activos)
* `BEN-014`: Servicio Configuración CDE ProjectWise (Servicios BIM)
* `BEN-015`: Capacitación Certificada Bentley SYNCHRO & OpenBuildings

---

## 🛠️ Historias de Usuario Implementadas

- **US-001 [Creación de Proceso]**: Drag & Drop multi-archivo PDF/TXT.
- **US-002 [Diagnóstico & Matriz RAG]**: Score radial de viabilidad (0-100), badges de colores (Cumple = Verde Emerald, No Cumple = Crimson Rose, Requiere Revisión = Amber Yellow).
- **US-003 [Carta de Observaciones Automática]**: Carta formal en Markdown fundamentada en ISO 19650 y Guía BIM con botón de "Copiar al Portapapeles".
- **US-004 [Cotización Automática BIM]**: Matriz de presupuesto cruzando pliego con el catálogo Bentley en pesos colombianos (COP).
- **US-005 [Cronograma & Notificaciones]**: Diagrama de Gantt con alertas rojas pulsantes para hitos críticos e improrrogables.
