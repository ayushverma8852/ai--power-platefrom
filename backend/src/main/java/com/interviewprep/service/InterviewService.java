package com.interviewprep.service;

import com.interviewprep.dto.*;
import com.interviewprep.dto.ai.AiQuestionItemDto;
import com.interviewprep.entity.*;
import com.interviewprep.exception.BadRequestException;
import com.interviewprep.exception.ResourceNotFoundException;
import com.interviewprep.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@Service
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewAnswerRepository answerRepository;
    private final UserRepository userRepository;
    private final AiServiceClient aiServiceClient;
    private final EvaluationService evaluationService;
    private final ConcurrentHashMap<Long, Object> completionLocks = new ConcurrentHashMap<>();

    @Autowired(required = false)
    private TransactionTemplate transactionTemplate;

    public InterviewService(
        InterviewRepository interviewRepository,
        InterviewQuestionRepository questionRepository,
        InterviewAnswerRepository answerRepository,
        UserRepository userRepository,
        AiServiceClient aiServiceClient,
        @Lazy EvaluationService evaluationService
    ) {
        this.interviewRepository = interviewRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.userRepository = userRepository;
        this.aiServiceClient = aiServiceClient;
        this.evaluationService = evaluationService;
    }

    private <T> T inTransaction(Supplier<T> action) {
        if (transactionTemplate != null) {
            return transactionTemplate.execute(status -> action.get());
        }
        return action.get();
    }

    public InterviewResponse createInterview(Long userId, CreateInterviewRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Fetch questions from AI Microservice OUTSIDE any open DB transaction
        List<AiQuestionItemDto> aiQuestions = aiServiceClient.generateQuestions(
            request.getTechnology(),
            request.getDifficulty(),
            request.getInterviewType(),
            request.getNumberOfQuestions()
        );

        return inTransaction(() -> {
            Interview interview = new Interview(
                user,
                request.getTechnology(),
                request.getDifficulty(),
                request.getInterviewType(),
                aiQuestions.size()
            );
            Interview savedInterview = interviewRepository.save(interview);

            List<InterviewQuestion> questionsToSave = new ArrayList<>();
            int order = 1;
            for (AiQuestionItemDto item : aiQuestions) {
                String concepts = item.getExpectedConcepts() != null ? String.join(",", item.getExpectedConcepts()) : "";
                InterviewQuestion q = new InterviewQuestion(
                    savedInterview,
                    order++,
                    item.getQuestionText(),
                    item.getTopic(),
                    item.getDifficulty(),
                    concepts,
                    item.getSampleIdealAnswer()
                );
                questionsToSave.add(q);
            }

            List<InterviewQuestion> savedQuestions = questionRepository.saveAll(questionsToSave);
            return InterviewResponse.fromEntity(savedInterview, savedQuestions);
        });
    }

    @Transactional(readOnly = true)
    public InterviewResponse getInterviewById(Long interviewId, Long userId) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));

        if (!interview.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Unauthorized access to interview session.");
        }

        List<InterviewQuestion> questions = questionRepository.findByInterviewIdOrderByQuestionOrderAsc(interviewId);
        InterviewResponse response = InterviewResponse.fromEntity(interview, questions);

        List<InterviewAnswer> answers = answerRepository.findByInterviewId(interviewId);
        if (answers != null && !answers.isEmpty()) {
            Map<Long, String> savedMap = new HashMap<>();
            for (InterviewAnswer ans : answers) {
                if (ans.getQuestion() != null && ans.getStudentAnswer() != null) {
                    savedMap.put(ans.getQuestion().getId(), ans.getStudentAnswer());
                }
            }
            response.setSavedAnswers(savedMap);
        }
        return response;
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getUserInterviews(Long userId) {
        List<Interview> interviews = interviewRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return interviews.stream().map(InterviewResponse::fromEntitySummary).collect(Collectors.toList());
    }

    @Transactional
    public void submitAnswer(Long interviewId, Long userId, SubmitAnswerRequest request) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + interviewId));

        if (!interview.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Unauthorized access to this interview session.");
        }

        if ("COMPLETED".equalsIgnoreCase(interview.getStatus())) {
            throw new BadRequestException("Cannot submit or edit answers on a completed interview.");
        }

        InterviewQuestion question = questionRepository.findById(request.getQuestionId())
            .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + request.getQuestionId()));

        if (question.getInterview() == null || !question.getInterview().getId().equals(interviewId)) {
            throw new BadRequestException("Question " + request.getQuestionId() + " does not belong to interview session: " + interviewId);
        }

        String sanitizedAnswer = request.getStudentAnswer() != null ? request.getStudentAnswer() : "";
        InterviewAnswer answer = answerRepository.findByInterviewIdAndQuestionId(interviewId, request.getQuestionId())
            .orElse(new InterviewAnswer(interview, question, sanitizedAnswer));

        answer.setStudentAnswer(sanitizedAnswer);
        answerRepository.save(answer);
    }

    public InterviewResponse completeInterview(Long interviewId, Long userId) {
        Object lock = completionLocks.computeIfAbsent(interviewId, k -> new Object());
        synchronized (lock) {
            Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + interviewId));

            if (!interview.getUser().getId().equals(userId)) {
                throw new AccessDeniedException("Unauthorized access to this interview.");
            }

            // Idempotent: If already completed and has score, return existing result without duplicate re-evaluation
            if ("COMPLETED".equals(interview.getStatus()) && interview.getTotalScore() != null) {
                List<InterviewQuestion> questions = questionRepository.findByInterviewIdOrderByQuestionOrderAsc(interviewId);
                return InterviewResponse.fromEntity(interview, questions);
            }

            // Evaluate via AI service OUTSIDE any long transaction; EvaluationService persists atomically on full success
            evaluationService.evaluateInterview(interview);

            Interview savedInterview = inTransaction(() -> {
                interview.setStatus("COMPLETED");
                if (interview.getCompletedAt() == null) {
                    interview.setCompletedAt(LocalDateTime.now());
                }
                return interviewRepository.save(interview);
            });

            List<InterviewQuestion> questions = questionRepository.findByInterviewIdOrderByQuestionOrderAsc(interviewId);
            return InterviewResponse.fromEntity(savedInterview, questions);
        }
    }

    @Transactional
    public void deleteInterview(Long interviewId, Long userId) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + interviewId));

        if (!interview.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Unauthorized access to this interview.");
        }

        // Delete dependent evaluations before answers/questions to avoid non-null FK constraint issues in JPA/Hibernate
        interview.getEvaluations().clear();
        interviewRepository.flush();
        interview.getAnswers().clear();
        interviewRepository.flush();
        interview.getQuestions().clear();
        interviewRepository.flush();
        interviewRepository.delete(interview);
    }
}
