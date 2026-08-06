import os
import logging
import pypdf
from typing import List, Dict, Any
from pdf_to_markdown import convert_pdf_bytes_to_markdown

RAG_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "rag_docs")

class RAGService:
    """Servicio modular encargado de la carga y compilación del contexto RAG corporativo de IAC S.A.S."""

    @staticmethod
    def load_rag_file_content(base_filename: str) -> str:
        """Carga un archivo RAG en formato .pdf o .txt convirtiéndolo a Markdown si aplica."""
        for ext in [".pdf", ".txt"]:
            filepath = os.path.join(RAG_DIR, base_filename + ext)
            if os.path.exists(filepath):
                try:
                    if ext == ".txt":
                        with open(filepath, mode="r", encoding="utf-8", errors="ignore") as f:
                            return f.read()
                    elif ext == ".pdf":
                        try:
                            with open(filepath, "rb") as f:
                                return convert_pdf_bytes_to_markdown(f.read(), base_filename + ".pdf")
                        except Exception:
                            return f"[Archivo PDF detectado: {base_filename}.pdf]"
                except Exception as e:
                    logging.warning(f"Error leyendo {filepath}: {e}")
        return ""

    @classmethod
    def get_all_rag_context(cls) -> str:
        """Compila todo el contexto RAG de los 4 documentos base de IAC S.A.S."""
        f1 = cls.load_rag_file_content("Certificados_Experiencia_Bentley")
        f2 = cls.load_rag_file_content("Estados_Financieros_IAC_2025_2024")
        f3 = cls.load_rag_file_content("RUP_IAC_2026")
        f4 = cls.load_rag_file_content("Gestion_Informacion_BIM_ISO19650")
        
        return f"""
=== CONTEXTO CORPORATIVO RAG INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.) ===
NIT: 811.004.721-2

1. CERTIFICADOS DE EXPERIENCIA TÉCNICA:
{f1}

2. ESTADOS FINANCIEROS AUDITADOS 2025:
{f2}

3. RUP VIGENTE 2026:
{f3}

4. GUÍA DE GESTIÓN DE INFORMACIÓN BIM NTC-ISO 19650:
{f4}
"""
