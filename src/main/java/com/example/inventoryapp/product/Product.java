package com.example.inventoryapp.product;

import com.example.inventoryapp.supplier.Supplier;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private Long productId;

    @Column(name = "product_code", nullable = false, unique = true)
    private String productCode;

    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(name = "stock_quantity", nullable = false)
    private int stockQuantity;

    @Column(name = "reorder_point", nullable = false)
    private int reorderPoint;

    @ManyToOne
    @JoinColumn(name = "supplier_id", nullable = false)
    private Supplier supplier;

    protected Product() {
    }

    public Product(String productCode, String productName, int stockQuantity,
                   int reorderPoint, Supplier supplier) {
        this.productCode = productCode;
        this.productName = productName;
        this.stockQuantity = stockQuantity;
        this.reorderPoint = reorderPoint;
        this.supplier = supplier;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductCode() {
        return productCode;
    }

    public String getProductName() {
        return productName;
    }

    public int getStockQuantity() {
        return stockQuantity;
    }

    public int getReorderPoint() {
        return reorderPoint;
    }

    public Supplier getSupplier() {
        return supplier;
    }
        public void update(String productCode, String productName, int stockQuantity,
                       int reorderPoint, Supplier supplier) {
        this.productCode = productCode;
        this.productName = productName;
        this.stockQuantity = stockQuantity;
        this.reorderPoint = reorderPoint;
        this.supplier = supplier;
    }
        public void changeStock(int delta) {
        this.stockQuantity += delta;
    }
}