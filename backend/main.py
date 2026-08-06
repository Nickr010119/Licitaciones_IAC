import os
import shutil
import logging
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import StreamingResponse
import io
import zipfile

from schemas import (
    AnalisisLicitacionResponse,
    EstadoUpdateRequest,
    ToggleRequisitoRequest,
    ChatPreguntaRequest,
    ChatRespuestaResponse
)
from pdf_to_markdown import convert_pdf_bytes_to_markdown
from services.rag_service import RAGService
from services.process_repository import ProcessRepository
from services.process_repository import ProcessRepository
from services.rag_matrix_service import RagMatrixService
from services.gemini_analyzer_service import GeminiAnalyzerService

app = FastAPI(
    title="IA en el ciclo de la licitación API - IAC S.A.S.",
    description="Backend SaaS CRM con arquitectura de microservicios internos (RAG, TodoExtractor, GanttExtractor, RagMatrix, GeminiAnalyzer, Repository).",
    version="6.1.0"
)

# Crear directorio de uploads si no existe
os.makedirs("uploads", exist_ok=True)

# Montar carpeta de uploads para servir archivos estáticos
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Configurar CORS para el frontend Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "IA en el ciclo de la licitación - IAC S.A.S.",
        "empresa": "INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S.",
        "nit": "811.004.721-2",
        "servicios": [
            "RAGService",

            "BimQuotationService",
            "RagMatrixService",
            "GeminiAnalyzerService",
            "ProcessRepository"
        ],
        "version": "6.1.0"
    }

@app.get("/api/procesos", response_model=List[AnalisisLicitacionResponse])
def listar_procesos():
    """Devuelve el historial completo de procesos licitatorios registrados."""
    return ProcessRepository.load_stored_processes()

@app.get("/api/procesos/{process_id}", response_model=AnalisisLicitacionResponse)
def obtener_proceso(process_id: str):
    """Devuelve un proceso licitatorio específico por su ID."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
    return proc

@app.post("/api/analizar", response_model=AnalisisLicitacionResponse)
@app.post("/api/analizar-pliego", response_model=AnalisisLicitacionResponse)
async def analizar_pliego(
    files: Optional[List[UploadFile]] = File(None),
    titulo_manual: Optional[str] = Form(None)
):
    """
    US-001: Recibe 1 o más archivos de pliegos licitatorios (PDF o TXT), y ejecuta el análisis
    con Gemini 2.5 Flash API a través de la arquitectura de servicios multimodales (Visión y Texto).
    """
    document_bytes_list = []
    file_names = []
    
    if files and len(files) > 0:
        for f in files:
            file_bytes = await f.read()
            await f.seek(0)
            file_names.append(f.filename)
            
            mime_type = "text/plain"
            if f.filename.lower().endswith(".pdf"):
                mime_type = "application/pdf"
            elif f.filename.lower().endswith(".csv"):
                mime_type = "text/csv"
                
            document_bytes_list.append((file_bytes, f.filename, mime_type))
            
    if not document_bytes_list:
        raise HTTPException(
            status_code=400,
            detail="No se adjuntó ningún archivo. Por favor verifica que se hayan subido documentos."
        )

    display_title = titulo_manual or file_names[0]
    primary_filename = file_names[0]

    analysis_result = await GeminiAnalyzerService.analyze_pliego_multimodal(
        document_bytes_list=document_bytes_list,
        filename=primary_filename,
        display_title=display_title
    )
    
    existing_procs = ProcessRepository.load_stored_processes()
    max_num = 0
    for p in existing_procs:
        pid = p.get("id", "")
        if pid.startswith("PROC-2026-"):
            try:
                num = int(pid.replace("PROC-2026-", ""))
                if num > max_num:
                    max_num = num
            except ValueError:
                pass
    process_id = f"PROC-2026-{max_num + 1:03d}"
    analysis_result.id = process_id
    
    ProcessRepository.save_stored_process(analysis_result.model_dump())
    
    return analysis_result

@app.patch("/api/procesos/{process_id}/estado", response_model=AnalisisLicitacionResponse)
def cambiar_estado_proceso(process_id: str, payload: EstadoUpdateRequest):
    """Actualiza el estado de un proceso licitatorio (Activo | Cerrado Ganado | Cerrado Perdido)."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
    
    proc["estado_proceso"] = payload.nuevo_estado
    if payload.nuevo_estado == "Activo":
        proc["fecha_cierre"] = None
        proc["motivo_cierre"] = payload.motivo_cierre if payload.motivo_cierre is not None else None
    else:
        proc["fecha_cierre"] = datetime.now().strftime("%Y-%m-%d %H:%M")
        if payload.motivo_cierre:
            proc["motivo_cierre"] = payload.motivo_cierre

    ProcessRepository.save_stored_process(proc)
    return proc

@app.patch("/api/procesos/{process_id}/requisitos/{requisito_id}", response_model=AnalisisLicitacionResponse)
def toggle_requisito_completado(process_id: str, requisito_id: str, payload: ToggleRequisitoRequest):
    """Actualiza el estado completado/pendiente de una tarea de requisito en el To-Do list."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
    
    requisitos = proc.get("requisitos", [])
    req = next((r for r in requisitos if r.get("id") == requisito_id), None)
    if not req:
        raise HTTPException(status_code=404, detail="Requisito no encontrado.")

    req["completado"] = payload.completado
    ProcessRepository.save_stored_process(proc)
    return proc

@app.post("/api/procesos/{process_id}/chat", response_model=ChatRespuestaResponse)
async def responder_pregunta_pliego(process_id: str, payload: ChatPreguntaRequest):
    """Atiende preguntas interactivas en lenguaje natural sobre un pliego específico."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")

    if not payload.pregunta.strip():
        raise HTTPException(status_code=400, detail="La pregunta no puede estar vacía.")

    return await GeminiAnalyzerService.answer_chat_question(proc, payload)

@app.delete("/api/procesos/{process_id}")
def eliminar_proceso(process_id: str):
    """Elimina permanentemente un proceso licitatorio de la base de datos."""
    success = ProcessRepository.delete_process(process_id)
    if not success:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
    return {"status": "eliminado", "id": process_id}

@app.post("/api/procesos/{process_id}/requisitos/{requisito_id}/documento", response_model=AnalisisLicitacionResponse)
async def subir_documento_requisito(process_id: str, requisito_id: str, file: UploadFile = File(...)):
    """Sube un documento y lo asocia a un requisito específico."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
    
    requisitos = proc.get("requisitos", [])
    req = next((r for r in requisitos if r.get("id") == requisito_id), None)
    if not req:
        raise HTTPException(status_code=404, detail="Requisito no encontrado.")

    file_path = os.path.join("uploads", file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    req["documento_adjunto"] = f"/uploads/{file.filename}"
    req["nombre_documento"] = file.filename
    
    try:
        with open(file_path, "rb") as f:
            doc_bytes = f.read()
            
        validacion = await GeminiAnalyzerService.validate_document(
            req, 
            doc_bytes, 
            file.content_type or "application/pdf"
        )
        
        req["validacion_ia_estado"] = "Cumple" if validacion.get("cumple") else "No Cumple"
        req["validacion_ia_observaciones"] = validacion.get("observaciones", "")
    except Exception as e:
        logging.error(f"Error validating document: {e}")
        req["validacion_ia_estado"] = "No Cumple"
        req["validacion_ia_observaciones"] = f"Error al procesar el archivo con IA: {e}"
    
    ProcessRepository.save_stored_process(proc)
    return proc

@app.get("/api/procesos/{process_id}/descargar-documentos")
def descargar_documentos_zip(process_id: str):
    """Descarga todos los documentos adjuntos de un proceso en un archivo ZIP, renombrados por ID de requisito."""
    proc = ProcessRepository.get_process_by_id(process_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Proceso licitatorio no encontrado.")
        
    requisitos = proc.get("requisitos", [])
    
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for req in requisitos:
            doc_url = req.get("documento_adjunto")
            if doc_url:
                file_path = doc_url.lstrip("/")
                if os.path.exists(file_path):
                    _, ext = os.path.splitext(file_path)
                    new_filename = f"{req.get('id')}{ext}"
                    zip_file.write(file_path, arcname=new_filename)
                    
    zip_buffer.seek(0)
    
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename=documentos_{process_id}.zip"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
