package com.expensemate.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expensemate.dto.CategoryRequest;
import com.expensemate.dto.CategoryResponse;
import com.expensemate.entity.Category;
import com.expensemate.entity.TransactionType;
import com.expensemate.entity.User;
import com.expensemate.exception.ConflictException;
import com.expensemate.exception.ResourceNotFoundException;
import com.expensemate.repository.CategoryRepository;
import com.expensemate.repository.TransactionRepository;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    public CategoryService(CategoryRepository categoryRepository,
                           TransactionRepository transactionRepository) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request, User user) {
        String name = request.name().trim();

        if (categoryRepository.existsByUserAndNameIgnoreCaseAndType(user, name, request.type())) {
            throw new ConflictException(
                    "Category '" + name + "' already exists for " + request.type());
        }

        Category category = new Category(name, request.type(), clean(request.description()), user);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    // type == null -> all categories
    public List<CategoryResponse> list(User user, TransactionType type) {
        List<Category> categories = (type == null)
                ? categoryRepository.findByUserOrderByNameAsc(user)
                : categoryRepository.findByUserAndTypeOrderByNameAsc(user, type);

        return categories.stream().map(CategoryResponse::from).toList();
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request, User user) {
        Category category = getOwned(id, user);
        String name = request.name().trim();

        if (categoryRepository.existsByUserAndNameIgnoreCaseAndTypeAndIdNot(
                user, name, request.type(), id)) {
            throw new ConflictException(
                    "Category '" + name + "' already exists for " + request.type());
        }

        // Existing transactions copied this type, so changing it would make them inconsistent
        if (category.getType() != request.type() && transactionRepository.existsByCategory(category)) {
            throw new ConflictException(
                    "Cannot change the type of a category that already has transactions");
        }

        category.setName(name);
        category.setType(request.type());
        category.setDescription(clean(request.description()));

        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id, User user) {
        Category category = getOwned(id, user);

        if (transactionRepository.existsByCategory(category)) {
            throw new ConflictException(
                    "Cannot delete a category that still has transactions. Delete or move them first.");
        }

        categoryRepository.delete(category);
    }

    // Loads a category only if it belongs to this user
    private Category getOwned(Long id, User user) {
        return categoryRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    // Trim; empty text becomes null
    private String clean(String text) {
        if (text == null) {
            return null;
        }
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}