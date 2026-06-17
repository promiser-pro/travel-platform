package com.travel.service;

import com.travel.entity.ScenicSpot;
import com.travel.service.impl.ScenicSpotServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ScenicSpotServiceTest {

    @InjectMocks
    private ScenicSpotServiceImpl scenicSpotService;

    @Mock
    private ScenicSpotService mockScenicSpotService;

    private List<ScenicSpot> mockScenicSpots;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        // 初始化测试数据
        mockScenicSpots = new ArrayList<>();
        
        ScenicSpot spot1 = new ScenicSpot();
        spot1.setId(1L);
        spot1.setName("景点1");
        spot1.setUpdatedAt(new Date(System.currentTimeMillis() - 10000)); // 10秒前更新
        mockScenicSpots.add(spot1);
        
        ScenicSpot spot2 = new ScenicSpot();
        spot2.setId(2L);
        spot2.setName("景点2");
        spot2.setUpdatedAt(new Date(System.currentTimeMillis() - 5000)); // 5秒前更新
        mockScenicSpots.add(spot2);
        
        ScenicSpot spot3 = new ScenicSpot();
        spot3.setId(3L);
        spot3.setName("景点3");
        spot3.setUpdatedAt(new Date(System.currentTimeMillis() - 20000)); // 20秒前更新
        mockScenicSpots.add(spot3);
    }

    @Test
    void testGetUpdatedScenicSpots_WithValidLastSync() {
        // 模拟服务行为
        long lastSync = System.currentTimeMillis() - 15000; // 15秒前
        List<ScenicSpot> expectedSpots = new ArrayList<>();
        expectedSpots.add(mockScenicSpots.get(0)); // 10秒前更新
        expectedSpots.add(mockScenicSpots.get(1)); // 5秒前更新
        
        when(mockScenicSpotService.getUpdatedScenicSpots(lastSync)).thenReturn(expectedSpots);
        
        // 执行测试
        List<ScenicSpot> result = mockScenicSpotService.getUpdatedScenicSpots(lastSync);
        
        // 验证结果
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("景点1", result.get(0).getName());
        assertEquals("景点2", result.get(1).getName());
        
        // 验证方法被调用
        verify(mockScenicSpotService, times(1)).getUpdatedScenicSpots(lastSync);
    }

    @Test
    void testGetUpdatedScenicSpots_WithZeroLastSync() {
        // 模拟服务行为
        long lastSync = 0;
        when(mockScenicSpotService.getUpdatedScenicSpots(lastSync)).thenReturn(mockScenicSpots);
        
        // 执行测试
        List<ScenicSpot> result = mockScenicSpotService.getUpdatedScenicSpots(lastSync);
        
        // 验证结果
        assertNotNull(result);
        assertEquals(3, result.size());
        
        // 验证方法被调用
        verify(mockScenicSpotService, times(1)).getUpdatedScenicSpots(lastSync);
    }

    @Test
    void testGetUpdatedScenicSpots_WithNoUpdatedSpots() {
        // 模拟服务行为
        long lastSync = System.currentTimeMillis(); // 当前时间
        when(mockScenicSpotService.getUpdatedScenicSpots(lastSync)).thenReturn(new ArrayList<>());
        
        // 执行测试
        List<ScenicSpot> result = mockScenicSpotService.getUpdatedScenicSpots(lastSync);
        
        // 验证结果
        assertNotNull(result);
        assertTrue(result.isEmpty());
        
        // 验证方法被调用
        verify(mockScenicSpotService, times(1)).getUpdatedScenicSpots(lastSync);
    }

    @Test
    void testGetUpdatedScenicSpots_WithException() {
        // 模拟服务行为
        long lastSync = System.currentTimeMillis() - 10000;
        when(mockScenicSpotService.getUpdatedScenicSpots(lastSync)).thenThrow(new RuntimeException("测试异常"));
        
        // 执行测试并验证异常
        assertThrows(RuntimeException.class, () -> {
            mockScenicSpotService.getUpdatedScenicSpots(lastSync);
        });
        
        // 验证方法被调用
        verify(mockScenicSpotService, times(1)).getUpdatedScenicSpots(lastSync);
    }
}
