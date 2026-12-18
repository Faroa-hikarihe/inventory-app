package com.example.inventoryapp.category;

public record CategoryResponse(Long categoryId, String categoryName) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(category.getCategoryId(), category.getCategoryName());
    }
}