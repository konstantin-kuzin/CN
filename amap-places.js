const AMAP_SKIP = new Set([
  "Line 2",
  "Line 4",
  "Line 6",
  "Line 8",
  "Line 10",
  "Line 11",
  "Line 12",
  "Line 13",
  "Маршрут:",
  "SPA",
  "сухая погода:",
  "по вторникам открыто",
  "Lujiazui → East Nanjing Road",
  "23 июня утром",
  "27 июня",
  "обед в ТЦ у Century Avenue",
  "22 июня",
  "23 июня",
  "24 июня",
  "25 июня",
  "26 июня",
  "28 июня",
  "29 июня",
  "30 июня",
  "1 июля",
  "2 июля",
  "3 июля",
  "4 июля",
  "5 июля",
  "6 июля",
  "7 июля",
  "8 июля",
  "9 июля",
]);

const AMAP_PLACES = {
  PVG: { query: "上海浦东国际机场", city: "上海" },
  "Shanghai Pudong International Airport": { query: "上海浦东国际机场", city: "上海" },
  "Shanghai Hongqiao": { query: "上海虹桥站", city: "上海" },
  Motel: { query: "天潼路地铁站", city: "上海" },
  "Tiantong Road": { query: "天潼路站", city: "上海" },
  "Nanjing East Road": { query: "南京东路", city: "上海" },
  "East Nanjing Road": { query: "南京东路", city: "上海" },
  "Qipu Road": { query: "曲阜路", city: "上海" },
  "People's Square": { query: "人民广场", city: "上海" },
  "Nanjing Road": { query: "南京路步行街", city: "上海" },
  "Nanjing Road Pedestrian Street": { query: "南京路步行街", city: "上海" },
  "Shanghai Museum": { query: "上海博物馆", city: "上海" },
  "Shanghai Urban Planning Exhibition Center": {
    query: "上海城市规划展示馆",
    city: "上海",
  },
  "Shanghai History Museum": { query: "上海历史博物馆", city: "上海" },
  "Yu Garden": { query: "豫园", city: "上海" },
  "Yuyuan Garden": { query: "豫园", city: "上海" },
  "Yuyuan Bazaar": { query: "豫园商城", city: "上海" },
  "Huxinting Teahouse": { query: "湖心亭", city: "上海" },
  Huxinting: { query: "湖心亭", city: "上海" },
  "Zigzag Bridge": { query: "九曲桥", city: "上海" },
  "City God Temple": { query: "上海城隍庙", city: "上海" },
  "Shanghai City God Temple Booking Office": { query: "上海城隍庙", city: "上海" },
  "Nanxiang Steamed Bun": { query: "南翔馒头店", city: "上海" },
  "Dajing Pavilion": { query: "大境阁", city: "上海" },
  "Shanghai Old Street": { query: "上海老街", city: "上海" },
  "Old Street": { query: "上海老街", city: "上海" },
  Bund: { query: "外滩", city: "上海" },
  "Shanghai Greenhouse Garden": { query: "上海温室花园", city: "上海" },
  "World Expo Cultural Park": { query: "世博文化公园", city: "上海" },
  "Century Avenue": { query: "世纪大道", city: "上海" },
  "Expo Avenue": { query: "世博大道", city: "上海" },
  "Lupu Bridge": { query: "卢浦大桥", city: "上海" },
  "Twin Hills": { query: "双子山", city: "上海" },
  Shenyuan: { query: "申园", city: "上海" },
  "China Art Museum": { query: "中华艺术宫", city: "上海" },
  "Century Link / Century Huiguangchang": { query: "世纪汇广场", city: "上海" },
  "Century Huiguangchang": { query: "世纪汇广场", city: "上海" },
  "Century Link": { query: "世纪汇广场", city: "上海" },
  "IFC Mall": { query: "上海国金中心", city: "上海" },
  "Super Brand Mall": { query: "正大广场", city: "上海" },
  Lujiazui: { query: "陆家嘴", city: "上海" },
  "Young·SPACE Hot Spring Hall": { query: "漾SPACE汤泉生活", city: "上海" },
  "Shangcheng Road": { query: "商城路", city: "上海" },
  "Jiangning Road": { query: "江宁路", city: "上海" },
  Zhoujiazui: { query: "周家嘴路", city: "上海" },
  "Moganshan Road": { query: "莫干山路", city: "上海" },
  "Jin Mao": { query: "金茂大厦", city: "上海" },
  SWFC: { query: "上海环球金融中心", city: "上海" },
  "Shanghai Tower": { query: "上海中心大厦", city: "上海" },
  "Top of Shanghai": { query: "上海之巅观光厅", city: "上海" },
  "Oriental Pearl": { query: "东方明珠", city: "上海" },
  "Riverside Avenue": { query: "滨江大道", city: "上海" },
  "泰公线 Taigong": { query: "泰公线渡口", city: "上海" },
  "Taitongzhan Wharf": { query: "泰同栈渡口", city: "上海" },
  "Gongping Road Wharf": { query: "公平路渡口", city: "上海" },
  "东金线": { query: "东金线渡口", city: "上海" },
  "North Bund": { query: "北外滩", city: "上海" },
  "North Bund набережная": { query: "北外滩滨江绿地", city: "上海" },
  "Shanghai Baiyulan Plaza": { query: "白玉兰广场", city: "上海" },
  "Baiyulan Plaza": { query: "白玉兰广场", city: "上海" },
  "1933 Old Millfun": { query: "1933老场坊", city: "上海" },
  "Waibaidu Bridge": { query: "外白渡桥", city: "上海" },
  "Line 12 Tilanqiao": { query: "提篮桥站", city: "上海" },
  "Line 4 Dalian Road": { query: "大连路站", city: "上海" },
  "Power Station of Art": { query: "上海当代艺术博物馆", city: "上海" },
  "Long Museum": { query: "龙美术馆", city: "上海" },
  "Shiliupu Wharf": { query: "十六铺码头", city: "上海" },
  "Shiliupu Tourism Wharf": { query: "十六铺旅游码头", city: "上海" },
  "Huangpu River Cruise": { query: "黄浦江游览", city: "上海" },
  "Zhujiajiao Water Town": { query: "朱家角古镇", city: "上海" },
  "Zhujiajiao Metro": { query: "朱家角站", city: "上海" },
  "Kezhi Garden": { query: "课植园", city: "上海" },
  "Fangsheng Bridge": { query: "放生桥", city: "上海" },
  "North Street": { query: "北大街", city: "上海" },
  "Yuanjin Zen Temple": { query: "圆津禅院", city: "上海" },
  "Chenghuang Temple": { query: "朱家角城隍庙", city: "上海" },
  "Qing Post Office": { query: "朱家角大清邮局", city: "上海" },
  "Qing Dynasty Post Office": { query: "朱家角大清邮局", city: "上海" },
  "Visitor Center": { query: "朱家角古镇旅客中心", city: "上海" },
  "Hongqiao Railway Station": { query: "虹桥火车站", city: "上海" },
  "Wukang Mansion": { query: "武康大楼", city: "上海" },
  "Wukang Road": { query: "武康路", city: "上海" },
  "Yongkang Road": { query: "永康路", city: "上海" },
  "Shanghai Culture Square": { query: "上海文化广场", city: "上海" },
  "Jiashan Lane": { query: "嘉善老市", city: "上海" },
  "Shaoxing Road": { query: "绍兴路", city: "上海" },
  "Sinan Mansions": { query: "思南公馆", city: "上海" },
  "Sun Yat-sen Former Residence": { query: "孙中山故居纪念馆", city: "上海" },
  "Fuxing Middle Road": { query: "复兴中路", city: "上海" },
  "Anfu Road": { query: "安福路", city: "上海" },
  "Hunan Road": { query: "湖南路", city: "上海" },
  "Nanjing West Road": { query: "南京西路", city: "上海" },
  "Yanan Middle Road": { query: "延安中路", city: "上海" },
  "Shaanxi South Road": { query: "陕西南路", city: "上海" },
  "Sinan Road": { query: "思南路", city: "上海" },
  "Longhua Vegan Restaurant": { query: "龙华素斋", city: "上海" },
  "Jiaotong University": { query: "交通大学站", city: "上海" },
  Longhua: { query: "龙华站", city: "上海" },
  "Fuxing Park": { query: "复兴公园", city: "上海" },
  "Moller Villa": { query: "马勒别墅", city: "上海" },
  "Ba Jin Residence": { query: "巴金故居", city: "上海" },
  "Blackstone Apartments": { query: "黑石公寓", city: "上海" },
  "Jing'an Temple Metro": { query: "静安寺站", city: "上海" },
  "Shanghai Xuhui Library": { query: "徐汇区图书馆", city: "上海" },
  Tianzifang: { query: "田子坊", city: "上海" },
  Xintiandi: { query: "新天地", city: "上海" },
  "Gentle Monster Shanghai Flagship": { query: "GENTLE MONSTER 上海", city: "上海" },
  "Louis Vuitton Huaihai Flagship": { query: "路易威登淮海中路旗舰店", city: "上海" },
  "UNIQLO Huaihai Road Flagship": { query: "优衣库淮海中路全球旗舰店", city: "上海" },
  "Longhua Temple": { query: "龙华寺", city: "上海" },
  "Jing'an Temple": { query: "静安寺", city: "上海" },
  "Jade Buddha Temple": { query: "玉佛禅寺", city: "上海" },
  "1000 Trees": { query: "天安千树", city: "上海" },
  "M50 Creative Park": { query: "M50创意园", city: "上海" },
  M50: { query: "M50创意园", city: "上海" },
  "Zhongshu Bookstore": { query: "钟书阁芮欧店", city: "上海" },
  "Réel Mall": { query: "芮欧百货", city: "上海" },
  "Suzhou Creek": { query: "苏州河", city: "上海" },
  Shangrao: { query: "上饶站", city: "上饶" },
  "Shangrao East Bus Station": { query: "上饶汽车东站", city: "上饶" },
  "Wangxian Valley": { query: "望仙谷", city: "上饶" },
  "Moon Embracing Bridge": { query: "望仙谷揽月桥", city: "上饶" },
  "揽月桥": { query: "望仙谷揽月桥", city: "上饶" },
  "Qingyun Bridge": { query: "望仙谷", city: "上饶" },
  "寻仙路": { query: "望仙谷", city: "上饶" },
  "三叠水": { query: "望仙谷", city: "上饶" },
  "白鹤崖": { query: "望仙谷", city: "上饶" },
  "作坊街": { query: "望仙谷", city: "上饶" },
  "百味街": { query: "望仙谷", city: "上饶" },
  "悬崖民宿": { query: "望仙谷", city: "上饶" },
  Fenghuang: { query: "凤凰古城", city: "湘西" },
  "Phoenix Ancient City": { query: "凤凰古城", city: "湘西" },
  "Fenghuang Ancient Town": { query: "凤凰古城站", city: "湘西" },
  "Huaihua South": { query: "怀化南站", city: "怀化" },
  "Hongqiao Bridge": { query: "虹桥", city: "湘西" },
  "Hongqiao Wind and Rain Bridge": { query: "虹桥", city: "湘西" },
  "Huilong Pavilion": { query: "回龙阁", city: "湘西" },
  "Huilongge": { query: "回龙阁古街", city: "湘西" },
  "回龙阁古街": { query: "回龙阁古街", city: "湘西" },
  "Tuojiang": { query: "沱江", city: "湘西" },
  "Туоцзян": { query: "沱江", city: "湘西" },
  "跳岩": { query: "沱江跳岩", city: "湘西" },
  "Shen Congwen Former Residence": { query: "沈从文故居", city: "湘西" },
  "沈从文故居": { query: "沈从文故居", city: "湘西" },
  "North Street": { query: "凤凰古城北街", city: "湘西" },
  "北街": { query: "凤凰古城北街", city: "湘西" },
  "Nanhua Bridge": { query: "南华桥", city: "湘西" },
  "南华门": { query: "凤凰古城南华门", city: "湘西" },
  "Wanming Pagoda": { query: "万名塔", city: "湘西" },
  "Blood Rice Duck": { query: "血耙鸭", city: "湘西" },
  "血耙鸭": { query: "血耙鸭", city: "湘西" },
  "Furong Waterfall": { query: "芙蓉镇瀑布", city: "湘西" },
  "芙蓉镇大瀑布": { query: "芙蓉镇瀑布", city: "湘西" },
  "Furong Ancient Town": { query: "芙蓉镇", city: "湘西" },
  "East Gate Tower": { query: "东门城楼", city: "湘西" },
  "东门城楼": { query: "东门城楼", city: "湘西" },
  "Xiong Xiling Former Residence": { query: "熊希龄故居", city: "湘西" },
  "熊希龄故居": { query: "熊希龄故居", city: "湘西" },
  "Yang Family Ancestral Hall": { query: "杨家祠堂", city: "湘西" },
  "杨家祠堂": { query: "杨家祠堂", city: "湘西" },
  "Tuojiang Jump Rocks": { query: "沱江跳岩", city: "湘西" },
  "Wumiao Bridge": { query: "雾桥", city: "湘西" },
  "雾桥": { query: "雾桥", city: "湘西" },
  "Xue Bridge": { query: "雪桥", city: "湘西" },
  "雪桥": { query: "雪桥", city: "湘西" },
  Furongzhen: { query: "芙蓉镇", city: "湘西" },
  Furong: { query: "芙蓉镇", city: "湘西" },
  "Zhangjiajie West": { query: "张家界西站", city: "张家界" },
  Wulingyuan: { query: "武陵源", city: "张家界" },
  Zhangjiajie: { query: "张家界", city: "张家界" },
  "Avatar Mountains": { query: "张家界国家森林公园", city: "张家界" },
  "Huanglong cave": { query: "黄龙洞", city: "张家界" },
  "Пещера Хуанлун": { query: "黄龙洞", city: "张家界" },
  "72 Qilou": { query: "七十二奇楼", city: "张家界" },
  "Tianmen Fox Fairy Show": { query: "天门狐仙", city: "张家界" },
  "Гора Тяньмэнь": { query: "天门山", city: "张家界" },
  Chongqing: { query: "重庆", city: "重庆" },
  "Chongqing East": { query: "重庆东站", city: "重庆" },
  Wulong: { query: "武隆", city: "重庆" },
  CKG: { query: "重庆江北国际机场", city: "重庆" },
  XIY: { query: "西安咸阳国际机场", city: "西安" },
  SVO: { query: "谢列梅捷沃国际机场", city: "莫斯科" },
  Shanghai: { query: "上海", city: "上海" },
};

const AMAP_CITY_PILLS = {
  shanghai: { query: "上海", city: "上海" },
  shangrao: { query: "上饶", city: "上饶" },
  fenghuang: { query: "凤凰古城", city: "湘西" },
  furong: { query: "芙蓉镇", city: "湘西" },
  wulingyuan: { query: "武陵源", city: "张家界" },
  zhangjiajie: { query: "张家界", city: "张家界" },
  chongqing: { query: "重庆", city: "重庆" },
  wulong: { query: "武隆", city: "重庆" },
};

function amapUrl(query, city) {
  const params = new URLSearchParams({ keyword: query });
  if (city) params.set("city", city);
  return `https://uri.amap.com/search?${params.toString()}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function wrapPlaceLink(name, place) {
  const a = document.createElement("a");
  a.className = "amap-link";
  a.href = amapUrl(place.query, place.city);
  a.target = "_blank";
  a.rel = "noopener";
  a.title = `Amap: ${place.query}`;
  a.textContent = name;
  return a;
}

function collectMatches(text, names) {
  const matches = [];

  names.forEach((name) => {
    const place = AMAP_PLACES[name];
    const re = new RegExp(escapeRegex(name), "g");
    let match;

    while ((match = re.exec(text)) !== null) {
      matches.push({
        index: match.index,
        length: name.length,
        name,
        place,
      });
    }
  });

  matches.sort((a, b) => a.index - b.index || b.length - a.length);

  const filtered = [];
  let end = 0;

  matches.forEach((item) => {
    if (item.index < end) return;
    filtered.push(item);
    end = item.index + item.length;
  });

  return filtered;
}

function linkCityPills() {
  const plan = document.getElementById("plan");
  if (!plan) return;

  plan.querySelectorAll(".city-pill").forEach((pill) => {
    if (pill.closest("a")) return;

    const placeClass = [...pill.classList].find((c) => c !== "city-pill");
    const place = placeClass ? AMAP_CITY_PILLS[placeClass] : null;
    if (!place) return;

    const link = document.createElement("a");
    link.href = amapUrl(place.query, place.city);
    link.target = "_blank";
    link.rel = "noopener";
    link.title = `Amap: ${place.query}`;
    link.className = pill.className;
    link.textContent = pill.textContent.trim();
    pill.replaceWith(link);
  });
}

function linkPlanPlaces() {
  const plan = document.getElementById("plan");
  if (!plan) return;

  const names = Object.keys(AMAP_PLACES)
    .filter((name) => !AMAP_SKIP.has(name))
    .sort((a, b) => b.length - a.length);

  const walker = document.createTreeWalker(plan, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest("a, script, style, .plan-time, .city-pill")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    const text = node.textContent;
    if (!text.trim()) return;

    const matches = collectMatches(text, names);
    if (!matches.length) return;

    const fragment = document.createDocumentFragment();
    let cursor = 0;

    matches.forEach((match) => {
      if (match.index > cursor) {
        fragment.appendChild(
          document.createTextNode(text.slice(cursor, match.index))
        );
      }
      fragment.appendChild(wrapPlaceLink(match.name, match.place));
      cursor = match.index + match.length;
    });

    if (cursor < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(cursor)));
    }

    node.replaceWith(fragment);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  linkCityPills();
  linkPlanPlaces();
});
window.linkPlanPlaces = linkPlanPlaces;
window.linkCityPills = linkCityPills;
