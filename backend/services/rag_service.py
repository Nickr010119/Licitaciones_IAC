import os
import sys
import logging
from typing import Dict, Any
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from pdf_to_markdown import convert_pdf_bytes_to_markdown

RAG_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "rag_docs")

class RAGService:
    """Servicio modular encargado de la carga dinámica y compilación del contexto RAG corporativo de IAC S.A.S."""

    _cache: Dict[str, Dict[str, Any]] = {}

    @classmethod
    def load_single_file_content(cls, filepath: str) -> str:
        """Carga el contenido de un archivo (.pdf, .txt, .md) utilizando caché basado en tiempo de modificación."""
        filename = os.path.basename(filepath)
        try:
            mtime = os.path.getmtime(filepath)
        except OSError:
            return ""

        if filepath in cls._cache and cls._cache[filepath]["mtime"] == mtime:
            return cls._cache[filepath]["content"]

        logging.info(f"Procesando y cargando archivo RAG: {filename}...")
        content = ""
        ext = os.path.splitext(filename)[1].lower()

        try:
            if ext in [".txt", ".md"]:
                with open(filepath, mode="r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
            elif ext == ".pdf":
                with open(filepath, mode="rb") as f:
                    content = convert_pdf_bytes_to_markdown(f.read(), filename)
                if not content or len(content.strip()) < 20:
                    content = f"[Archivo PDF detectado: {filename} - No se pudo extraer texto]"
        except Exception as e:
            logging.error(f"Error procesando {filepath}: {e}")
            content = f"[Error leyendo {filename}: {str(e)}]"

        cls._cache[filepath] = {
            "mtime": mtime,
            "content": content
        }
        return content

    @classmethod
    def load_rag_file_content(cls, base_filename: str) -> str:
        """Carga un archivo RAG por su nombre base buscando coincidencias flexibles."""
        if not os.path.exists(RAG_DIR):
            return ""

        base_clean = base_filename.lower().replace("_", " ").strip()
        try:
            files = os.listdir(RAG_DIR)
        except Exception:
            return ""

        for fname in files:
            fname_clean = os.path.splitext(fname)[0].lower().replace("_", " ").strip()
            if base_clean in fname_clean or fname_clean in base_clean:
                fpath = os.path.join(RAG_DIR, fname)
                return cls.load_single_file_content(fpath)

        return ""

    @classmethod
    def get_all_rag_context(cls) -> str:
        """
        Escanea dinámicamente TODOS los archivos (.pdf, .txt, .md) dentro de backend/rag_docs
        y los compila en un contexto RAG único y completo.
        """
        if not os.path.exists(RAG_DIR):
            return "=== CONTEXTO RAG NO DISPONIBLE (Directorio rag_docs no encontrado) ==="

        try:
            files = sorted(os.listdir(RAG_DIR))
        except Exception as e:
            return f"=== ERROR LEYENDO DIRECTORIO RAG: {e} ==="

        valid_files = [f for f in files if not f.startswith(".") and f.lower().endswith((".pdf", ".txt", ".md"))]

        if not valid_files:
            return "=== CONTEXTO RAG VACÍO (No hay documentos .pdf, .txt o .md en rag_docs) ==="

        context_blocks = []
        for idx, fname in enumerate(valid_files, 1):
            fpath = os.path.join(RAG_DIR, fname)
            content = cls.load_single_file_content(fpath)
            if content and content.strip():
                context_blocks.append(f"--- DOCUMENTO RAG N° {idx}: {fname} ---\n{content.strip()}\n")

        all_context = "\n".join(context_blocks)

        header = (
            "=== CONTEXTO CORPORATIVO RAG INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.) ===\n"
            "NIT: 811.004.721-2\n\n"
        )
        return header + all_context

