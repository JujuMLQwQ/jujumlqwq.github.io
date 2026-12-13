---
title: 街机角 · 三合一
summary: 2048、贪吃蛇、记忆翻牌，三个熬夜写完的小东西。不用登录，分数就留在你自己的浏览器里。
category: 小游戏
year: 2026
role: 设计、开发（独立）
order: 11
type: game
cover: /assets/img/works/arcade.jpg
stack: [Canvas, TypeScript, WebAudio]
link: 直接玩 | /games/
---
## 为什么做

写大项目的时候，午休那二十分钟很难受：脑子还在编译，手已经空了。于是我写了三个能立刻开局、也能立刻关掉的小游戏。

## 怎么做

- 全部手写，没有引擎：2048 是一个数组搬移 + 合并，贪吃蛇是一个 300ms 的定时器加方向队列，翻牌是洗牌算法加一张翻面 CSS。
- 分数写在 localStorage，不上传，也不用注册。
- 手感比画面重要：方块合并有 80ms 的挤压，翻牌有轻微的弹性，键盘和手指都能玩。

## 现在还差什么

音效。我留了 WebAudio 的接口，但还没找到不吵人的那版声音。
