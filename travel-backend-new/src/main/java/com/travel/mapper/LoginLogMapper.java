package com.travel.mapper;

import com.travel.entity.LoginLog;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface LoginLogMapper {
    @Insert("INSERT INTO login_log (user_id, username, ip_address, login_time, error_message) VALUES (#{userId}, #{username}, #{ipAddress}, #{loginTime}, #{errorMessage})")
    int insert(LoginLog loginLog);

    @Select("SELECT * FROM login_log WHERE user_id = #{userId} ORDER BY login_time DESC LIMIT #{limit}")
    List<LoginLog> findByUserId(Long userId, int limit);
}
