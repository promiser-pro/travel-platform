package com.travel.controller;

import com.travel.common.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/health")
    public Result health() {
        System.out.println("[TestController] health called");
        return Result.success("Service is healthy");
    }

    @GetMapping("/hello")
    public Result hello() {
        System.out.println("[TestController] hello called");
        return Result.success("Hello, World!");
    }
}
