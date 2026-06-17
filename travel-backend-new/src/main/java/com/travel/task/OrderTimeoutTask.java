package com.travel.task;

import com.travel.service.OrderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OrderTimeoutTask {

    private static final Logger logger = LoggerFactory.getLogger(OrderTimeoutTask.class);

    @Autowired
    private OrderService orderService;

    @Scheduled(fixedDelay = 60000)
    public void checkTimeoutOrders() {
        logger.debug("开始检查超时订单...");
        try {
            int count = orderService.cancelTimeoutOrders();
            if (count > 0) {
                logger.info("超时订单检查完成，共取消 {} 个订单", count);
            }
        } catch (Exception e) {
            logger.error("检查超时订单时发生错误: {}", e.getMessage(), e);
        }
    }
    
    @Scheduled(fixedDelay = 300000)
    public void updateOrderStatus() {
        logger.debug("开始更新订单状态...");
        try {
            int toTraveling = orderService.updatePaidToTraveling();
            int toCompleted = orderService.updateTravelingToCompleted();
            
            if (toTraveling > 0 || toCompleted > 0) {
                logger.info("订单状态更新完成: {} 个订单转为出行中, {} 个订单转为已完成", toTraveling, toCompleted);
            }
        } catch (Exception e) {
            logger.error("更新订单状态时发生错误: {}", e.getMessage(), e);
        }
    }
}
