import os
import re
import logging
import fitz  # PyMuPDF
import pymupdf4llm

def convert_pdf_bytes_to_markdown(file_bytes: bytes, filename: str) -> str:
    """
    Convierte el 100% de un archivo PDF a formato Markdown (.md) plano y estructurado para LLMs.
    Preserva tablas, listas, títulos y párrafos continuos sin cortar oraciones.
    """
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        md_text = pymupdf4llm.to_markdown(doc)
        
        if not md_text or len(md_text.strip()) < 50:
            logging.warning(f"pymupdf4llm devolvió texto corto. Usando fallback de extracción plana para {filename}.")
            text_pages = []
            for i, page in enumerate(doc):
                page_text = page.get_text("text") or ""
                text_pages.append(f"## Página {i+1}\n\n" + page_text)
            md_text = "\n\n".join(text_pages)
            
        # Limpieza básica para aplanar saltos innecesarios en Markdown
        md_cleaned = re.sub(r'\n{3,}', '\n\n', md_text).strip()
        logging.info(f"PDF '{filename}' convertido a Markdown (.md) plano exitosamente ({len(md_cleaned)} caracteres, {len(doc)} páginas).")
        return md_cleaned
    except Exception as e:
        logging.error(f"Error convirtiendo PDF '{filename}' a Markdown con PyMuPDF: {e}")
        return ""
