package com.expensemate.dto;

import com.expensemate.entity.Category;
import com.expensemate.entity.TransactionType;

public record CategoryResponse(
        Long id,
        String name,
        TransactionType type,
        String description
) {
    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getType(), c.getDescription());
    }
}