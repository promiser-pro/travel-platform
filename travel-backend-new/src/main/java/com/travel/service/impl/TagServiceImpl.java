package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Tag;
import com.travel.mapper.TagMapper;
import com.travel.service.TagService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TagServiceImpl extends ServiceImpl<TagMapper, Tag> implements TagService {

    @Override
    public List<Tag> getByType(String type) {
        QueryWrapper<Tag> wrapper = new QueryWrapper<>();
        wrapper.eq("type", type).orderByAsc("sort");
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<Tag> getByParentId(Long parentId) {
        QueryWrapper<Tag> wrapper = new QueryWrapper<>();
        wrapper.eq("parent_id", parentId).orderByAsc("sort");
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<Tag> getTagTree(String type) {
        List<Tag> allTags = getByType(type);
        List<Tag> rootTags = new ArrayList<>();
        
        // 先找到所有根标签
        for (Tag tag : allTags) {
            if (tag.getParentId() == null || tag.getParentId() == 0) {
                rootTags.add(tag);
            }
        }
        
        // 为每个根标签添加子标签
        for (Tag rootTag : rootTags) {
            rootTag.setChildren(getChildren(allTags, rootTag.getId()));
        }
        
        return rootTags;
    }

    private List<Tag> getChildren(List<Tag> allTags, Long parentId) {
        List<Tag> children = new ArrayList<>();
        for (Tag tag : allTags) {
            if (tag.getParentId() != null && tag.getParentId().equals(parentId)) {
                tag.setChildren(getChildren(allTags, tag.getId()));
                children.add(tag);
            }
        }
        return children;
    }

    @Override
    public void addTagWithChildren(Tag tag, List<Tag> children) {
        // 保存父标签
        baseMapper.insert(tag);
        
        // 保存子标签
        if (children != null && !children.isEmpty()) {
            for (Tag child : children) {
                child.setParentId(tag.getId());
                child.setLevel(tag.getLevel() + 1);
                baseMapper.insert(child);
            }
        }
    }

    // 为了支持getTagTree方法，需要在Tag类中添加children字段
    public static class TagWithChildren extends Tag {
        private List<Tag> children;

        public List<Tag> getChildren() {
            return children;
        }

        public void setChildren(List<Tag> children) {
            this.children = children;
        }
    }
}