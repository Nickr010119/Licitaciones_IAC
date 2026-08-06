import re
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Any

class RequisitoItem(BaseModel):
    id: str = Field(description="Ejemplo: REQ-001")
    categoria: str = Field(description="Técnica | Legal | Financiera")
    descripcion: str = Field(description="Descripción del requisito extraído del pliego")
    estado: Optional[str] = Field(default=None, description="Cumple | No Cumple | Requiere Revisión (Para Matriz RAG)")
    referencia_pliego: str = Field(description="Página o numeral del pliego")
    observacion_rag: Optional[str] = Field(default=None, description="Justificación RAG para Matriz Habilitante")
    completado: Optional[bool] = Field(default=False, description="Indica si la tarea del To-Do list ha sido marcada como completada")
    subtareas: Optional[List[str]] = Field(default_factory=list, description="Lista de condiciones específicas, formalidades, o pasos asociados a este requisito principal (ej. firmas, vigencia, medio de entrega)")
    documento_adjunto: Optional[str] = Field(default=None, description="URL o ruta del documento subido para cumplir este requisito")
    nombre_documento: Optional[str] = Field(default=None, description="Nombre original del archivo subido")
    validacion_ia_estado: Optional[str] = Field(default=None, description="Cumple | No Cumple")
    validacion_ia_observaciones: Optional[str] = Field(default=None, description="Justificación de la IA sobre el archivo subido")

class ValidacionDocumentoResponse(BaseModel):
    cumple: bool = Field(description="True si el documento cumple con todas las condiciones del requerimiento, False de lo contrario")
    observaciones: str = Field(description="Justificación detallada de por qué cumple o no cumple")

class ItemAQuotar(BaseModel):
    nombre: str = Field(description="Nombre corto o categoría del producto/servicio")
    descripcion: str = Field(description="Descripción detallada del ítem extraída del pliego")
    cantidad: float = Field(description="Cantidad requerida")
    unidad: str = Field(description="Unidad de medida (ej. UND, MES, ML, GLOB, etc.)")

    @field_validator('cantidad', mode='before')
    @classmethod
    def parse_float(cls, v: Any) -> float:
        if isinstance(v, (int, float)):
            return float(v)
        if isinstance(v, str):
            clean = re.sub(r'[^\d\.]', '', v.replace(',', '.'))
            try:
                return float(clean)
            except ValueError:
                return 0.0
        return 0.0

class FechaClave(BaseModel):
    actividad: str = Field(description="Actividad o hito importante para el proponente. Ej: Cierre de la licitación, Plazo máximo para observaciones, etc.")
    fecha_plazo: str = Field(description="Fecha exacta o plazo extraído del pliego. Ej: 25 de febrero de 2026, 6 meses, etc.")

class EstadoUpdateRequest(BaseModel):
    nuevo_estado: str = Field(description="Activo | Cerrado Ganado | Cerrado Perdido")
    motivo_cierre: Optional[str] = None

class ToggleRequisitoRequest(BaseModel):
    completado: bool

class ChatMessage(BaseModel):
    role: str = Field(description="user | assistant")
    content: str

class ChatPreguntaRequest(BaseModel):
    pregunta: str
    historial: Optional[List[ChatMessage]] = Field(default_factory=list)

class ChatRespuestaResponse(BaseModel):
    respuesta: str
    referencias: Optional[List[str]] = Field(default_factory=list)

class AnalisisLicitacionResponse(BaseModel):
    id: Optional[str] = Field(default=None, description="Identificador único del proceso licitatorio (ej: PROC-2026-001)")
    estado_proceso: Optional[str] = Field(default="Activo", description="Activo | Cerrado Ganado | Cerrado Perdido")
    fecha_cierre: Optional[str] = Field(default=None, description="Fecha de cierre en formato YYYY-MM-DD")
    motivo_cierre: Optional[str] = Field(default=None, description="Motivo de cierre o adjudicación")
    titulo_licitacion: str
    entidad_licitante: str
    cuantia_estimada_cop: float
    score_viabilidad_go_nogo: int = Field(description="Puntuación de 0 a 100")
    resumen_ejecutivo: str
    requisitos: List[RequisitoItem]
    carta_observaciones_markdown: str
    productos_servicios_a_cotizar: List[ItemAQuotar] = Field(default_factory=list)
    fechas_clave: List[FechaClave] = Field(default_factory=list)

    @field_validator('cuantia_estimada_cop', mode='before')
    @classmethod
    def parse_cuantia(cls, v: Any) -> float:
        if isinstance(v, (int, float)):
            return float(v)
        if isinstance(v, str):
            clean = re.sub(r'[^\d\.]', '', v.replace(',', '.'))
            try:
                return float(clean)
            except ValueError:
                return 0.0
        return 0.0

    @field_validator('score_viabilidad_go_nogo', mode='before')
    @classmethod
    def parse_score(cls, v: Any) -> int:
        if isinstance(v, (int, float)):
            return int(v)
        if isinstance(v, str):
            clean = re.sub(r'[^\d]', '', v)
            try:
                return int(clean)
            except ValueError:
                return 90
        return 90
