package com.example.inventoryapp.product;

public record ProductResponse(
        Long productId,
        String productCode,
        String productName,
        Long supplierId,
        String supplierName,
        Long categoryId,
        String categoryName,
        int stockQuantity,
        int reorderPoint,
        boolean needsReorder) {

    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getProductId(),
                product.getProductCode(),
                product.getProductName(),
                product.getSupplier().getSupplierId(),
                product.getSupplier().getSupplierName(),
                product.getCategory() == null ? null : product.getCategory().getCategoryId(),
                product.getCategory() == null ? null : product.getCategory().getCategoryName(),
                product.getStockQuantity(),
                product.getReorderPoint(),
                product.getStockQuantity() <= product.getReorderPoint());
    }
}