package com.travel.util;

import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.owasp.html.Sanitizers;

import java.util.regex.Pattern;

/**
 * XSS防护工具类
 * 用于过滤和清理用户输入，防止XSS攻击
 * 使用OWASP Java HTML Sanitizer进行HTML内容清洗
 */
public class XssUtils {

    // OWASP HTML Sanitizer策略
    private static final PolicyFactory POLICY = new HtmlPolicyBuilder()
            .allowCommonBlockElements()
            .allowCommonInlineFormattingElements()
            .allowStyling()
            .allowElements("a", "img", "br", "p", "div", "span", "h1", "h2", "h3", "h4", "h5", "h6",
                    "ul", "ol", "li", "strong", "em", "b", "i", "u", "strike", "blockquote", "code", "pre")
            .allowAttributes("href", "title").onElements("a")
            .allowAttributes("src", "alt", "title", "width", "height").onElements("img")
            .allowAttributes("style").globally()
            .requireRelNofollowOnLinks()
            .toFactory();

    // 富文本编辑器策略（允许更多标签）
    private static final PolicyFactory RICH_TEXT_POLICY = Sanitizers.FORMATTING
            .and(Sanitizers.BLOCKS)
            .and(Sanitizers.LINKS)
            .and(Sanitizers.IMAGES)
            .and(Sanitizers.STYLES)
            .and(new HtmlPolicyBuilder()
                    .allowElements("table", "thead", "tbody", "tr", "td", "th", "caption",
                            "hr", "sub", "sup", "del", "ins", "mark", "small")
                    .allowAttributes("border", "cellpadding", "cellspacing").onElements("table")
                    .allowAttributes("colspan", "rowspan", "align").onElements("td", "th")
                    .toFactory());

    // 定义危险的HTML标签模式
    private static final Pattern[] XSS_PATTERNS = {
        // 脚本标签
        Pattern.compile("<script[^>]*>[\\s\\S]*?</script>", Pattern.CASE_INSENSITIVE),
        // 事件处理器
        Pattern.compile("on\\w+\\s*=\\s*['\"]?[^'\"\\s>]*", Pattern.CASE_INSENSITIVE),
        // JavaScript伪协议
        Pattern.compile("javascript:", Pattern.CASE_INSENSITIVE),
        // VBScript伪协议
        Pattern.compile("vbscript:", Pattern.CASE_INSENSITIVE),
        // 数据URI
        Pattern.compile("data:[^;]*;base64,", Pattern.CASE_INSENSITIVE),
        // iframe标签
        Pattern.compile("<iframe[^>]*>[\\s\\S]*?</iframe>", Pattern.CASE_INSENSITIVE),
        // object标签
        Pattern.compile("<object[^>]*>[\\s\\S]*?</object>", Pattern.CASE_INSENSITIVE),
        // embed标签
        Pattern.compile("<embed[^>]*>[\\s\\S]*?</embed>", Pattern.CASE_INSENSITIVE),
        // form标签
        Pattern.compile("<form[^>]*>[\\s\\S]*?</form>", Pattern.CASE_INSENSITIVE),
        // input标签
        Pattern.compile("<input[^>]*>", Pattern.CASE_INSENSITIVE),
        // style标签
        Pattern.compile("<style[^>]*>[\\s\\S]*?</style>", Pattern.CASE_INSENSITIVE),
        // 表达式
        Pattern.compile("expression\\s*\\([^)]*\\)", Pattern.CASE_INSENSITIVE),
        // 背景属性
        Pattern.compile("background-image:", Pattern.CASE_INSENSITIVE),
        // 行为属性
        Pattern.compile("behavior:", Pattern.CASE_INSENSITIVE),
        // 绑定属性
        Pattern.compile("binding:", Pattern.CASE_INSENSITIVE)
    };

    /**
     * 清理HTML内容，移除危险的标签和属性
     * @param content 原始内容
     * @return 清理后的安全内容
     */
    public static String cleanHtml(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }

        String cleaned = content;

        // 应用所有XSS过滤模式
        for (Pattern pattern : XSS_PATTERNS) {
            cleaned = pattern.matcher(cleaned).replaceAll("");
        }

        // 转义特殊字符
        cleaned = escapeHtml(cleaned);

        return cleaned;
    }

    /**
     * 转义HTML特殊字符
     * @param content 原始内容
     * @return 转义后的内容
     */
    public static String escapeHtml(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }

        StringBuilder sb = new StringBuilder();
        for (char c : content.toCharArray()) {
            switch (c) {
                case '<':
                    sb.append("&lt;");
                    break;
                case '>':
                    sb.append("&gt;");
                    break;
                case '&':
                    sb.append("&amp;");
                    break;
                case '"':
                    sb.append("&quot;");
                    break;
                case '\'':
                    sb.append("&#x27;");
                    break;
                case '/':
                    sb.append("&#x2F;");
                    break;
                default:
                    sb.append(c);
            }
        }
        return sb.toString();
    }

    /**
     * 检查内容是否包含XSS攻击
     * @param content 待检查的内容
     * @return true表示包含XSS攻击，false表示安全
     */
    public static boolean containsXss(String content) {
        if (content == null || content.isEmpty()) {
            return false;
        }

        for (Pattern pattern : XSS_PATTERNS) {
            if (pattern.matcher(content).find()) {
                return true;
            }
        }
        return false;
    }

    /**
     * 清理评论内容
     * @param content 原始评论内容
     * @return 清理后的安全内容
     */
    public static String cleanCommentContent(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }

        // 首先进行HTML转义
        String cleaned = escapeHtml(content);

        // 移除多余的空白字符
        cleaned = cleaned.replaceAll("\\s+", " ").trim();

        // 限制长度（防止DoS攻击）
        if (cleaned.length() > 2000) {
            cleaned = cleaned.substring(0, 2000);
        }

        return cleaned;
    }

    /**
     * 使用OWASP Java HTML Sanitizer清理HTML内容
     * @param content 原始HTML内容
     * @return 清理后的安全HTML
     */
    public static String sanitizeHtml(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }
        return POLICY.sanitize(content);
    }

    /**
     * 使用OWASP Java HTML Sanitizer清理富文本内容（允许更多标签）
     * @param content 原始富文本内容
     * @return 清理后的安全HTML
     */
    public static String sanitizeRichText(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }
        return RICH_TEXT_POLICY.sanitize(content);
    }

    /**
     * 清理游记/问答内容（富文本）
     * @param content 原始内容
     * @return 清理后的安全内容
     */
    public static String cleanPostContent(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }

        // 使用富文本策略清理
        String cleaned = sanitizeRichText(content);

        // 限制长度（防止DoS攻击）
        if (cleaned.length() > 50000) {
            cleaned = cleaned.substring(0, 50000);
        }

        return cleaned;
    }

    /**
     * 通用清理方法
     * @param content 原始内容
     * @return 清理后的安全内容
     */
    public static String clean(String content) {
        if (content == null || content.isEmpty()) {
            return content;
        }
        return escapeHtml(content);
    }
}
