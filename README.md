# 🌌 Solana 去中心化许愿池 (Wish Pool)

> 这是一个基于 Solana 区块链的链上许愿应用，让你的愿望永久铭刻在星空中。

## 💻 项目 Repo

https://github.com/ywmuazz/wish-pool


## 📌 项目简介

这是一个极简且浪漫的去中心化应用（DApp）。用户通过连接 Solana 钱包，支付极少量的 Gas 费即可将愿望写入区块链。

不同于传统平台，这里的愿望**不可被篡改、不可被删除**。它利用 Solana 的高性能和低成本特性，将区块链技术从金融场景拓展到情感寄托场景，实现了一个永存的“数字纪念碑”。

## 🛠️ 技术栈

- **智能合约**：Rust + [Anchor Framework](https://www.anchor-lang.com)
- **前端框架**：[Next.js](https://nextjs.org) + TypeScript
- **样式处理**：Tailwind CSS
- **区块链交互**：@solana/web3.js + @solana/wallet-adapter
- **部署环境**：Solana Devnet

## 🎬 Demo 演示


### 功能截图

![首页](./public/images/screenshot1.png)
*图 1：清新风格的许愿池交互首页*

![功能演示](./public/images/screenshot2.png)
*图 2：钱包连接及愿望上链确认界面*


## 💡 核心功能

1. **管理员一键初始化**：通过 PDA (Program Derived Address) 技术自动计算并创建全网唯一的许愿池数据账户。
2. **愿望永恒存储**：用户输入的愿望（支持 500 字符以内）将被封装在独立的链上账户中，受区块链共识保护。
3. **可追溯性**：每个愿望都包含发送者公钥和精确的链上时间戳，公开透明。
4. **极致钱包适配**：集成 Solana Wallet Adapter，完美支持 Phantom 等主流钱包的 Devnet 环境交互。

## ✍️ 项目创作者：

1. **创作者昵称**：ywmuazz
2. **创作者联系方式**：barrywillbanks459563eks@gmail.com
3. **创作者 Solana USDC 钱包地址**：`8FLeiGHgyVQ8soAf1amhT4PAoJy5f4H3Qi6rK4geDy5b`

---

## 🚀 快速开始

### 1. 合约部署
```bash
# 进入程序目录
anchor build
anchor deploy --provider.cluster devnet
```

### 2. 前端启动
```bash
# 进入前端目录
npm install
npm run dev
```

### 3. 环境要求
- 确保浏览器安装了 Phantom或Solflare钱包
- 切换钱包网络至 Solana Devnet
- 访问 Solana Faucet 领取测试币
