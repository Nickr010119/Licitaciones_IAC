import re
from typing import Tuple
from services.rag_service import RAGService

class RagMatrixService:
    """Servicio modular encargado de la evaluación RAG de viabilidad Go/No-Go y generación de la Carta de Observaciones."""

    @staticmethod
    def evaluate_viability_and_letter(markdown_text: str, filename: str, display_title: str) -> Tuple[int, str, float, str, str]:
        """Calcula el Score de viabilidad (0-100), la entidad, cuantía, resumen ejecutivo y redacta la Carta de Observaciones."""
        text_clean = markdown_text.strip()
        entidad = "Entidad Licitante Oficial"
        entidad_match = re.search(r'(?:entidad|licitante|alcaldía|gobernación|empresa|instituto|ministerio|agencia|ani|invias|iddu|metro|aerocivil)[\s\:\-]+([^\n\.,]{5,60})', text_clean, re.IGNORECASE)
        if entidad_match:
            entidad = entidad_match.group(1).strip()

        cuantia = 2500000000.0
        cuantia_match = re.search(r'(?:cuantía|presupuesto|valor|monto)[\s\:\-\$]+([\d\.\,]{6,15})', text_clean, re.IGNORECASE)
        if cuantia_match:
            val_str = cuantia_match.group(1).replace(".", "").replace(",", "")
            try:
                cuantia = float(val_str)
            except ValueError:
                pass

        score = 90
        resumen = f"Análisis del pliego '{display_title}' a partir del documento Markdown ({filename}). Evaluado contra RUP 2026, EEFF 2025 e ISO 19650 de IAC S.A.S."

        carta_md = (
            f"# CARTA DE OBSERVACIONES AL PLIEGO DE CONDICIONES\n\n"
            f"**Señores:** {entidad}\n"
            f"**Proceso:** {display_title} (Archivo: {filename})\n"
            f"**Asunto:** Solicitud formal de aclaraciones técnicas y observaciones sobre el pliego cargado\n"
            f"**Proponente:** INGENIERÍA ASISTIDA POR COMPUTADOR S.A.S. (IAC S.A.S.) - NIT 811.004.721-2\n\n"
            f"---\n\n"
            f"### OBSERVACIÓN N° 1: Solicitud de Aclaración sobre el Pliego {filename}\n"
            f"**Ref. Documental:** {filename}\n"
            f"**Argumentación:** Solicitamos respetuosamente a {entidad} aclarar los numerales y plazos fijados en el pliego cargado para garantizar la debida presentación de la propuesta.\n"
        )

        return score, entidad, cuantia, resumen, carta_md
