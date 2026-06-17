package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.TicketType;

import java.util.List;

public interface TicketTypeMapper extends BaseMapper<TicketType> {
    List<TicketType> selectByScenicSpotId(Long scenicSpotId);
}
