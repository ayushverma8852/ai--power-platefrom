from .health import router as health_router
from .questions import router as questions_router
from .evaluation import router as evaluation_router
from .recommendations import router as recommendations_router

__all__ = ["health_router", "questions_router", "evaluation_router", "recommendations_router"]
