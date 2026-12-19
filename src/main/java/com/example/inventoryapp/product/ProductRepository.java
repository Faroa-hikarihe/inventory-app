package com.example.inventoryapp.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsByProductCode(String productCode);

    boolean existsByProductCodeAndProductIdNot(String productCode, Long productId);

    boolean existsBySupplier_SupplierId(Long supplierId);

    @Query("select coalesce(max(p.displayOrder), 0) from Product p")
    int findMaxDisplayOrder();
}