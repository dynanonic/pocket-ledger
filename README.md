# 随手账本（GitHub Pages / iPhone PWA）

一个**纯静态、本地存储**的记账工具：平时随手记，月底导入微信 / 支付宝 / 京东 / 银行账单核对，**消费分类必须由自己确认**，导入的流水在「未确认」之前不计入消费统计。

## 部署到 GitHub Pages

```bash
cd pocket-ledger
git init
git add .
git commit -m "init pocket-ledger"
gh repo create pocket-ledger --public --source=. --push
# 开启 Pages（main 分支根目录）
gh api -X POST repos/<你的GitHub用户名>/pocket-ledger/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
```

或者网页手动操作：仓库 **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**。

几分钟后访问：

```
https://<你的GitHub用户名>.github.io/pocket-ledger/
```

### iPhone 安装

1. 用 **Safari** 打开上述地址（不要用微信内置浏览器）；
2. 底部 **分享 → 添加到主屏幕**；
3. 以后从主屏幕图标打开，全屏显示、离线可用。

> 仓库里只有代码，**没有任何你的账目数据**。所有记录存在 iPhone 浏览器本地（localStorage）；GitHub 仓库公开也没关系。

## 使用流程

- **平时**：打开「记一笔」，默认沿用上次的账户和分类，输入金额、点分类、保存即可。消费分类下会展开**二级分类**（可选，如餐饮→午餐），细分项可在「设置 → 消费分类 → 二级分类」用逗号自定义；选过后下次自动沿用。存款类型的备注栏只显示“存款去向”。
- **月底**：打开「核对」，选择月份，点「导入账单」：
  - 支持 CSV（微信 / 支付宝 / 京东 / 银行导出的 CSV、TXT）和 XLSX/XLS（微信、支付宝导出的 Excel，首次解析需联网加载 SheetJS）；
  - 只导入当前月份的「支出」行；不计收支、退款、转账、收入会跳过并提示；
  - 每一笔先是「待确认」，自动给出建议分类（基于历史确认规则 + 关键词），**需要你逐笔确认分类和付款账户后才计入消费**；
  - 如果同一笔已经手动记过（金额相同、日期相差 ≤1 天），会标出「可能对应手动记录」，确认时自动合并，不会重复计。
- **统计**：按月/按年查看收入、消费（仅已确认）、存余、存款、待确认金额，以及分类占比。
- **数据备份**：设置 → 导出 JSON 备份；换手机或清缓存后可导入恢复。建议每月导出一次存到 iCloud / 飞书。

## 口径说明

- 类型：消费 / 收入 / 转账 / 存款。
- **转账**（如光大→零钱通、信用卡还款）和**存款**不计入消费；存款单独统计。
- 车贷属于消费分类（默认分类里有「车贷」），与「交通/信用卡日常」等分类分开统计。
- 分类、账户都可以在「设置」里增删。
- 分类自动建议来自你确认过的商户规则（同一商户下次自动推荐上次分类），但**必须手动点确认**才生效。

## 文件

```
index.html          单文件应用（CSS/JS 内联）
manifest.json       PWA manifest
sw.js               Service Worker（离线缓存）
icons/              图标
```

## 本地测试

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```
