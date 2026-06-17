package com.travel.controller;

import com.travel.service.NoteProcessingService;
import com.travel.service.TravelNoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

/**
 * 笔记处理控制器
 * 用于处理旅行笔记并补全餐饮和酒店实体信息的API接口
 */
@RestController
@RequestMapping("/api/note-processing")
public class NoteProcessingController {

    @Autowired
    private NoteProcessingService noteProcessingService;

    @Autowired
    private TravelNoteService travelNoteService;

    /**
     * 处理单个旅行笔记
     * @param noteId 笔记ID
     * @return 处理结果
     */
    @PostMapping("/process/{noteId}")
    public String processNote(@PathVariable Long noteId) {
        try {
            noteProcessingService.processNote(noteId);
            return "笔记处理成功，已补全餐饮和酒店实体信息";
        } catch (Exception e) {
            return "笔记处理失败：" + e.getMessage();
        }
    }

    /**
     * 处理所有旅行笔记
     * @return 处理结果
     */
    @PostMapping("/process-all")
    public String processAllNotes() {
        try {
            noteProcessingService.processAllNotes();
            return "所有笔记处理成功，已补全餐饮和酒店实体信息";
        } catch (Exception e) {
            return "处理所有笔记失败：" + e.getMessage();
        }
    }

    /**
     * 获取笔记总数
     * @return 笔记总数
     */
    @GetMapping("/note-count")
    public String getNoteCount() {
        long count = travelNoteService.count();
        return "当前共有 " + count + " 条旅行笔记";
    }
}
