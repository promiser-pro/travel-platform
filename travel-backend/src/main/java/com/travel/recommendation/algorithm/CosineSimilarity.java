package com.travel.recommendation.algorithm;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CosineSimilarity implements SimilarityCalculator {

    @Override
    public double calculate(List<Double> vector1, List<Double> vector2) {
        if (vector1 == null || vector2 == null || vector1.isEmpty() || vector2.isEmpty()) {
            return 0;
        }

        double dotProduct = 0;
        double norm1 = 0;
        double norm2 = 0;

        int n = Math.min(vector1.size(), vector2.size());
        for (int i = 0; i < n; i++) {
            double v1 = vector1.get(i) != null ? vector1.get(i) : 0;
            double v2 = vector2.get(i) != null ? vector2.get(i) : 0;
            dotProduct += v1 * v2;
            norm1 += v1 * v1;
            norm2 += v2 * v2;
        }

        if (norm1 == 0 || norm2 == 0) return 0;
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }
}
