package com.travel.service;

import com.travel.entity.Route;

import java.math.BigDecimal;
import java.util.List;

public interface RouteService {
    List<Route> search(String keyword, int page, int pageSize);
    List<Route> list();
    Route getById(Integer id);
    boolean updateById(Route route);
    boolean save(Route route);
}
