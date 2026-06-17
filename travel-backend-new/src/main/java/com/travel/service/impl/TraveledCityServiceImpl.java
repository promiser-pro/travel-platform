package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.TraveledCity;
import com.travel.mapper.TraveledCityMapper;
import com.travel.service.TraveledCityService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class TraveledCityServiceImpl extends ServiceImpl<TraveledCityMapper, TraveledCity> implements TraveledCityService {

    private static final Logger logger = LoggerFactory.getLogger(TraveledCityServiceImpl.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    public List<TraveledCity> getTraveledCitiesByUserId(Long userId) {
        return baseMapper.findByUserId(userId);
    }

    @Override
    public void recordTravel(Long userId, String cityName, Double latitude, Double longitude, String province) {
        if (cityName == null || cityName.isEmpty()) {
            return;
        }
        
        LambdaQueryWrapper<TraveledCity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TraveledCity::getUserId, userId)
               .eq(TraveledCity::getCityName, cityName);
        
        TraveledCity existing = getOne(wrapper);
        
        if (existing != null) {
            existing.setTravelCount(existing.getTravelCount() + 1);
            existing.setLastTravelDate(LocalDate.now().format(DATE_FORMATTER));
            updateById(existing);
            logger.info("[记录出行] 更新城市: userId={}, city={}, count={}", userId, cityName, existing.getTravelCount());
        } else {
            TraveledCity newCity = new TraveledCity();
            newCity.setUserId(userId);
            newCity.setCityName(cityName);
            newCity.setLatitude(latitude);
            newCity.setLongitude(longitude);
            newCity.setProvince(province);
            newCity.setTravelCount(1);
            newCity.setLastTravelDate(LocalDate.now().format(DATE_FORMATTER));
            save(newCity);
            logger.info("[记录出行] 新增城市: userId={}, city={}", userId, cityName);
        }
    }
}
