package com.expensemate.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.expensemate.entity.Category;
import com.expensemate.entity.Transaction;
import com.expensemate.entity.TransactionType;
import com.expensemate.entity.User;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Ownership check + loads the category in the same query
    @Query("""
            SELECT t FROM Transaction t JOIN FETCH t.category
            WHERE t.id = :id AND t.user = :user
            """)
    Optional<Transaction> findByIdAndUser(@Param("id") Long id, @Param("user") User user);

    // One flexible query for the transactions screen. Any filter can be null = "don't filter".
    @Query("""
            SELECT t FROM Transaction t JOIN FETCH t.category
            WHERE t.user = :user
              AND (:type IS NULL OR t.type = :type)
              AND (:categoryId IS NULL OR t.category.id = :categoryId)
              AND (:startDate IS NULL OR t.transactionDate >= :startDate)
              AND (:endDate IS NULL OR t.transactionDate <= :endDate)
            ORDER BY t.transactionDate DESC, t.id DESC
            """)
    List<Transaction> search(@Param("user") User user,
                             @Param("type") TransactionType type,
                             @Param("categoryId") Long categoryId,
                             @Param("startDate") LocalDate startDate,
                             @Param("endDate") LocalDate endDate);

    // Used to block deleting a category that still has transactions
    boolean existsByCategory(Category category);

    // ---------- Dashboard queries: the database does the math ----------

    // Total income or expense in a period (0 if there are none)
    @Query("""
            SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t
            WHERE t.user = :user AND t.type = :type
              AND t.transactionDate BETWEEN :start AND :end
            """)
    BigDecimal sumAmount(@Param("user") User user,
                         @Param("type") TransactionType type,
                         @Param("start") LocalDate start,
                         @Param("end") LocalDate end);

    long countByUserAndTransactionDateBetween(User user, LocalDate start, LocalDate end);

    // Spending (or income) per category in a period, biggest first: feeds the pie chart
    @Query("""
            SELECT c.id AS categoryId, c.name AS categoryName, SUM(t.amount) AS total
            FROM Transaction t JOIN t.category c
            WHERE t.user = :user AND t.type = :type
              AND t.transactionDate BETWEEN :start AND :end
            GROUP BY c.id, c.name
            ORDER BY SUM(t.amount) DESC
            """)
    List<CategoryTotal> totalsByCategory(@Param("user") User user,
                                         @Param("type") TransactionType type,
                                         @Param("start") LocalDate start,
                                         @Param("end") LocalDate end);
}