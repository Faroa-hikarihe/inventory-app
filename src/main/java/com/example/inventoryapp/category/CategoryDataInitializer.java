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
        // 以前の名前「文房具」が残っていたら、「事務用品」に名前を変える(物品とのひも付きは、そのまま)
        if (!categoryRepository.existsByCategoryName("事務用品")) {
            categoryRepository.findByCategoryName("文房具").ifPresent(category -> {
                category.rename("事務用品");
                categoryRepository.save(category);
            });
        }
        List<String> names = List.of("事務用品", "診療材料", "処置セット", "医薬品", "ワクチン");
        for (String name : names) {
            if (!categoryRepository.existsByCategoryName(name)) {
                categoryRepository.save(new Category(name));
            }
        }
    }
}
