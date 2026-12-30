<div align="center">

# Novaryns · Ultra Community

**开源 AI 电商生图工作台（Ultra 社区版）— 全新深色旗舰界面、单机自带 API Key、零订阅锁定**

Open-source AI e-commerce visual studio — Ultra dark studio UI, single-user BYOK self-hosting, generate, suite, cutout, upscale, inpaint & chat-edit.

[Ultra 社区版](#-novaryns-ultra-社区版--现已开源) · [快速开始](#-快速开始--quick-start) · [版本对比](#-版本对比--editions) · [License](#-license)

</div>

---

## 🚀 Novaryns Ultra 社区版 · 现已开源

<p align="center">
  <img src="docs/screenshots/v2/banner.webp" width="840" alt="Novaryns Ultra" />
</p>

**开源版现已升级为 Novaryns Ultra 社区版！** 全站换装新版深色旗舰界面、固定可折叠侧栏、交互式工作台首页、双栏暗黑登录弹窗与精简管理后台；同时**物理剥离**了多用户、会员积分、收银支付与商业运营模块，做到纯净开源、单机即用。

### 社区版包含（¥0 · AGPL-3.0）
- **全新 Ultra 深色界面** — 固定侧栏、响应式移动端底部导航、中英双语切换、双栏登录弹窗
- **AI 生图工作台** — 文生图 / 图生图，支持 OpenAI 官方及任意 OpenAI 兼容接口（1K/2K/4K）
- **一键套图** — 上传产品图，自动规划产出 1 主图 + 4 副图 + 8 详情图
- **16 款实用图像工具** — 智能抠图、高清放大、局部改图、AI 融图、风格转换、服装去皱、去水印、白底提取、抠头像、印花提取、侵权检测、爆款标题、图裂变、对话改图
- **精简管理后台** — 加密管理 API Key / Base URL / 模型清单、提示词配置、本地或 R2 存储管理、密码修改与版本检查
- **单机自用（BYOK）** — 自带 API Key 零扣费拦截，数据完全掌握在自己服务器

> 🎉 **想体验完整商业版 Ultra 旗舰功能？**
> - 🇨🇳 国内体验站：[ai.starzeco.com](https://ai.starzeco.com)
> - 🌍 英文 / 海外站：[novaryns.com](https://novaryns.com)
> - 📮 咨询完整商业版 Ultra 或云端托管：微信 **xingze063**（备注「Ultra」）。

## 📸 功能预览 / Screenshots

<table>
  <tr>
    <td colspan="2" align="center">
      <img src="public/demos/image-combo.webp" width="760" alt="AI 生图" /><br />
      <b>AI 生图</b> — 一句话或产品图，生成电商大片
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="public/demos/suite-before.webp" width="170" alt="" /> ➜ <img src="public/demos/suite-after.webp" width="170" alt="" /><br />
      <b>一键套图</b> — 1 主图 + 4 副图 + 8 详情图
    </td>
    <td align="center" width="50%">
      <img src="public/demos/cutout-combo.png" width="320" alt="" /><br />
      <b>AI 抠图</b> — 发丝级透明底
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="public/demos/upscale-before.webp" width="170" alt="" /> ➜ <img src="public/demos/upscale-after.webp" width="170" alt="" /><br />
      <b>AI 变清晰</b> — 模糊图高清修复放大
    </td>
    <td align="center">
      <img src="public/demos/variation-before.webp" width="170" alt="" /> ➜ <img src="public/demos/variation-after.webp" width="170" alt="" /><br />
      <b>图裂变</b> — 一张图裂变整组系列素材
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="public/demos/fusion-before.webp" width="170" alt="" /> ➜ <img src="public/demos/fusion-after.webp" width="170" alt="" /><br />
      <b>AI 融图</b> — 多图元素无缝合成
    </td>
    <td align="center">
      <img src="public/demos/inpaint-before.webp" width="170" alt="" /> ➜ <img src="public/demos/inpaint-after.webp" width="170" alt="" /><br />
      <b>局部改图</b> — 涂哪改哪，其余不动
    </td>
  </tr>
</table>

## 🚀 快速开始 / Quick start

### 🐳 第 0 步：安装 Docker（没装的话）

#### 🇨🇳 大陆服务器（推荐，稳定）—— 走阿里云源

**Ubuntu / Debian:**
```bash
apt-get update && apt-get install -y ca-certificates curl gnupg
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://mirrors.aliyun.com/docker-ce/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://mirrors.aliyun.com/docker-ce/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
apt-get update && apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
systemctl enable --now docker
```

**CentOS / Alibaba Cloud Linux:**
```bash
yum install -y yum-utils
yum-config-manager --add-repo https://mirrors.aliyun.com/docker-ce/linux/centos/docker-ce.repo
yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
systemctl enable --now docker
```

#### 🌎 海外服务器 —— 一条命令

```bash
curl -fsSL https://get.docker.com | bash && systemctl enable --now docker
```

装完用 `docker -v && docker compose version` 验证两个都有输出即可。

**部署注意事项:**
- **防火墙/安全组**：放行 `80` 端口（HTTP）；若 80 已被占用（宝塔/Nginx），用 `HTTP_PORT=8080 docker compose up -d` 换端口。
- **内存**：建议 ≥2GB；若拉镜像失败触发本地构建，构建期需 ~2-4GB。
- **模型接口与网络**：本程序支持 OpenAI 官方及任意 OpenAI 兼容接口（API Key 与接口地址均可自行配置）；模型接入与网络连通性请由部署者自行解决，项目方不提供中转服务器。

### 🚀 第 1 步：一键安装启动

```bash
curl -fsSL https://raw.githubusercontent.com/usscottli-ctrl/novaryns/main/install.sh | bash
```

> 若因网络取不到脚本，可先 `git clone` 再执行：
> ```bash
> git clone https://github.com/usscottli-ctrl/novaryns && cd novaryns && bash install.sh
> ```

打开 **http://<你的服务器公网IP>** — 深色首启配置向导会引导你填入：
1. **OpenAI / 兼容接口 API Key**（必填，AES-256-GCM 加密存储）
2. **自定义接口地址 Base URL**（选填，留空默认直连官方接口）
3. **站点名称**（选填）
4. **管理员密码**（必填，用于登录工作台与管理后台）

> 请自行准备 OpenAI 官方或任意 OpenAI 兼容服务商的 API Key。

Compose 自带 Postgres 与持久化数据卷；生成的图片默认存本地磁盘（`/data/media`），配置 Cloudflare R2 后自动切对象存储。**改了源码想用自己的构建**：`docker compose up -d --build`。

### 🔒 绑定域名 + HTTPS（可选）

```bash
HTTP_PORT=8080 docker compose up -d
docker run -d --name novaryns-caddy --restart always \
  --add-host host.docker.internal:host-gateway \
  -p 80:80 -p 443:443 -v caddy_data:/data \
  caddy:2 caddy reverse-proxy --from your-domain.com --to host.docker.internal:8080
```

### 🔌 自定义模型接口（可选）

程序默认直连 OpenAI 官方接口 `https://api.openai.com/v1`。如需接入第三方 OpenAI 兼容服务商或自建网关，可在**首启向导**或**管理后台 → 接口与模型**直接填写（加密存储、即时生效），或在 `.env` / `docker-compose.yml` 中设置：

```bash
OPENAI_BASE_URL=https://your-api.example.com/v1
```

> 项目方仅开源和维护程序本身，不提供中转服务器、API Key 或网络代理代配服务；模型接口与网络连通性请由部署者自行解决。

## 📦 版本对比 / Editions

| 功能模块 | **开源版 · Ultra 社区版** | **Ultra 商业版 / 云端托管** |
|---|---|---|
| 价格 / 协议 | **¥0（AGPL-3.0）** | 专属方案报价（微信 **xingze063**） |
| **全新 Ultra 深色界面**（侧栏 / 首页 / 双栏登录框 / 移动端） | ✅ | ✅ |
| AI 生图 / 一键套图 / 对话改图 / 16 款图像工具 | ✅ | ✅ |
| 单机自部署 · 自带 API Key（零扣费拦截） | ✅ | ✅ / 含算力方案 |
| 精简管理后台（API / 提示词 / 存储 / 版本） | ✅ | — |
| **多用户系统**（手机短信 / 微信扫码 / Google 登录） | —（物理剥离） | ✅ |
| **商业收银与计费**（积分 / 套餐 / 支付宝微信直收 / 兑换码） | —（物理剥离） | ✅ |
| **16,300+ 灵感广场 & 一键做同款** | —（物理剥离） | ✅ |
| **15 种营销物料批量生成** | —（物理剥离） | ✅ |
| **爆款图文/视频复刻 & AI 视频工作台** | —（物理剥离） | ✅ |
| **AI 模特试穿**（24 姿势 / 品牌三视图卡 / 3D 隐形人台） | —（物理剥离） | ✅ |
| **Agent 无限画布 & 融合运营后台**（财务 / 对账 / 安全 / 并发） | —（物理剥离） | ✅ |

## 🧱 技术栈 / Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · PostgreSQL · OpenAI Compatible API · Replicate (可选) · Cloudflare R2 (可选)

## 📄 License

本项目以 **AGPL-3.0** 开源：你可以自由使用、修改、自部署；若基于本项目对外提供网络服务，须以同等许可开源你的修改。如需闭源商业使用或完整 Ultra 商业版，请联系微信 **xingze063**。

---

<div align="center">
Made with ❤️ by the <b>Novaryns</b> team
</div>
