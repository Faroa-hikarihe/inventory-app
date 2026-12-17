package com.example.inventoryapp.supplier;

public record SupplierResponse(Long supplierId, String supplierName) {

    public static SupplierResponse from(Supplier supplier) {
        return new SupplierResponse(supplier.getSupplierId(), supplier.getSupplierName());
    }
}