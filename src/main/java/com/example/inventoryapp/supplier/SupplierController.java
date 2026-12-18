package com.example.inventoryapp.supplier;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

    private final SupplierRepository supplierRepository;

    public SupplierController(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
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
}
