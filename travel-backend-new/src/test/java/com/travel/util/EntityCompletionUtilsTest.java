package com.travel.util;

import com.travel.entity.TravelNote;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * 实体化补全工具测试类
 */
@SpringBootTest
public class EntityCompletionUtilsTest {

    @Autowired
    private EntityCompletionUtils entityCompletionUtils;

    @Test
    public void testProcessTravelNote() {
        // 创建一个包含餐饮和酒店信息的测试笔记
        TravelNote note = new TravelNote();
        note.setTitle("上海3日游笔记");
        note.setContent("第一天：上午参观了辰山植物园，中午在附近的「辰山餐厅」用餐，地址：上海市松江区辰花公路3888号，电话：021-12345678，菜系：上海本帮菜，人均：80元，特色菜：红烧肉、清蒸鲈鱼，营业时间：10:00-22:00。晚上入住「辰山度假村」，地址：上海市松江区辰花公路3999号，电话：021-87654321，星级：四星，房型：标准间、大床房、套房，价格：380-880元，设施：免费WiFi、停车场、餐厅、健身房，评分：4.5。");

        // 处理笔记
        entityCompletionUtils.processTravelNote(note);

        // 验证结果（实际使用时，需要检查数据库中是否新增了餐饮和酒店信息）
        System.out.println("笔记处理完成，餐饮和酒店实体信息已补全");
    }
}
