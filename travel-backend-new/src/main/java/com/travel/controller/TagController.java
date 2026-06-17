package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Tag;
import com.travel.service.TagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tag")
public class TagController {
    @Autowired
    private TagService tagService;

    @GetMapping("/list")
    public Result list(@RequestParam(required = false) String type) {
        if (type != null) {
            return Result.success(tagService.getByType(type));
        }
        return Result.success(tagService.list());
    }

    @GetMapping("/tree")
    public Result getTagTree(@RequestParam(required = false) String type) {
        return Result.success(tagService.getTagTree(type));
    }

    @GetMapping("/detail/{id}")
    public Result detail(@PathVariable Long id) {
        return Result.success(tagService.getById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public Result add(@RequestBody Tag tag) {
        return tagService.save(tag) ? Result.success() : Result.error("添加失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public Result update(@RequestBody Tag tag) {
        return tagService.updateById(tag) ? Result.success() : Result.error("更新失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public Result delete(@PathVariable Long id) {
        return tagService.removeById(id) ? Result.success() : Result.error("删除失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add-with-children")
    public Result addWithChildren(@RequestBody TagWithChildrenRequest request) {
        try {
            tagService.addTagWithChildren(request.getTag(), request.getChildren());
            return Result.success();
        } catch (Exception e) {
            return Result.error("添加失败：" + e.getMessage());
        }
    }

    // 请求参数类
    public static class TagWithChildrenRequest {
        private Tag tag;
        private List<Tag> children;

        public Tag getTag() {
            return tag;
        }

        public void setTag(Tag tag) {
            this.tag = tag;
        }

        public List<Tag> getChildren() {
            return children;
        }

        public void setChildren(List<Tag> children) {
            this.children = children;
        }
    }
}