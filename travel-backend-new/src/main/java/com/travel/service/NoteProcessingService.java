package com.travel.service;

import com.travel.entity.TravelNote;
import com.travel.util.EntityCompletionUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 笔记处理服务类
 * 用于处理旅行笔记并补全餐饮和酒店实体信息
 */
@Service
public class NoteProcessingService {

    @Autowired
    private EntityCompletionUtils entityCompletionUtils;

    @Autowired
    private TravelNoteService travelNoteService;

    /**
     * 处理单个旅行笔记
     * @param noteId 笔记ID
     */
    public void processNote(Long noteId) {
        TravelNote note = travelNoteService.getById(noteId);
        if (note != null) {
            entityCompletionUtils.processTravelNote(note);
        }
    }

    /**
     * 处理所有旅行笔记
     */
    public void processAllNotes() {
        List<TravelNote> notes = travelNoteService.list();
        for (TravelNote note : notes) {
            entityCompletionUtils.processTravelNote(note);
        }
    }

    /**
     * 处理新创建的旅行笔记
     * @param note 旅行笔记
     */
    public void processNewNote(TravelNote note) {
        entityCompletionUtils.processTravelNote(note);
    }
}
