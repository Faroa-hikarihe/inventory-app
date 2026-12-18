package com.example.inventoryapp.product;

public record ProductRequest(
        String productCode,
        String productName,
        Integer stockQuantity,
        Integer reorderPoint,
        Long supplierId,
        Long categoryId) {
}