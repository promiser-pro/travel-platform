package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Tag;

import java.util.List;

public interface TagService extends IService<Tag> {
    List<Tag> getByType(String type);
    List<Tag> getByParentId(Long parentId);
    List<Tag> getTagTree(String type);
    void addTagWithChildren(Tag tag, List<Tag> children);
}