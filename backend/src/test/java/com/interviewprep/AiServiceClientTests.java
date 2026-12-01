package com.interviewprep;

import com.interviewprep.dto.ai.AiEvaluationResponse;
import com.interviewprep.dto.ai.AiQuestionItemDto;
import com.interviewprep.exception.AiServiceException;
import com.interviewprep.service.AiServiceClient;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.ExchangeFunction;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class AiServiceClientTests {

    private WebClient stubWebClient(HttpStatus status, String jsonBody) {
        ExchangeFunction exchange = request -> Mono.just(
            ClientResponse.create(status)
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .body(jsonBody)
                .build()
        );
        return WebClient.builder().exchangeFunction(exchange).build();
    }

    @Test
    void testQuestionGenerationFailsWithoutSilentMockFallbackWhenServiceOffline() {
        WebClient mockWebClient = WebClient.builder().baseUrl("http://invalid-host:9999").build();
        AiServiceClient client = new AiServiceClient(mockWebClient);

        AiServiceException ex = assertThrows(AiServiceException.class, () -> {
            client.generateQuestions("Java", "Intermediate", "Technical", 3);
        });

        assertNotNull(ex.getMessage());
        assertTrue(ex.getMessage().contains("AI service unavailable"));
    }

    @Test
    void testEvaluationFailsWithoutSilentMockFallbackWhenServiceOffline() {
        WebClient mockWebClient = WebClient.builder().baseUrl("http://invalid-host:9999").build();
        AiServiceClient client = new AiServiceClient(mockWebClient);

        AiServiceException ex = assertThrows(AiServiceException.class, () -> {
            client.evaluateAnswer(
                "What is JVM heap memory?",
                List.of("heap", "objects", "garbage collection"),
                "Heap stores objects.",
                "Java"
            );
        });

        assertNotNull(ex.getMessage());
        assertTrue(ex.getMessage().contains("AI evaluation service unavailable"));
    }

    @Test
    void testMissingGroqKeyDetailMessagePropagatesFromAiService() {
        WebClient webClient = stubWebClient(
            HttpStatus.SERVICE_UNAVAILABLE,
            "{\"detail\":\"GROQ_API_KEY is missing in your ai-service/.env file.\"}"
        );
        AiServiceClient client = new AiServiceClient(webClient);

        AiServiceException ex = assertThrows(AiServiceException.class, () ->
            client.generateQuestions("Java", "Intermediate", "Technical", 3)
        );

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatus());
        assertEquals("GROQ_API_KEY is missing in your ai-service/.env file.", ex.getMessage());
    }

    @Test
    void testGroqRateLimitPropagates429Status() {
        WebClient webClient = stubWebClient(
            HttpStatus.TOO_MANY_REQUESTS,
            "{\"detail\":\"Groq API rate limit exceeded.\"}"
        );
        AiServiceClient client = new AiServiceClient(webClient);

        AiServiceException ex = assertThrows(AiServiceException.class, () ->
            client.evaluateAnswer("Explain Python GIL", List.of("gil"), "Mutex in CPython", "Python")
        );

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatus());
        assertEquals("Groq API rate limit exceeded.", ex.getMessage());
    }

    @Test
    void testParsesGroqQuestionsAndEvaluationAndHealth() {
        String questionsJson = """
            {
              "status": "success",
              "provider": "groq",
              "technology": "Python",
              "difficulty": "Beginner",
              "interviewType": "Technical",
              "count": 1,
              "questions": [
                {
                  "questionId": "q-1",
                  "questionText": "What is mutability in Python? Explain the difference between mutable and immutable objects with examples.",
                  "topic": "Mutability",
                  "difficulty": "Beginner",
                  "expectedConcepts": ["list", "tuple"],
                  "sampleIdealAnswer": "Lists are mutable; tuples are immutable."
                }
              ]
            }
            """;
        AiServiceClient qClient = new AiServiceClient(stubWebClient(HttpStatus.OK, questionsJson));
        List<AiQuestionItemDto> questions = qClient.generateQuestions("Python", "Beginner", "Technical", 1);
        assertEquals(1, questions.size());
        assertTrue(questions.get(0).getQuestionText().contains("mutability in Python"));

        String evalJson = """
            {
              "score": 88,
              "correctness": 90,
              "relevance": 90,
              "completeness": 84,
              "strengths": ["Clear distinction"],
              "weaknesses": ["Add dict example"],
              "matchedConcepts": ["list", "tuple"],
              "missingConcepts": [],
              "improvements": ["Give a code snippet"],
              "modelAnswer": "Lists are mutable and tuples are immutable.",
              "explanation": "Accurate explanation.",
              "provider": "groq"
            }
            """;
        AiServiceClient eClient = new AiServiceClient(stubWebClient(HttpStatus.OK, evalJson));
        AiEvaluationResponse eval = eClient.evaluateAnswer("Q", List.of("list", "tuple"), "ans", "Python");
        assertEquals(88, eval.getScore());
        assertEquals("groq", eval.getProvider());

        String readyJson = "{\"status\":\"NOT_READY\",\"ready\":false,\"provider\":\"groq\",\"model\":\"llama-3.3-70b-versatile\",\"configured\":false,\"configError\":\"GROQ_API_KEY is missing in your ai-service/.env file.\"}";
        AiServiceClient hClient = new AiServiceClient(stubWebClient(HttpStatus.SERVICE_UNAVAILABLE, readyJson));
        Map<String, Object> health = hClient.getAiHealth();
        assertEquals("groq", health.get("provider"));
        assertEquals(false, health.get("ready"));
        assertEquals(false, health.get("configured"));
        assertEquals("GROQ_API_KEY is missing in your ai-service/.env file.", health.get("configError"));
    }
}
