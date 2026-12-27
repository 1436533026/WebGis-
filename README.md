# 邯郸学院周边生活地图 🗺️

我的第一个 WebGIS 项目 —— 基于 Leaflet 的网页地图应用。

## 项目功能
- 以邯郸学院为中心的网页地图（可拖拽、缩放）
- 8 个示例点位（奶茶店 / 美食 / 快递 / 超市）
- 点击点位弹出详情窗口
- 侧边栏按分类筛选显示/隐藏点位
- 数据与代码分离（点位数据在 `data/pois.json`）

## 如何运行（重要！）
**不能直接双击 index.html 打开**（浏览器安全策略会拦截 fetch 读取本地数据文件），
需要用"本地服务器"方式打开，任选一种：

1. **VS Code（推荐）**：安装扩展 "Live Server"，右键 index.html → Open with Live Server
2. **Python**（如果电脑装了 Python）：在本文件夹打开终端，运行
   `python -m http.server 8000`
   然后浏览器访问 http://localhost:8000

## 文件结构
```
handan-life-map/
├── index.html      # 页面骨架
├── css/style.css   # 样式（颜色、布局）
├── js/main.js      # 全部逻辑（重点读这个，每段都有注释）
└── data/pois.json  # 点位数据（GeoJSON 格式）
```

## 练习清单（按顺序做，做完你就入门了）
- [ ] 练习1：在 main.js 里修改地图中心坐标，把地图移到你的家乡
- [ ] 练习2：在 pois.json 里照着格式加一个你自己的点位（注意坐标是[经度,纬度]）
- [ ] 练习3：修改某个弹窗里的文字和价格
- [ ] 练习4：在 CATEGORIES 里新增一个分类（如打印店 print），加按钮颜色，再添加数据
- [ ] 练习5：注册高德开放平台，用POI搜索API获取真实数据替换示例数据
- [ ] 练习6：注册 GitHub，把项目上传，开启 GitHub Pages 让全世界访问
- [ ] 练习7（进阶）：引入 leaflet.markercluster 插件实现点位聚合

## 坐标系小知识
- 本项目底图用 OpenStreetMap（WGS84 坐标系）
- 高德/腾讯地图用 GCJ-02（国测局加密坐标），百度用 BD-09
- 混用会导致点位偏移几百米 —— 这是国内 WebGIS 面试高频考点

## 技术栈
HTML / CSS / JavaScript / Leaflet 1.9.4 / GeoJSON
