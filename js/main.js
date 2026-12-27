/* ---------- 第1步：定义分类信息 ----------
定义了每个分类的中文名称和颜色 */
const CATEGORIES = {
  milktea: { label: "奶茶店",   color: "#e84393" },
  food:    { label: "美食/食堂", color: "#e67e22" },
  express: { label: "快递点",   color: "#0984e3" },
  store:   { label: "超市/便利店", color: "#00b894" },
  print:   {label:"打印店",color:"#6c5ce7"}
};

/* ---------- 第2步：创建地图 ----------
   setView([纬度, 经度], 缩放级别) = 地图中心定位到哪里
   Leaflet 是 [纬度, 经度]*/
const map = L.map('map').setView([36.571848, 114.503117], 16);

/* ---------- 第3步：加载底图（瓦片图层）----------
    这里提供了三个底图源，按顺序尝试加载，直到成功为止 */
const TILE_SOURCES = [
  {
    name: "高德",
    url: "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    options: { subdomains: "1234", maxZoom: 18, attribution: "&copy; 高德地图" }
  },
  {
    name: "腾讯",
    url: "https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&type=vector&styleid=0",
    options: { subdomains: "0123", maxZoom: 18, tms: true, attribution: "&copy; 腾讯地图" }
  },
  {
    name: "OSM",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }
  }
];

let tileIndex = 0;    // 当前尝试到第几个底图源
let errorCount = 0;   // 当前源连续失败的瓦片数
let tileLayer = null;

function loadTiles() {
  if (tileIndex >= TILE_SOURCES.length) {
    console.warn("所有底图源都加载失败，请检查网络（或校园网是否限制了地图服务）");
    return;
  }
  const src = TILE_SOURCES[tileIndex];
  errorCount = 0;
  tileLayer = L.tileLayer(src.url, src.options).addTo(map);
  console.log("正在尝试底图源：" + src.name);

  /* tileerror = 某张瓦片图片加载失败的事件 */
  tileLayer.on("tileerror", () => {
    errorCount++;
    if (errorCount > 5) {              // 连续失败超过5张 → 换下一个源
      console.warn(src.name + " 加载失败，切换下一个底图源");
      map.removeLayer(tileLayer);
      tileIndex++;
      loadTiles();
    }
  });
}
loadTiles();

/* ---------- 第3.5步：点击地图显示坐标（实用小工具）---------- */

map.on('click', function (e) {
  const lat = e.latlng.lat.toFixed(6);   // toFixed(6) = 保留6位小数
  const lng = e.latlng.lng.toFixed(6);
  L.popup()
    .setLatLng(e.latlng)
    .setContent('纬度: ' + lat + '<br>经度: ' + lng + '<br><small></small>')
    .openOn(map);
});
/* ---------- 第4步：给学校打个标记 ----------
   L.marker() = 在地图上放一个图钉
   bindPopup() = 点击图钉弹出小窗口
   bindTooltip() = 鼠标悬停显示文字 */
L.marker([36.571848, 114.503117])
  .addTo(map)
  .bindPopup("<b>邯郸学院</b><br>东门-学校主要出入口")
  .bindTooltip("邯郸学院", { permanent: true, direction: "top" });

/* ---------- 第5步：读取数据并打点 ---------- */
const layers = {};

fetch('data/pois.json')
  .then(response => response.json())   // 拿到 GeoJSON 数据
  .then(data => {
    /* 给每个分类建一个图层组（layerGroup），并挂到地图上 */
    for (const key in CATEGORIES) {
      layers[key] = L.layerGroup().addTo(map);
    }

    /* 遍历 GeoJSON 里的每一个点 */
    data.features.forEach(feature => {
      const p = feature.properties;          // 点的属性（名字、分类等）
      const cat = CATEGORIES[p.category];    // 查这个点属于哪个分类
      if (!cat) return;                      // 未知分类就跳过

      /* 第一个参数 [纬度, 经度]，GeoJSON 里是 [经度, 纬度]要反过来 */
      const marker = L.circleMarker(
        [feature.geometry.coordinates[1], feature.geometry.coordinates[0]],
        {
          radius: 8,                 // 圆点半径（像素）
          color: cat.color,          // 边框颜色
          fillColor: cat.color,      // 填充颜色
          fillOpacity: 0.7,          // 填充透明度
          weight: 2                  // 边框粗细
        }
      );

      /* 弹窗内容：用模板字符串（反引号）拼 HTML */
      marker.bindPopup(`
        <div class="popup-title">${p.name}</div>
        <div class="popup-desc">${p.desc}</div>
        ${p.price ? `<div class="popup-price">💰 ${p.price}</div>` : ''}
      `);

      marker.addTo(layers[p.category]);  // 把点加入对应分类的图层组
    });

    buildSidebar();   // 数据加载完，生成侧边栏按钮
    updateStats();    // 更新统计信息
  })
  .catch(err => {
    console.error("加载数据失败：", err);
    alert("数据加载失败！如果你是用双击方式打开的 index.html，请按照 README 的方法启动本地服务器。");
  });

/* ---------- 第6步：生成侧边栏的筛选按钮 ----------
   这段是"用 JS 动态创建 HTML 元素"的典型例子（DOM 操作）*/
function buildSidebar() {
  const box = document.getElementById('filter-box');  // 找到放按钮的容器

  /* 先加一个"显示全部"按钮 */
  const allBtn = document.createElement('button');
  allBtn.className = 'filter-btn active';
  allBtn.textContent = '🗺️ 显示全部';
  allBtn.onclick = () => toggleCategory('all', allBtn);
  box.appendChild(allBtn);

  /* 再给每个分类加一个按钮 */
  for (const key in CATEGORIES) {
    const cat = CATEGORIES[key];
    const btn = document.createElement('button');
    btn.className = 'filter-btn active';
    /* innerHTML 可以插入带 HTML 标签的内容（这里是彩色小圆点） */
    btn.innerHTML = `<span class="dot" style="background:${cat.color}"></span>${cat.label}`;
    btn.onclick = () => toggleCategory(key, btn);   // 点击时切换该分类
    box.appendChild(btn);
  }
}

/* ---------- 第7步：筛选逻辑 ----------
   map.hasLayer() = 图层是否显示中
   map.addLayer() / map.removeLayer() = 显示 / 隐藏图层
   就这么两行，实现了"点击按钮筛选点位"功能 */
function toggleCategory(key, btn) {
  if (key === 'all') {
    /* "显示全部"：把所有分类都打开，并同步所有按钮的高亮状态 */
    for (const k in layers) {
      if (!map.hasLayer(layers[k])) map.addLayer(layers[k]);
    }
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.add('active'));
  } else {
    if (map.hasLayer(layers[key])) {
      map.removeLayer(layers[key]);       // 正在显示 → 移除
      btn.classList.remove('active');      // 按钮取消高亮
    } else {
      map.addLayer(layers[key]);          // 正在隐藏 → 加回来
      btn.classList.add('active');
    }
  }
  updateStats();
}

/* ---------- 第8步：底部统计信息 ----------
   document.getElementById() = 按 id 找到 HTML 元素
   .textContent = 修改它显示的文字 */
function updateStats() {
  const visible = Object.keys(layers).filter(k => map.hasLayer(layers[k])).length;
  const total = Object.keys(layers).length;
  document.getElementById('stats').textContent =
    `当前显示 ${visible}/${total} 个分类\n数据文件：data/pois.json\n© 2026 我的第一个WebGIS项目`;
}
