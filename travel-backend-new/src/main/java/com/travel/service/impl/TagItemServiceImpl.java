package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.TagItem;
import com.travel.mapper.TagItemMapper;
import com.travel.service.TagItemService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TagItemServiceImpl extends ServiceImpl<TagItemMapper, TagItem> implements TagItemService {

    @Override
    public List<TagItem> getByItem(String itemType, Long itemId) {
        QueryWrapper<TagItem> wrapper = new QueryWrapper<>();
        wrapper.eq("item_type", itemType).eq("item_id", itemId);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<TagItem> getByTag(Long tagId) {
        QueryWrapper<TagItem> wrapper = new QueryWrapper<>();
        wrapper.eq("tag_id", tagId);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public void addTagsToItem(String itemType, Long itemId, List<Long> tagIds) {
        // 先删除原有标签
        removeTagsFromItem(itemType, itemId);
        
        // 添加新标签
        for (Long tagId : tagIds) {
            TagItem tagItem = new TagItem();
            tagItem.setTagId(tagId);
            tagItem.setItemType(itemType);
            tagItem.setItemId(itemId);
            baseMapper.insert(tagItem);
        }
    }

    @Override
    public void removeTagsFromItem(String itemType, Long itemId) {
        QueryWrapper<TagItem> wrapper = new QueryWrapper<>();
        wrapper.eq("item_type", itemType).eq("item_id", itemId);
        baseMapper.delete(wrapper);
    }

    @Override
    public List<Long> getItemIdsByTag(Long tagId, String itemType) {
        QueryWrapper<TagItem> wrapper = new QueryWrapper<>();
        wrapper.eq("tag_id", tagId);
        if (itemType != null) {
            wrapper.eq("item_type", itemType);
        }
        List<TagItem> tagItems = baseMapper.selectList(wrapper);
        List<Long> itemIds = new ArrayList<>();
        for (TagItem tagItem : tagItems) {
            itemIds.add(tagItem.getItemId());
        }
        return itemIds;
    }
}