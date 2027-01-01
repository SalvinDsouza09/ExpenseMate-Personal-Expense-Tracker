package com.expensemate.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expensemate.entity.Category;
import com.expensemate.entity.TransactionType;
import com.expensemate.entity.User;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByUserOrderByNameAsc(User user);

    List<Category> findByUserAndTypeOrderByNameAsc(User user, TransactionType type);

    // Ownership check: a user can only ever load their own category
    Optional<Category> findByIdAndUser(Long id, User user);

    // Duplicate checks (case-insensitive: MySQL's default collation treats "Food" = "food")
    boolean existsByUserAndNameIgnoreCaseAndType(User user, String name, TransactionType type);

    // Same check for updates, ignoring the category being edited
    boolean existsByUserAndNameIgnoreCaseAndTypeAndIdNot(
            User user, String name, TransactionType type, Long id);
}