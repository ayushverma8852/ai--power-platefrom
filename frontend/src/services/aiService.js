/**
 * AI Service for InterviewPrep AI
 * Backend-mediated AI service client.
 * Direct browser calls to third-party LLM endpoints are prohibited for credential security.
 */

import api from './api';

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

export const AI_MODES = {
  LIVE_AI: 'live_ai',
  DETERMINISTIC: 'deterministic'
};

export function getSelectedAIModel() {
  const saved = localStorage.getItem('interviewprep_selected_model');
  if (
    !saved ||
    saved.startsWith('gemini-') ||
    saved === 'llama-3.3-70b-versatile' ||
    saved === 'llama-3.1-8b-instant'
  ) {
    return DEFAULT_GROQ_MODEL;
  }
  return saved;
}

export function setSelectedAIModel(modelName) {
  localStorage.setItem('interviewprep_selected_model', modelName);
}

export function getEvaluationMode() {
  return localStorage.getItem('interviewprep_eval_mode') || AI_MODES.LIVE_AI;
}

export function setEvaluationMode(mode) {
  localStorage.setItem('interviewprep_eval_mode', mode);
}

/**
 * Check backend and AI microservice (Groq) health & configuration status via Spring Boot API
 */
export async function checkAiServiceStatus() {
  try {
    const response = await api.get('/api/health');
    const data = response.data;
    if (!data || data.status !== 'UP') {
      return {
        success: false,
        configured: false,
        error: 'Backend health check returned non-OK status.'
      };
    }

    const aiService = data.aiService;
    if (!aiService) {
      return {
        success: false,
        configured: false,
        error: 'Backend did not report AI microservice status.'
      };
    }

    if (aiService.status === 'DOWN' || aiService.ready === false || aiService.configured === false) {
      return {
        success: false,
        configured: Boolean(aiService.configured),
        provider: aiService.provider || 'groq',
        model: aiService.model || DEFAULT_GROQ_MODEL,
        error: aiService.configError || 'GROQ_API_KEY is missing in your ai-service/.env file.'
      };
    }

    return {
      success: true,
      configured: true,
      provider: aiService.provider || 'groq',
      model: aiService.model || DEFAULT_GROQ_MODEL,
      message: `Connected to ${aiService.provider || 'groq'} (${aiService.model || DEFAULT_GROQ_MODEL}) via Spring Boot & FastAPI.`
    };
  } catch (error) {
    return {
      success: false,
      configured: false,
      error: error.message || 'Cannot connect to backend server. Make sure Spring Boot is running on port 8080.'
    };
  }
}

export async function testGeminiConnection() {
  return checkAiServiceStatus();
}
