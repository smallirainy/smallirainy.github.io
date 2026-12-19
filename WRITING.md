# 无垠之海 · 写作与预览

## 日常更新

- 写随笔或技术文章时，在 `source/_posts/` 新建 Markdown 文件。保留明确的 `date`，避免之后构建改变文章地址。首页用 `description` 做摘要，`cover` 做封面，`top_img` 控制文章页头图。分类超过一个后首页显示快捷入口。设置 `show_on_home: false` 可只从首页隐藏一篇文章。
- 发短动态时，在 `source/_data/coast.yml` 的 `notes` 列表开头新增一项。填写带引号的日期和文本，关联文章时再填写 `link`。第一项显示在首页，所有条目按文件顺序列在 `/notes/`。
- 项目、技能、兴趣和博客足迹也在 `coast.yml` 中维护。关于页的个人介绍和站点说明在 `source/about/index.md`。
- `npm run activity` 读取 GitHub 的公开贡献日历并更新最近 52 周的本地快照。发布工作流也会尝试刷新，网络异常时沿用仓库中的快照。

## 文章提示框

使用 Butterfly 的 note 标签。类型可填 `info`（知识点）、`success`（技巧）、`warning`（注意）或 `danger`（错误）。

```markdown
{% note info %}
**知识点**

在这里写笔记。
{% endnote %}
```

代码使用带语言名的 Markdown 代码围栏，例如 `java`、`sql`、`python`。普通文章插图可点击放大，已有链接的图片保留原链接。

## 在本机检查

1. 在博客根目录运行 `npm run preview`，打开 http://127.0.0.1:4000/ 。本地预览会关闭生产评论和统计。修改模板、配置或生成脚本后重启预览。
2. 运行 `npm run build -- --force`，再运行 `node tools/check-site.mjs`，检查生成的页面、链接、资源、热力图与文章信息。
3. 真实评论依赖 Vercel 上的 Twikoo。只在服务端配置数据库连接，勿将连接串放进博客源码或客户端配置。
