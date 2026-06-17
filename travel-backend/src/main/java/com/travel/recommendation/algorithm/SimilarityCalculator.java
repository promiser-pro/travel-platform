package com.travel.recommendation.algorithm;

import java.util.List;

public interface SimilarityCalculator {
    double calculate(List<Double> vector1, List<Double> vector2);
}
