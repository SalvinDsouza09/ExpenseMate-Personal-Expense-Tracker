package com.expensemate.exception;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.HttpStatus;

// Every error response from the API has this shape
public record ApiError(
        LocalDateTime timestamp,
        int status,
        String message,
        Map<String, String> errors   // field -> message for validation errors, otherwise empty
) {
    public static ApiError of(HttpStatus status, String message) {
        return new ApiError(LocalDateTime.now(), status.value(), message, Map.of());
    }

    public static ApiError of(HttpStatus status, String message, Map<String, String> errors) {
        return new ApiError(LocalDateTime.now(), status.value(), message, errors);
    }
}