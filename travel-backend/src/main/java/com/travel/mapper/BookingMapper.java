package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Booking;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface BookingMapper extends BaseMapper<Booking> {
    
    @Select("SELECT * FROM booking WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<Booking> findByUserId(@Param("userId") Long userId);
    
    @Select("SELECT * FROM booking WHERE booking_no = #{bookingNo}")
    Booking findByBookingNo(@Param("bookingNo") String bookingNo);
    
    @Select("SELECT * FROM booking WHERE user_id = #{userId} AND status = #{status} ORDER BY created_at DESC")
    List<Booking> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);
    
    @Select("SELECT COUNT(*) FROM booking WHERE item_type = #{itemType} AND item_id = #{itemId} AND visit_date = #{date} AND status NOT IN ('cancelled')")
    int countByItemAndDate(@Param("itemType") String itemType, @Param("itemId") Long itemId, @Param("date") LocalDate date);
}
