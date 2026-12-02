export type Project = {
  id: string;
  chapter: 'experience' | 'campus' | 'about';
  emblem?: { file: string; alt: string };
  gallery?: boolean;
  title: string;
  summary: string;
  period: string;
  role: string;
  overview: string;
  metrics: { value: string; label: string }[];
  sections: { title: string; body: string }[];
};

// All descriptions and figures are drawn from the supplied résumé.
export const projects: Project[] = [
  {
    id: 'innovation-research', chapter: 'experience', title: 'Research & Innovation',
    summary: '大学生创新创业大赛——国家级项目',
    period: 'May 2023 — Dec 2024', role: '项目负责人 · 大学生创新创业大赛',
    overview: '围绕消费者需求开展调研，将数据分析结果转化为商业模式、产品定位与推广方案。作为项目负责人，统筹五人团队完成申报材料和多轮答辩，项目最终获国家级立项。',
    metrics: [{ value: '300+', label: '有效问卷' }, { value: '5', label: '团队成员' }, { value: '3', label: '答辩轮次' }],
    sections: [
      { title: 'Audience Research', body: '面向长沙大学城消费者设计并回收 300 余份有效问卷，关注价格、包装规格和购买渠道等因素，收集用户偏好，为后续定位提供依据。' },
      { title: 'Analysis & Positioning', body: '使用 SPSS 完成数据清洗和描述性分析，提炼消费者偏好，主导商业模式搭建与用户画像分析，并将调研结论用于产品定位及推广方案。' },
      { title: 'Team & Delivery', body: '统筹五人团队推进申报和三轮答辩，独立完成答辩演示文稿、宣传推文等全套材料。项目获国家级立项。' },
    ],
  },
  {
    id: 'campus-content', chapter: 'campus', title: 'Campus Leadership',
    summary: '团委副书记：统筹内容增长、宣传团队与校园活动。',
    period: 'Oct 2023 — Oct 2024', role: '团委副书记 · 湖南大学工商管理学院',
    overview: '负责学院新媒体选题策划与内容审核，带领宣传团队制定制作标准、开展技能培训，并参与大型校园活动的策划和现场执行。此前曾任宣传部部长，连续两年负责学院学生会公众号运营。',
    metrics: [{ value: '25', label: '宣传团队成员' }, { value: '+50%', label: '团队内容产出效率提升' }, { value: '>85%', label: '毕业生到场参与率' }],
    sections: [
      { title: 'Content & Growth', body: '统筹选题策划与内容审核，建立三级审稿制度，并拓展视频号渠道。连续两年运营学院学生会公众号，累计审核推文 400 余篇；运营期间粉丝突破一万，平均阅读量提升 35%。这些数据为两年运营经历的累计成果。' },
      { title: 'Team Development', body: '带领 25 人宣传团队，统一图文与短视频制作标准，组织内容制作技能培训，团队内容产出效率提升 50%。' },
      { title: 'Event Planning & Delivery', body: '参与“风云学子”、毕业典礼等活动的整体策划，统筹场地布置、嘉宾对接及百名志愿者分工。组织多轮彩排排查流程风险，负责典礼当天的现场调度与应急处理，毕业生到场参与率超过 85%。' },
    ],
  },
  {
    id: 'campus-publicity', chapter: 'campus', title: 'Campus Publicity',
    summary: '宣传部部长：负责公众号运营、视觉设计与活动宣传。',
    period: 'Oct 2022 — Oct 2023', role: '宣传部部长 · 湖南大学工商管理学院',
    overview: '负责学院学生会公众号的日常运营和校园活动视觉设计，将文案、图文与短视频内容用于活动推广，同时承担志愿者分工和活动现场协调。',
    metrics: [{ value: '4,000+', label: '活动宣传累计曝光' }, { value: '100', label: '统筹志愿者' }],
    sections: [
      { title: 'Daily Publishing', body: '负责学院学生会公众号的日常文案撰写、稿件润色、图文排版及发布前校对。' },
      { title: 'Visual Design & Promotion', body: '使用 Photoshop、Canva 等软件完成活动主视觉海报、节目单、入场券及现场展板设计，统一线上宣传与现场物料的视觉风格。策划系列推文与短视频，联动各班级转发，活动宣传累计曝光 4,000 余次。' },
      { title: 'On-site Coordination', body: '统筹百名志愿者的现场分工，明确签到、摄影及应急小组职责，通过多轮彩排排查环节衔接风险。活动当天按议程协调各组人员就位，跟进现场进度并及时处置突发情况，保障各环节有序衔接。' },
    ],
  },
  {
    id: 'east-buy-community', chapter: 'experience', title: 'Community at East Buy',
    summary: '东方甄选——社群运营',
    period: 'Sep 2026 — Nov 2026', role: '社群运营实习生 · 东方甄选',
    overview: '围绕会员日拉新和老用户参与目标，支持促销内容制作、社群维护与用户咨询。通过互动数据复盘和跨团队反馈协调，跟进日常运营中的具体问题。',
    metrics: [{ value: '18', label: '参与促销活动' }, { value: '6', label: '会员日活动' }, { value: '12', label: '周促活动' }],
    sections: [
      { title: 'Campaign Execution', body: '累计参与六场会员日和十二场周促。每场提炼三款热销商品的卖点，撰写朋友圈推广及社群群发文案，通过企业微信发布，并在活动期间解答用户咨询。' },
      { title: 'Community & Insights', body: '参与数百个用户社群的日常维护，跟踪新增入群人数、退群率、消息活跃度和活动参与量。复盘不同时段与话题的互动表现，据此调整次日安排：在低活跃社群发起互动话题，在高活跃社群推送活动福利。' },
      { title: 'Feedback & Collaboration', body: '通过后台消息提醒和社区巡检跟进用户反馈。针对上架时间、商品功效等咨询，将原始提问同步给产品经理核实后回复；遇到售后异议，先明确诉求，再协调售后或运营同事跟进。' },
      { title: 'Workflow Improvement', body: '将反复请教的事项和易错步骤整理成个人操作流程，便于独立核对、减少重复询问与失误。将组内数据上传视频教程改写为分步截图指南，按指南可在十分钟内完成一次上传。' },
    ],
  },
  {
    id: 'tianjin-university', chapter: 'about', title: 'Tianjin University',
    emblem: { file: 'emblems/tianjin.svg', alt: '天津大学校徽' },
    summary: '新闻与传播硕士研究生，关注媒介、内容与数据表达。',
    period: 'Sep 2026 — Present', role: '硕士研究生 · 天津大学 · 新闻与传播',
    overview: '2026 年 9 月起，就读于天津大学新闻与传播专业硕士研究生。学习内容涵盖媒介经营、视听内容制作、数据新闻、新媒体编程与人工智能伦理。',
    metrics: [],
    sections: [
      { title: 'Media & Content', body: '主修课程包括媒介经营与管理、视听传播与内容制作。' },
      { title: 'Data & Technology', body: '主修课程包括数据新闻与可视化表达、新媒体编程基础、人工智能伦理。' },
    ],
  },
  {
    id: 'hunan-university', chapter: 'about', title: 'Hunan University',
    emblem: { file: 'emblems/hunan.png', alt: '湖南大学校徽' },
    summary: '电子商务本科，学习营销、消费者行为与企业管理。',
    period: 'Sep 2021 — Jun 2025', role: '本科 · 湖南大学 · 电子商务',
    overview: '2021 年 9 月至 2025 年 6 月，就读于湖南大学电子商务专业。本科学习覆盖营销、消费者行为、企业信息管理与相关技术应用。',
    metrics: [],
    sections: [
      { title: 'Marketing & Consumers', body: '主修课程包括大数据营销、消费者行为学、客户关系管理。' },
      { title: 'Business & Technology', body: '主修课程包括区块链技术与应用、ERP 管理与应用。' },
      { title: 'Campus Practice', body: '本科期间先后担任工商管理学院宣传部部长、团委副书记，并作为项目负责人参与大学生创新创业大赛。校园任职详情见 Campus 页面，项目详情见 Experience 页面。' },
    ],
  },
  {
    id: 'professional-skills', chapter: 'about', title: 'Skills & Toolkit',
    summary: '活动执行、视觉文案、数据分析与英语能力。',
    period: 'Professional Skills', role: '专业技能 · 工具与方法',
    overview: '能力覆盖活动策划执行、视觉与文案制作、办公与数据分析，以及英语四级水平。',
    metrics: [],
    sections: [
      { title: 'Events & Collaboration', body: '活动全案策划、现场控场、志愿者统筹、嘉宾与场地对接、跨部门协作。' },
      { title: 'Visuals & Copywriting', body: 'Photoshop、Premiere、剪映、秀米；推文排版、海报设计、文案策划。校园视觉设计工作中也使用 Canva。' },
      { title: 'Office & Data', body: 'Excel、SPSS、问卷分析、数据清洗、基础可视化。' },
      { title: 'Language', body: '英语四级。' },
    ],
  },
  {
    id: 'life-personality', chapter: 'about', title: 'Life & Personality', gallery: true,
    summary: '电竞、音乐、徒步，以及我的日常。',
    period: 'Beyond the Portfolio', role: '电竞 · 音乐 · 徒步',
    overview: '工作与学习之外，我的兴趣是电竞、音乐和徒步。这里记录我的兴趣与生活片段。',
    metrics: [{ value: 'INFP', label: '我的 MBTI' }],
    sections: [
      { title: 'Esports', body: '无畏契约生涯最高铂金三；永劫无间历史最高修罗 4900+。' },
      { title: 'Music', body: '音乐，也是日常的一部分。' },
      { title: 'Hiking', body: '我的户外爱好：徒步。' },
      { title: 'Personality', body: '我的 MBTI 是 INFP。' },
    ],
  },
];
