package com.expensemate.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.expensemate.entity.Transaction;
import com.expensemate.entity.TransactionType;

public record TransactionResponse(
        Long id,
        String title,
        BigDecimal amount,
        TransactionType type,
        String description,
        LocalDate transactionDate,
        Long categoryId,
        String categoryName
) {
    public static TransactionResponse from(Transaction t) {
        return new TransactionResponse(
                t.getId(),
                t.getTitle(),
                t.getAmount(),
                t.getType(),
                t.getDescription(),
                t.getTransactionDate(),
                t.getCategory().getId(),
                t.getCategory().getName());
    }
}