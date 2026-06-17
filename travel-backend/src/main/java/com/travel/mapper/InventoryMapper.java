package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Inventory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface InventoryMapper extends BaseMapper<Inventory> {
    
    @Select("SELECT * FROM inventory WHERE item_type = #{itemType} AND item_id = #{itemId} AND date = #{date}")
    Inventory findByItemAndDate(@Param("itemType") String itemType, @Param("itemId") Long itemId, @Param("date") LocalDate date);
    
    @Select("SELECT * FROM inventory WHERE item_type = #{itemType} AND item_id = #{itemId} AND date >= #{startDate} AND date <= #{endDate} ORDER BY date")
    List<Inventory> findByItemAndDateRange(@Param("itemType") String itemType, @Param("itemId") Long itemId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Select("SELECT * FROM inventory WHERE item_type = #{itemType} AND item_id = #{itemId} AND date >= CURDATE() AND available_stock > 0 ORDER BY date LIMIT #{limit}")
    List<Inventory> findAvailableDates(@Param("itemType") String itemType, @Param("itemId") Long itemId, @Param("limit") int limit);
}
