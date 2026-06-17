package com.travel.recommendation.algorithm;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PearsonSimilarity implements SimilarityCalculator {

    @Override
    public double calculate(List<Double> vector1, List<Double> vector2) {
        if (vector1 == null || vector2 == null || vector1.isEmpty() || vector2.isEmpty()) {
            return 0;
        }

        int n = Math.min(vector1.size(), vector2.size());
        if (n == 0) return 0;

        double sum1 = 0, sum2 = 0, sum1Sq = 0, sum2Sq = 0, pSum = 0;

        for (int i = 0; i < n; i++) {
            double v1 = vector1.get(i) != null ? vector1.get(i) : 0;
            double v2 = vector2.get(i) != null ? vector2.get(i) : 0;
            sum1 += v1;
            sum2 += v2;
            sum1Sq += v1 * v1;
            sum2Sq += v2 * v2;
            pSum += v1 * v2;
        }

        double num = pSum - (sum1 * sum2 / n);
        double den = Math.sqrt((sum1Sq - sum1 * sum1 / n) * (sum2Sq - sum2 * sum2 / n));

        if (den == 0) return 0;
        return num / den;
    }
}
