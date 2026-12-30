/* ==========================================================================
   青春期談談性｜虛擬日版風格動畫劇場 — 第四章 21 單元完整劇本與影音資料 (anime-data.js)
   - 覆蓋第二節課：第四章全部 21 單元（c4-u01 ~ c4-u21）
   - 12 張 16:9 高解析日漫場景（assets/anime/scene_01~12.webp）
   - 5 位日韓潮流虛擬角色立繪（assets/anime/role_*.webp）
   - 24 段台灣國語神經網路真人配音 MP3（assets/audio/ch4_*.mp3）
   ========================================================================== */

window.ANIME_ROLES = {
  narrator: {
    id: "narrator",
    name: "溫柔旁白",
    voiceLabel: "台灣女聲 · HsiaoChen",
    color: "#f472b6",
    avatar: "assets/anime/role_mom.webp"
  },
  girl: {
    id: "girl",
    name: "小晴（女生視角）",
    voiceLabel: "台灣少女 · HsiaoYu",
    color: "#fb7185",
    avatar: "assets/anime/role_girl.webp"
  },
  boy: {
    id: "boy",
    name: "阿廷（男生視角）",
    voiceLabel: "台灣國語 · HsiaoChen",
    color: "#38bdf8",
    avatar: "assets/anime/role_boy.webp"
  },
  mom: {
    id: "mom",
    name: "林媽（母親視角）",
    voiceLabel: "台灣女聲 · HsiaoChen",
    color: "#f59e0b",
    avatar: "assets/anime/role_mom.webp"
  },
  dad: {
    id: "dad",
    name: "鄭爸（父親視角）",
    voiceLabel: "台灣國語 · HsiaoYu",
    color: "#60a5fa",
    avatar: "assets/anime/role_dad.webp"
  },
  passerby: {
    id: "passerby",
    name: "路人學姊（觀察者）",
    voiceLabel: "台灣女聲 · HsiaoYu",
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

// 24 段完整放映序列（含開場、第四章 21 單元、中場整理、希望結語）
window.ANIME_EPISODES = [
  {
    id: "ch4_intro",
    unitId: "intro",
    epLabel: "序幕",
    title: "第四章動畫劇場｜青春期女孩最想知道的問題",
    subtitle: "21 個真實提問 · 日系光影 × 台灣國語真人配音",
    scene: "s01",
    role: "narrator",
    side: "center",
    mood: "warm_campus",
    audio: "assets/audio/ch4_intro.mp3",
    caption: "歡迎來到「青春期談談性」日版風格動畫劇場。第二節課，我們將一起走進第四章，從二十一個青少年最想知道的真實提問出發，學會在尊重與理解中，溫柔認識自己的身體與界線。",
    takeaway: "共 21 單元・可使用方向鍵 ←/→ 切換・F 大電視全螢幕・M 靜音 BGM"
  },
  {
    id: "ch4_u01",
    unitId: "c4-u01",
    epLabel: "單元 01",
    title: "當青春期孩子發問時",
    subtitle: "p.151–153 · 勇敢提問",
    scene: "s01",
    role: "mom",
    side: "right",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u01.mp3",
    caption: "你問這些尖銳又坦率的問題，不是學壞，而是你正在認真思考自己的人生與身體。別怕問大人，真正的答案不在匿名留言區，而在安全、不先下評斷的對話裡。",
    takeaway: "提問是成長最珍貴的起點，尋找可靠專業管道與信任的大人。"
  },
  {
    id: "ch4_u02",
    unitId: "c4-u02",
    epLabel: "單元 02",
    title: "該不該克制性幻想？",
    subtitle: "p.154–155 · 心靈與想像",
    scene: "s02",
    role: "girl",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u02.mp3",
    caption: "偶爾對喜歡的偶像或對象感到臉紅心跳、腦中閃過親密畫面，其實是荷爾蒙分泌下最自然的心理現象，不需要因此覺得罪惡或討厭自己。只有出現暴力與傷害畫面時，才要停下來留意自己看了什麼媒體。",
    takeaway: "區分「腦中想像」與「現實尊重」，遠離暴力扭曲內容。"
  },
  {
    id: "ch4_u03",
    unitId: "c4-u03",
    epLabel: "單元 03",
    title: "多談戀愛是好事嗎？",
    subtitle: "p.156–159 · 戀愛成績單",
    scene: "s03",
    role: "boy",
    side: "right",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u03.mp3",
    caption: "戀愛談了幾次根本不是重點。真正該問自己的是：這段關係，是讓你跟對方一起成長、變得更喜歡自己，還是讓你每天都在內耗、焦慮與受傷？好的愛情，不會要你放棄原本的自己。",
    takeaway: "健康的關係讓人彼此成長，而不是不斷消耗自我。"
  },
  {
    id: "ch4_u04",
    unitId: "c4-u04",
    epLabel: "單元 04",
    title: "什麼時候發生第一次最合適？",
    subtitle: "p.160–161 · 主體權與 D-Day",
    scene: "s03",
    role: "narrator",
    side: "center",
    mood: "solemn_court",
    audio: "assets/audio/ch4_u04.mp3",
    caption: "這不是滿了幾歲就會自動解鎖的遊戲關卡。真正的標準，是雙方有沒有成熟的主體權、尊重彼此的節奏，並且有能力為自己與未來負責任。你的決定，應該由你自己說了算。",
    takeaway: "以主體權、尊重與負責能力作為判斷標準。"
  },
  {
    id: "ch4_u05",
    unitId: "c4-u05",
    epLabel: "單元 05",
    title: "第一次發生性關係時會流血嗎？",
    subtitle: "p.162–163 · 破解處女膜迷思",
    scene: "s04",
    role: "girl",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u05.mp3",
    caption: "其實「處女膜」是一個容易讓人誤會的詞彙。醫學上根本沒有一片封住身體的膜，它其實是有彈性的瓣膜組織。第一次會不會流血因人而異，絕對不能用來衡量一個人的價值。",
    takeaway: "破除舊觀念迷思：身體構造存在個體差異，絕非價值標籤。"
  },
  {
    id: "ch4_u06",
    unitId: "c4-u06",
    epLabel: "單元 06",
    title: "第一次發生性關係時會痛嗎？",
    subtitle: "p.164–165 · 身體感受與尊重",
    scene: "s05",
    role: "mom",
    side: "right",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u06.mp3",
    caption: "別再相信「第一次一定會痛、忍一下就過去」的說法了。疼痛其實是身體發出的保護警訊，提醒你現在還沒放鬆、太緊張，或還沒有準備好。任何親密互動，都應該隨時能喊停。",
    takeaway: "疼痛是身體的保護訊號，親密關係永遠保有「隨時喊停」的權利。"
  },
  {
    id: "ch4_u07",
    unitId: "c4-u07",
    epLabel: "單元 07",
    title: "男朋友一直要求親熱怎麼辦？",
    subtitle: "p.166–168 · 拒絕勒索與分手勇氣",
    scene: "s06",
    role: "dad",
    side: "left",
    mood: "suspense",
    audio: "assets/audio/ch4_u07.mp3",
    caption: "如果你已經明確說不要，對方還死纏爛打，甚至拿生理反應當藉口逼你配合，請記住，這就是性暴力。真正愛你的人，會把你的感受放在慾望前面；不尊重界線的關係，請勇敢離開。",
    takeaway: "沒有同意就是性暴力！不愛自己界線的對象，請勇敢轉身離開。"
  },
  {
    id: "ch4_u08",
    unitId: "c4-u08",
    epLabel: "單元 08",
    title: "男朋友控制慾太強怎麼辦？",
    subtitle: "p.169–170 · 辨識約會暴力",
    scene: "s06",
    role: "boy",
    side: "right",
    mood: "suspense",
    audio: "assets/audio/ch4_u08.mp3",
    caption: "查手機、限制交友、規定穿著，還說是因為太愛你才這樣？當你開始懷疑是不是控制慾太強，你的直覺已經救了你。過度控制不是浪漫的愛，而是約會暴力的警訊。",
    takeaway: "控制不是愛！察覺警訊就應主動找家人、師長或輔導室求助。"
  },
  {
    id: "ch4_u09",
    unitId: "c4-u09",
    epLabel: "單元 09",
    title: "有什麼方法能讓胸部變大？",
    subtitle: "p.171–172 · 身體肯定與感謝",
    scene: "s05",
    role: "girl",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u09.mp3",
    caption: "每次看到網路廣告或別人的目光，很容易對自己的身體感到不滿。但真正讓人焦慮的，不是身體長得不好看，而是我們不小心把評價權交給了別人。你的身體健康且完整，值得被溫柔感謝。",
    takeaway: "收回他人對你身體的評價權，肯定獨一無二的健康身體。"
  },
  {
    id: "ch4_u10",
    unitId: "c4-u10",
    epLabel: "單元 10",
    title: "可以使用衛生棉條或月亮杯嗎？",
    subtitle: "p.173–174 · 多元生理用品",
    scene: "s04",
    role: "passerby",
    side: "right",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u10.mp3",
    caption: "當然可以！無論有沒有過性經驗，只要了解正確的使用方式與清潔頻率，衛生棉條、月亮杯與吸血內褲，都是安心又自在的多元選擇。",
    takeaway: "了解正確用法與清潔，自由選擇最適合自己生活型態的生理用品。"
  },
  {
    id: "ch4_u11",
    unitId: "c4-u11",
    epLabel: "單元 11",
    title: "經血是褐色的是不是生病了？",
    subtitle: "p.175–176 · 月經顏色解密",
    scene: "s04",
    role: "mom",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u11.mp3",
    caption: "看到咖啡色或深褐色的經血先別嚇壞！大多數時候，那只是經血流速較慢、裡面的鐵質接觸空氣氧化而已。只要沒有劇烈疼痛或異常惡臭，這其實非常常見。",
    takeaway: "褐色經血多屬鐵質氧化正常現象，伴隨劇痛或異味再就醫。"
  },
  {
    id: "ch4_bridge_mid",
    unitId: "bridge",
    epLabel: "中場幕間",
    title: "下半章導讀｜身體自主、科學防護與反霸凌",
    subtitle: "單元 12–21 即將展開",
    scene: "s02",
    role: "boy",
    side: "center",
    mood: "warm_campus",
    audio: "assets/audio/ch4_bridge_mid.mp3",
    caption: "中場小整理：我們已經走過第四章的前十一個單元。每一次坦率發問與打破迷思，都是在替自己的未來累積判斷力。接下來，讓我們繼續迎向關於身體多樣性、避孕與反霸凌的重要課題。",
    takeaway: "帶著好奇心與尊重，進入下半章 10 個關鍵生活思辨。"
  },
  {
    id: "ch4_u12",
    unitId: "c4-u12",
    epLabel: "單元 12",
    title: "私密處不舒服，要去看婦產科嗎？",
    subtitle: "p.177–178 · 安心就醫",
    scene: "s07",
    role: "narrator",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u12.mp3",
    caption: "發癢、疼痛或異味，常常是因為悶熱潮濕或抵抗力下降引起，跟有沒有性行為無關。還沒過性經驗的人，主動告知醫師通常不會進行內診，挑讓你安心的女醫師，及早就醫好得最快。",
    takeaway: "身體不舒服就及早就醫，未過性經驗者可主動告知醫師。"
  },
  {
    id: "ch4_u13",
    unitId: "c4-u13",
    epLabel: "單元 13",
    title: "我的性器官怪怪的怎麼辦？",
    subtitle: "p.179–180 · 身體多樣性",
    scene: "s07",
    role: "girl",
    side: "right",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u13.mp3",
    caption: "就像每個人的五官、手指和耳垂都不一樣，世界上本來就沒有標準長相的性器官。別被修圖過的商業廣告嚇到了，任何嘲笑你身體外觀的人，都不是值得相處的好對象。",
    takeaway: "沒有標準模板，看穿商業修圖與焦慮行銷，接納身體多樣性。"
  },
  {
    id: "ch4_u14",
    unitId: "c4-u14",
    epLabel: "單元 14",
    title: "我的性癖好跟別人不同怎麼辦？",
    subtitle: "p.181–182 · 性 Talk 與界線",
    scene: "s08",
    role: "passerby",
    side: "left",
    mood: "solemn_court",
    audio: "assets/audio/ch4_u14.mp3",
    caption: "在青春期探索自我喜好是很自然的事。只要遵守三個原則：不違法、不傷害自己與他人、而且建立在雙方完全同意上，獨特的喜好並不代表你不正常。",
    takeaway: "守住三原則：不違法、不傷害、雙方完全同意。"
  },
  {
    id: "ch4_u15",
    unitId: "c4-u15",
    epLabel: "單元 15",
    title: "在體外射精就不會懷孕嗎？",
    subtitle: "p.183–184 · 破除避孕迷思",
    scene: "s09",
    role: "dad",
    side: "right",
    mood: "solemn_court",
    audio: "assets/audio/ch4_u15.mp3",
    caption: "大錯特錯！體外射精和計算安全期，都不是可靠的避孕方法，懷孕風險非常高。愛護彼此的第一步，是把科學事實搞清楚，絕不要拿兩個人的未來去賭運氣。",
    takeaway: "體外射精與安全期皆不可靠，務必採用科學有效避孕方式。"
  },
  {
    id: "ch4_u16",
    unitId: "c4-u16",
    epLabel: "單元 16",
    title: "使用保險套會對身體不好嗎？",
    subtitle: "p.185–186 · 保險套正確觀念",
    scene: "s08",
    role: "boy",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u16.mp3",
    caption: "完全不會！合格的保險套經過嚴格醫療器材檢驗，不僅安全無害，更是目前唯一能同時有效避孕、又能預防性傳染病的防護工具。全程正確使用，才是真正的負責。",
    takeaway: "全程正確使用合格保險套，唯一能同時避孕與防性病的防護。"
  },
  {
    id: "ch4_u17",
    unitId: "c4-u17",
    epLabel: "單元 17",
    title: "墮胎是不好的事嗎？",
    subtitle: "p.187–189 · 生命倫理與身體權",
    scene: "s10",
    role: "narrator",
    side: "center",
    mood: "sad_conflict",
    audio: "assets/audio/ch4_u17.mp3",
    caption: "這是一個牽涉女性身體自主權、生命倫理與社會支持的深度議題。面對這樣沈重的選擇，我們更應該學習用同理與思辨去理解處境，而不是用簡單的標籤去一味指責。",
    takeaway: "用同理心與理性思辨理解複雜處境，不輕易貼標籤指責。"
  },
  {
    id: "ch4_u18",
    unitId: "c4-u18",
    epLabel: "單元 18",
    title: "婚前守貞真的好嗎？",
    subtitle: "p.190–191 · 價值觀與主體選擇",
    scene: "s02",
    role: "girl",
    side: "right",
    mood: "solemn_court",
    audio: "assets/audio/ch4_u18.mp3",
    caption: "這題從來沒有標準答案。重要的不是來自他人的壓力或伴侶的催促，而是你問自己：我現在真心想要什麼？我是否能為自己的決定感到安心？真正的價值，在於你擁有選擇權。",
    takeaway: "沒有標準答案，真正的價值在於「你擁有自主選擇權」。"
  },
  {
    id: "ch4_u19",
    unitId: "c4-u19",
    epLabel: "單元 19",
    title: "女生的性慾比男生低嗎？",
    subtitle: "p.192–193 · 打破性別刻板",
    scene: "s01",
    role: "mom",
    side: "left",
    mood: "warm_campus",
    audio: "assets/audio/ch4_u19.mp3",
    caption: "這個說法其實是刻板印象。研究告訴我們，每個人之間的個體差異，遠比性別差異大得多。無論男生還是女生，都擁有感受與表達自己情感需求的權利。",
    takeaway: "個體差異大於性別差異，放下刻板印象尊重彼此需求。"
  },
  {
    id: "ch4_u20",
    unitId: "c4-u20",
    epLabel: "單元 20",
    title: "在學校被傳是「公車」怎麼辦？",
    subtitle: "p.194–195 · 反蕩婦羞辱與校園霸凌",
    scene: "s11",
    role: "dad",
    side: "right",
    mood: "sad_conflict",
    audio: "assets/audio/ch4_u20.mp3",
    caption: "用貶低字眼造謠羞辱同學，是嚴重的性別暴力與校園性霸凌，錯的永遠是加害者與散播謠言的人。請立刻保留截圖與證據，告訴信任的老師與家人，絕對不要獨自忍耐。",
    takeaway: "造謠羞辱屬於性別暴力！保留證據並立即向師長家人求助。"
  },
  {
    id: "ch4_u21",
    unitId: "c4-u21",
    epLabel: "單元 21",
    title: "我遭受到性暴力了嗎？",
    subtitle: "p.196–197 · 辨識求助與療癒",
    scene: "s12",
    role: "narrator",
    side: "center",
    mood: "sad_conflict",
    audio: "assets/audio/ch4_u21.mp3",
    caption: "如果你心裡一直覺得哪裡怪怪的、很不舒服、很害怕，請相信自己的直覺。只要違背你的意願，那就是性暴力。這絕不是你的錯，請勇敢向輔導室、信任的大人或 113 專線求助。",
    takeaway: "違背意願就是性暴力，絕不是你的錯！求助專線：113／110／輔導室。"
  },
  {
    id: "ch4_outro_hope",
    unitId: "outro",
    epLabel: "希望尾聲",
    title: "你永遠值得被溫柔對待，你並不孤單",
    subtitle: "第四章 21 單元完整完結 · 前往 Threads 班級討論",
    scene: "s12",
    role: "girl",
    side: "center",
    mood: "warm_campus",
    audio: "assets/audio/ch4_outro_hope.mp3",
    caption: "恭喜你完成了第四章全部二十一個單元。願你帶著今天的勇氣與知識，在青春的路上更愛自己、也更懂得尊重別人。你永遠值得被溫柔對待，而你並不孤單。",
    takeaway: "🛡️ 安心求助管道：學校輔導室｜衛福部 113 保護專線｜110 報案"
  }
];
