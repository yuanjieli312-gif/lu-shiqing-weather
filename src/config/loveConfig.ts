/**
 * 《陆诗晴，今天不催你放晴》v2.0 — 集中式浪漫配置文件
 * ---------------------------------------------------------
 * 灵魂主角：穿着天蓝色小雨衣（胸口绣红心与 LSQ）的奶油嫩黄小鸭子「嘎嘎」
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
  siteTitle: '鸭鸭的雨夜小窝 · 陆诗晴专属',
  girlfriendName: '陆诗晴',
  girlfriendShortName: '诗晴',
  girlfriendPetName: '陆诗晴小朋友',
  mascotName: '嘎嘎',
  boyfriendSignature: '那个偶尔很笨，但真的很喜欢你的男朋友',
  anniversaryDate: '2024-05-20',
  stationTitleZh: '陆诗晴专属气象台',
  stationTitleEn: 'LU SHIQING WEATHER STATION',
  caseNumber: 'LSQ-520-1314',

  // ===== 2. 情侣合照配置（可选） =====
  couplePhotos: {
    coverPhoto: '',
    letterPhoto: '',
    endingPhoto: '',
  },

  // ===== 3. 回访问候（第二次及以后打开网站触发） =====
  returningGreeting: {
    line1: '你回来啦，陆诗晴小朋友。',
    line2: '小鸭子嘎嘎今天也在踩着水洼好好想你哦。',
  },

  // ===== 4. 第一幕：加载预警 & 气象台首页 =====
  act1: {
    loadingLines: [
      '正在连接陆诗晴专属气象卫星……',
      '正在检测女朋友的情绪云层……',
      '检测到一团超可爱的气鼓鼓乌云……',
      '正在紧急排查惹她生气的罪魁祸首……',
      '找到了。',
      '是我。',
    ],
    headline: '糟糕，我的小太阳生气了。',
    subheadlineLine1: '据本台最新消息，陆诗晴女士所在区域',
    subheadlineLine2: '出现了局部强降雨及可爱型雷暴天气。',
    weatherReport: [
      { label: '当前天气', value: '气鼓鼓', highlight: 'rain' as const },
      { label: '可爱程度', value: '1000000%', highlight: 'pink' as const },
      { label: '小鸭求生欲', value: '已突破监测上限', highlight: 'warm' as const },
      { label: '主要致灾原因', value: '某只不太聪明的小鸭子', highlight: 'default' as const },
      { label: '想念程度', value: '持续上升中', highlight: 'lavender' as const },
      { label: '爱你的概率', value: '100%', highlight: 'love' as const },
    ],
    culpritButtonText: '查看肇事者',
    culpritSignText: '对不起，是我干的。',
    culpritWhisper: '（小声嘎嘎）可以轻轻训小鸭两句，但别气坏自己好不好……',
  },

  // ===== 5. 第二幕：男朋友特别审判庭 =====
  act2: {
    title: '陆诗晴女士，您有一份案件待审理。',
    defendant: '你的笨蛋男朋友（小鸭子嘎嘎）',
    charges: [
      { no: '01', text: '惹全世界最可爱的女孩子不开心' },
      { no: '02', text: '未能及时发现女朋友的小情绪' },
      { no: '03', text: '明明很喜欢她，却偶尔笨得离谱' },
      { no: '04', text: '在她生气的时候依然觉得她可爱' },
      { no: '05', text: '想她想得有点过分' },
    ],
    statementLine1: '“法官大人，小鸭承认我有罪。”',
    statementLine2: '“但是第四条和第五条，我可能还会再犯嘎。”',
    nextButtonText: '看看他的认错态度',
  },

  // ===== 6. 第三幕：女朋友专属解气中心 =====
  act3: {
    title: '还在生气的话，就在这里下一场雨吧。',
    subtitle: '戳爆天空飘过的委屈小乌云，或者直接释放天气技能吧！',
    skillBubbles: [
      '收到嘎！小鸭正在立正认真反省！',
      '报告诗晴大人，透明雨伞阵亡啦！',
      '我知道错啦嘎呜呜呜。',
      '这个力度刚刚好，小鸭还能扛！',
      '等等，我的小雨帽被风吹翻啦！',
      '小翅膀酸了，可以申请中场休息三秒吗？',
      '虽然在淋雨，但小鸭还是想抱抱你。',
      '没关系，湿漉漉的小鸭再去给你买新伞。',
    ],
    easterEggTriggerClicks: 6,
    easterEggLine1: '不过，你可不能淋雨。',
    easterEggLine2: '我会心疼的。',
  },

  // ===== 7. 第四幕：写给陆诗晴的信 =====
  letter: {
    salutation: '亲爱的陆诗晴小朋友：',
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
      { id: 13, rarity: 'common', category: '互动彩蛋', text: '小鸭子嘎嘎拍拍毛茸茸小翅膀，向你发射了一记满分贴贴！', reaction: 'hug' },
      { id: 14, rarity: 'common', category: '情话', text: '和你待在一起，哪怕什么都不做只是发呆，\n也觉得时间过得太快了。', reaction: 'blush' },
      { id: 15, rarity: 'rare', category: '小礼物', text: '恭喜获得“拍照拍到你满意为止”无怨言专职摄影师半日。', reaction: 'joy' },
      { id: 16, rarity: 'common', category: '情话', text: '地球绕着太阳转，而小鸭头顶的呆毛雷达每天都在绕着陆诗晴转。', reaction: 'joy' },
      { id: 17, rarity: 'common', category: '小礼物', text: '恭喜获得暖手宝人形恒温版一只，冬天夏天随时待命。', reaction: 'hug' },
      { id: 18, rarity: 'rare', category: '情话', text: '其实我记性不算太好，但关于你喜欢吃什么、讨厌什么，\n脑子里专门给你留了 VIP 硬盘。', reaction: 'blush' },
      { id: 19, rarity: 'common', category: '互动彩蛋', text: '嘎嘎表演了一个原地转圈并拍打小短翅膀，只为博你笑一下。', reaction: 'joy' },
      { id: 20, rarity: 'common', category: '情话', text: '委屈的时候不要自己憋着，来我这里，\n我的肩膀永远给你留着头等舱。', reaction: 'hug' },
      { id: 21, rarity: 'rare', category: '小礼物', text: '恭喜抽到“今日甜品基金”，想吃的小蛋糕立刻安排！', reaction: 'joy' },
      { id: 22, rarity: 'common', category: '情话', text: '你不用变得完美，因为现在的陆诗晴，\n就已经是我心里最好的小朋友了。', reaction: 'blush' },
      { id: 23, rarity: 'common', category: '互动彩蛋', text: '小鸭子悄悄往你口袋里塞了一颗隐形草莓味小奶糖。', reaction: 'flower' },
      { id: 24, rarity: 'rare', category: '情话', text: '如果有一天我又犯笨了，\n你可以捏着小鸭的扁嘴巴提醒我：快点哄陆诗晴！', reaction: 'blush' },
      { id: 25, rarity: 'common', category: '小礼物', text: '恭喜获得“电影选片绝对否决权”，下次看片全听你的。', reaction: 'joy' },
      { id: 26, rarity: 'common', category: '情话', text: '手机每次亮起来，我都最期待屏幕上跳出你的名字。', reaction: 'blush' },
      { id: 27, rarity: 'rare', category: '小礼物', text: '恭喜获得“散步牵手不松开”傍晚吹风限定券一张。', reaction: 'hug' },
      { id: 28, rarity: 'common', category: '情话', text: '我不是什么很厉害的超级英雄，\n但我立志做最擅长把陆诗晴哄笑的笨蛋。', reaction: 'joy' },
      { id: 29, rarity: 'common', category: '互动彩蛋', text: '叮咚！收到来自嘎嘎雨衣胸口那颗 LSQ 小红心的一条心跳播报。', reaction: 'blush' },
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

  // ===== 12. 小鸭子「嘎嘎」专属互动 & 全站隐藏彩蛋文案 =====
  easterEggs: {
    duckBillPhrases: [
      '嘎嘎！',
      '我错啦嘎！',
      '扁嘴要被你捏成小圆嘴啦！',
      '我没顶嘴，是鸭嘴自己嘎的！',
      '报告诗晴大人，小鸭正在立正反省！',
    ],
    duckPokeFiveTimesLine: '你可以欺负小鸭，但是不可以不开心哦。',
    duckTuftLine: '头顶这撮小呆毛是接收陆诗晴情绪的专属雷达！',
    duckLongPressHugLine: '申请抱抱，等待陆诗晴女士批准中……',
    duckBodyTapPhrases: [
      '唔……轻轻戳，嘎嘎羽毛都要炸开害羞啦',
      '乖乖踮起橘色小脚丫给你捏一下脸蛋',
      '被陆诗晴碰到了，身后小尾羽晃起来啦',
      '胸口绣着 LSQ，我是你的专属小鸭子哦',
    ],
    duckIdlePhrases: [
      '她是不是还在生气呀……嘎……',
      '让小鸭想想，还有什么办法能哄她开心。',
      '摇摇晃晃偷偷看一眼我的小太阳。',
    ],
    duckPuddlePhrases: [
      '啪嗒！小鸭踩出了一朵水花送给你！',
      '雨天小水洼里倒映着陆诗晴的笑脸呢～',
      '嘎嘎！穿好小雨靴陪你一起踩水坑！',
    ],
    qingFlowerToast: '嘎嘎偷偷送陆诗晴一朵雨后小雏菊，愿你心里慢慢放晴',
    cloudPopPhrases: [
      '委屈小乌云被你戳成爱心啦',
      '糟糕情绪 -1，甜度 +1',
      '这朵乌云说它投降了',
      '把小委屈变成一颗粉色小心心',
    ],
    summonDuckPhrases: [
      '嘎嘎举起小翅膀报告：需要我现在摇摇晃晃跑过来抱抱你吗？',
      '报告陆诗晴女士！小鸭子今日想念额度已严重超标。',
      '就算天天下雨，嘎嘎也会一直举着透明小伞守在你身边。',
      '今天的天气预报说：宜吃甜食，宜被小鸭嘎嘎宠着。',
      '嘘，天蓝色雨衣胸口绣着 LSQ 呢，你是我最偏心的那个人。',
      '如果有什么不开心的，全都丢进小鸭的雨衣口袋里吧。',
      '小鸭悄悄伸出软乎乎的小翅膀：现在可以申请牵一下手吗？',
      '别忘了喝点温水，嘎嘎在云朵下面一直陪着你呢。',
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

  // ===== 14. 《鸭鸭的雨夜小窝》双人共居互动配置 =====
  loft: {
    treats: [
      {
        id: 'milktea' as const,
        label: '芋泥波波奶茶',
        shortLabel: '奶茶',
        duckReaction: '哇！是诗晴最爱的三分糖加波波，嘎嘎替你先暖着～',
        defaultSlot: 0 as const,
      },
      {
        id: 'cake' as const,
        label: '草莓小蛋糕',
        shortLabel: '蛋糕',
        duckReaction: '软绵绵奶油配草莓，今天坏心情统统被甜走嘎！',
        defaultSlot: 1 as const,
      },
      {
        id: 'milk' as const,
        label: '睡前热牛奶',
        shortLabel: '热牛奶',
        duckReaction: '冒着热气的温牛奶放好啦，喝完要早点抱紧被子休息哦～',
        defaultSlot: 0 as const,
      },
      {
        id: 'flower' as const,
        label: '一束小雏菊',
        shortLabel: '雏菊',
        duckReaction: '送一束雨后刚摘的小雏菊摆在屋里，等我的小太阳慢慢放晴 ♥',
        defaultSlot: 2 as const,
      },
      {
        id: 'pillow' as const,
        label: '软绵绵抱枕',
        shortLabel: '抱枕',
        duckReaction: '地毯上多了一颗樱花粉抱枕，不开心时可以拿来砸小鸭嘎！',
        defaultSlot: 1 as const,
      },
      {
        id: 'candle' as const,
        label: '香薰晚安灯',
        shortLabel: '香薰',
        duckReaction: '点上柑橘雪松香薰啦，整个雨夜阁楼都香喷喷暖融融的～',
        defaultSlot: 2 as const,
      },
    ],
    accessories: [
      { id: 'none' as const, label: '原生呆毛', emoji: '🐣' },
      { id: 'daisy' as const, label: '小雏菊', emoji: '🌼' },
      { id: 'crown' as const, label: '小皇冠', emoji: '👑' },
      { id: 'ribbon' as const, label: '蝴蝶结', emoji: '🎀' },
      { id: 'bandaid' as const, label: '认错贴', emoji: '🩹' },
      { id: 'glasses' as const, label: '呆圆镜', emoji: '👓' },
      { id: 'halo' as const, label: '乖巧环', emoji: '😇' },
      { id: 'sunglasses' as const, label: '酷鸭墨镜', emoji: '🕶️' },
      { id: 'headphones' as const, label: '听歌耳机', emoji: '🎧' },
      { id: 'grad_cap' as const, label: '认错博士', emoji: '🎓' },
    ],
    nudges: [
      {
        id: 'hearts' as const,
        label: '放爱心雨',
        emoji: '💗',
        desc: '让对方屏幕落满粉色想念爱心',
      },
      {
        id: 'glass_hug' as const,
        label: '贴窗撒娇',
        emoji: '🐥',
        desc: '让嘎嘎立刻贴近屏幕哈气比心',
      },
      {
        id: 'doorbell' as const,
        label: '敲敲门铃',
        emoji: '🔔',
        desc: '叮咚！提醒 TA 看看阁楼里的小鸭',
      },
      {
        id: 'hug60' as const,
        label: '远程抱抱',
        emoji: '🫂',
        desc: '隔空给对方发送 60 秒温暖拥抱',
      },
    ],
    fogMessages: [
      '陆诗晴，今天不催你放晴 ♥',
      '外面下着雨，屋里给小太阳留了热牛奶',
      '不管什么天气，小鸭嘎嘎都在阁楼等你',
      '遇见你这件事，是我运气最好的一件事',
    ],
    worryBubbleTexts: [
      '笨蛋惹人生气',
      '今天有点委屈',
      '不想懂事哼',
      '想喝甜奶茶',
      '小乌云退散',
      '坏心情走开',
      '想要长抱抱',
      '下雨好烦呀',
      '求认真哄哄',
      '小小叹一口气',
    ],
    calendarPages: [
      {
        day: 'DAY 01',
        tag: '认错第一页',
        title: '对不起，惹全世界最可爱的陆诗晴不开心了',
        body: '有些时候小鸭笨手笨脚的，没有第一时间接住你的情绪。今天阁楼里不讲大道理，先认认真真抱紧你、说一句对不起。',
      },
      {
        day: 'DAY 02',
        tag: '检讨保证书',
        title: '以后不许笨得离谱',
        body: '答应你的事情记在小本子上，你说的话认真听到最后一句，不打断、不敷衍，先站在你的这边。',
      },
      {
        day: 'DAY 03',
        tag: '心情特权',
        title: '不用每天都做一个懂事的小朋友',
        body: '开心时陪你大笑，委屈时借你肩膀，想要安静一会儿的话，小鸭就乖乖端着热牛奶坐在门口守着。',
      },
      {
        day: 'DAY 04',
        tag: '奶茶基金',
        title: '本阁楼长期提供三分糖芋泥波波补给',
        body: '不管晴天雨天，只要你在软木板上敲一敲“想喝奶茶”，某只穿蓝雨衣的小鸭立刻摇摇晃晃去安排。',
      },
      {
        day: 'DAY 05',
        tag: '偏心宣言',
        title: '天蓝色雨衣胸口绣着 LSQ',
        body: '雨衣左胸口这颗小红心只认得陆诗晴一个名字。全世界那么多人，今天明天大后天，都最偏心你。',
      },
      {
        day: 'DAY 06',
        tag: '永久有效',
        title: '阁楼小窝永远对你敞开门',
        body: '就算今天的气消好了，以后想分享日常、贴便签、放杯热饮或者单纯点一点嘎嘎的扁嘴巴，这里随时都在。',
      },
    ],
    duckMonologues: {
      idle: [
        '踩踩地毯，偷偷看看手机有没有亮起来嘎……',
        '窗外起雾了，用手指擦擦玻璃能看见偷偷藏的字哦～',
        '小鸭把桌上的台灯点亮啦，等诗晴推门进来。',
      ],
      pouting: [
        '面壁思过中…求诗晴大人轻轻原谅笨蛋小鸭嘎…',
        '知道错了嘎呜呜，对着墙壁画十个检讨圈圈…',
      ],
      writing: [
        '趴在书桌上认真写检讨中，字丑但是真心实意！',
        '在红心封蜡信封里塞了好多好想说给你的话。',
      ],
      eating: [
        '哇呜！有投喂的感觉真幸福，连羽毛都暖呼呼的！',
        '每一口都要留最甜的那半块给陆诗晴小朋友～',
      ],
      sunny: [
        '好耶！！窗外真的放晴啦！今日最佳天气：陆诗晴的笑脸！',
        '阳光洒进小窝里，小鸭快乐到原地摇尾巴嘎！',
      ],
      starry: [
        '窗外变成星河啦，要不要爬上阁楼屋顶一起坐在月亮上看星星？',
        '晚安啦，今天也有在超级想念我的小太阳。',
      ],
    },
    arcade: {
      doodlePrompts: [
        '画一只正在罚站的笨蛋小鸭',
        '画今天最想喝的三分糖奶茶',
        '画陆诗晴气鼓鼓但超可爱的样子',
        '画我们下次想去约会的地方',
        '画一颗送给对方的大爱心',
        '画雨夜阁楼窗外的小月亮',
        '画一只戴着皇冠的小鸭子',
        '画你现在最想吃的夜宵',
        '画一只抱着胡萝卜的小白兔',
        '画一个给对方的 60 秒暖暖抱抱',
        '画小鸭子不小心拿反了扳手',
        '画雨后挂在天上的小彩虹',
        '画今天此刻的心情天气',
        '画一只正在趴桌写检讨的鸭',
        '画送给对方的一束小雏菊',
      ],
      catchDuckLines: [
        '抓不到我嘎～',
        '偷喝一口奶茶',
        '我错了我先跑！',
        '别捏我扁嘴嘎！',
        '求轻拍呜呜',
      ],
    },
    decorCatalog: [
      {
        id: 'bunny_plush' as const,
        name: '窗台小白兔玩偶',
        emoji: '🐰',
        cost: 25,
        spotLabel: '拱形窗台',
        desc: '代表陆诗晴的小兔兔蹲在窗边陪小鸭看雨，轻点会蹦蹦跳跳冒爱心',
        duckReaction: '哇！小兔兔来窗台陪我啦，雨夜一下子变甜了嘎 ♥',
      },
      {
        id: 'vinyl_player' as const,
        name: '复古黑胶唱片机',
        emoji: '🎵',
        cost: 35,
        spotLabel: '右侧矮柜',
        desc: '轻点唱片机可自由切换 3 首治愈八音盒旋律（雨夜 / 华尔兹 / 摇篮曲）',
        duckReaction: '放上黑胶唱片啦，点一下唱片机就能换一首新旋律哦～',
      },
      {
        id: 'fairy_garland' as const,
        name: '星月暖光串灯',
        emoji: '🌙',
        cost: 40,
        spotLabel: '阁楼屋檐',
        desc: '沿木质屋梁挂起一串暖金色星星月亮灯串，轻点会泛起星光闪烁波纹',
        duckReaction: '屋檐亮起来啦！感觉像住进了童话绘本里一样暖烘烘的 ✨',
      },
      {
        id: 'sakura_vase' as const,
        name: '樱花枝玻璃瓶',
        emoji: '🌸',
        cost: 45,
        spotLabel: '右侧矮柜',
        desc: '插满粉嫩樱花枝的透明花瓶，轻点会在整个小屋里洒下一场樱花瓣雨',
        duckReaction: '快看！樱花飘起来啦，接住一片送给最可爱的诗晴！',
      },
      {
        id: 'cozy_teepee' as const,
        name: '奶油小帐篷',
        emoji: '⛺',
        cost: 65,
        spotLabel: '墙角秘境',
        desc: '软萌奶油配樱花粉的迷你秘密小帐篷，轻点会叫小鸭跑过去准备午睡',
        duckReaction: '秘密小帐篷搭好啦！不开心的时候一起钻进去躲一会儿好不好～',
      },
      {
        id: 'star_projector' as const,
        name: '星空投影小夜灯',
        emoji: '✨',
        cost: 85,
        spotLabel: '地板角落',
        desc: '在阁楼天花板上投影出缓缓旋转的柔和星河与隐藏的「LSQ ♥」小星座',
        duckReaction: '哇……整个屋顶都变成星空啦，这是宇宙唯一专属陆诗晴的小窝！',
      },
    ],
  },
};
