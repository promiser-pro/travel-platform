package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.TagItem;

import java.util.List;

public interface TagItemService extends IService<TagItem> {
    List<TagItem> getByItem(String itemType, Long itemId);
    List<TagItem> getByTag(Long tagId);
    void addTagsToItem(String itemType, Long itemId, List<Long> tagIds);
    void removeTagsFromItem(String itemType, Long itemId);
    List<Long> getItemIdsByTag(Long tagId, String itemType);
}