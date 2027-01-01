package com.expensemate.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expensemate.dto.TransactionRequest;
import com.expensemate.dto.TransactionResponse;
import com.expensemate.entity.Category;
import com.expensemate.entity.Transaction;
import com.expensemate.entity.TransactionType;
import com.expensemate.entity.User;
import com.expensemate.exception.BadRequestException;
import com.expensemate.exception.ResourceNotFoundException;
import com.expensemate.repository.CategoryRepository;
import com.expensemate.repository.TransactionRepository;

@Service
@Transactional(readOnly = true)
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public TransactionResponse create(TransactionRequest request, User user) {
        Category category = getOwnedCategory(request.categoryId(), user);

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        apply(transaction, request, category);

        return TransactionResponse.from(transactionRepository.save(transaction));
    }

    // Every filter is optional (null = don't filter). Newest first.
    public List<TransactionResponse> search(User user,
                                            TransactionType type,
                                            Long categoryId,
                                            LocalDate startDate,
                                            LocalDate endDate) {

        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date must not be after end date");
        }

        return transactionRepository
                .search(user, type, categoryId, startDate, endDate)
                .stream()
                .map(TransactionResponse::from)
                .toList();
    }

    public TransactionResponse get(Long id, User user) {
        return TransactionResponse.from(getOwned(id, user));
    }

    @Transactional
    public TransactionResponse update(Long id, TransactionRequest request, User user) {
        Transaction transaction = getOwned(id, user);
        Category category = getOwnedCategory(request.categoryId(), user);

        apply(transaction, request, category);

        return TransactionResponse.from(transactionRepository.save(transaction));
    }

    @Transactional
    public void delete(Long id, User user) {
        transactionRepository.delete(getOwned(id, user));
    }

    // Copies request data onto the entity. The type always comes from the category.
    private void apply(Transaction transaction, TransactionRequest request, Category category) {
        transaction.setTitle(request.title().trim());
        transaction.setAmount(request.amount());
        transaction.setDescription(clean(request.description()));
        transaction.setTransactionDate(request.transactionDate());
        transaction.setCategory(category);
        transaction.setType(category.getType());
    }

    private Transaction getOwned(Long id, User user) {
        return transactionRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    private Category getOwnedCategory(Long categoryId, User user) {
        return categoryRepository.findByIdAndUser(categoryId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private String clean(String text) {
        if (text == null) {
            return null;
        }
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}