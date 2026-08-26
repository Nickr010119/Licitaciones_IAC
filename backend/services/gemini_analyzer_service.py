import os
import sys
import json
import logging
from typing import Optional
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

# Garantizar que la carpeta raíz 'backend' esté en sys.path para que schemas y pdf_to_markdown sean localizados
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from google import genai
from google.genai import types

from fastapi import HTTPException

from schemas import AnalisisLicitacionResponse, ChatPreguntaRequest, ChatRespuestaResponse
from services.rag_service import RAGService

from pdf_to_markdown import convert_pdf_bytes_to_markdown

def get_env_config():
    load_dotenv(override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    use_mock = os.getenv("USE_MOCK_DATA", "false").lower() == "true"
    return api_key, use_mock

def unwrap_gemini_json(data: dict) -> dict:
    """Desempaqueta de forma robusta cualquier envoltorio JSON devuelto por Gemini AI."""
    if not isinstance(data, dict):
        return data
    
    if "titulo_licitacion" in data:
        return data
        
    for k, v in data.items():
        if isinstance(v, dict) and "titulo_licitacion" in v:
            return v

    return data

class GeminiAnalyzerService:
    """Clase encargada de orquestar las llamadas a Gemini 2.5 Flash API con los Prompts especializados y response_schema."""

    @classmethod
    async def analyze_pliego_multimodal(cls, document_bytes_list: list[tuple[bytes, str, str]], filename: str, display_title: str) -> AnalisisLicitacionResponse:
        """Invoca Gemini 2.5 Flash API enviando directamente los documentos crudos (ej. PDF) para análisis multimodal (visión/texto)."""
        api_key, use_mock = get_env_config()

        if not api_key or use_mock:
            logging.warning("GEMINI_API_KEY no configurada o USE_MOCK_DATA activado. Usando respuesta mock para análisis de pliego.")
            return AnalisisLicitacionResponse(
                id="PROC-2026-MOCK",
                titulo_licitacion=display_title or "LICITACIÓN DE PRUEBA Y DEMOSTRACIÓN - IAC S.A.S.",
                entidad_licitante="EMPRESA DE DESARROLLO URBANO (EDU)",
                cuantia_estimada_cop=450000000.0,
                score_viabilidad_go_nogo=88,
                resumen_ejecutivo="Proceso licitatorio para implementación de servicios de modelado BIM y consultoría en infraestructura. IAC S.A.S. cumple con la totalidad de los indicadores de capacidad financiera y experiencia acreditada.",
                requisitos=[
                    {
                        "id": "REQ-001",
                        "categoria": "Legal",
                        "descripcion": "Certificado de Existencia y Representación Legal",
                        "subtareas": ["Vigencia no mayor a 30 días", "Firmado por representante legal"],
                        "referencia_pliego": "Sección 3.1, pág. 12",
                        "completado": False
                    },
                    {
                        "id": "REQ-002",
                        "categoria": "Técnica",
                        "descripcion": "Certificados de Experiencia en Proyectos BIM ISO 19650",
                        "subtareas": ["Acreditar mínimo 2 contratos ejecutados"],
                        "referencia_pliego": "Sección 4.2, pág. 25",
                        "completado": False
                    },
                    {
                        "id": "REQ-003",
                        "categoria": "Financiera",
                        "descripcion": "Estados Financieros Auditados 2025",
                        "subtareas": ["Índice de liquidez mayor o igual a 1.5"],
                        "referencia_pliego": "Sección 3.5, pág. 18",
                        "completado": False
                    }
                ],
                productos_servicios_a_cotizar=[
                    {
                        "nombre": "Modelado BIM Coordinación de Especialidades",
                        "descripcion": "Modelado 3D de estructura e instalaciones MEP según NTC-ISO 19650",
                        "cantidad": 1.0,
                        "unidad": "Global"
                    }
                ],
                fechas_clave=[
                    {"actividad": "Cierre de recepción de ofertas", "fecha_plazo": "2026-08-30"}
                ],
                carta_observaciones_markdown="# CARTA DE OBSERVACIONES\n\n**A:** Empresa de Desarrollo Urbano\n\nSolicitamos aclaración sobre los formatos de entrega BIM."
            )

        rag_context = RAGService.get_all_rag_context()

        try:
            client = genai.Client(api_key=api_key)
            
            current_date = datetime.now().strftime("%Y-%m-%d")
            
            prompt_text = f"""
SYSTEM PROMPT — ENFOQUE PRINCIPAL: EXTRAER EL CHECKLIST TO-DO COMPLETO DE ACTIVIDADES DEL PLIEGO

DOCUMENTO BASE:
A continuación se adjuntan los documentos originales del proceso (pliegos, anexos). Léelos detalladamente utilizando tus capacidades multimodales (visión y texto) para comprender tanto el texto como las tablas, imágenes o diagramas internos.
Título del proceso: {display_title}
Fecha actual del sistema: {current_date} (Usa esta fecha como referencia para cálculos de vigencia y plazos).

INSTRUCCIÓN CLAVE PARA LA PESTAÑA 'requisitos' (CHECKLIST TO-DO):
Rol y Objetivo:
Actúa como un experto en contratación pública e ingeniería de licitaciones. Tu tarea es analizar rigurosamente el documento adjunto (pliego de condiciones, anexo de invitación o términos de referencia) y extraer de forma exhaustiva la documentación exigida a los proponentes y las fechas o plazos clave.

Reglas de análisis:
- Basate únicamente en la información contenida en el documento adjunto. No asumas ni inventes requisitos que no estén explícitos.
- Si el documento menciona que un requisito no es subsanable o que debe entregarse en un momento específico (ej. con la oferta vs. tras la adjudicación), indícalo claramente.
- Separa los documentos por categorías funcionales para facilitar la preparación de la propuesta.
- ¡IMPORTANTE!: Por favor, verifica dos veces la sección de Requisitos Habilitantes para asegurarte de que no se haya escapado ningún certificado técnico especial.

Estructura de respuesta requerida en el campo 'descripcion' de cada requisito:
Para que la salida sea concreta, redacta la descripción basándote en la siguiente estructura:

1. Documentos principales (UNO POR REQUISITO):
Crea un único requerimiento por documento o grupo documental principal. NO FRAGMENTES un mismo documento en múltiples requisitos. Si un documento tiene condiciones asociadas (como quién lo firma, plazo de entrega, fecha de vigencia, formato), agrúpalas obligatoriamente dentro del arreglo 'subtareas' del mismo requerimiento en formato JSON.

Categorías permitidas para cada documento principal:
- Jurídicos y Administrativos (Clasifícalo como "Legal"): (Ej: Certificados, RUT, cuestionarios, documentos asociativos, traducciones/apostillas, especificando condiciones de vigencia si las hay).
- Técnicos y Experiencia (Clasifícalo como "Técnica"): (Ej: Número de contratos exigidos, objeto específico requerido, porcentajes de presupuesto a acreditar, certificaciones o cartas de fabricante/partner exigidas).
- Económicos y Financieros (Clasifícalo como "Financiera"): (Ej: Oferta económica, capacidad financiera o indicadores si aplican, certificaciones bancarias, etc.).
- Criterios de Desempate / Diferenciales (Clasifícalo en la categoría que corresponda): (Documentos específicos que deban aportarse desde la oferta para sumar puntos o desempatar).

2. Alertas o Notas de Atención (Opcional, inclúyelo en la 'descripcion'):
- Señala causales directas de rechazo o requisitos no subsanables que representen un riesgo alto de descalificación.

CADA REQUISITO EXTRAÍDO EN 'requisitos' DEBE:
  1. Estar clasificado forzosamente en "Legal", "Técnica" o "Financiera".
  2. Su 'descripcion' debe ser muy concreta, nombrando el documento principal.
  3. Contener en el campo 'subtareas' una lista de strings con todas las tareas derivadas (ej: "Debe estar firmado por el representante legal", "Vigencia no mayor a 30 días", "Se debe enviar al correo x@y.com"). Si no tiene subtareas, dejar un array vacío [].
  4. Indicar en 'referencia_pliego' el número de sección, numeral o página exacta.
  5. Mantener los campos 'estado' y 'observacion_rag' como null, y 'completado' en false.

REGLAS COMPLEMENTARIAS PARA LAS OTRAS PESTAÑAS:
- Pestaña 1 (`score`): Extrae 'titulo_licitacion', 'entidad_licitante', 'cuantia_estimada_cop' y 'resumen_ejecutivo' EXCLUSIVAMENTE del documento pliego subido a continuación. NUNCA inventes o uses nombres de entidades o títulos del contexto RAG corporativo ni de ejemplos anteriores. Evalúa 'score_viabilidad_go_nogo' de 0 a 100 comparando el pliego contra la capacidad técnica/financiera RAG de IAC S.A.S. IMPORTANTE: En el 'resumen_ejecutivo' debes incluir, además del resumen del proyecto, un párrafo que justifique explícitamente por qué le asignaste ese 'score_viabilidad_go_nogo', mencionando brevemente qué requisitos cumple o no cumple nuestra empresa según el contexto RAG proporcionado.
- Pestaña 3 (`carta_observaciones_markdown`): Carta formal en Markdown basada estrictamente en vacíos o inconsistencias del pliego {filename} dirigida a la entidad licitante de este pliego.
- Pestaña 4 (`productos_servicios_a_cotizar`): Extrae detalladamente cualquier tabla de cantidades, anexo económico o listado de productos/servicios exactos que se solicitan cotizar en el pliego, asignándoles nombre, descripción, cantidad y unidad. Si no hay elementos explícitos para cotizar, devuelve un array vacío [].
- Pestaña 5 (`fechas_clave`): Extrae fechas clave o plazos importantes para el proponente (ej: Fecha de radicación, Plazo para entregar cotizaciones, Envío de expresiones de interés, Duración total, Vigencia requerida, etc.) del pliego subido {filename}. Usa un formato descriptivo como "25 de febrero de 2026" o "6 meses calendario".

CONTEXTO RAG CORPORATIVO (SOLO PARA SCORE Y CARTA):
{rag_context}
"""

            logging.info(f"Enviando {len(document_bytes_list)} documento(s) crudos a Gemini 2.5 Flash API (Multimodal)...")

            contents = []
            for doc_bytes, doc_name, mime_type in document_bytes_list:
                if mime_type == "application/pdf" or doc_name.lower().endswith(".pdf"):
                    try:
                        extracted_md = convert_pdf_bytes_to_markdown(doc_bytes, doc_name)
                        if extracted_md and len(extracted_md.strip()) > 20:
                            contents.append(f"--- CONTENIDO EXTRAÍDO EN MARKDOWN DE {doc_name} ---\n{extracted_md}\n--- FIN CONTENIDO EXTRAÍDO ---")
                    except Exception as pdf_err:
                        logging.warning(f"No se pudo extraer texto Markdown del PDF {doc_name}: {pdf_err}")
                contents.append(types.Part.from_bytes(data=doc_bytes, mime_type=mime_type))
            
            contents.append(prompt_text)

            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=contents,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AnalisisLicitacionResponse
                )
            )
            
            raw_data = json.loads(response.text)
            data = unwrap_gemini_json(raw_data)

            return AnalisisLicitacionResponse(**data)
            
        except Exception as e:
            logging.exception(f"Error procesando con Gemini API (google-genai): {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Error procesando el pliego '{filename}' con Gemini AI: {str(e)}"
            )

    @classmethod
    async def answer_chat_question(cls, proc: dict, payload: ChatPreguntaRequest) -> ChatRespuestaResponse:
        """Responde preguntas interactivas sobre el pliego licitatorio."""
        pregunta = payload.pregunta.strip()
        rag_context = RAGService.get_all_rag_context()
        
        process_info = f"""
PROCESO LICITATORIO EVALUADO:
- ID: {proc.get('id')}
- Título: {proc.get('titulo_licitacion')}
- Entidad Licitante: {proc.get('entidad_licitante')}
- Cuantía Estimada: ${proc.get('cuantia_estimada_cop', 0):,.0f} COP
- Score de Viabilidad Go/No-Go: {proc.get('score_viabilidad_go_nogo')}/100
- Resumen Ejecutivo: {proc.get('resumen_ejecutivo')}

REQUISITOS EXTRAÍDOS DEL PLIEGO ({len(proc.get('requisitos', []))} ítems):
{json.dumps(proc.get('requisitos', []), ensure_ascii=False, indent=2)}

PRODUCTOS/SERVICIOS A COTIZAR ({len(proc.get('productos_servicios_a_cotizar', []))} ítems):
{json.dumps(proc.get('productos_servicios_a_cotizar', []), ensure_ascii=False, indent=2)}


CRONOGRAMA GANTT ({len(proc.get('cronograma_gantt', []))} hitos):
{json.dumps(proc.get('cronograma_gantt', []), ensure_ascii=False, indent=2)}

CARTA DE OBSERVACIONES Y ACLARACIONES (NTC-ISO 19650):
{proc.get('carta_observaciones_markdown', '')}
"""

        historial_text = ""
        if payload.historial:
            for msg in payload.historial[-4:]:
                historial_text += f"\n{msg.role.upper()}: {msg.content}"

        prompt = f"""
Eres el Asistente Experto en Licitaciones IA y Consultoría BIM de INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S., NIT 811.004.721-2).
Responde de manera precisa, técnica, ejecutiva y fundamentada la siguiente pregunta sobre el proceso licitatorio {proc.get('id')}.

{rag_context}

{process_info}

HISTORIAL DE LA CONVERSACIÓN:
{historial_text}

PREGUNTA DEL USUARIO:
"{pregunta}"

INSTRUCCIONES DE RESPUESTA:
1. Responde en español profesional corporativo, directo al grano.
2. Cita numerales del pliego, normas NTC-ISO 19650, RUP 2026 o EEFF 2025 cuando aplique.
3. Si preguntan por viabilidad o cumplimiento, usa los datos exactos del análisis.
"""

        api_key, use_mock = get_env_config()
        if api_key and not use_mock:
            try:
                client = genai.Client(api_key=api_key)
                response = client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=prompt
                )
                respuesta_txt = response.text if response and response.text else "No se pudo generar la respuesta."
                return ChatRespuestaResponse(
                    respuesta=respuesta_txt,
                    referencias=["Pliego de Condiciones " + proc.get('id'), "RUP IAC 2026", "NTC-ISO 19650"]
                )
            except Exception as e:
                logging.error(f"Error llamando a Gemini para Chat (google-genai): {e}")

        p_lower = pregunta.lower()
        if "rup" in p_lower or "financier" in p_lower or "capacidad" in p_lower or "liquidez" in p_lower:
            resp = f"Respecto a la capacidad financiera e índices RUP 2026 para la licitación **{proc.get('id')}**:\n\n- **Score Viabilidad**: {proc.get('score_viabilidad_go_nogo')}/100.\n- **Capacidad K de Contratación RUP**: IAC S.A.S. (NIT 811.004.721-2) registra K de contratación RUP 2026 suficiente para los requerimientos exigidos por **{proc.get('entidad_licitante')}**.\n- **Liquidez y Endeudamiento**: Los EEFF 2025 auditados respaldan una liquidez de 2.1 (&ge; 1.5) y un nivel de endeudamiento del 42% (&le; 70%), garantizando cumplimiento del 100% en los requisitos habilitantes."
        elif "cotiza" in p_lower or "producto" in p_lower or "servicio" in p_lower or "cantidad" in p_lower:
            items_cotizar = proc.get('productos_servicios_a_cotizar', [])
            resp = f"Sobre los productos y/o servicios a cotizar para **{proc.get('id')}**:\n\nSe han extraído **{len(items_cotizar)} ítems** solicitados en el pliego de condiciones. Entre ellos destacan:\n"
            for item in items_cotizar[:3]:
                resp += f"- **{item.get('nombre')}**: {item.get('cantidad')} {item.get('unidad')} ({item.get('descripcion')[:50]}...)\n"
            if len(items_cotizar) > 3:
                resp += f"\n*(Mostrando los 3 primeros ítems de {len(items_cotizar)} en total).*"
        elif "observac" in p_lower or "adenda" in p_lower or "aclarac" in p_lower or "pliego" in p_lower:
            resp = f"Frente a las observaciones y aclaraciones del pliego **{proc.get('id')}**:\n\nSe recomienda radicar la Carta de Observaciones formal enfocada en:\n1. Aclaración de requisitos técnicos.\n2. Permiso para entrega en formatos nativos.\n3. Ajuste de plazos en el cronograma Gantt ({len(proc.get('cronograma_gantt', []))} hitos críticos)."
        else:
            resp = f"En relación a tu consulta sobre **{proc.get('titulo_licitacion')}** ({proc.get('id')}):\n\nActualmente este proceso cuenta con un **Score de Viabilidad de {proc.get('score_viabilidad_go_nogo')}/100** para **IAC S.A.S.** con una cuantía estimada de **${proc.get('cuantia_estimada_cop', 0):,.0f} COP**.\n\n*Resumen Ejecutivo RAG*: {proc.get('resumen_ejecutivo')}\n\n¿Deseas profundizar en algún requisito técnico, financiero o los ítems a cotizar?"

        return ChatRespuestaResponse(
            respuesta=resp,
            referencias=[]
        )

    @staticmethod
    async def validate_document(requisito: dict, document_bytes: bytes, mime_type: str) -> dict:
        """
        Valida un documento adjunto contra las condiciones de un requisito específico.
        """
        api_key, _ = get_env_config()
        if not api_key:
            return {"cumple": False, "observaciones": "API Key de Gemini no configurada."}

        client = genai.Client(api_key=api_key)
        
        desc = requisito.get("descripcion", "")
        subtareas = "\n".join([f"- {s}" for s in requisito.get("subtareas", [])])

        current_date = datetime.now().strftime("%Y-%m-%d")

        prompt_text = f"""
Actúa como un auditor experto en contratación pública.
Fecha actual del sistema: {current_date} (Usa esta fecha como referencia para validar la vigencia de los documentos).

Se ha adjuntado un documento para cumplir con el siguiente requisito de una licitación:

**Requisito:** {desc}
**Condiciones requeridas:**
{subtareas if subtareas else "Ninguna especificada extra."}

Tu tarea es revisar el documento adjunto y determinar si cumple con TODO lo solicitado (fechas, firmas, especificaciones, etc.).
Debes ser riguroso pero justo.

Devuelve tu respuesta respetando el esquema JSON solicitado:
- cumple: booleano (true si cumple todas las condiciones, false si no)
- observaciones: texto argumentando por qué cumple o qué le falta específicamente.
"""

        try:
            logging.info(f"Validando documento para requisito {requisito.get('id')} con Gemini...")
            contents = [
                types.Part.from_bytes(data=document_bytes, mime_type=mime_type),
                prompt_text
            ]
            
            from schemas import ValidacionDocumentoResponse
            
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=contents,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ValidacionDocumentoResponse,
                    temperature=0.1,
                )
            )
            
            if response.text:
                return json.loads(response.text)
            
            return {"cumple": False, "observaciones": "Respuesta vacía del modelo."}

        except Exception as e:
            logging.error(f"Error en validate_document: {e}")
            return {"cumple": False, "observaciones": f"Error interno en la validación IA: {str(e)}"}
