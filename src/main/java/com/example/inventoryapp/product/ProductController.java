package com.example.inventoryapp.product;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.inventoryapp.category.Category;
import com.example.inventoryapp.category.CategoryRepository;
import com.example.inventoryapp.supplier.Supplier;
import com.example.inventoryapp.supplier.SupplierRepository;
import org.springframework.data.domain.Sort;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final CategoryRepository categoryRepository;

    public ProductController(ProductRepository productRepository,
                             SupplierRepository supplierRepository,
                             CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.categoryRepository = categoryRepository;
    }

    private Category findCategory(Long categoryId) {
        if (categoryId == null) {
            return null;
        }
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "カテゴリが存在しません"));
    }

    @GetMapping
    public List<ProductResponse> getProducts() {
        return productRepository.findAll(Sort.by("displayOrder", "productId")).stream()
                .map(ProductResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse createProduct(@RequestBody ProductRequest request) {
        if (request.productCode() == null || request.productCode().isBlank()
                || request.productName() == null || request.productName().isBlank()
                || request.stockQuantity() == null || request.stockQuantity() < 0
                || request.reorderPoint() == null || request.reorderPoint() < 0
                || request.supplierId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "入力内容が正しくありません");
        }
        if (productRepository.existsByProductCode(request.productCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "物品コードが重複しています");
        }
        Supplier supplier = supplierRepository.findById(request.supplierId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "仕入先が存在しません"));
        Category category = findCategory(request.categoryId());
        Product product = new Product(
                request.productCode(),
                request.productName(),
                request.stockQuantity(),
                request.reorderPoint(),
                supplier,
                category);
        product.changeDisplayOrder(productRepository.findMaxDisplayOrder() + 1);        
        return ProductResponse.from(productRepository.save(product));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "物品が見つかりません");
        }
        productRepository.deleteById(id);
    }

    @PutMapping("/{id}")
    public ProductResponse updateProduct(@PathVariable Long id,
                                         @RequestBody ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "物品が存在しません"));
        if (request.productCode() == null || request.productCode().isBlank()
                || request.productName() == null || request.productName().isBlank()
                || request.stockQuantity() == null || request.stockQuantity() < 0
                || request.reorderPoint() == null || request.reorderPoint() < 0
                || request.supplierId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "入力内容が正しくありません");
        }
        if (productRepository.existsByProductCodeAndProductIdNot(request.productCode(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "物品コードが重複しています");
        }
        Supplier supplier = supplierRepository.findById(request.supplierId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "仕入先が存在しません"));
        Category category = findCategory(request.categoryId());
        product.update(
                request.productCode(),
                request.productName(),
                request.stockQuantity(),
                request.reorderPoint(),
                supplier,
                category);
        return ProductResponse.from(productRepository.save(product));
    }

    @PostMapping("/{id}/stock")
    public ProductResponse changeStock(@PathVariable Long id,
                                       @RequestBody StockRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "物品が存在しません"));
        boolean isIn = "IN".equals(request.type());
        boolean isOut = "OUT".equals(request.type());
        if ((!isIn && !isOut)
                || request.quantity() == null || request.quantity() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "入力内容が正しくありません");
        }
        int delta = isIn ? request.quantity() : -request.quantity();
        if (product.getStockQuantity() + delta < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "在庫が足りません");
        }
        product.changeStock(delta);
        return ProductResponse.from(productRepository.save(product));
    }

        @PostMapping("/{id}/move")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void moveProduct(@PathVariable Long id, @RequestBody MoveRequest request) {
        boolean isUp = "UP".equals(request.direction());
        boolean isDown = "DOWN".equals(request.direction());
        if (!isUp && !isDown) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "入力内容が正しくありません");
        }
        List<Product> products = productRepository.findAll(Sort.by("displayOrder", "productId"));
        int index = -1;
        for (int i = 0; i < products.size(); i++) {
            products.get(i).changeDisplayOrder(i + 1);
            if (products.get(i).getProductId().equals(id)) {
                index = i;
            }
        }
        if (index < 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "物品が存在しません");
        }
        int target = isUp ? index - 1 : index + 1;
        if (target >= 0 && target < products.size()) {
            Product moved = products.get(index);
            Product other = products.get(target);
            int movedOrder = moved.getDisplayOrder();
            moved.changeDisplayOrder(other.getDisplayOrder());
            other.changeDisplayOrder(movedOrder);
        }
        productRepository.saveAll(products);
    }
}