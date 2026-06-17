package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.config.GlobalExceptionHandler;
import com.travel.entity.BrowsingHistory;
import com.travel.mapper.BrowsingHistoryMapper;
import com.travel.service.BrowsingHistoryService;
import com.travel.utils.LogUtils;
import org.slf4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
public class BrowsingHistoryServiceImpl extends ServiceImpl<BrowsingHistoryMapper, BrowsingHistory> implements BrowsingHistoryService {

    private static final Logger logger = LogUtils.getLogger(BrowsingHistoryServiceImpl.class);

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BrowsingHistory addBrowsingHistory(Long userId, String targetType, Long targetId) {
        LogUtils.info(logger, "开始添加浏览历史，用户ID: {}, 目标类型: {}, 目标ID: {}", userId, targetType, targetId);
        
        // 验证参数
        if (userId == null) {
            LogUtils.error(logger, "添加浏览历史失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        if (targetType == null || targetType.isEmpty()) {
            LogUtils.error(logger, "添加浏览历史失败：目标类型不能为空");
            throw new GlobalExceptionHandler.ValidationException("目标类型不能为空");
        }
        if (targetId == null) {
            LogUtils.error(logger, "添加浏览历史失败：目标ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("目标ID不能为空");
        }
        
        // 验证目标类型
        if (!targetType.equals("scenic_spot") && !targetType.equals("route") && !targetType.equals("hotel") && !targetType.equals("food")) {
            LogUtils.error(logger, "添加浏览历史失败：无效的目标类型，类型: {}", targetType);
            throw new GlobalExceptionHandler.ValidationException("无效的目标类型");
        }
        
        // 检查是否已存在相同的浏览记录（最近24小时内）
        LambdaQueryWrapper<BrowsingHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BrowsingHistory::getUserId, userId)
                .eq(BrowsingHistory::getTargetType, targetType)
                .eq(BrowsingHistory::getTargetId, targetId)
                .gt(BrowsingHistory::getViewTime, new Date(System.currentTimeMillis() - 24 * 60 * 60 * 1000));
        
        if (baseMapper.selectCount(wrapper) > 0) {
            LogUtils.info(logger, "浏览历史已存在，用户ID: {}, 目标类型: {}, 目标ID: {}", userId, targetType, targetId);
            // 更新现有记录的时间
            BrowsingHistory existingHistory = baseMapper.selectOne(wrapper);
            existingHistory.setViewTime(new Date());
            updateById(existingHistory);
            return existingHistory;
        }
        
        // 创建浏览历史记录
        BrowsingHistory history = new BrowsingHistory();
        history.setUserId(userId);
        history.setTargetType(targetType);
        history.setTargetId(targetId);
        history.setViewTime(new Date());
        
        // 保存浏览历史
        boolean saved = save(history);
        if (!saved) {
            LogUtils.error(logger, "添加浏览历史失败：保存失败");
            throw new GlobalExceptionHandler.DatabaseException("添加浏览历史失败");
        }
        
        // 限制每个用户的浏览历史数量为50条
        List<BrowsingHistory> userHistory = baseMapper.selectList(
                new LambdaQueryWrapper<BrowsingHistory>()
                        .eq(BrowsingHistory::getUserId, userId)
                        .orderByDesc(BrowsingHistory::getViewTime)
        );
        
        if (userHistory.size() > 50) {
            for (int i = 50; i < userHistory.size(); i++) {
                removeById(userHistory.get(i).getId());
            }
        }
        
        LogUtils.info(logger, "添加浏览历史成功，历史ID: {}", history.getId());
        return history;
    }

    @Override
    public List<BrowsingHistory> getBrowsingHistoryByUserId(Long userId, int limit) {
        LogUtils.info(logger, "查询用户浏览历史，用户ID: {}, 限制数量: {}", userId, limit);
        
        if (userId == null) {
            LogUtils.error(logger, "查询浏览历史失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        
        if (limit <= 0) {
            limit = 20; // 默认限制20条
        }
        
        LambdaQueryWrapper<BrowsingHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BrowsingHistory::getUserId, userId)
                .orderByDesc(BrowsingHistory::getViewTime)
                .last("LIMIT " + limit);
        
        List<BrowsingHistory> historyList = baseMapper.selectList(wrapper);
        LogUtils.info(logger, "查询用户浏览历史成功，用户ID: {}, 历史数量: {}", userId, historyList.size());
        return historyList;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean clearBrowsingHistory(Long userId) {
        LogUtils.info(logger, "清空用户浏览历史，用户ID: {}", userId);
        
        if (userId == null) {
            LogUtils.error(logger, "清空浏览历史失败：用户ID不能为空");
            throw new GlobalExceptionHandler.ValidationException("用户ID不能为空");
        }
        
        LambdaQueryWrapper<BrowsingHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(BrowsingHistory::getUserId, userId);
        
        boolean deleted = remove(wrapper);
        if (!deleted) {
            LogUtils.error(logger, "清空浏览历史失败：删除失败，用户ID: {}", userId);
            throw new GlobalExceptionHandler.DatabaseException("清空浏览历史失败");
        }
        
        LogUtils.info(logger, "清空用户浏览历史成功，用户ID: {}", userId);
        return true;
    }
}
