package com.expensemate.dto;

import java.math.BigDecimal;

import com.expensemate.repository.CategoryTotal;

public record CategoryTotalResponse(
        Long categoryId,
        String categoryName,
        BigDecimal total
) {
    public static CategoryTotalResponse from(CategoryTotal c) {
        return new CategoryTotalResponse(c.getCategoryId(), c.getCategoryName(), c.getTotal());
    }
}