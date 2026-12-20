package com.example.inventoryapp.supplier;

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

import com.example.inventoryapp.product.ProductRepository;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    public SupplierController(SupplierRepository supplierRepository,
                              ProductRepository productRepository) {
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<SupplierResponse> getSuppliers() {
        return supplierRepository.findAll().stream()
                .map(SupplierResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SupplierResponse createSupplier(@RequestBody SupplierRequest request) {
        if (request.supplierName() == null || request.supplierName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "仕入先名が正しくありません");
        }
        String name = request.supplierName().trim();
        boolean exists = supplierRepository.findAll().stream()
                .anyMatch(s -> s.getSupplierName().equals(name));
        if (exists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "仕入先名が重複しています");
        }
        return SupplierResponse.from(supplierRepository.save(new Supplier(name)));
    }

    @PutMapping("/{id}")
    public SupplierResponse updateSupplier(@PathVariable Long id,
                                           @RequestBody SupplierRequest request) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "仕入先が見つかりません"));
        if (request.supplierName() == null || request.supplierName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "仕入先名が正しくありません");
        }
        String name = request.supplierName().trim();
        boolean exists = supplierRepository.findAll().stream()
                .anyMatch(s -> !s.getSupplierId().equals(id) && s.getSupplierName().equals(name));
        if (exists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "仕入先名が重複しています");
        }
        supplier.update(name);
        return SupplierResponse.from(supplierRepository.save(supplier));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSupplier(@PathVariable Long id) {
        if (!supplierRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "仕入先が見つかりません");
        }
        if (productRepository.existsBySupplier_SupplierId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "商品で使われている仕入先は削除できません");
        }
        supplierRepository.deleteById(id);
    }
}