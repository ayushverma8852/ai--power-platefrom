import logging
from fastapi import APIRouter, HTTPException, status
from app.models.evaluation import EvaluationRequest, EvaluationResponse
from app.services.evaluation_service import EvaluationService
from app.services.ai_provider import (
    AIProviderConfigurationError,
    AIProviderAuthError,
    AIProviderRateLimitError,
    AIProviderError,
)

logger = logging.getLogger("ai_service.evaluation")

router = APIRouter(prefix="/api/v1/evaluation", tags=["Evaluation"])


@router.post("/evaluate", response_model=EvaluationResponse, status_code=status.HTTP_200_OK)
async def evaluate_answer(request: EvaluationRequest):
    """
    Evaluate student's answer against expected concepts and question context.
    """
    if not request.question or not request.question.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question text cannot be empty."
        )

    try:
        response = await EvaluationService.evaluate_answer(request)
        return response
    except AIProviderConfigurationError as e:
        logger.warning("AI provider configuration error during evaluation: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except AIProviderRateLimitError as e:
        logger.warning("AI provider rate limit exceeded during evaluation: %s", e)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=str(e)
        )
    except (AIProviderAuthError, AIProviderError) as e:
        logger.error("AI provider failure during evaluation: %s", e)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(e)
        )
    except ValueError as e:
        logger.warning("Invalid AI provider configuration: %s", e)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.exception("Unexpected error during answer evaluation")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evaluation failed: {str(e)}"
        )
