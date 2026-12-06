# 殡仪馆智慧综合自助服务终端（UI 原型）

按《殡仪馆智慧综合自助服务终端需求规格》实现的 65 英寸竖屏触控一体机界面原型。
固定画布 **1080 × 1920**，等比缩放铺满屏幕；业务缴费与商城共用同一套支付、结果与打印能力。

- 演示环境：`npm i && npm run dev` → http://localhost:5173/
- 所有数据为**本地模拟数据**，顶栏常驻「演示环境 · 模拟数据」标识
- 读卡 / 扫码 / 支付 / 打印均由内置**演示控制台**触发（顶栏滑杆图标），不接真实设备

## 技术栈

| 关注点 | 选型 |
| --- | --- |
| 构建 | Vite 8（Rolldown） |
| 框架 | Vue 3.5 `<script setup>` + TypeScript 5.9（strict） |
| 路由 | vue-router 5（`vue-router/vite` 文件夹式路由 + `definePage()` 宏） |
| 状态 | Pinia 4（setup store） |
| 样式 | SCSS（`sass-embedded`，组件内 `<style scoped lang="scss">`）+ UnoCSS（`presetWind3`、`presetIcons`、`transformerDirectives`） |
| 无头组件 | reka-ui 2（Dialog / AlertDialog / Toast / ToggleGroup / RadioGroup / Collapsible / NumberField），不满足时才自建 |
| 请求 | alova 3 + `@fun-design/http-alova-axios` + `@alova/adapter-axios`，Mock 走 axios 自定义 adapter |
| 工具 | `@fun-design/utils`（金额浮点、格式化）、dayjs、nanoid、defu、@vueuse/core |
| 规范 | ESLint 10 + `@antfu/eslint-config`（含 unocss / vue / ts 规则） |

## 命令

```bash
npm run dev        # 开发（0.0.0.0:5173）
npm run build      # vue-tsc --noEmit && vite build
npm run preview    # 预览产物
npm run typecheck  # 仅类型检查
npx eslint . --fix # 代码规范
```

## 目录约定

```
src/
├─ pages/            # 文件夹式路由，即路由表本身
│  ├─ index.vue                  # 首页（分区式大屏布局）
│  ├─ verify.vue                 # 身份识别（读卡 / 扫码监听 + 页内键盘）
│  ├─ business/index.vue         # 业务查询结果（0 / 1 / 多条分流）
│  ├─ business/[id]/index.vue    # 业务详情
│  ├─ business/[id]/pay.vue      # 缴费信息确认（双列明细，独立滚动）
│  ├─ pay/qr.vue                 # 统一扫码支付（业务 / 商城共用）
│  ├─ pay/result.vue             # 统一支付结果（业务 / 商城共用）
│  ├─ invoices/index.vue         # 电子发票列表
│  ├─ invoices/[id].vue          # 发票原始版式 + 打印
│  ├─ mall/index.vue             # 商城（顶部分类 + 四列商品 + 底部清单条）
│  ├─ mall/[id].vue              # 商品详情
│  ├─ selection.vue              # 选购清单（购物车 + 订单确认合并）
│  ├─ schedule/hall.vue          # 礼厅排班公示（可按租户关闭）
│  ├─ schedule/cremation.vue     # 火化排班公示（可按租户关闭）
│  └─ info/[key].vue             # 信息类入口的统一状态页（收费公示 / 办事指南 / 单位介绍 / 人工服务）
├─ components/       # 业务组件（品牌栏、页头、费用表、键盘、小票、发票、结算条…）
├─ ui/               # 基础控件（TButton、Toast、feedback）
├─ stores/           # session / cart / payment / terminal
├─ services/         # 接口封装 + 业务类型（业务类型不放 src/types）
├─ http/             # alova + axios 实例、HttpContext
├─ mock/             # 本地模拟数据、axios adapter、演示开关
├─ tenant/           # 租户配置：机构信息 / 主题 / 渠道 / 会话阈值 + 三套预设
├─ styles/           # base.scss（CSS 变量、滚动条、语义色）
├─ composables/      # useClock / useDemoConsole / useExitHome / useIdentitySim
├─ utils/            # 金额、日期、大写金额、路由参数
├─ types/            # 项目级类型（RouteMeta、RuntimeConfig…）
│  └─ auto/          # 自动生成：typed-router.d.ts、auto-imports.d.ts、components.d.ts
└─ router/index.ts   # 路由实例 + 守卫（身份、订单）
```

`src/types` 只放项目级类型；业务类型（`FeeLine`、`Product`、`PayOrder`…）在 `src/services/types.ts`。

## 路由与守卫

- `src/pages` 即路由表，新增页面不需要改路由文件；路由与组件类型由 `vue-router/vite` 生成到 `src/types/auto/`。
- `definePage({ meta })` 声明页面元信息：`title`、`kicker`、`back`（返回能力）、`parent`、`requiresIdentity`、`identityTarget`、`requiresOrder`。
- 守卫逻辑（`src/router/index.ts`）：
  - 未识别身份访问业务/发票 → `/verify?target=…&redirect=…`
  - 没有支付订单访问 `/pay/result` → `/`

## 请求层

`src/http/index.ts` 用 `createAlovaAxios` 创建实例，注入 `context`（`HttpContext extends BaseHttpContext`）、`metaDefaults`、`tokenRefresher`、`extractData`、`onError`，并导出 `RequestConfig`。

- 统一响应信封 `{ code, message, data }`，`extractData` 取 `data`
- `meta.$toast / $loading / $raw / $skipAuth` 控制单次请求行为
- 业务错误明细通过 `apiErrorData()` 读取（如商城下单返回的 `issues[]`）

**换真实接口**：把 `.env.*` 的 `VITE_USE_MOCK` 置为 `false`（或改 `public/runtime-config.js` 的 `useMock`），接口地址由 `VITE_API_BASE_URL` / `apiBaseUrl` 指定。`src/mock/` 无需删除，只是不再安装 adapter。

## 租户与换肤

- `src/tenant/presets/` 提供 `indigo`（冷白 + 深靛蓝）、`ink-green`（暖白 + 墨绿）、`night`（低照度深色）。
- 租户结构：机构信息、`theme`、`categories`、`payments`、`session`（空闲阈值）、`features`。
- 主题写 CSS 变量（`--t-brand`、`--t-ink`、`--t-surface`…），UnoCSS 主题色全部指向这些变量，组件里不出现硬编码色值（票面、印章除外）。
- 合并策略：`defu` 深度合并，**数组整体覆盖**（避免支付渠道/分类被拼接）。
- 运行时切换：URL 加 `?tenant=night`，或部署后改 `public/runtime-config.js` 的 `tenantId`，无需重新构建。

## 三个状态机

| 状态机 | 位置 | 关键规则 |
| --- | --- | --- |
| 支付 | `stores/payment.ts` | `creating → waiting → paid/failed`；超时进入 `confirming`，**先向后台确认终态**（最多 3 次），不因前端倒计时直接判失败 |
| 会话 | `stores/terminal.ts` | 全站唯一空闲计时（`TerminalShell` 监听 pointerdown/keydown/wheel）；**支付中 `suspend()`**，不会被普通无操作超时清单 |
| 打印 | 页面内 | `idle → printing → success/failed`，可重试；打印失败不影响支付结果 |

阈值不在界面写死，来自环境变量（实施时改配置即可）：

```bash
VITE_IDLE_SECONDS=120        # 无操作返回首页
VITE_IDLE_WARN_SECONDS=15    # 即将超时提示
VITE_PAY_TIMEOUT_SECONDS=180 # 支付二维码有效期
VITE_PAY_POLL_MS=1500        # 支付状态轮询间隔
```

## 演示控制台

顶栏右侧滑杆图标打开，可现场演示分支：

- 身份证读卡 / 扫码：成功、失败、设备不可用
- 业务条数：0 条、1 条（直进详情）、多条
- 发票：无、1 张、多张、同步中
- 支付：自动成功、立即成功、失败、超时（倒计时缩到 8s 以便验证"先确认终态"）
- 打印：成功 / 失败
- 价格变动、商品售罄：验证确认支付前的重新校验与清单就地更新
- 租户主题、会话计时（提前触发空闲提示）

## 视觉与交互约定

- 首页是**分区式大屏**：8 个功能入口——主入口（业务查询与缴费）占最大面积，右侧商品服务为等高大色块，下方 4 张信息卡按 7/5、5/7 交替宽度错落排布，末行是礼厅 / 火化排班卡，底部为设备状态条；不使用九宫格、底部 TabBar、轮播广告。
- **排班入口按馆配置**：`features.hallSchedule` / `features.cremationSchedule` 控制。都关闭时首页只留 4 张信息卡（2×2）；只开一个时排班卡独占整行（文字左、泳道右）；直接访问未开通的排班页会显示「本馆未开通」。
- 商城：顶部分类 + 四列商品 + 底部固定选购清单条，商品区独立滚动；卡片内可直接加购，加购后变 `− n +`。
- 缴费：顶部业务摘要固定、中部双列收费明细独立滚动、底部结算条固定。
- 键盘是**页内布局**（非弹窗），手输不中断读卡/扫码监听；身份证 18 位含末位 X 且校验位合规，其他证件不限长度。
- 触摸目标最小 88×88，正文 ≥ 18px，金额使用等宽数字（`tabular-nums`）。

### 视觉系统

目标是「冷光仪器感」——像一台精密设备，而不是放大的网页。

- **背景层**：48px 精密网格 + 三处冷光斑 + 边缘暗角，由 `TerminalShell` 的三个固定层承载，页面内容浮于其上；网格用 `mask-image` 向四周渐隐，不干扰阅读。
- **面板**：`@use '@/styles/panel' as *` 里的 `@include panel` 统一提供渐变面、内高光、分层投影；各页面卡片共用同一套参数，改一处即全站生效。
- **角标**：卡片左上角 2px L 形刻线，弱化但持续提示「这是一块仪表盘区域」。
- **字体**：自托管 `Space Grotesk`（`public/fonts`，仅 41KB，可变字重 300–700）承载拉丁字母与数字，中文回落思源黑体；编号、金额、单号统一走 `--font-num`。
- **动态细节**：主入口一条 7.5s 循环的扫描光带、仪表刻度弧（90 条 4° 刻度）、四角取景框；支付页二维码上有 3.2s 往复扫描线；状态灯与支付成功徽标带呼吸光环。全部遵循 `prefers-reduced-motion`。
- **主题色扩展**：新增 `--t-cyan`（冷光青，只用于光效与刻度）与 `--t-mall`（商城区块专用色，避免个别主题的强调色把商城块染黄）；两者都进入 `TenantTheme`，换肤时同步生效。

## 验收截图

`docs/screenshots/` 下按流程顺序存放 1080 × 1920 实机截图（首页、身份识别、业务查询、详情、缴费确认、扫码支付、支付结果、发票列表/详情、商城、商品详情、选购清单、礼厅排班、火化排班），以及夜航（深色）、墨绿两套租户主题的首页对照，和「只开通一个排班入口」「未开通排班」两种配置状态。

## 已知边界

- 无账号体系、无登录/个人中心；身份信息仅存内存，退出功能或超时即销毁。
- 不接真实读卡器、扫码枪、打印机、支付渠道；相关交互由演示控制台驱动。
- 商品无 SKU、库存、收藏、评价、物流、地址，仅"加入清单 → 结算"。
- `src/pages/info/[key].vue` 的信息类入口（收费公示、办事指南、单位介绍、人工服务）仅保留入口与定位说明，内容待业务资料补充。
- 排班公示使用演示数据（`src/mock/schedule.ts`），按「今天 / 明天 / 后天」生成稳定档期；接入时替换为业务系统接口即可，页面结构不变。
