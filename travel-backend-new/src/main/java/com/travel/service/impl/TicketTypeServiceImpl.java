package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.TicketType;
import com.travel.mapper.TicketTypeMapper;
import com.travel.service.TicketTypeService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TicketTypeServiceImpl extends ServiceImpl<TicketTypeMapper, TicketType> implements TicketTypeService {
    @Override
    public List<TicketType> getByScenicSpotId(Long scenicSpotId) {
        return baseMapper.selectByScenicSpotId(scenicSpotId);
    }

    @Override
    public TicketType getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(TicketType ticketType) {
        return baseMapper.insert(ticketType) > 0;
    }

    @Override
    public void update(TicketType ticketType) {
        baseMapper.updateById(ticketType);
    }

    @Override
    public void delete(Long id) {
        baseMapper.deleteById(id);
    }

    // 库存管理
    @Override
    public boolean checkStock(Long ticketTypeId, Integer quantity) {
        TicketType ticketType = getById(ticketTypeId);
        if (ticketType == null) {
            return false;
        }
        // 暂时返回true，避免编译错误
        return true;
    }

    @Override
    public boolean reduceStock(Long ticketTypeId, Integer quantity) {
        TicketType ticketType = getById(ticketTypeId);
        if (ticketType == null) {
            return false;
        }
        // 暂时返回true，避免编译错误
        return true;
    }

    @Override
    public boolean increaseStock(Long ticketTypeId, Integer quantity) {
        TicketType ticketType = getById(ticketTypeId);
        if (ticketType == null) {
            return false;
        }
        // 暂时返回true，避免编译错误
        return true;
    }
}
