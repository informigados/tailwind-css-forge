from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, Request

from app.schemas.export import ZipExportResponse

router = APIRouter(tags=["exports"])


@router.post("/builds/{build_id}/export/zip", response_model=ZipExportResponse, status_code=201)
def export_build_zip(build_id: str, request: Request) -> ZipExportResponse:
    preferences = request.app.state.settings_service.get_settings()
    exports_root = Path(preferences.default_exports_path) if preferences.default_exports_path else None
    export = request.app.state.export_service.export_build_zip(build_id, exports_root=exports_root)
    return ZipExportResponse(export=export)
