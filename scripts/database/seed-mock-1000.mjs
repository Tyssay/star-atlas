import { Client } from "pg";

const SUPPLIER_COUNT = 1000;
const RANDOM_SEED = 20261231;
const TARGET_DATABASE = "star_atlas_prod";

const categories = [
  {
    code: "RAW",
    name: "原材料",
    industries: ["金属材料", "特种钢材", "铝材", "铜材", "不锈钢", "塑料原料", "橡胶原料", "玻璃材料"],
    scope: "金属材料、特种钢材、铝材、铜材、塑料及橡胶原料的销售与技术服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "PKG",
    name: "包装材料",
    industries: ["包装材料", "纸制品包装", "塑料包装", "标签印刷", "缓冲材料", "木制包装"],
    scope: "包装材料、纸制品、塑料包装、标签及缓冲材料的研发、生产与销售。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "ELC",
    name: "电子元器件",
    industries: ["电子元器件", "连接器", "传感器", "电路板", "线缆组件", "电源模块"],
    scope: "电子元器件、连接器、传感器、电路板及电源模块的研发、生产与销售。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "MACH",
    name: "机械加工",
    industries: ["精密机械", "模具制造", "钣金加工", "数控加工", "铸造件", "自动化设备"],
    scope: "精密机械、模具、钣金件、数控加工件及自动化设备的研发、生产与销售。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "LOG",
    name: "物流运输",
    industries: ["物流运输", "仓储服务", "冷链物流", "货运代理", "城市配送", "供应链管理"],
    scope: "道路货物运输、仓储服务、货运代理、城市配送及供应链管理服务。",
    primaryCerts: ["roadTransport"]
  },
  {
    code: "IT",
    name: "信息技术",
    industries: ["软件开发", "云计算服务", "系统集成", "网络安全", "数据服务", "物联网技术"],
    scope: "软件开发、信息系统集成、数据处理、网络安全及信息技术咨询服务。",
    primaryCerts: ["iso27001"]
  },
  {
    code: "OFF",
    name: "办公用品",
    industries: ["办公用品", "办公家具", "打印耗材", "文具用品", "档案用品", "办公设备"],
    scope: "办公用品、办公家具、打印耗材、文具及办公设备的销售与售后服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "CHEM",
    name: "化工辅料",
    industries: ["工业涂料", "胶粘剂", "工业润滑剂", "清洗剂", "溶剂", "水处理剂"],
    scope: "工业涂料、胶粘剂、润滑剂、清洗剂及水处理剂的研发、生产与销售。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "FOOD",
    name: "食品原料",
    industries: ["食品原料", "食品添加剂", "调味品", "粮油制品", "饮料原料", "烘焙原料"],
    scope: "食品原料、食品添加剂、调味品、粮油制品及饮料原料的生产与销售。",
    primaryCerts: ["foodProduction"]
  },
  {
    code: "TEXT",
    name: "纺织服装",
    industries: ["纺织面料", "服装加工", "工作服", "家纺用品", "无纺布", "服装辅料"],
    scope: "纺织面料、服装、工作服、家纺用品及服装辅料的生产与销售。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "TEST",
    name: "检测认证",
    industries: ["检测服务", "计量校准", "认证服务", "环境检测", "食品检测", "材料检测"],
    scope: "检验检测、计量校准、体系认证、环境检测及材料检测服务。",
    primaryCerts: ["cma"]
  },
  {
    code: "MAINT",
    name: "设备维修",
    industries: ["设备维修", "电气维修", "暖通维保", "自动化维保", "叉车维修", "工业设备保养"],
    scope: "通用设备、电气设备、暖通设备及自动化设备的维修与维护保养。",
    primaryCerts: ["safetyProduction"]
  },
  {
    code: "AUTO",
    name: "汽车零部件",
    industries: ["汽车零部件", "汽车电子", "底盘件", "车身附件", "汽车用品", "制动系统"],
    scope: "汽车零部件、汽车电子、底盘件、车身附件及制动系统的研发、生产与销售。",
    primaryCerts: ["iatf16949"]
  },
  {
    code: "MED",
    name: "医疗器械",
    industries: ["医疗器械", "医用耗材", "康复设备", "诊断试剂", "口腔材料", "医用包装"],
    scope: "医疗器械、医用耗材、康复设备、诊断试剂及医用包装的销售与服务。",
    primaryCerts: ["medicalDevice"]
  },
  {
    code: "BUILD",
    name: "建材五金",
    industries: ["建筑材料", "五金工具", "装饰材料", "管材阀门", "电气材料", "防水材料"],
    scope: "建筑材料、五金工具、装饰材料、管材阀门及防水材料的销售与技术服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "AGRI",
    name: "农产品",
    industries: ["农产品", "生鲜配送", "粮油作物", "果蔬种植", "畜禽产品", "水产供应"],
    scope: "农产品种植、收购、加工、生鲜配送及粮油果蔬供应。",
    primaryCerts: ["foodBusiness"]
  },
  {
    code: "ENV",
    name: "环保服务",
    industries: ["环保工程", "固废处理", "污水处理", "环境咨询", "废气治理", "环保监测"],
    scope: "环保工程、污水治理、废气治理、固废处理及环境咨询服务。",
    primaryCerts: ["envService"]
  },
  {
    code: "SAFE",
    name: "安防劳保",
    industries: ["安防设备", "劳保用品", "消防器材", "监控系统", "安全防护", "职业健康用品"],
    scope: "安防设备、劳保用品、消防器材、监控系统及职业健康防护用品的销售与服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "MEDIA",
    name: "广告传媒",
    industries: ["广告设计", "品牌策划", "视频制作", "会展服务", "数字营销", "印刷制作"],
    scope: "广告设计、品牌策划、视频制作、会展服务及数字营销服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "HR",
    name: "人力资源",
    industries: ["人力资源服务", "劳务派遣", "招聘服务", "培训服务", "薪酬外包", "灵活用工"],
    scope: "人力资源服务、招聘服务、培训服务、薪酬外包及灵活用工服务。",
    primaryCerts: ["hrService"]
  },
  {
    code: "ENERGY",
    name: "新能源",
    industries: ["新能源设备", "光伏组件", "储能系统", "充电设备", "风电配件", "节能服务"],
    scope: "新能源设备、光伏组件、储能系统、充电设备及节能技术服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "LAB",
    name: "实验室耗材",
    industries: ["实验室耗材", "实验试剂", "仪器仪表", "玻璃器皿", "分析设备", "实验室家具"],
    scope: "实验室耗材、实验试剂、仪器仪表、玻璃器皿及分析设备的销售与服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "CONS",
    name: "工程服务",
    industries: ["建筑装饰", "机电安装", "消防工程", "暖通工程", "厂房维修", "钢结构工程"],
    scope: "建筑装饰、机电安装、消防工程、暖通工程及厂房维修服务。",
    primaryCerts: ["construction"]
  },
  {
    code: "PROF",
    name: "专业服务",
    industries: ["财税咨询", "法律咨询", "管理咨询", "审计服务", "翻译服务", "知识产权服务"],
    scope: "财税咨询、法律咨询、管理咨询、审计、翻译及知识产权服务。",
    primaryCerts: ["iso9001"]
  },
  {
    code: "TRAVEL",
    name: "商旅服务",
    industries: ["差旅管理", "酒店预订", "机票代理", "会务服务", "团建服务", "商务接待"],
    scope: "差旅管理、酒店预订、机票代理、会务及团建服务。",
    primaryCerts: ["travelAgency"]
  },
  {
    code: "CATER",
    name: "餐饮服务",
    industries: ["食堂承包", "团餐配送", "餐饮管理", "咖啡茶歇", "食材配送", "餐饮设备"],
    scope: "食堂承包、团餐配送、餐饮管理及食材配送服务。",
    primaryCerts: ["foodBusiness"]
  }
];

const qualificationCatalog = {
  iso9001: {
    name: "ISO 9001质量管理体系认证",
    prefix: "ISO9001",
    issuer: "中国质量认证中心",
    validYears: 3
  },
  iso14001: {
    name: "ISO 14001环境管理体系认证",
    prefix: "ISO14001",
    issuer: "方圆标志认证集团有限公司",
    validYears: 3
  },
  iso45001: {
    name: "ISO 45001职业健康安全管理体系认证",
    prefix: "ISO45001",
    issuer: "中鉴认证有限责任公司",
    validYears: 3
  },
  iso27001: {
    name: "ISO/IEC 27001信息安全管理体系认证",
    prefix: "ISO27001",
    issuer: "中国网络安全审查认证和市场监管大数据中心",
    validYears: 3
  },
  iso13485: {
    name: "ISO 13485医疗器械质量管理体系认证",
    prefix: "ISO13485",
    issuer: "北京国医械华光认证有限公司",
    validYears: 3
  },
  iso22000: {
    name: "ISO 22000食品安全管理体系认证",
    prefix: "ISO22000",
    issuer: "中国质量认证中心",
    validYears: 3
  },
  iso17025: {
    name: "ISO/IEC 17025实验室认可证书",
    prefix: "ISO17025",
    issuer: "中国合格评定国家认可委员会",
    validYears: 6
  },
  iatf16949: {
    name: "IATF 16949汽车质量管理体系认证",
    prefix: "IATF16949",
    issuer: "中国质量认证中心",
    validYears: 3
  },
  highTech: {
    name: "高新技术企业证书",
    prefix: "GX",
    issuer: "省科学技术厅",
    validYears: 3
  },
  ipms: {
    name: "知识产权管理体系认证",
    prefix: "IPMS",
    issuer: "中知（北京）认证有限公司",
    validYears: 3
  },
  businessLicense: {
    name: "营业执照",
    prefix: "BL",
    issuer: "市场监督管理局",
    validYears: null
  },
  foodProduction: {
    name: "食品生产许可证",
    prefix: "SC",
    issuer: "市场监督管理局",
    validYears: 5
  },
  foodBusiness: {
    name: "食品经营许可证",
    prefix: "JY",
    issuer: "市场监督管理局",
    validYears: 5
  },
  roadTransport: {
    name: "道路运输经营许可证",
    prefix: "DL",
    issuer: "交通运输局",
    validYears: 4
  },
  cma: {
    name: "检验检测机构资质认定证书（CMA）",
    prefix: "CMA",
    issuer: "市场监督管理局",
    validYears: 6
  },
  medicalDevice: {
    name: "医疗器械经营许可证",
    prefix: "YLQX",
    issuer: "药品监督管理局",
    validYears: 5
  },
  hrService: {
    name: "人力资源服务许可证",
    prefix: "RLZY",
    issuer: "人力资源和社会保障局",
    validYears: 5
  },
  envService: {
    name: "环境污染治理服务能力评价证书",
    prefix: "HJZL",
    issuer: "环境保护产业协会",
    validYears: 3
  },
  construction: {
    name: "建筑业企业资质证书",
    prefix: "JZ",
    issuer: "住房和城乡建设局",
    validYears: 5
  },
  safetyProduction: {
    name: "安全生产许可证",
    prefix: "AQSC",
    issuer: "应急管理局",
    validYears: 3
  },
  travelAgency: {
    name: "旅行社业务经营许可证",
    prefix: "LXY",
    issuer: "文化和旅游局",
    validYears: 3
  }
};

const commonSecondaryCerts = ["iso14001", "iso45001", "highTech", "ipms", "businessLicense"];

const cities = [
  { province: "北京市", city: "北京市", regionCode: "110105", postalCode: "100000", districts: ["朝阳区", "海淀区", "丰台区", "通州区", "顺义区"] },
  { province: "上海市", city: "上海市", regionCode: "310115", postalCode: "200000", districts: ["浦东新区", "闵行区", "嘉定区", "松江区", "青浦区"] },
  { province: "广东省", city: "广州市", regionCode: "440106", postalCode: "510000", districts: ["天河区", "黄埔区", "番禺区", "白云区", "增城区"] },
  { province: "广东省", city: "深圳市", regionCode: "440305", postalCode: "518000", districts: ["南山区", "宝安区", "龙岗区", "龙华区", "光明区"] },
  { province: "广东省", city: "东莞市", regionCode: "441900", postalCode: "523000", districts: ["南城街道", "松山湖", "长安镇", "虎门镇", "常平镇"] },
  { province: "广东省", city: "佛山市", regionCode: "440604", postalCode: "528000", districts: ["禅城区", "南海区", "顺德区", "三水区", "高明区"] },
  { province: "江苏省", city: "苏州市", regionCode: "320506", postalCode: "215000", districts: ["工业园区", "吴中区", "相城区", "昆山市", "常熟市"] },
  { province: "江苏省", city: "南京市", regionCode: "320115", postalCode: "210000", districts: ["江宁区", "栖霞区", "浦口区", "雨花台区", "六合区"] },
  { province: "江苏省", city: "无锡市", regionCode: "320214", postalCode: "214000", districts: ["新吴区", "滨湖区", "惠山区", "锡山区", "江阴市"] },
  { province: "浙江省", city: "杭州市", regionCode: "330108", postalCode: "310000", districts: ["滨江区", "余杭区", "萧山区", "钱塘区", "西湖区"] },
  { province: "浙江省", city: "宁波市", regionCode: "330212", postalCode: "315000", districts: ["鄞州区", "北仑区", "镇海区", "江北区", "慈溪市"] },
  { province: "浙江省", city: "温州市", regionCode: "330303", postalCode: "325000", districts: ["龙湾区", "瓯海区", "鹿城区", "乐清市", "瑞安市"] },
  { province: "山东省", city: "青岛市", regionCode: "370212", postalCode: "266000", districts: ["崂山区", "黄岛区", "城阳区", "即墨区", "胶州市"] },
  { province: "山东省", city: "济南市", regionCode: "370112", postalCode: "250000", districts: ["历城区", "历下区", "槐荫区", "章丘区", "莱芜区"] },
  { province: "天津市", city: "天津市", regionCode: "120116", postalCode: "300000", districts: ["滨海新区", "西青区", "北辰区", "东丽区", "武清区"] },
  { province: "重庆市", city: "重庆市", regionCode: "500112", postalCode: "400000", districts: ["渝北区", "九龙坡区", "江北区", "沙坪坝区", "巴南区"] },
  { province: "四川省", city: "成都市", regionCode: "510109", postalCode: "610000", districts: ["高新区", "武侯区", "双流区", "龙泉驿区", "新都区"] },
  { province: "湖北省", city: "武汉市", regionCode: "420111", postalCode: "430000", districts: ["东湖高新区", "江汉区", "汉阳区", "东西湖区", "蔡甸区"] },
  { province: "湖南省", city: "长沙市", regionCode: "430104", postalCode: "410000", districts: ["岳麓区", "雨花区", "长沙县", "望城区", "浏阳市"] },
  { province: "河南省", city: "郑州市", regionCode: "410107", postalCode: "450000", districts: ["郑东新区", "金水区", "经开区", "高新区", "航空港区"] },
  { province: "安徽省", city: "合肥市", regionCode: "340171", postalCode: "230000", districts: ["高新区", "经开区", "包河区", "蜀山区", "肥西县"] },
  { province: "福建省", city: "厦门市", regionCode: "350206", postalCode: "361000", districts: ["湖里区", "思明区", "集美区", "海沧区", "同安区"] },
  { province: "福建省", city: "福州市", regionCode: "350104", postalCode: "350000", districts: ["仓山区", "鼓楼区", "晋安区", "马尾区", "长乐区"] },
  { province: "陕西省", city: "西安市", regionCode: "610113", postalCode: "710000", districts: ["雁塔区", "高新区", "经开区", "未央区", "长安区"] },
  { province: "辽宁省", city: "沈阳市", regionCode: "210112", postalCode: "110000", districts: ["浑南区", "铁西区", "和平区", "沈北新区", "于洪区"] },
  { province: "辽宁省", city: "大连市", regionCode: "210211", postalCode: "116000", districts: ["甘井子区", "金普新区", "高新园区", "中山区", "旅顺口区"] },
  { province: "吉林省", city: "长春市", regionCode: "220104", postalCode: "130000", districts: ["朝阳区", "高新区", "经开区", "汽开区", "净月区"] },
  { province: "黑龙江省", city: "哈尔滨市", regionCode: "230109", postalCode: "150000", districts: ["松北区", "道里区", "南岗区", "平房区", "香坊区"] },
  { province: "河北省", city: "石家庄市", regionCode: "130102", postalCode: "050000", districts: ["长安区", "裕华区", "高新区", "正定县", "藁城区"] },
  { province: "云南省", city: "昆明市", regionCode: "530114", postalCode: "650000", districts: ["呈贡区", "官渡区", "五华区", "安宁市", "嵩明县"] }
];

const brands = [
  ["华辰", "huachen"], ["中科", "zhongke"], ["恒瑞", "hengrui"], ["嘉诚", "jiacheng"],
  ["瑞丰", "ruifeng"], ["鑫源", "xinyuan"], ["宏达", "hongda"], ["远航", "yuanhang"],
  ["启明", "qiming"], ["博远", "boyuan"], ["联创", "lianchuang"], ["盛达", "shengda"],
  ["德信", "dexin"], ["安泰", "antai"], ["海纳", "haina"], ["锦程", "jincheng"],
  ["立信", "lixin"], ["汇通", "huitong"], ["科锐", "kerui"], ["新元", "xinyuan"],
  ["鼎盛", "dingsheng"], ["泰和", "taihe"], ["永兴", "yongxing"], ["金桥", "jinqiao"],
  ["天成", "tiancheng"], ["润泽", "runze"], ["翔宇", "xiangyu"], ["正阳", "zhengyang"],
  ["昌隆", "changlong"], ["瑞泰", "ruitai"], ["中恒", "zhongheng"], ["华信", "huaxin"]
].map(([name, pinyin]) => ({ name, pinyin }));

const personNames = [
  "张伟", "王芳", "李娜", "刘洋", "陈静", "杨磊", "赵敏", "黄涛", "周婷", "吴强",
  "徐杰", "孙丽", "马超", "朱琳", "胡军", "郭燕", "何平", "高翔", "林峰", "罗静",
  "郑凯", "梁雪", "谢宇", "宋佳", "唐浩", "许宁", "韩梅", "冯斌", "邓华", "曹颖"
];

const ownerNames = ["张敏", "李伟", "王静", "陈磊", "赵婷", "周洋", "刘娜", "孙浩", "吴琪", "郑洁", "胡楠", "何琳"];
const companyTypes = [
  "有限责任公司",
  "有限责任公司（自然人投资或控股）",
  "股份有限公司",
  "有限责任公司（外商投资、非独资）",
  "个人独资企业"
];
const capitalValues = [100, 200, 300, 500, 800, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 20000, 50000];
const sources = ["主动开发", "客户推荐", "供应商推荐", "展会", "招标", "采购推荐", "老供应商推荐", "行业名录"];
const roads = ["星海路", "启明路", "科苑路", "创新大道", "江南大道", "长江路", "经十路", "天府大道", "光谷大道", "金开大道", "环岛干道", "金山大道", "商务外环", "发展大道", "兴业路", "科技路", "工业大道", "滨河路"];
const contactTitles = ["销售经理", "商务经理", "客户经理", "市场经理", "质量经理", "技术经理", "采购经理"];
const contactDepartments = ["销售部", "市场部", "商务部", "质量部", "技术部", "客户服务部"];
const mobilePrefixes = ["138", "139", "136", "137", "135", "158", "159", "186", "187", "188", "189", "177", "176", "199"];
const notesPool = [
  "年度评审资料齐全，建议保持合作。",
  "已核对营业执照及开户资料。",
  "重点合作供应商，按季度跟踪绩效。",
  "新引入供应商，处于合作观察期。",
  "历史交付记录良好，建议持续合作。",
  "建议关注近期交付波动。",
  "资质文件已归档，待年度复审。"
];
const statusReasons = {
  suspended: ["质量整改中", "交付延期整改中", "资质复审中", "价格复核中"],
  inactive: ["合作终止", "业务调整", "长期未合作", "合同到期未续签"],
  blacklisted: ["重大质量事故", "合规审查未通过", "严重交付违约", "提供虚假资质材料"]
};

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const random = createRandom(RANDOM_SEED);

function pick(values) {
  return values[Math.floor(random() * values.length)];
}

function weightedChoice(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let cursor = random() * total;
  for (const item of items) {
    cursor -= item.weight;
    if (cursor <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function randomInt(min, max) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addYears(date, years) {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
}

function randomDate(start, end) {
  return new Date(start.getTime() + random() * (end.getTime() - start.getTime()));
}

function dateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function mobilePhone(prefix, serial) {
  return `${prefix}${String(10000000 + serial).padStart(8, "0").slice(-8)}`;
}

function qualificationTypeFor(category, index) {
  const catalogKey = category.primaryCerts[index % category.primaryCerts.length];
  return qualificationCatalog[catalogKey];
}

function buildQualification(cert, index, qualificationType, scope, issuedAt, createdAt, sequence) {
  const verificationStatus = weightedChoice([
    { value: "verified", weight: 78 },
    { value: "pending", weight: 17 },
    { value: "rejected", weight: 5 }
  ]);
  const expiresAt = cert.validYears ? addYears(issuedAt, cert.validYears) : null;
  return {
    qualificationType,
    name: cert.name,
    certificateNo: `${cert.prefix}-${issuedAt.getUTCFullYear()}-${String(index + 1).padStart(5, "0")}-${sequence}`,
    issuer: cert.issuer,
    issuedAt: dateOnly(issuedAt),
    expiresAt: expiresAt ? dateOnly(expiresAt) : null,
    scope,
    verificationStatus,
    notes: "系统 Mock 资质数据，仅用于演示与测试。",
    createdAt: createdAt.toISOString(),
    updatedAt: createdAt.toISOString()
  };
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("缺少 DATABASE_URL");

  const databaseName = new URL(databaseUrl).pathname.replace(/^\//, "");
  if (databaseName !== TARGET_DATABASE) {
    throw new Error(`拒绝写入 ${databaseName}，本脚本只允许写入 ${TARGET_DATABASE}`);
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    const existing = await client.query("SELECT count(*)::int AS count FROM suppliers");
    if (existing.rows[0].count > 0) {
      throw new Error("suppliers 表已有数据，为避免覆盖现有数据已停止导入");
    }

    const adminResult = await client.query(
      "SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1"
    );
    if (adminResult.rowCount === 0) {
      throw new Error("未找到管理员账号，无法生成供应商评级数据");
    }
    const adminId = adminResult.rows[0].id;

    await client.query("BEGIN");

    for (const [index, category] of categories.entries()) {
      await client.query(
        `INSERT INTO supplier_categories (code, name, sort_order, is_active)
         VALUES ($1, $2, $3, TRUE)
         ON CONFLICT (code) DO NOTHING`,
        [category.code, category.name, index + 1]
      );
    }

    const categoryRows = await client.query("SELECT id, code FROM supplier_categories");
    const categoryIds = new Map(categoryRows.rows.map((row) => [row.code, row.id]));
    const usedNames = new Set();
    const now = new Date();
    const earliestEstablished = new Date("2000-01-01T00:00:00.000Z");
    const latestEstablished = new Date("2024-12-31T00:00:00.000Z");
    const earliestOnboarding = new Date("2018-01-01T00:00:00.000Z");
    const onboardingEnd = addDays(now, -30);

    for (let index = 0; index < SUPPLIER_COUNT; index += 1) {
      const category = categories[index % categories.length];
      const industry = pick(category.industries);
      const city = pick(cities);
      let brand = pick(brands);
      let companyName = `${city.city}${brand.name}${industry}有限公司`;
      let attempts = 0;
      while (usedNames.has(companyName) && attempts < 100) {
        brand = pick(brands);
        companyName = `${city.city}${brand.name}${industry}有限公司`;
        attempts += 1;
      }
      if (usedNames.has(companyName)) {
        companyName = `${city.city}${brand.name}${industry}有限公司（${String(index + 1).padStart(4, "0")}）`;
      }
      usedNames.add(companyName);

      const shortName = `${brand.name}${industry}`;
      const supplierCode = `SUP-${String(100001 + index)}`;
      const creditCode = `91${city.regionCode}MA${String(10000000 + index).padStart(8, "0")}`;
      const establishedDate = randomDate(earliestEstablished, latestEstablished);
      const onboardingStart = new Date(
        Math.max(earliestOnboarding.getTime(), addYears(establishedDate, 1).getTime())
      );
      const onboardingDate = randomDate(onboardingStart, onboardingEnd);
      const createdAt = addDays(onboardingDate, randomInt(1, 7));
      const updatedAt = randomDate(createdAt, addDays(now, -1));
      const status = weightedChoice([
        { value: "active", weight: 82 },
        { value: "suspended", weight: 6 },
        { value: "inactive", weight: 9 },
        { value: "blacklisted", weight: 3 }
      ]);
      let currentRating = 0;
      if (status === "active") {
        currentRating = weightedChoice([
          { value: 0, weight: 10 },
          { value: 5, weight: 25 },
          { value: 4, weight: 35 },
          { value: 3, weight: 20 },
          { value: 2, weight: 7 },
          { value: 1, weight: 3 }
        ]);
      } else if (status === "suspended") {
        currentRating = weightedChoice([
          { value: 0, weight: 15 },
          { value: 3, weight: 25 },
          { value: 2, weight: 45 },
          { value: 1, weight: 15 }
        ]);
      }
      const lastRatedAt = currentRating > 0 ? randomDate(onboardingDate, updatedAt) : null;
      const riskLevel = status === "blacklisted"
        ? "high"
        : status === "suspended"
          ? weightedChoice([{ value: "medium", weight: 75 }, { value: "high", weight: 20 }, { value: "low", weight: 5 }])
          : status === "inactive"
            ? weightedChoice([{ value: "low", weight: 65 }, { value: "medium", weight: 35 }])
            : weightedChoice([{ value: "low", weight: 75 }, { value: "medium", weight: 22 }, { value: "high", weight: 3 }]);
      const statusReason = status === "active" ? null : pick(statusReasons[status]);
      const district = pick(city.districts);
      const road = pick(roads);
      const streetNumber = randomInt(1, 399);
      const detail = `${road}${streetNumber}号`;
      const fullAddress = city.province === city.city
        ? `${city.province}${district}${detail}`
        : `${city.province}${city.city}${district}${detail}`;
      const website = `https://www.${brand.pinyin}-${category.code.toLowerCase()}-${city.regionCode}.example`;
      const registeredCapital = weightedChoice([
        { value: 100, weight: 6 }, { value: 200, weight: 8 }, { value: 300, weight: 8 },
        { value: 500, weight: 12 }, { value: 800, weight: 8 }, { value: 1000, weight: 14 },
        { value: 1500, weight: 7 }, { value: 2000, weight: 12 }, { value: 3000, weight: 8 },
        { value: 5000, weight: 6 }, { value: 8000, weight: 4 }, { value: 10000, weight: 4 },
        { value: 20000, weight: 2 }, { value: 50000, weight: 1 }
      ]);

      const supplierResult = await client.query(
        `INSERT INTO suppliers (
          supplier_code, name, short_name, credit_code, country, province, city, address, website,
          company_type, legal_representative, registered_capital, established_date, business_scope,
          status, status_reason, risk_level, current_rating, last_rated_at, owner_name, source,
          onboarding_date, notes, version, created_by, updated_by, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, '中国', $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
          $18, $19, $20, $21, $22, 1, $23, $23, $24, $25
        ) RETURNING id`,
        [
          supplierCode, companyName, shortName, creditCode, city.province, city.city, fullAddress, website,
          pick(companyTypes), pick(personNames), registeredCapital, dateOnly(establishedDate), category.scope,
          status, statusReason, riskLevel, currentRating, lastRatedAt ? dateOnly(lastRatedAt) : null,
          pick(ownerNames), pick(sources), dateOnly(onboardingDate), pick(notesPool), adminId,
          createdAt.toISOString(), updatedAt.toISOString()
        ]
      );
      const supplierId = supplierResult.rows[0].id;

      await client.query(
        `INSERT INTO supplier_category_rel (supplier_id, category_id, is_primary, created_at)
         VALUES ($1, $2, TRUE, $3)`,
        [supplierId, categoryIds.get(category.code), createdAt.toISOString()]
      );

      if (random() < 0.28) {
        const secondaryCategory = pick(categories.filter((item) => item.code !== category.code));
        await client.query(
          `INSERT INTO supplier_category_rel (supplier_id, category_id, is_primary, created_at)
           VALUES ($1, $2, FALSE, $3)
           ON CONFLICT DO NOTHING`,
          [supplierId, categoryIds.get(secondaryCategory.code), createdAt.toISOString()]
        );
      }

      const contactName = pick(personNames);
      await client.query(
        `INSERT INTO supplier_contacts (
          supplier_id, name, title, department, phone, email, wechat, is_primary, is_active,
          notes, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, TRUE, '主要联系人', $8, $9)`,
        [
          supplierId,
          contactName,
          pick(contactTitles),
          pick(contactDepartments),
          mobilePhone(pick(mobilePrefixes), index),
          `contact${String(index + 1).padStart(4, "0")}@supplier${String(index + 1).padStart(4, "0")}.example`,
          `wx_${brand.pinyin}_${String(index + 1).padStart(4, "0")}`,
          createdAt.toISOString(),
          createdAt.toISOString()
        ]
      );

      if (random() < 0.3) {
        await client.query(
          `INSERT INTO supplier_contacts (
            supplier_id, name, title, department, phone, email, wechat, is_primary, is_active,
            notes, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, TRUE, '备用联系人', $8, $9)`,
          [
            supplierId,
            pick(personNames),
            pick(["销售专员", "商务专员", "客户经理", "技术支持"]),
            pick(contactDepartments),
            mobilePhone(pick(mobilePrefixes), 10000 + index),
            `sales${String(index + 1).padStart(4, "0")}@supplier${String(index + 1).padStart(4, "0")}.example`,
            `wx_${brand.pinyin}_sales_${String(index + 1).padStart(4, "0")}`,
            createdAt.toISOString(),
            createdAt.toISOString()
          ]
        );
      }

      const primaryAddressType = weightedChoice([
        { value: "registered", weight: 45 },
        { value: "office", weight: 45 },
        { value: "factory", weight: 10 }
      ]);
      await client.query(
        `INSERT INTO supplier_addresses (
          supplier_id, address_type, country, province, city, district, detail, postal_code,
          is_default, created_at, updated_at
        ) VALUES ($1, $2, '中国', $3, $4, $5, $6, $7, TRUE, $8, $9)`,
        [
          supplierId,
          primaryAddressType,
          city.province,
          city.city,
          district,
          detail,
          city.postalCode,
          createdAt.toISOString(),
          createdAt.toISOString()
        ]
      );

      if (random() < 0.22) {
        const secondaryAddressType = category.code === "LOG" ? "warehouse" : "factory";
        const secondaryDistrict = pick(city.districts);
        const secondaryDetail = `${pick(roads)}${randomInt(1, 399)}号`;
        await client.query(
          `INSERT INTO supplier_addresses (
            supplier_id, address_type, country, province, city, district, detail, postal_code,
            is_default, created_at, updated_at
          ) VALUES ($1, $2, '中国', $3, $4, $5, $6, $7, FALSE, $8, $9)`,
          [
            supplierId,
            secondaryAddressType,
            city.province,
            city.city,
            secondaryDistrict,
            secondaryDetail,
            city.postalCode,
            createdAt.toISOString(),
            createdAt.toISOString()
          ]
        );
      }

      const primaryCert = qualificationTypeFor(category, index);
      const primaryIssuedAt = randomDate(new Date("2022-01-01T00:00:00.000Z"), new Date("2025-12-31T00:00:00.000Z"));
      const primaryQualification = buildQualification(
        primaryCert,
        index,
        "primary",
        `${industry}相关业务`,
        primaryIssuedAt,
        createdAt,
        "P"
      );
      await client.query(
        `INSERT INTO supplier_qualifications (
          supplier_id, qualification_type, name, certificate_no, issuer, issued_at, expires_at,
          scope, verification_status, notes, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          supplierId,
          primaryQualification.qualificationType,
          primaryQualification.name,
          primaryQualification.certificateNo,
          primaryQualification.issuer,
          primaryQualification.issuedAt,
          primaryQualification.expiresAt,
          primaryQualification.scope,
          primaryQualification.verificationStatus,
          primaryQualification.notes,
          primaryQualification.createdAt,
          primaryQualification.updatedAt
        ]
      );

      const secondaryCount = random() < 0.5 ? 1 : random() < 0.2 ? 2 : 0;
      for (let secondaryIndex = 0; secondaryIndex < secondaryCount; secondaryIndex += 1) {
        const secondaryCertKey = pick(commonSecondaryCerts);
        const secondaryCert = qualificationCatalog[secondaryCertKey];
        const secondaryIssuedAt = randomDate(new Date("2021-01-01T00:00:00.000Z"), new Date("2025-12-31T00:00:00.000Z"));
        const secondaryQualification = buildQualification(
          secondaryCert,
          index,
          "secondary",
          `${industry}相关业务`,
          secondaryIssuedAt,
          createdAt,
          `S${secondaryIndex + 1}`
        );
        await client.query(
          `INSERT INTO supplier_qualifications (
            supplier_id, qualification_type, name, certificate_no, issuer, issued_at, expires_at,
            scope, verification_status, notes, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            supplierId,
            secondaryQualification.qualificationType,
            secondaryQualification.name,
            secondaryQualification.certificateNo,
            secondaryQualification.issuer,
            secondaryQualification.issuedAt,
            secondaryQualification.expiresAt,
            secondaryQualification.scope,
            secondaryQualification.verificationStatus,
            secondaryQualification.notes,
            secondaryQualification.createdAt,
            secondaryQualification.updatedAt
          ]
        );
      }

      if (currentRating > 0 && lastRatedAt) {
        const comment = currentRating === 5
          ? "综合表现优秀，交付与质量稳定。"
          : currentRating === 4
            ? "整体表现良好，交付及时，质量稳定。"
            : currentRating === 3
              ? "基本满足要求，个别事项需持续改进。"
              : currentRating === 2
                ? "交付或质量存在波动，需重点跟进。"
                : "履约表现较差，建议限制合作。";
        await client.query(
          `INSERT INTO supplier_ratings (
            supplier_id, rating, comment, rated_by, rated_at, created_at
          ) VALUES ($1, $2, $3, $4, $5, $5)`,
          [supplierId, currentRating, comment, adminId, lastRatedAt.toISOString()]
        );
      }
    }

    await client.query("COMMIT");

    const summary = await client.query(`
      SELECT
        (SELECT count(*)::int FROM supplier_categories) AS categories,
        (SELECT count(*)::int FROM suppliers) AS suppliers,
        (SELECT count(*)::int FROM supplier_category_rel) AS category_relations,
        (SELECT count(*)::int FROM supplier_contacts) AS contacts,
        (SELECT count(*)::int FROM supplier_addresses) AS addresses,
        (SELECT count(*)::int FROM supplier_qualifications) AS qualifications,
        (SELECT count(*)::int FROM supplier_ratings) AS ratings
    `);
    console.log(JSON.stringify(summary.rows[0], null, 2));
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
