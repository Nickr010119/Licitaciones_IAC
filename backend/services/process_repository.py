import os
import json
import logging
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv

load_dotenv()

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
os.makedirs(DATA_DIR, exist_ok=True)
PROCESSES_FILE = os.path.join(DATA_DIR, "processes.json")

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "") or os.getenv("SUPABASE_ANON_KEY", "")

supabase_client = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        from supabase import create_client
        supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
        logging.info("Supabase client inicializado exitosamente en ProcessRepository.")
    except Exception as e:
        logging.warning(f"Error inicializando Supabase en ProcessRepository: {e}")

class ProcessRepository:
    """Clase repositorio encargado de la persistencia local en JSON y sincronización remota en Supabase."""

    @staticmethod
    def load_stored_processes() -> List[Dict[str, Any]]:
        """Carga todos los procesos licitatorios guardados localmente."""
        if os.path.exists(PROCESSES_FILE):
            try:
                with open(PROCESSES_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                logging.error(f"Error leyendo {PROCESSES_FILE}: {e}")
        return []

    @classmethod
    def save_stored_process(cls, process_data: Dict[str, Any]):
        """Guarda un proceso licitatorio localmente y en Supabase si está disponible."""
        processes = cls.load_stored_processes()
        proc_id = process_data.get("id")
        existing_idx = next((i for i, p in enumerate(processes) if p.get("id") == proc_id), None)
        if existing_idx is not None:
            processes[existing_idx] = process_data
        else:
            processes.insert(0, process_data)
        
        with open(PROCESSES_FILE, "w", encoding="utf-8") as f:
            json.dump(processes, f, ensure_ascii=False, indent=2)
            
        if supabase_client:
            try:
                supabase_client.table("procesos_licitatorios").upsert(process_data).execute()
            except Exception as e:
                logging.warning(f"Error guardando proceso en Supabase: {e}")

    @classmethod
    def get_process_by_id(cls, process_id: str) -> Optional[Dict[str, Any]]:
        """Obtiene un proceso por su ID."""
        processes = cls.load_stored_processes()
        return next((p for p in processes if p.get("id") == process_id), None)

    @classmethod
    def delete_process(cls, process_id: str) -> bool:
        """Elimina un proceso por su ID."""
        processes = cls.load_stored_processes()
        filtered = [p for p in processes if p.get("id") != process_id]
        if len(filtered) == len(processes):
            return False
        
        with open(PROCESSES_FILE, "w", encoding="utf-8") as f:
            json.dump(filtered, f, ensure_ascii=False, indent=2)
            
        if supabase_client:
            try:
                supabase_client.table("procesos_licitatorios").delete().eq("id", process_id).execute()
            except Exception as e:
                logging.warning(f"Error eliminando proceso en Supabase: {e}")
        return True
