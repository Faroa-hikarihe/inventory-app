package com.example.inventoryapp.category;

import java.util.Comparator;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    // 画面の選択肢に出す並び順
    private static final List<String> ORDER = List.of("事務用品", "診療材料", "処置セット", "医薬品", "ワクチン");

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public List<CategoryResponse> getCategories() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparingInt(CategoryController::orderOf))
                .map(CategoryResponse::from)
                .toList();
    }

    private static int orderOf(Category category) {
        int index = ORDER.indexOf(category.getCategoryName());
        return index < 0 ? ORDER.size() : index;
    }
}
