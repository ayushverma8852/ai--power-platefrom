import time
import httpx
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse
from app.config.settings import settings

router = APIRouter(tags=["Health"])

START_TIME = time.time()


@router.get("/health")
async def health_check():
    """Liveness check confirming the FastAPI process is running."""
    uptime_seconds = int(time.time() - START_TIME)
    return {
        "status": "UP",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "uptimeSeconds": uptime_seconds,
    }


@router.get("/ready")
async def readiness_check(
    check_connectivity: bool = Query(
        default=False,
        description="When true, performs a live connectivity check against the configured AI provider API.",
    )
):
    """
    Readiness check verifying that the selected AI provider has valid configuration
    and optionally probing upstream provider connectivity without exposing secrets.
    """
    provider = (settings.AI_PROVIDER or "").lower().strip()
    model = settings.active_model_name()
    config_error = settings.get_configuration_error()

    if config_error:
        return JSONResponse(
            status_code=503,
            content={
                "status": "NOT_READY",
                "ready": False,
                "provider": provider,
                "model": model,
                "configured": False,
                "connectivityChecked": False,
                "reachable": None,
                "configError": config_error,
            },
        )

    if not check_connectivity:
        return {
            "status": "READY",
            "ready": True,
            "provider": provider,
            "model": model,
            "configured": True,
            "connectivityChecked": False,
            "reachable": None,
            "configError": None,
        }

    # Explicit upstream connectivity probe (never assumes reachability from key presence alone)
    if provider == "groq":
        probe_url = f"{settings.GROQ_BASE_URL.rstrip('/')}/models"
        headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY.strip()}"}
        try:
            async with httpx.AsyncClient(timeout=5.0) as cli:
                res = await cli.get(probe_url, headers=headers)
            if res.status_code == 200:
                return {
                    "status": "READY",
                    "ready": True,
                    "provider": provider,
                    "model": model,
                    "configured": True,
                    "connectivityChecked": True,
                    "reachable": True,
                    "configError": None,
                }
            if res.status_code in (401, 403):
                err_msg = "Invalid GROQ_API_KEY: Groq API authentication failed."
            else:
                err_msg = f"Groq API readiness probe returned HTTP {res.status_code}."
            return JSONResponse(
                status_code=503,
                content={
                    "status": "NOT_READY",
                    "ready": False,
                    "provider": provider,
                    "model": model,
                    "configured": True,
                    "connectivityChecked": True,
                    "reachable": False,
                    "configError": err_msg,
                },
            )
        except Exception as exc:
            return JSONResponse(
                status_code=503,
                content={
                    "status": "NOT_READY",
                    "ready": False,
                    "provider": provider,
                    "model": model,
                    "configured": True,
                    "connectivityChecked": True,
                    "reachable": False,
                    "configError": f"Groq API unreachable: {exc.__class__.__name__}",
                },
            )

    return {
        "status": "READY",
        "ready": True,
        "provider": provider,
        "model": model,
        "configured": True,
        "connectivityChecked": True,
        "reachable": True,
        "configError": None,
    }
