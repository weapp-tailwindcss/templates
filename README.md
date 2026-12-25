# weapp-tailwindcss templates

`weapp-tailwindcss` 官方模板集合，模板目录保持独立项目结构和独立 `pnpm-lock.yaml`。

## 模板目录

- `uni-app-tailwindcss-v4` 支持 uni-app Vite
- `uni-app-webpack-tailwindcss-v4` 支持 uni-app Vue 2 Webpack
- `uni-app-hbuilderx-tailwindcss-v4` 支持 HBuilderX
- `taro-vite-tailwindcss-v4` 支持 Taro Vite
- `taro-webpack-tailwindcss-v4` 支持 Taro Webpack
- `mpx-tailwindcss-v4` 支持 Mpx
- `weapp-vite-tailwindcss-v4` 支持原生小程序 Vite
- `gulp-tailwindcss-v4` 支持 Gulp 原生小程序构建

## 常用命令

```bash
pnpm install --frozen-lockfile
pnpm templates:check-pnpm
pnpm templates:check
pnpm templates:build
```

模板同步关系继续由 [`templates.jsonc`](./templates.jsonc) 维护，默认镜像 `icebreaker-template` 组织下的模板仓库。

依赖升级使用 `pnpm templates:update-deps`。该命令只修改模板 manifest、模板 catalog 和模板自己的 lockfile。
