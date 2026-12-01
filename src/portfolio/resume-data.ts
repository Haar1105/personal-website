type Evidence = { title: string; organization: string; date: string; points: readonly string[] };
type Track = {
  label: string;
  target: string;
  summary: string;
  metrics: readonly { value: string; detail: string }[];
  evidence: readonly Evidence[];
  skills: readonly { title: string; detail: string }[];
};

export const candidate = {
  name: '张诗瑶',
  education: [
    { school: '天津大学', program: '新闻与传播 · 硕士在读', date: '2026.09 至今' },
    { school: '湖南大学', program: '电子商务 · 本科', date: '2021.09–2025.06' },
  ],
};

const internship = { organization: '东方甄选', title: '社群运营实习生', date: '2026.09–2026.11' };
const youthLeague = { organization: '湖南大学工商管理学院', title: '团委副书记', date: '2023.10–2024.10' };
const publicity = { organization: '湖南大学工商管理学院', title: '宣传部部长', date: '2022.10–2023.10' };
const innovation = { organization: '大学生创新创业大赛', title: '项目负责人', date: '2023.05–2024.12' };

export const resumeTracks = {
  operations: {
    label: '运营',
    target: '社群运营 · 内容运营',
    summary: '在东方甄选参与社群日常运营与会员日推广，跟踪用户互动并据此调整运营安排。曾负责校园公众号运营和宣传团队协作。',
    metrics: [
      { value: '18 场', detail: '参与的促销活动' },
      { value: '400 余篇', detail: '两年累计审核推文' },
      { value: '+35%', detail: '校园公众号平均阅读量' },
    ],
    evidence: [
      { ...internship, points: [
        '参与 6 场会员日和 12 场周促，撰写朋友圈及社群推广文案，通过企业微信发布并解答用户咨询。',
        '跟踪新增入群、退群率、消息活跃度与活动参与量。按时段和话题复盘互动表现，为不同活跃度的社群调整次日内容与触达安排。',
        '把易错操作整理成个人 SOP，并将数据上传教程改写成分步截图指南。',
      ] },
      { ...youthLeague, points: [
        '统筹公众号选题与内容审核，建立三级审稿流程并拓展视频号。两年累计审核推文 400 余篇，运营期间公众号粉丝突破 1 万、平均阅读量提升 35%。',
        '带领 25 人宣传团队，统一图文与短视频制作标准、组织培训，团队内容产出效率提升 50%。',
      ] },
    ],
    skills: [
      { title: '社群与活动', detail: '企业微信、用户触达、社群维护、活动执行' },
      { title: '内容运营', detail: '选题、文案、内容审核、秀米排版、剪映' },
      { title: '数据复盘', detail: 'Excel、社群指标跟踪、基础可视化' },
    ],
  },
  marketing: {
    label: '市场',
    target: '市场推广 · 活动策划',
    summary: '参与会员日和周期促销的推广执行，能够提炼商品卖点、撰写渠道文案，也有校园活动宣传、视觉物料制作与现场统筹经验。',
    metrics: [
      { value: '6 场', detail: '参与的会员日推广' },
      { value: '4,000 余次', detail: '校园活动宣传曝光' },
      { value: '超 85%', detail: '毕业生到场参与率' },
    ],
    evidence: [
      { ...internship, points: [
        '参与 18 场促销。围绕会员日拉新和老用户参与目标，提炼每场 3 款热销商品的卖点，编写朋友圈和社群推广文案。',
      ] },
      { ...publicity, points: [
        '用 Photoshop、Canva 制作活动主视觉、节目单和展板，统一线上宣传与现场物料风格。策划推文与短视频，联动班级转发，累计曝光 4,000 余次。',
      ] },
      { ...youthLeague, points: [
        '参与「风云学子」和毕业典礼的策划执行，负责嘉宾、场地与百名志愿者的分工协调。经多轮彩排排查流程风险，毕业生到场参与率超过 85%。',
      ] },
    ],
    skills: [
      { title: '营销推广', detail: '商品卖点提炼、渠道文案、宣传物料策划' },
      { title: '活动执行', detail: '活动策划、嘉宾与场地对接、彩排、现场调度' },
      { title: '内容与视觉', detail: 'Photoshop、Canva、Premiere、剪映' },
    ],
  },
  product: {
    label: '产品',
    target: '产品助理 · 用户研究',
    summary: '主导过消费者问卷调研与用户画像分析，用偏好数据为产品定位提供依据。在社群实习中记录用户原始反馈，并与产品、运营和售后同事协同处理。',
    metrics: [
      { value: '300 余份', detail: '有效消费者问卷' },
      { value: '3 轮', detail: '项目申报答辩' },
      { value: '国家级', detail: '创新创业项目立项' },
    ],
    evidence: [
      { ...innovation, points: [
        '设计并回收长沙大学城消费者有效问卷 300 余份，用 SPSS 清洗数据并进行描述性分析。提炼价格、包装规格与购买渠道偏好，为产品定位和推广方案提供依据。',
        '主导商业模式搭建与用户画像分析，统筹 5 人团队完成项目申报和 3 轮答辩，项目获国家级立项。',
      ] },
      { ...internship, points: [
        '通过后台消息和社区巡检跟进反馈。将商品上架时间、功效等原始提问同步给产品经理核实，再向用户答复。遇到售后异议时明确诉求并协调同事跟进。',
        '整理易错操作与个人 SOP，把数据上传视频教程改写为分步截图指南，按指南可在 10 分钟内完成一次上传。',
      ] },
    ],
    skills: [
      { title: '用户研究', detail: '问卷设计、用户画像、消费者偏好分析' },
      { title: '数据分析', detail: 'Excel、SPSS、数据清洗、描述性分析' },
      { title: '需求与协作', detail: '用户反馈整理、跨团队沟通、流程文档' },
    ],
  },
} satisfies Record<string, Track>;

export type ResumeDirection = keyof typeof resumeTracks;
