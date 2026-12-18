package com.example.inventoryapp.category;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CategoryDataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public CategoryDataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        List<String> names = List.of("診療材料", "文房具", "処置セット");
        for (String name : names) {
            if (!categoryRepository.existsByCategoryName(name)) {
                categoryRepository.save(new Category(name));
            }
        }
    }
}
