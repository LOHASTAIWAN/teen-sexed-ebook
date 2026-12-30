/* ==========================================================================
   青春期談談性｜日式浪漫唯美滿版動畫劇場《青春期小劇場：別再裝沒事了！》
   - 徹底去說教：第四章 21 單元全部改寫為 4 幕（起→承→轉→合）台灣國中爆笑日常短劇
   - 總計：21 單元 × 4 幕 ＝ 84 句雙角色同台對手戲
   - 配音：純正台灣國語神經網路聲線（assets/audio/drama/epXX_sY.mp3）
   - 視覺：12 張 16:9 日漫電影場景 × 5 位統一畫風虛擬角色 × Canvas 光斑櫻花特效
   ========================================================================== */

window.ANIME_ROLES = {
  girl: {
    id: "girl",
    name: "小晴",
    tag: "女生",
    voice: "zh-TW-HsiaoYuNeural",
    voiceLabel: "HsiaoYu",
    color: "#fb7185",
    avatar: "assets/anime/role_girl.webp"
  },
  boy: {
    id: "boy",
    name: "阿廷",
    tag: "男生",
    voice: "zh-TW-HsiaoChenNeural",
    voiceLabel: "HsiaoChen",
    color: "#38bdf8",
    avatar: "assets/anime/role_boy.webp"
  },
  mom: {
    id: "mom",
    name: "林媽",
    tag: "媽媽",
    voice: "zh-TW-HsiaoChenNeural",
    voiceLabel: "HsiaoChen",
    color: "#f59e0b",
    avatar: "assets/anime/role_mom.webp"
  },
  dad: {
    id: "dad",
    name: "鄭爸",
    tag: "爸爸",
    voice: "zh-TW-HsiaoYuNeural",
    voiceLabel: "HsiaoYu",
    color: "#60a5fa",
    avatar: "assets/anime/role_dad.webp"
  },
  passerby: {
    id: "passerby",
    name: "路人學姊",
    tag: "觀察者",
    voice: "zh-TW-HsiaoYuNeural",
    voiceLabel: "HsiaoYu",
    color: "#c084fc",
    avatar: "assets/anime/role_passerby.webp"
  }
};

window.ANIME_SCENES = {
  s01: "assets/anime/scene_01_classroom_sunrise.webp",
  s02: "assets/anime/scene_02_rooftop_clouds.webp",
  s03: "assets/anime/scene_03_sunset_walk.webp",
  s04: "assets/anime/scene_04_health_office.webp",
  s05: "assets/anime/scene_05_warm_bedroom.webp",
  s06: "assets/anime/scene_06_twilight_hallway.webp",
  s07: "assets/anime/scene_07_clinic_waiting.webp",
  s08: "assets/anime/scene_08_cozy_cafe.webp",
  s09: "assets/anime/scene_09_library_glow.webp",
  s10: "assets/anime/scene_10_rainy_window.webp",
  s11: "assets/anime/scene_11_school_courtyard_tense.webp",
  s12: "assets/anime/scene_12_starry_bridge_hope.webp"
};

window.ANIME_BGM_LABELS = {
  warm_campus: "🎹 溫馨校園",
  suspense: "🎻 懸疑緊張",
  sad_conflict: "🌧️ 衝突悲傷",
  solemn_court: "⚖️ 莊嚴思辨"
};

// 21 單元 × 4 幕 ＝ 84 句台灣國中真實爆笑青春期劇場
window.ANIME_DRAMAS = [
  {
    unitId: "c4-u01",
    epLabel: "EP.01",
    title: "半夜開無痕查Google差點寫遺書",
    origTitle: "當青春期孩子發問時",
    scene: "s01",
    bgm: "warm_campus",
    particle: "petals",
    punchline: "發問不是學壞，問對人才能少嚇死自己三次。",
    lines: [
      { speaker: "boy", other: "girl", emoji: "😱", text: "完了完了，昨晚身體怪怪的，我偷開無痕查Google，它說我只剩三個月！" },
      { speaker: "girl", other: "boy", emoji: "🤣", text: "拜託！你查流鼻涕它都會說你快掛了啦！幹嘛不直接問爸媽或保健室？" },
      { speaker: "mom", other: "girl", emoji: "😅", text: "上次女兒問我避孕，我差點脫口說「你跟誰做了」，好險我馬上急煞車！" },
      { speaker: "passerby", other: "mom", emoji: "✨", text: "敢發問才超健康！找不會先罵你、又有專業知識的人聊就對了。" }
    ]
  },
  {
    unitId: "c4-u02",
    epLabel: "EP.02",
    title: "數學課發呆臉紅被隔壁抓包啦",
    origTitle: "該不該克制性幻想？",
    scene: "s02",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "白日夢臉紅超正常，只有暴力內容才要亮紅燈。",
    lines: [
      { speaker: "girl", other: "boy", emoji: "👀", text: "欸阿廷，老師點你解方程式，你盯著窗外微笑耳根超紅是在想誰？" },
      { speaker: "boy", other: "girl", emoji: "😳", text: "咳、沒有啦！我剛剛腦袋閃過跟暗戀的人牽手…我是不是思想很母湯？" },
      { speaker: "girl", other: "boy", emoji: "🤭", text: "笑死，我昨晚看韓團直拍腦補的比你還誇張，結果閨蜜說她更離譜！" },
      { speaker: "dad", other: "girl", emoji: "💡", text: "想像沒傷到人不用自責。只要遠離暴力強迫的歪片，現實懂尊重就好。" }
    ]
  },
  {
    unitId: "c4-u03",
    epLabel: "EP.03",
    title: "交過三任還像在寫愛情檢討書？",
    origTitle: "多談戀愛是好事嗎？",
    scene: "s03",
    bgm: "warm_campus",
    particle: "petals",
    punchline: "談幾次不是成績單，會讓你變開心才算好戀愛。",
    lines: [
      { speaker: "boy", other: "passerby", emoji: "😎", text: "學姊，班上有人覺得國三交過三任超猛，像收集徽章一樣欸！" },
      { speaker: "passerby", other: "boy", emoji: "🤨", text: "徽章？結果他每談一次就熬夜爆哭，這是在戀愛還是在打工受苦？" },
      { speaker: "girl", other: "boy", emoji: "🥺", text: "真的，跟前任在一起時我連跟朋友吃冰都要報備，超級內耗…" },
      { speaker: "passerby", other: "girl", emoji: "💖", text: "對的人會讓你越來越喜歡自己；如果只剩委屈焦慮，快逃才聰明。" }
    ]
  },
  {
    unitId: "c4-u04",
    epLabel: "EP.04",
    title: "這不是手遊抽卡滿等就解鎖！",
    origTitle: "什麼時候發生第一次最合適？",
    scene: "s03",
    bgm: "solemn_court",
    particle: "fireflies",
    punchline: "沒有標準年紀，準備好為彼此負責才算數。",
    lines: [
      { speaker: "boy", other: "girl", emoji: "🤔", text: "網路一直吵「幾歲可以第一次」，到底有沒有標準答案啊？" },
      { speaker: "passerby", other: "boy", emoji: "🧋", text: "又不是手遊滿等自動解鎖成就！沒準備好硬衝，只會直接翻車。" },
      { speaker: "girl", other: "passerby", emoji: "✨", text: "那真正該看的是什麼？不是同學起鬨，也不是「為了留住對方」對吧？" },
      { speaker: "mom", other: "girl", emoji: "🤍", text: "沒錯。看你們有沒有尊重彼此節奏、能不能一起承擔後果，由你自己決定。" }
    ]
  },
  {
    unitId: "c4-u05",
    epLabel: "EP.05",
    title: "運動會跨欄真的會「破掉」嗎？",
    origTitle: "第一次發生性關係時會流血嗎？",
    scene: "s04",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "處女膜不是封口膠帶，流血與否絕不代表價值。",
    lines: [
      { speaker: "girl", other: "mom", emoji: "😳", text: "媽！同學說女生跑步跨欄太大步，那個膜就會破掉流血，真的假的？" },
      { speaker: "mom", other: "girl", emoji: "😄", text: "傻瓜，「處女膜」這名字最害人！它根本不是封住身體的保鮮膜啦。" },
      { speaker: "passerby", other: "girl", emoji: "🤓", text: "它其實是有彈性的瓣膜，本來就有開口讓經血出來，每人長相都不同！" },
      { speaker: "mom", other: "passerby", emoji: "🌸", text: "會不會流血完全因人而異，絕對不能拿這個來評價任何一個人。" }
    ]
  },
  {
    unitId: "c4-u06",
    epLabel: "EP.06",
    title: "以為「忍一下就過」？那是麻辣鍋吧",
    origTitle: "第一次發生性關係時會痛嗎？",
    scene: "s05",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "疼痛是身體的煞車燈，任何時候都能喊停。",
    lines: [
      { speaker: "girl", other: "passerby", emoji: "😟", text: "學姊，漫畫跟小說都寫第一次一定會超痛，還說忍一下就好了耶…" },
      { speaker: "passerby", other: "girl", emoji: "🙄", text: "拜託，忍一下就過去的是吃麻辣鍋啦！身體會痛就是在按煞車耶！" },
      { speaker: "mom", other: "girl", emoji: "🫂", text: "太緊張、沒放鬆、沒準備好都會痛。對方該做的是停下來關心你。" },
      { speaker: "girl", other: "mom", emoji: "💪", text: "懂了！不是咬牙撐過去，而是不管哪一刻我都有權力說「先不要」！" }
    ]
  },
  {
    unitId: "c4-u07",
    epLabel: "EP.07",
    title: "「我現在很難受」？這台詞太耳熟",
    origTitle: "男朋友一直要求親熱怎麼辦？",
    scene: "s06",
    bgm: "suspense",
    particle: "none",
    punchline: "拿情勒逼你點頭不是愛，轉身離開最帥氣。",
    lines: [
      { speaker: "girl", other: "dad", emoji: "😤", text: "爸，我朋友說她拒絕了，男生還一直裝可憐說「我忍住會內傷耶」！" },
      { speaker: "dad", other: "girl", emoji: "😠", text: "哪來的醫學奇跡會內傷？拿生理反應當情勒武器逼人，就是性暴力！" },
      { speaker: "boy", other: "dad", emoji: "✋", text: "超丟臉，身為男生我保證，真喜歡一個人根本捨不得讓她覺得害怕。" },
      { speaker: "passerby", other: "girl", emoji: "🛡️", text: "已經說不要還硬要，截圖留證、勇敢分手，世界這麼大不缺他一個！" }
    ]
  },
  {
    unitId: "c4-u08",
    epLabel: "EP.08",
    title: "5分鐘沒回打20通？這是監視器吧",
    origTitle: "男朋友控制慾太強怎麼辦？",
    scene: "s06",
    bgm: "suspense",
    particle: "none",
    punchline: "過度控制不是浪漫，是約會暴力的紅燈警報。",
    lines: [
      { speaker: "girl", other: "boy", emoji: "😰", text: "我閨蜜上課沒回訊息，下課竟然有二十通未接，還被查所有好友名單…" },
      { speaker: "boy", other: "girl", emoji: "😱", text: "他說是因為「太怕失去你」？那跟綁架犯說怕你跑掉有什麼兩樣！" },
      { speaker: "dad", other: "girl", emoji: "🚨", text: "規定穿著、查手機、孤立朋友圈——這叫監視器，叫約會暴力！" },
      { speaker: "girl", other: "dad", emoji: "💡", text: "當心裡覺得喘不過氣，就是該找家人跟輔導室一起接住你的時候！" }
    ]
  },
  {
    unitId: "c4-u09",
    epLabel: "EP.09",
    title: "差點把壓歲錢拿去買神奇膨脹霜！",
    origTitle: "有什麼方法能讓胸部變大？",
    scene: "s05",
    bgm: "warm_campus",
    particle: "petals",
    punchline: "廣告賣的是焦慮，不是奇蹟。你的身體已經很棒。",
    lines: [
      { speaker: "girl", other: "passerby", emoji: "😭", text: "學姊救命！我滑到一個號稱「抹七天升兩個罩杯」的霜，差點下單了…" },
      { speaker: "passerby", other: "girl", emoji: "🤣", text: "快把手機放下！如果真有用，發明者早拿諾貝爾獎了，那是詐騙啦！" },
      { speaker: "mom", other: "girl", emoji: "🥰", text: "身材大小本來就是基因決定，覺得不滿往往是把評價權交給了別人。" },
      { speaker: "girl", other: "mom", emoji: "✨", text: "把壓歲錢留去買珍珠奶茶跟演唱會門票，愛原本的自己才最划算！" }
    ]
  },
  {
    unitId: "c4-u10",
    epLabel: "EP.10",
    title: "畢旅玩水遇到那個來，全班都慌了",
    origTitle: "除了衛生棉，可以使用衛生棉條或月亮杯嗎？",
    scene: "s04",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "挑適合自己的生理用品，經期也能自在出去玩。",
    lines: [
      { speaker: "girl", other: "passerby", emoji: "😭", text: "完蛋了！畢旅明天要去玩水，結果大姨媽今天提前報到…我要顧書包了…" },
      { speaker: "passerby", other: "girl", emoji: "😎", text: "不用顧書包啦！我帶了棉條教學，只要照步驟放好，一樣能下水超自在。" },
      { speaker: "girl", other: "passerby", emoji: "😳", text: "可是同學都說「沒交過男友不能用棉條」，會不會怎麼樣啊？" },
      { speaker: "mom", other: "girl", emoji: "🌈", text: "完全可以！不管是棉條、月亮杯還是吸血內褲，重視清潔就超級安心。" }
    ]
  },
  {
    unitId: "c4-u11",
    epLabel: "EP.11",
    title: "早上進廁所看到咖啡色差點叫救護車",
    origTitle: "經血是褐色的是不是生病了？",
    scene: "s04",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "褐色經血多是鐵質氧化，先別自己嚇哭自己。",
    lines: [
      { speaker: "girl", other: "mom", emoji: "😱", text: "媽！大事不好了！我今天經血變咖啡色了，我是不是快長奇怪的東西…" },
      { speaker: "mom", other: "girl", emoji: "🍎", text: "冷靜！你看桌上這顆切開的蘋果，放一下是不是就變褐色？" },
      { speaker: "girl", other: "mom", emoji: "😮", text: "對耶！因為氧化了！所以我的經血也是…跟蘋果一樣嗎？" },
      { speaker: "mom", other: "girl", emoji: "💛", text: "流速慢、鐵質氧化就會變褐色。沒劇痛或奇怪惡臭就不用太嚇自己！" }
    ]
  },
  {
    unitId: "c4-u12",
    epLabel: "EP.12",
    title: "躲在診所門口像特務不敢推開門",
    origTitle: "私密處不舒服，一定要去看婦產科嗎？",
    scene: "s07",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "不舒服就去看醫生，沒性行為也能安心掛婦產科。",
    lines: [
      { speaker: "girl", other: "passerby", emoji: "😖", text: "段考熬夜又穿超緊牛仔褲，悶到超癢…可我不敢去婦產科怕遇到同學媽！" },
      { speaker: "passerby", other: "girl", emoji: "🤝", text: "沒性行為也會發炎好嗎！拖兩個禮拜更難受，去挑個溫柔女醫師就好了。" },
      { speaker: "girl", other: "mom", emoji: "😰", text: "但我超怕要躺奇怪椅子內診怎麼辦…" },
      { speaker: "mom", other: "girl", emoji: "💗", text: "直接跟醫師說「沒過性經驗」，通常只會照肚子超音波，我陪你進去！" }
    ]
  },
  {
    unitId: "c4-u13",
    epLabel: "EP.13",
    title: "別再拿自己跟修圖廣告比大小啦！",
    origTitle: "我的性器官怪怪的怎麼辦？",
    scene: "s07",
    bgm: "warm_campus",
    particle: "sparkles",
    punchline: "世界沒有標準長相，健康沒發炎就是滿分。",
    lines: [
      { speaker: "boy", other: "dad", emoji: "😳", text: "爸，畢旅洗澡有人愛亂比亂取綽號，還有人偷偷上網買奇怪偏方…" },
      { speaker: "dad", other: "boy", emoji: "😅", text: "那些廣告專騙不敢問的人！你左右臉都不對稱了，何況身體其他部位？" },
      { speaker: "girl", other: "mom", emoji: "🥺", text: "對耶…以前我照鏡子覺得左右不一樣還以為自己長歪，嚇了一整晚。" },
      { speaker: "mom", other: "girl", emoji: "🌸", text: "每片葉子都不同。沒痛沒腫就是最健康的樣子，笑別人的人才有問題！" }
    ]
  },
  {
    unitId: "c4-u14",
    epLabel: "EP.14",
    title: "喜歡的不太一樣，是不是變怪人了？",
    origTitle: "我的性癖好跟別人不同，是不是不正常？",
    scene: "s08",
    bgm: "solemn_court",
    particle: "sparkles",
    punchline: "守住三條黃金線：不違法、不傷害、雙方點頭。",
    lines: [
      { speaker: "boy", other: "passerby", emoji: "🤫", text: "學姊，我超喜歡對方綁高馬尾又擦橘子味護手霜，會不會很怪啊？" },
      { speaker: "passerby", other: "boy", emoji: "🤣", text: "這叫純愛啦哪裡怪！很多人只是不敢講自己的小癖好怕被貼標籤。" },
      { speaker: "girl", other: "passerby", emoji: "🤔", text: "那如果真的比較特別的喜好，要怎麼分辨正不正常？" },
      { speaker: "passerby", other: "girl", emoji: "✅", text: "記住三件事：不違法、不傷害任何人、而且雙方都真心同意，就沒問題！" }
    ]
  },
  {
    unitId: "c4-u15",
    epLabel: "EP.15",
    title: "吹噓「我算超準」？數學老師快哭了",
    origTitle: "在體外射精是不是就不會懷孕？",
    scene: "s09",
    bgm: "solemn_court",
    particle: "fireflies",
    punchline: "體外射精與安全期都是在賭命，絕對不可靠。",
    lines: [
      { speaker: "boy", other: "dad", emoji: "😬", text: "爸，班上有人說「體外射精」加「算安全期」就絕對不會懷孕，真的嗎？" },
      { speaker: "dad", other: "boy", emoji: "😤", text: "大錯特錯！那叫靠運氣生小孩！前段液體裡早就有小精兵偷偷跑出來了。" },
      { speaker: "girl", other: "dad", emoji: "😨", text: "而且青春期生理期根本不規律，哪有什麼「安全期」可以算！" },
      { speaker: "mom", other: "girl", emoji: "🛡️", text: "別拿兩個人的未來去賭運氣。科學避孕做到滿，才是真正愛護彼此。" }
    ]
  },
  {
    unitId: "c4-u16",
    epLabel: "EP.16",
    title: "拿三包洋芋片蓋在結帳籃上？",
    origTitle: "使用保險套會對身體不好嗎？",
    scene: "s08",
    bgm: "warm_campus",
    particle: "petals",
    punchline: "合格保險套安全無害，更是唯一避孕＋防性病神器。",
    lines: [
      { speaker: "girl", other: "boy", emoji: "😂", text: "欸！你昨天去超商幹嘛買五包洋芋片蓋住一個小方盒？店員都笑了啦！" },
      { speaker: "boy", other: "girl", emoji: "😳", text: "就怕害羞嘛！而且還有人騙我說戴那個對身體不好，害我超混亂。" },
      { speaker: "passerby", other: "boy", emoji: "📚", text: "哪有不好！合格保險套經過醫療檢驗，安全無害還防懷孕兼防性病！" },
      { speaker: "boy", other: "passerby", emoji: "💪", text: "好啦！下次我光明正大結帳，保護彼此一點都不需要害羞！" }
    ]
  },
  {
    unitId: "c4-u17",
    epLabel: "EP.17",
    title: "吵翻天的留言區，真的只有黑與白嗎",
    origTitle: "墮胎是不好的事嗎？",
    scene: "s10",
    bgm: "sad_conflict",
    particle: "rain",
    punchline: "面對沈重的選擇，同理與思辨比貼標籤更重要。",
    lines: [
      { speaker: "girl", other: "mom", emoji: "🌧️", text: "媽，社群新聞底下吵好兇…大家都在罵人，墮胎到底是不是壞事啊？" },
      { speaker: "mom", other: "girl", emoji: "😔", text: "這不是一句對或錯就能貼標籤的題目。每個人背後都有很難說出口的處境。" },
      { speaker: "passerby", other: "girl", emoji: "🕯️", text: "它同時牽涉女性的身體自主權、生命倫理，還有社會給了多少支持。" },
      { speaker: "mom", other: "girl", emoji: "🤍", text: "比起急著責怪別人，先學會傾聽與理解，並做好保護不讓遺憾發生。" }
    ]
  },
  {
    unitId: "c4-u18",
    epLabel: "EP.18",
    title: "天台辯論賽：守貞很老派還是很酷？",
    origTitle: "婚前守貞真的好嗎？",
    scene: "s02",
    bgm: "solemn_court",
    particle: "petals",
    punchline: "沒有標準答案，最酷的是「我自己點頭選的」。",
    lines: [
      { speaker: "boy", other: "girl", emoji: "🤷", text: "有人說婚前守貞很老派，也有人說不守貞很隨便，到底聽誰的啦？" },
      { speaker: "girl", other: "boy", emoji: "😤", text: "為什麼一定要聽別人的？這是我自己的身體，又不是給大家投票！ " },
      { speaker: "passerby", other: "girl", emoji: "👏", text: "講得超好！重點不是被迫保守或被迫開放，而是「你真心想要什麼」。" },
      { speaker: "boy", other: "girl", emoji: "✨", text: "懂了！不管選哪一條，只要不勉強自己、能為選擇負責，就都超酷！" }
    ]
  },
  {
    unitId: "c4-u19",
    epLabel: "EP.19",
    title: "女生沒慾望？你看搶演唱會門票眼神",
    origTitle: "女生的性慾比男生低嗎？",
    scene: "s01",
    bgm: "warm_campus",
    particle: "petals",
    punchline: "個體差異遠大於性別差異，放下刻板印象最自在。",
    lines: [
      { speaker: "boy", other: "girl", emoji: "🤔", text: "同學老愛說「女生不像男生啦，根本不會有什麼衝動」，是真的嗎？" },
      { speaker: "girl", other: "boy", emoji: "🤣", text: "哈囉？那是你沒見過我們搶演唱會前排、跟看歐巴腹肌的眼神好嗎！" },
      { speaker: "mom", other: "boy", emoji: "📖", text: "研究早就說了，「人跟人之間的差異」比「男生跟女生的差異」大得多。" },
      { speaker: "girl", other: "mom", emoji: "💖", text: "不管是誰，都能坦然承認自己的喜歡跟感受，不用被性別劇本框住。" }
    ]
  },
  {
    unitId: "c4-u20",
    epLabel: "EP.20",
    title: "匿名群組突然炸開，手機都在發抖",
    origTitle: "在學校被傳是「公車」怎麼辦？",
    scene: "s11",
    bgm: "sad_conflict",
    particle: "rain",
    punchline: "造謠羞辱是性別暴力，留證據、找大人絕不忍氣。",
    lines: [
      { speaker: "girl", other: "dad", emoji: "😢", text: "爸…班上有人因為我分手，就在群組造謠叫我「公車」，大家都在偷笑我…" },
      { speaker: "dad", other: "girl", emoji: "😡", text: "氣死我了！這不是開玩笑，這是嚴重的校園性霸凌與性別暴力！" },
      { speaker: "boy", other: "girl", emoji: "🤝", text: "我把截圖都存下來了！錯的是那些散播謠言的人，才不是你！" },
      { speaker: "dad", other: "boy", emoji: "🛡️", text: "做得好。馬上把證據交給導師跟學務處，我們陪你一起討回公道！" }
    ]
  },
  {
    unitId: "c4-u21",
    epLabel: "EP.21",
    title: "星光下的約定：只要說不要，就不是你的錯",
    origTitle: "我遭受到性暴力了嗎？",
    scene: "s12",
    bgm: "sad_conflict",
    particle: "fireflies",
    punchline: "只要違背你的意願就是性暴力。打 113，我們永遠在。",
    lines: [
      { speaker: "girl", other: "boy", emoji: "🥺", text: "阿廷…有時候覺得很不舒服、很害怕，卻怕講出來大家會怪我沒躲開…" },
      { speaker: "boy", other: "girl", emoji: "🫂", text: "聽好，只要違背你的意願就是性暴力！不管穿什麼、在哪裡，都不是你的錯。" },
      { speaker: "mom", other: "girl", emoji: "🌟", text: "相信你的直覺。學校輔導室、信任的大人，還有 24 小時 113 都在等你。" },
      { speaker: "passerby", other: "boy", emoji: "🌈", text: "青春的路有點亂，但你永遠值得被溫柔對待——而且，你從來不孤單。" }
    ]
  }
];

// 攤平為 84 段連續播放序列（方便播放器無縫預載與跳轉）
window.ANIME_FLAT_LINES = [];
window.ANIME_DRAMAS.forEach((ep, epIdx) => {
  ep.lines.forEach((line, lineIdx) => {
    const fileId = `ep${String(epIdx + 1).padStart(2, "0")}_s${lineIdx + 1}`;
    window.ANIME_FLAT_LINES.push({
      id: fileId,
      epIdx,
      lineIdx,
      totalInEp: ep.lines.length,
      unitId: ep.unitId,
      epLabel: ep.epLabel,
      epTitle: ep.title,
      origTitle: ep.origTitle,
      scene: ep.scene,
      bgm: ep.bgm,
      particle: ep.particle || "sparkles",
      punchline: ep.punchline,
      speaker: line.speaker,
      other: line.other,
      emoji: line.emoji || "✨",
      text: line.text,
      audio: `assets/audio/drama/${fileId}.mp3`,
      isEpEnd: lineIdx === ep.lines.length - 1
    });
  });
});

// 向下相容電子書預覽卡查詢
window.ANIME_EPISODES = window.ANIME_DRAMAS.map((d, idx) => ({
  id: d.unitId,
  unitId: d.unitId,
  epLabel: d.epLabel,
  title: d.title,
  origTitle: d.origTitle,
  scene: d.scene,
  mood: d.bgm,
  punchline: d.punchline,
  epIdx: idx
}));
