# ArtVault

个人 AI 绘画作品管理器的原型：瀑布流画廊、搜索与标签筛选、收藏、作品详情（提示词与生成参数），以及批量上传——上传时读取 Stable Diffusion WebUI 写在 PNG 里的生成参数，并为图片自动打标签。

技术栈：Next.js 16（App Router）、React 19、Tailwind CSS 4、TypeScript。

## 本地运行

需要 Node.js 20.9 或更高版本。

```bash
npm install
npm run dev      # 开发服务器：http://localhost:3000
npm run build    # 生产构建（包含类型检查）
npm run start    # 运行生产构建
```

## 当前状态

这仍是一个界面原型，以下功能还没有真正实现：

- 画廊数据是 `constants.ts` 里写死的示例，刷新页面后收藏状态会丢失；
- 批量上传的 “Save Set” 只是演示，图片不会保存进画廊；
- 自动打标签（`services/taggerService.ts`）返回的是模拟数据，尚未接入 wd-vit-large-tagger-v3 模型。

## 目录结构

```
app/          根布局 layout.tsx、页面 page.tsx、全局样式 globals.css（Tailwind 主题在这里）
components/   界面组件
services/     自动打标签服务（目前为模拟实现）
utils/        PNG 元数据解析
constants.ts  示例数据
types.ts      类型定义
```

`AGENTS.md` 由 `next dev` 自动生成和维护，供 AI 编程助手读取，无需手动编辑。
