package com.expensemate.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expensemate.dto.CategoryTotalResponse;
import com.expensemate.dto.DashboardResponse;
import com.expensemate.entity.TransactionType;
import com.expensemate.entity.User;
import com.expensemate.exception.BadRequestException;
import com.expensemate.repository.TransactionRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final TransactionRepository transactionRepository;

    public DashboardService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    // Both dates null -> the current month. Otherwise both are required.
    public DashboardResponse getSummary(User user, LocalDate start, LocalDate end) {

        if (start == null && end == null) {
            YearMonth thisMonth = YearMonth.now();
            start = thisMonth.atDay(1);
            end = thisMonth.atEndOfMonth();
        } else if (start == null || end == null) {
            throw new BadRequestException("Provide both startDate and endDate, or neither");
        }

        if (start.isAfter(end)) {
            throw new BadRequestException("Start date must not be after end date");
        }

        BigDecimal income = money(transactionRepository.sumAmount(user, TransactionType.INCOME, start, end));
        BigDecimal expense = money(transactionRepository.sumAmount(user, TransactionType.EXPENSE, start, end));
        long count = transactionRepository.countByUserAndTransactionDateBetween(user, start, end);

        List<CategoryTotalResponse> expenseByCategory = transactionRepository
                .totalsByCategory(user, TransactionType.EXPENSE, start, end)
                .stream()
                .map(CategoryTotalResponse::from)
                .toList();

        return new DashboardResponse(
                start, end, income, expense, income.subtract(expense), count, expenseByCategory);
    }

    // Always show 2 decimals, e.g. 0.00 instead of 0
    private BigDecimal money(BigDecimal value) {
        return (value == null ? BigDecimal.ZERO : value).setScale(2, RoundingMode.HALF_UP);
    }
}