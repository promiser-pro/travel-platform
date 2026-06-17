package com.travel.service.impl;

import com.travel.entity.Route;
import com.travel.service.RouteService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RouteServiceImpl implements RouteService {

    @Override
    public List<Route> search(String keyword, int page, int pageSize) {
        return new ArrayList<>();
    }

    @Override
    public List<Route> list() {
        return new ArrayList<>();
    }

    @Override
    public Route getById(Integer id) {
        return null;
    }

    @Override
    public boolean updateById(Route route) {
        return false;
    }

    @Override
    public boolean save(Route route) {
        return false;
    }
}
