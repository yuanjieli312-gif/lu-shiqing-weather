/**
 * 《陆诗晴，今天不催你放晴》— 集中式浪漫配置文件
 * ---------------------------------------------------------
 * 灵魂主角：穿着黄色小雨衣（胸口绣红心与 LSQ）的奶油粉色小猪「哼哼」
 * 你可以在这里随时修改：
 * - 女朋友姓名 / 昵称 / 男朋友署名 / 角色名 / 恋爱纪念日
 * - 情侣合照（留空时自动使用原创绘本插画，绝不会出现空白图片或失效链接）
 * - 第一幕至第七幕、星空彩蛋、隐藏情书、具体道歉原因与改善行动
 * - 8 张兑换券清单与 32 条盲盒内容
 */

export interface CouponItem {
  id: string;
  number: string;
  title: string;
  description: string;
  validity: string;
  accent: string;
  badge: string;
  iconKey: 'milktea' | 'hug' | 'massage' | 'food' | 'date' | 'listen' | 'story' | 'ssr';
  isSSR?: boolean;
}

export interface GachaItem {
  id: number;
  rarity: 'common' | 'rare' | 'legendary';
  category: '情话' | '小礼物' | '互动彩蛋';
  text: string;
  reaction?: 'blush' | 'hug' | 'joy' | 'flower';
}

export const LOVE_CONFIG = {
  // ===== 1. 基础信息 =====
  siteTitle: '陆诗晴，今天不催你放晴',
  girlfriendName: '陆诗晴',
  girlfriendShortName: '诗晴',
  girlfriendPetName: '陆诗晴小朋友',
  mascotName: '哼哼',
  boyfriendSignature: '那个偶尔很笨，但真的很喜欢你的男朋友',
  anniversaryDate: '2024-05-20',
  stationTitleZh: '陆诗晴专属气象台',
  stationTitleEn: 'LU SHIQING WEATHER STATION',
  caseNumber: 'LSQ-520-1314',

  // ===== 2. 情侣合照配置（可选） =====
  // 如需展示你们的合照，把照片放入 public/assets/photos/ 后填入相对路径，如 './assets/photos/us.jpg'
  // 留空字符串时，页面会自动优雅地展示原创手绘插画，绝不会出现裂图或空白框
  couplePhotos: {
    coverPhoto: '',
    letterPhoto: '',
    endingPhoto: '',
  },

  // ===== 3. 回访问候（第二次及以后打开网站触发） =====
  returningGreeting: {
    line1: '你回来啦，陆诗晴小朋友。',
    line2: '今天也有在好好想你哦。',
  },

  // ===== 4. 第一幕：加载预警 & 气象台首页 =====
  act1: {
    loadingLines: [
      '正在连接陆诗晴专属气象卫星……',
      '正在检测女朋友的情绪状态……',
      '检测到一团非常可爱的乌云……',
      '正在寻找惹她生气的罪魁祸首……',
      '找到了。',
      '是我。',
    ],
    headline: '糟糕，我的小太阳生气了。',
    subheadlineLine1: '据本台最新消息，陆诗晴女士所在区域',
    subheadlineLine2: '出现了局部强降雨及可爱型雷暴天气。',
    weatherReport: [
      { label: '当前天气', value: '气鼓鼓', highlight: 'rain' as const },
      { label: '可爱程度', value: '1000000%', highlight: 'pink' as const },
      { label: '男朋友求生欲', value: '已突破监测上限', highlight: 'warm' as const },
      { label: '主要致灾原因', value: '某位不太聪明的男朋友', highlight: 'default' as const },
      { label: '想念程度', value: '持续上升', highlight: 'lavender' as const },
      { label: '爱你的概率', value: '100%', highlight: 'love' as const },
    ],
    culpritButtonText: '查看肇事者',
    culpritSignText: '对不起，是我干的。',
    culpritWhisper: '（小声哼唧）可以轻轻骂我两句，但别气坏自己好不好……',
  },

  // ===== 5. 第二幕：男朋友特别审判庭 =====
  act2: {
    title: '陆诗晴女士，您有一份案件待审理。',
    defendant: '你的笨蛋男朋友（小猪哼哼）',
    charges: [
      { no: '01', text: '惹全世界最可爱的女孩子不开心' },
      { no: '02', text: '未能及时发现女朋友的小情绪' },
      { no: '03', text: '明明很喜欢她，却偶尔笨得离谱' },
      { no: '04', text: '在她生气的时候依然觉得她可爱' },
      { no: '05', text: '想她想得有点过分' },
    ],
    statementLine1: '“法官大人，我承认我有罪。”',
    statementLine2: '“但是第四条和第五条，我可能还会再犯。”',
    nextButtonText: '看看他的认错态度',
  },

  // ===== 6. 第三幕：女朋友专属解气中心 =====
  act3: {
    title: '还在生气的话，就在这里下一场雨吧。',
    subtitle: '点击下方天气技能，或者直接戳戳、拖动头顶的大乌云',
    skillBubbles: [
      '收到！我正在认真反省！',
      '报告老婆大人，雨伞阵亡了！',
      '我知道错啦呜呜呜。',
      '这个力度刚刚好，我还能扛！',
      '等等，我的帽子飞走了！',
      '可以申请中场休息三秒钟吗？',
      '虽然在下雨，但是我还是想抱抱你。',
      '没关系，我再去买一把伞。',
    ],
    easterEggTriggerClicks: 6,
    easterEggLine1: '不过，你可不能淋雨。',
    easterEggLine2: '我会心疼的。',
  },

  // ===== 7. 第四幕：写给陆诗晴的信（方便随时补充你们真实的道歉细节） =====
  letter: {
    salutation: '亲爱的陆诗晴小朋友：',
    // ★ 随时在这里补充真实发生的事情与你的具体改善行动；留空则保持下面完整原稿 ★
    specificApologyReason: '',
    concreteImprovementPlan: '',
    paragraphs: [
      '见字如面。',
      '其实做这个网站之前，\n我想了很久，到底应该怎么哄你开心。',
      '想过给你发很多很多消息，\n想过讲几个不好笑的笑话，\n也想过直接跑到你面前抱抱你。',
      '可是后来我觉得，\n我应该先认真地跟你说一句。',
      '对不起。',
      '我知道，你会生气，一定有你的原因。',
      '有些时候，我可能太笨了，\n没能及时理解你的感受，\n也可能在不经意间，\n让一个我很舍不得她难过的人，\n因为我而难过了。',
      '这件事，是我应该好好反省的。',
      '我希望以后和我在一起的时候，\n你可以放心地表达自己的情绪。',
      '你可以开心，可以撒娇，\n可以偶尔耍耍小脾气，\n也可以在不开心的时候，\n直接告诉我你不开心了。',
      '你不用每天都做一个懂事的小朋友。',
      '我也会学着更认真地听你说话，\n多站在你的角度想一想，\n把答应你的事情一点一点做好。',
      '虽然你的名字里有一个晴字，\n但我从来都没有要求你每天都是晴天。',
      '晴天的时候，我想陪你晒太阳。\n下雨的时候，我想给你撑伞。\n刮风的时候，我想把你抱紧一点。',
      '如果今天的你还没有消气，\n那也没有关系。',
      '你可以慢慢来。',
      '我会认真听你说，\n也会给你需要的时间和空间。',
      '最后还有一件很重要的事情。',
      '陆诗晴，',
      '遇见你这件事，\n是我觉得自己运气特别好的一件事。',
      '所以我想好好珍惜你。',
      '以前是，现在是，\n以后也想一直是。',
    ],
    signOff: '—— 来自那个偶尔很笨，\n但真的很喜欢你的男朋友',
  },

  // ===== 8. 第五幕：8 张陆诗晴永久特别权益兑换券 =====
  act5: {
    title: '经男朋友发展与改革委员会研究决定',
    subtitle: '现授予陆诗晴女士以下永久特别权益。',
  },
  coupons: [
    {
      id: 'milk-tea',
      number: 'NO. 01',
      title: '奶茶自由券',
      description: '凭此券可以召唤男朋友购买一杯喜欢的奶茶。',
      validity: '直到你不想喝为止',
      accent: '#FFE49B',
      badge: '甜蜜特供',
      iconKey: 'milktea',
    },
    {
      id: 'hug',
      number: 'NO. 02',
      title: '无条件抱抱券',
      description: '可以兑换一个超长、超温暖的拥抱。',
      validity: '你想抱抱的时候',
      accent: '#FFB8C6',
      badge: '温暖直达',
      iconKey: 'hug',
    },
    {
      id: 'massage',
      number: 'NO. 03',
      title: '专属按摩券',
      description: '可享受男朋友提供的肩颈按摩服务。附赠贴心陪聊。',
      validity: '随时生效',
      accent: '#D8CCFF',
      badge: '放松特权',
      iconKey: 'massage',
    },
    {
      id: 'food',
      number: 'NO. 04',
      title: '美食召唤券',
      description: '想吃什么由你决定，负责安排的人是我。',
      validity: '永久有效',
      accent: '#FFE49B',
      badge: '美味承包',
      iconKey: 'food',
    },
    {
      id: 'date',
      number: 'NO. 05',
      title: '专属约会券',
      description: '由男朋友负责策划一次完整的约会。你只需要负责打扮得漂漂亮亮，或者舒服地出门。',
      validity: '随叫随到',
      accent: '#B8DFFF',
      badge: '浪漫策划',
      iconKey: 'date',
    },
    {
      id: 'listen',
      number: 'NO. 06',
      title: '认真听你说话券',
      description: '不打断、不敷衍、不急着讲道理。先听你把话说完。',
      validity: '终身有效',
      accent: '#FFB8C6',
      badge: '专属倾听',
      iconKey: 'listen',
    },
    {
      id: 'story',
      number: 'NO. 07',
      title: '睡前故事券',
      description: '可以指定男朋友讲一个睡前故事，讲不好可以要求重讲。',
      validity: '每个夜晚',
      accent: '#D8CCFF',
      badge: '晚安伴侣',
      iconKey: 'story',
    },
    {
      id: 'ssr-wish',
      number: 'NO. 08 · SSR',
      title: '隐藏SSR级愿望券',
      description: '可以向男朋友提出一个特别的小愿望。我会在能力范围内认真实现它。',
      validity: '宇宙唯一 · 绝不反悔',
      accent: '#FFE49B',
      badge: 'SSR 稀有',
      iconKey: 'ssr',
      isSSR: true,
    },
  ] as CouponItem[],

  // ===== 9. 第六幕：恋爱专属盲盒机（32 条精选不重复内容 + 第 5 抽必出传说彩蛋） =====
  act6: {
    title: '给今天有点不开心的小朋友，准备了一点甜。',
    legendaryGuaranteeAt: 5,
    legendaryLines: [
      '恭喜陆诗晴小朋友。',
      '获得了本人的长期偏爱。',
      '该奖励无需抽取，其实一直都是你的。',
    ],
    gachaPool: [
      { id: 1, rarity: 'rare', category: '情话', text: '世界上有那么多人，我偏偏最喜欢陆诗晴。', reaction: 'blush' },
      { id: 2, rarity: 'common', category: '情话', text: '你知道我的天气软件为什么坏了吗？\n因为它每天都显示想你。', reaction: 'joy' },
      { id: 3, rarity: 'rare', category: '小礼物', text: '恭喜获得男朋友亲手剥水果一次。', reaction: 'joy' },
      { id: 4, rarity: 'rare', category: '小礼物', text: '恭喜获得一个长达60秒的拥抱。', reaction: 'hug' },
      { id: 5, rarity: 'common', category: '情话', text: '今天的烦恼可以先寄存在我这里。', reaction: 'hug' },
      { id: 6, rarity: 'rare', category: '情话', text: '有时候真的很想把你缩小，\n放进口袋里，带你去所有好玩的地方。', reaction: 'blush' },
      { id: 7, rarity: 'common', category: '情话', text: '如果可爱可以发电，你已经够全国用一年了。', reaction: 'joy' },
      { id: 8, rarity: 'rare', category: '互动彩蛋', text: '恭喜你抽中了一个有点笨，但是很爱你的男朋友。', reaction: 'blush' },
      { id: 9, rarity: 'common', category: '情话', text: '别人问我喜欢什么天气，\n我偷偷在心里写的是：陆诗晴。', reaction: 'blush' },
      { id: 10, rarity: 'common', category: '小礼物', text: '恭喜解锁“随时拎包专员”服务一次，走多远都不喊累。', reaction: 'joy' },
      { id: 11, rarity: 'common', category: '情话', text: '你皱眉头的样子像一朵软绵绵的小乌云，\n但我还是忍不住想捏一下。', reaction: 'blush' },
      { id: 12, rarity: 'rare', category: '小礼物', text: '恭喜获得深夜外卖/夜宵秒速响应特权一次！', reaction: 'joy' },
      { id: 13, rarity: 'common', category: '互动彩蛋', text: '小猪哼哼向你发射了一记笨拙但满分的贴贴！', reaction: 'hug' },
      { id: 14, rarity: 'common', category: '情话', text: '和你待在一起，哪怕什么都不做只是发呆，\n也觉得时间过得太快了。', reaction: 'blush' },
      { id: 15, rarity: 'rare', category: '小礼物', text: '恭喜获得“拍照拍到你满意为止”无怨言专职摄影师半日。', reaction: 'joy' },
      { id: 16, rarity: 'common', category: '情话', text: '地球绕着太阳转，而我的小雷达每天都在绕着陆诗晴转。', reaction: 'joy' },
      { id: 17, rarity: 'common', category: '小礼物', text: '恭喜获得暖手宝人形恒温版一只，冬天夏天随时待命。', reaction: 'hug' },
      { id: 18, rarity: 'rare', category: '情话', text: '其实我记性不算太好，但关于你喜欢吃什么、讨厌什么，\n脑子里专门给你留了 VIP 硬盘。', reaction: 'blush' },
      { id: 19, rarity: 'common', category: '互动彩蛋', text: '哼哼表演了一个原地转圈并抖动一只小耳朵，只为博你笑一下。', reaction: 'joy' },
      { id: 20, rarity: 'common', category: '情话', text: '委屈的时候不要自己憋着，来我这里，\n我的肩膀永远给你留着头等舱。', reaction: 'hug' },
      { id: 21, rarity: 'rare', category: '小礼物', text: '恭喜抽到“今日甜品基金”，想吃的小蛋糕立刻安排！', reaction: 'joy' },
      { id: 22, rarity: 'common', category: '情话', text: '你不用变得完美，因为现在的陆诗晴，\n就已经是我心里最好的小朋友了。', reaction: 'blush' },
      { id: 23, rarity: 'common', category: '互动彩蛋', text: '小猪悄悄往你口袋里塞了一颗隐形草莓味小奶糖。', reaction: 'flower' },
      { id: 24, rarity: 'rare', category: '情话', text: '如果有一天我又犯笨了，\n你可以捏着我的耳朵提醒我：快点哄陆诗晴！', reaction: 'blush' },
      { id: 25, rarity: 'common', category: '小礼物', text: '恭喜获得“电影选片绝对否决权”，下次看片全听你的。', reaction: 'joy' },
      { id: 26, rarity: 'common', category: '情话', text: '手机每次亮起来，我都最期待屏幕上跳出你的名字。', reaction: 'blush' },
      { id: 27, rarity: 'rare', category: '小礼物', text: '恭喜获得“散步牵手不松开”傍晚吹风限定券一张。', reaction: 'hug' },
      { id: 28, rarity: 'common', category: '情话', text: '我不是什么很厉害的超级英雄，\n但我立志做最擅长把陆诗晴哄笑的笨蛋。', reaction: 'joy' },
      { id: 29, rarity: 'common', category: '互动彩蛋', text: '叮咚！收到来自哼哼胸口那颗 LSQ 小红心的一条心跳播报。', reaction: 'blush' },
      { id: 30, rarity: 'rare', category: '情话', text: '所有没说出口的“我很在意你”，\n都藏在我笨手笨脚靠近你的每一步里。', reaction: 'flower' },
      { id: 31, rarity: 'common', category: '小礼物', text: '恭喜获得“无条件吹头发服务”一次，保证温柔不扯痛。', reaction: 'hug' },
      { id: 32, rarity: 'rare', category: '情话', text: '谢谢你允许我这样一个不太聪明的人，\n站在离你最近的位置。', reaction: 'flower' },
    ] as GachaItem[],
  },

  // ===== 10. 第七幕：今天的天气由你决定 =====
  act7: {
    titleLine1: '那么，陆诗晴小朋友。',
    titleLine2: '你现在的天气怎么样啦？',
    endings: {
      sunny: {
        label: '已经放晴啦',
        lines: ['好耶！！！', '我的小太阳回来啦！', '今日最佳天气，陆诗晴的笑脸。'],
      },
      partly: {
        label: '有一点点消气了',
        lines: ['那我可以先开心一点点吗？', '剩下的部分，我会继续努力的。'],
      },
      rainy: {
        label: '还在生气呢',
        lines: ['好，那就再下一会儿雨吧。', '你想说的时候，我会认真听。', '今天不着急放晴。'],
      },
      quiet: {
        label: '想自己安静一会儿',
        lines: ['好，那我先不打扰你啦。', '记得照顾好自己。', '等你想找我的时候，再来找我就好。'],
      },
    },
  },

  // ===== 11. 最终彩蛋：写给陆诗晴的星空 =====
  starfield: {
    lines: [
      '陆诗晴。',
      '我偷偷查了一下未来的天气预报。',
      '明天，想你。\n后天，喜欢你。\n大后天，还是很喜欢你。',
      '至于更远的以后……',
      '我希望每一天的天气预报里，\n都有你。',
    ],
    finalGoodnight: '晚安，我最喜欢的小朋友。',
    footerLine1: 'Made with love, especially for 陆诗晴.',
    footerLine2: '宇宙唯一版本 · 永不下架',
  },

  // ===== 12. 小猪「哼哼」专属互动 & 全站隐藏彩蛋文案 =====
  easterEggs: {
    pigNosePhrases: [
      '哼唧！',
      '我错啦！',
      '鼻子要被你按扁啦！',
      '我没顶嘴，是鼻子自己哼的。',
      '报告诗晴大人，我正在认真反省！',
    ],
    pigPokeFiveTimesLine: '你可以欺负我，但是不可以不开心哦。',
    pigEarLine: '这里是接收陆诗晴消息的专属天线。',
    pigLongPressHugLine: '申请抱抱，等待陆诗晴女士批准中……',
    pigBodyTapPhrases: [
      '唔……轻轻戳，哼哼耳朵要红啦',
      '乖乖内八站好给你捏一下脸蛋',
      '被陆诗晴碰到了，小卷尾巴晃起来啦',
      '胸口绣着 LSQ，我是你的专属小猪哦',
    ],
    pigIdlePhrases: [
      '她是不是还在生气呀……',
      '让我想想，还有什么办法能哄她开心。',
      '偷偷看一眼我的小太阳。',
    ],
    qingFlowerToast: '哼哼偷偷送陆诗晴一朵雨后小花，愿你心里慢慢放晴',
    cloudPopPhrases: [
      '乌云被你戳成爱心啦',
      '糟糕情绪 -1，甜度 +1',
      '这朵乌云说它投降了',
      '把小委屈变成一颗粉色小心心',
    ],
    summonPigPhrases: [
      '哼哼举蹄报告：需要我现在瞬移过来抱抱你吗？',
      '报告陆诗晴女士！小猪今日想念额度已严重超标。',
      '就算天天下雨，哼哼也会一直举着透明小伞守在你身边。',
      '今天的天气预报说：宜吃甜食，宜被哼哼宠着。',
      '嘘，胸口绣着 LSQ 呢，你是我最偏心的那个人。',
      '如果有什么不开心的，全都丢进我的黄色雨衣口袋里吧。',
      '小猪偷偷举起短猪蹄：现在可以申请牵一下手吗？',
      '别忘了喝点温水，哼哼在云朵下面一直陪着你呢。',
    ],
    totalHiddenHearts: 5,
    hiddenHeartFoundNames: [
      '藏在雨天观测手账旁的小心心',
      '法庭案卷旁悄悄冒头的小心心',
      '解气中心云边藏着的小心心',
      '雨夜暖黄台灯下的小心心',
      '复古扭蛋机玻璃后的小心心',
    ],
  },

  // ===== 13. 隐藏情书（集齐 5 颗隐藏爱心后解锁） =====
  secretLetter: {
    title: '给细心的陆诗晴 · 额外偷偷藏起来的一封信',
    body: [
      '哇，五颗偷偷藏起来的小爱心，居然全都被你找到啦。',
      '我就知道，我的陆诗晴小朋友观察力最敏锐，连我藏在角落里的小心思都能一一发现。',
      '其实这五颗爱心，藏着五件我想一直认真做下去的小事：',
      '记住你每一次随口提过的喜欢、在你疲惫时第一时间接住你、每次吵架都先奔向你、陪你去很多吹风看海的地方，以及——每天都比昨天更喜欢你一点点。',
      '谢谢你愿意点开这些笨拙又认真的小机关，也谢谢你出现在我的世界里。',
    ],
    sign: '宇宙唯一版本 · 永不过期',
  },
};
