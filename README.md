# 活动搭建 3D 素材库 · Event-Build 3D Component Library

[中文](#中文说明) · [English](#english)

> 一套按中国本地活动搭建行业真实规格建模的 Three.js 组件库：108 件可直接调用的舞台、桁架、铝架、雷亚架、LED 屏、灯光、音响、展陈、家具、特效与仪式道具。报尺寸、拼场景、旋转查看，常规舞台效果图 15 分钟内交付。

![license](https://img.shields.io/badge/license-MIT-green) ![components](https://img.shields.io/badge/components-108-blue) ![three.js](https://img.shields.io/badge/Three.js-r186-black)

---

![龙虾啤酒节成品舞台 / Lobster Beer Festival stage](showcase.png)

*成品展示：龙虾啤酒节舞台（[在线旋转查看](https://caijinabc123.github.io/event-build-3d/showcase.html)）/ Showcase: lobster beer festival stage ([view in 3D](https://caijinabc123.github.io/event-build-3d/showcase.html))*

![素材库与LED七套色系 / Library and LED themes](preview.png)

*素材库预览与 LED 七套色系（[在线示例](https://caijinabc123.github.io/event-build-3d/)）/ Library preview and LED themes ([live demo](https://caijinabc123.github.io/event-build-3d/))*


## 中文说明

### 这是什么

活动搭建（舞台搭建/展览展示）行业做效果图时，物料都是标准件：200 桁架、400 铝架、雷亚架、40/70cm 舞台、50×50 LED 箱体、帕灯、光束灯、线阵音响、贵宾椅、X 展架……这个库把它们按**真实规格和真实摆法**逐件建好，拼场景时只调用组件、报尺寸摆位置，不用每次重画零件。

规格要点（来自一线搭建经验）：

- 铝架只有 40cm 截面、铁桁架只有 20cm 截面；舞台只有 40cm / 70cm 两档高，红灰蓝哑光纯色
- 雷亚架贴舞台后沿，LED 主屏从台面起、无缝隙；LED 箱体 50×50cm 细拼接线
- 帕灯挂梁上只亮灯珠、无光束；光束灯是朝观众的氛围效果，多色长光柱
- 全频音响落地不带支架；线阵落地底座是超低音箱
- 喷绘画面从外面盖住架子（桁架喷绘、X 展架、大棚三角喷绘都不露架）
- LED 屏没指定贴图时按色系自动填充绚丽背景（7 套电音风，Canvas 程序生成，无图片文件）

### 快速开始

不需要构建工具。页面引入 Three.js（需含 `RoundedBoxGeometry`）和 `components.js` 即可：

```html
<script src="three.min.js"></script>
<script src="components.js"></script>
<script>
  // 舞台 12×8×0.7m 红色，正面斜坡两边留踏步
  scene.add(EB.wuTai({ w: 12, d: 8, h: 0.7, color: "red", ramp: "frontSteps" }));

  // LED 主屏 7×4m，屏下沿从台面起（没指定贴图默认红金庆典背景）
  var main = EB.ledZhuPing({ w: 7, h: 4, bottom: 0.7, ground: 0 });
  main.position.z = -4.3;
  scene.add(main);

  // 龙门架+灯光，跨度 16m 高 7m
  scene.add(EB.longMenJiaDengGuang({ span: 16 }));

  // 特效动画：渲染循环里每帧调用
  EB.update(scene, performance.now());
</script>
```

完整可运行示例见 [`index.html`](index.html)（用 CDN 加载 Three.js，本地打开或 GitHub Pages 均可）。

### 约定

- 单位：米；Y 轴向上；**+Z 为正面（朝观众）**。舞台类原点在地面中心，桁架段/立柱原点在段中心
- 每个 `EB.*` 收一个参数对象（可省略，默认值即定版规格），返回 `THREE.Group`；中文别名也能调：`EB["舞台"]({...})`
- 组件清单：`EB.qingDan`（108 件）；总数：`EB.zongShu`
- 贴图参数 `texture` 传 `THREE.Texture`；LED/喷绘也可传 `color` 纯色，或 `theme` 色系：`hongjin` 红金庆典（默认）/ `lanzi` 蓝紫霓虹 / `lanqing` 蓝青科技 / `lvjin` 绿金森系 / `fenzi` 粉紫梦幻 / `chenghong` 橙红晚霞 / `dianyin` 绚丽电音。优先级：`texture` > `color` > `theme`
- 效果开关：`EB.xiaoGuoKaiGuan(scene, false)` 一键关光束/灯珠/粒子只看模型，再传 `true` 恢复
- 尺寸标注默认不显示，需要时传 `annotations: true`
- 批量摆位可 `clone(true)`；带粒子动画的特效件（冷焰火、彩烟、烟雾等）建议逐个调用不要克隆

### 组件清单（108 件）

### 结构（20）

| 调用 | 名称 |
|---|---|
| `EB.tieHengJia200()` | 铁桁架200 |
| `EB.tieHengJiaFangTou200()` | 铁桁架方头200 |
| `EB.lvJia400()` | 铝架400 |
| `EB.hengJiaChangDuan()` | 桁架长段 |
| `EB.hengJiaLiZhu()` | 桁架立柱 |
| `EB.lvJiaFangTao()` | 铝架方套 |
| `EB.lvJiaFanTou()` | 铝架反头 |
| `EB.lvJiaDiZuoTieBan()` | 铝架底座铁板 |
| `EB.lvJiaHengDan()` | 铝架横担 |
| `EB.shouLaHuLu()` | 手拉葫芦 |
| `EB.lvJiaXieZhiCheng()` | 铝架斜支撑 |
| `EB.lvJiaZhuanJiao400()` | 铝架转角400 |
| `EB.faLanPanLuoShuan()` | 法兰盘螺栓 |
| `EB.dengGou()` | 灯钩 |
| `EB.baoXianSheng()` | 保险绳 |
| `EB.peiZhongShaDai()` | 配重沙袋 |
| `EB.longMenJia()` | 龙门架 |
| `EB.leiYaJia()` | 雷亚架 |
| `EB.leiYaJiaDanKua()` | 雷亚架单跨 |
| `EB.leiYaJiaSanKuaDaPing()` | 雷亚架三跨大屏 |

### 舞台（5）

| 调用 | 名称 |
|---|---|
| `EB.wuTai()` | 舞台 |
| `EB.wuTaiXiePo()` | 舞台斜坡 |
| `EB.wuTaiTaBu()` | 舞台踏步 |
| `EB.heChangTaiJie()` | 合唱台阶 |
| `EB.pvcLiTiZi()` | PVC立体字 |

### LED（4）

| 调用 | 名称 |
|---|---|
| `EB.ledPing()` | LED屏 |
| `EB.ledBeiJia()` | LED背架 |
| `EB.ledZhuPing()` | LED主屏 |
| `EB.ledFuPing1x4()` | LED副屏1x4 |

### 灯光（16）

| 调用 | 名称 |
|---|---|
| `EB.guangShuDeng()` | 光束灯 |
| `EB.guangShuDengDanTai()` | 光束灯单台 |
| `EB.guangShuDengYiPai()` | 光束灯一排 |
| `EB.paDeng()` | 帕灯 |
| `EB.paDengDaiLiang()` | 帕灯带梁 |
| `EB.longMenJiaDengGuang()` | 龙门架灯光 |
| `EB.uXingDengGuangJia()` | U形灯光架 |
| `EB.dengGuangLiZhu3m()` | 3m灯光立柱 |
| `EB.paDengDengGuangJia()` | 帕灯灯光架 |
| `EB.jiGuangDeng()` | 激光灯 |
| `EB.pinShanDeng()` | 频闪灯 |
| `EB.tiaoGuangTai()` | 调光台 |
| `EB.zhuiGuangDeng()` | 追光灯 |
| `EB.mianGuangDeng()` | 面光灯 |
| `EB.tuAnDeng()` | 摇头图案灯 |
| `EB.ranSeDeng()` | 染色灯 |

### 音响（7）

| 调用 | 名称 |
|---|---|
| `EB.xianZhenLuoDi()` | 线阵落地 |
| `EB.xianZhenDiaoGua()` | 线阵吊挂 |
| `EB.quanPinYinXiang()` | 全频音响 |
| `EB.fanTingYinXiang()` | 返听音响 |
| `EB.yinXiangZuHe()` | 音响组合 |
| `EB.huaTongJia()` | 话筒架 |
| `EB.tiaoYinTai()` | 调音台 |

### 展陈（14）

| 调用 | 名称 |
|---|---|
| `EB.liPingZhanJia()` | 丽屏展架 |
| `EB.menXingZhanJia()` | 门型展架 |
| `EB.zhuShuiDaoQi5m()` | 注水道旗5m |
| `EB.aZiBan2x1()` | A字板2x1 |
| `EB.qiGongMen12m()` | 气拱门12m |
| `EB.kongPiao()` | 空飘 |
| `EB.yingBinPai()` | 迎宾牌 |
| `EB.yiLaBao()` | 易拉宝 |
| `EB.xZhanJia()` | X展架 |
| `EB.cuXiaoTai()` | 促销台 |
| `EB.qianDaoPaiZhaoQiang()` | 签到拍照墙 |
| `EB.yeJingDianShiZhiJia()` | 液晶电视支架 |
| `EB.touYingMu()` | 投影幕 |
| `EB.biaoZhunZhanWei()` | 标准展位3x3 |

### 家具场地（19）

| 调用 | 名称 |
|---|---|
| `EB.changTiaoZhuo()` | 长条桌 |
| `EB.yuanZhuo180()` | 圆桌180 |
| `EB.guiBinYi()` | 贵宾椅 |
| `EB.suLiaoDeng()` | 塑料凳 |
| `EB.danRenShaFa()` | 单人沙发 |
| `EB.yanJiangTai()` | 演讲台 |
| `EB.zhangPeng3x3()` | 帐篷3x3 |
| `EB.pengFang()` | 篷房 |
| `EB.tieMaHuLan()` | 铁马护栏 |
| `EB.yiMiXian()` | 一米线 |
| `EB.peiDianXiang()` | 配电箱 |
| `EB.guoXianBan()` | 过线板 |
| `EB.hangKongXiang()` | 航空箱 |
| `EB.baZhuoBaYi()` | 吧桌吧椅 |
| `EB.zheYangSan()` | 遮阳伞 |
| `EB.shiJiTanWei()` | 市集摊位 |
| `EB.renZiDingZhangPeng()` | 人字顶帐篷 |
| `EB.weiDang()` | 围挡 |
| `EB.qiaTanZhuoYi()` | 洽谈桌椅 |

### 特效（8）

| 调用 | 名称 |
|---|---|
| `EB.yanWuJi()` | 烟雾机 |
| `EB.ganBingJi()` | 干冰机 |
| `EB.paoPaoJi()` | 泡泡机 |
| `EB.xueHuaJi()` | 雪花机 |
| `EB.lengYanHuo()` | 冷焰火 |
| `EB.co2QiZhu()` | CO2气柱 |
| `EB.liPao()` | 礼炮 |
| `EB.caiYanJi()` | 彩烟机 |

### 仪式氛围（11）

| 调用 | 名称 |
|---|---|
| `EB.qiDongQiu()` | 启动球 |
| `EB.jianCaiTaoZhuang()` | 剪彩套装 |
| `EB.tuiGanQiDongTai()` | 推杆启动台 |
| `EB.jiePaiJia()` | 揭牌架 |
| `EB.xiangBinTa()` | 香槟塔 |
| `EB.banJiangTai()` | 颁奖台 |
| `EB.huaLan()` | 花篮 |
| `EB.dianJiShi()` | 奠基石 |
| `EB.hongDiTan()` | 红地毯 |
| `EB.luoMaZhu()` | 罗马柱 |
| `EB.qiQiuLian()` | 气球链 |

### 组合（4）

| 调用 | 名称 |
|---|---|
| `EB.hengJiaPenHui()` | 桁架喷绘 |
| `EB.daPeng()` | 铝架喷绘大棚 |
| `EB.kongTaiQuanTao()` | 控台全套 |
| `EB.qianDaoQu()` | 签到区 |

---

## English

### What is this

A Three.js component library of **108 ready-to-call models** for event staging / exhibition build-out, modeled to real-world specs used by Chinese event-production crews: 200mm steel truss, 400mm aluminium truss, Layher-style scaffold (雷亚架), 40/70cm stage decks, 50×50cm LED cabinets, PAR lights, beam moving heads, line-array speakers, banquet chairs, X-banner stands, tents, ceremony props, and more.

Instead of remodeling parts for every render, you call components with dimensions and place them — a typical stage visual goes from brief to rotatable 3D in about 15 minutes.

Highlights:

- Real specs only: 400mm aluminium truss, 200mm steel truss, stage heights 40/70cm in matte red/grey/blue
- LED main screen rises from the stage deck with the scaffold tight against the stage rear edge; 50×50cm cabinets with fine seams
- PAR lights show bright LED beads with **no beam cone**; beam lights are audience-facing effects with long multi-color beams
- Full-range speakers sit on the floor; ground-stacked line array base is a subwoofer
- Printed graphics always cover the frame from outside (truss banners, X-stands, canopy gables)
- LED screens auto-fill with one of 7 flamboyant procedural themes (canvas-generated, no image files) when no artwork is supplied

### Quick start

No build step. Load Three.js (with `RoundedBoxGeometry`) plus `components.js`:

```html
<script src="three.min.js"></script>
<script src="components.js"></script>
<script>
  // 12×8×0.7m red stage with front ramp and side steps
  scene.add(EB.stage({ w: 12, d: 8, h: 0.7, color: "red", ramp: "frontSteps" }));

  // 7×4m LED main screen rising from the deck (default red-gold theme)
  var main = EB.ledMainScreen({ w: 7, h: 4, bottom: 0.7, ground: 0 });
  main.position.z = -4.3;
  scene.add(main);

  // Lighting gantry, 16m span, 7m high
  scene.add(EB.gantryLighting({ span: 16 }));

  // Per-frame effect animation
  EB.update(scene, performance.now());
</script>
```

See [`index.html`](index.html) for a complete runnable demo (Three.js from CDN; works locally or on GitHub Pages).

### Conventions

- Units are meters, Y-up, **+Z faces the audience**. Stage-like components originate at ground center; truss segments originate at segment center
- Every `EB.*` takes one optional options object (defaults are the finalized specs) and returns a `THREE.Group`. Chinese aliases work too: `EB["舞台"]({...})`
- Catalogue: `EB.qingDan` (108 items); count: `EB.zongShu`
- Artwork via `texture` (`THREE.Texture`); LED/banner also accept solid `color`, or a `theme`: `hongjin` red-gold (default), `lanzi` blue-violet neon, `lanqing` blue-cyan tech, `lvjin` green-gold, `fenzi` pink-violet dream, `chenghong` orange-red sunset, `dianyin` EDM. Priority: `texture` > `color` > `theme`
- Global effects switch: `EB.xiaoGuoKaiGuan(scene, false)` hides beams/glow/particles to inspect models only; pass `true` to restore
- Dimension annotations are off by default; pass `annotations: true` to show them
- `clone(true)` works for bulk placement; particle-effect items (cold sparks, color smoke, fog) should be called per instance instead of cloned

**English API:** every component also has an English alias — `EB.stage()`, `EB.ledMainScreen()`, `EB.gantryLighting()`, `EB.banquetChair()`, `EB.xBannerStand()`, `EB.aluCanopy()`, `EB.faceLight()` … (full map: `EB.englishNames`). Helpers: `EB.catalog`, `EB.count`, `EB.effectsSwitch(scene, on)`, `EB.ledThemes()`, `EB.ledBackdrop(...)`. Parameters are English (`w/d/h`, `color`, `theme`, `texture`, `span`, `annotations`); theme keys accept English too (`"red-gold"`, `"edm"`, `"blue-cyan"` …). Pinyin names (`EB.wuTai`) and Chinese aliases keep working. See the catalogue tables above （结构 structure / 舞台 stage / 灯光 lighting / 音响 audio / 展陈 exhibition / 家具场地 furniture & venue / 特效 effects / 仪式氛围 ceremony / 组合 assemblies).

### License

MIT — see [LICENSE](LICENSE). Free to use, modify, and redistribute; attribution appreciated.

---

*由一线活动搭建从业者与 AI 协作逐件定版 / Built piece by piece with a working event-production practitioner.*

### 同类项目 / Related projects

- [pmx40/stage3d](https://github.com/pmx40/stage3d) — 浏览器 3D 舞台规划器（音响/灯光技术向，线缆与延时计算）/ In-browser 3D stage planner for sound & lighting techs (cables, delays, DMX patch)
- [a937750307/3Dcdmz](https://github.com/a937750307/3Dcdmz) — 中文 3D 活动场地效果图工具（模板式编辑）/ Chinese 3D event-venue visualizer with templates
- [dinther/Beam](https://github.com/dinther/beam) — Art-Net 灯光架 3D 预演 / Real-time 3D lighting-rig sandbox driven by Art-Net
