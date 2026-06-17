package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Cart;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface CartMapper extends BaseMapper<Cart> {
    
    @Select("SELECT * FROM cart WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<Cart> findByUserId(@Param("userId") Long userId);
    
    @Select("SELECT * FROM cart WHERE user_id = #{userId} AND item_type = #{itemType} AND item_id = #{itemId}")
    Cart findByUserAndItem(@Param("userId") Long userId, @Param("itemType") String itemType, @Param("itemId") Long itemId);
    
    @Update("UPDATE cart SET quantity = #{quantity}, subtotal = #{subtotal}, updated_at = NOW() WHERE id = #{id}")
    int updateQuantity(@Param("id") Long id, @Param("quantity") Integer quantity, @Param("subtotal") java.math.BigDecimal subtotal);
    
    @Update("UPDATE cart SET selected = #{selected}, updated_at = NOW() WHERE user_id = #{userId}")
    int updateAllSelected(@Param("userId") Long userId, @Param("selected") Boolean selected);
    
    @Update("UPDATE cart SET selected = #{selected}, updated_at = NOW() WHERE id = #{id}")
    int updateSelected(@Param("id") Long id, @Param("selected") Boolean selected);
    
    @Select("SELECT COUNT(*) FROM cart WHERE user_id = #{userId}")
    int countByUserId(@Param("userId") Long userId);
    
    @Select("SELECT SUM(quantity) FROM cart WHERE user_id = #{userId}")
    Integer sumQuantityByUserId(@Param("userId") Long userId);
    
    @Select("SELECT * FROM cart WHERE user_id = #{userId} AND selected = true")
    List<Cart> findSelectedByUserId(@Param("userId") Long userId);
}
