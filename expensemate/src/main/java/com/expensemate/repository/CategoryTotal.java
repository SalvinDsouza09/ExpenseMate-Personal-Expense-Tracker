package com.expensemate.repository;

import java.math.BigDecimal;

// Spring fills this from the column aliases in TransactionRepository.totalsByCategory
public interface CategoryTotal {

    Long getCategoryId();

    String getCategoryName();

    BigDecimal getTotal();
}