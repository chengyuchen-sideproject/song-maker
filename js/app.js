/**
 * 歌曲製造機 Pro (Song Maker Pro)
 * 功能：
 * 1. 解析 YouTube 參考歌曲網址曲風基因 (預設：ICE & 李榮浩《王牌冤家》Live 版 lEKuorDbaCQ)
 * 2. 結合近期台股與美股話題 (輝達黃仁勳回歸、台積電 CoWoS、暴漲暴跌極致洗盤、關稅與聯準會、限空令多空對決)
 * 3. 一鍵生成 Suno AI 直接可用 Prompt (Style of Music, Title, Exclude, Custom Meta-Tag Lyrics)
 * 4. 支援 中文版 / 英文版 / 中英雙語對照 切換
 * 5. 生成 YouTube 高點閱建議標題、完整描述、時間軸與 SEO Hashtags
 * 6. 內建 Web Audio API 即時合成該曲風 Groove 伴奏預覽
 */

const KNOWN_YT_REFS = {
  "w0eKzj2agZc": {
    title: "Darin《Be What You Wanna Be》105 BPM 歐陸舞曲流行 × 你想當哪種股神都行！勵志神曲",
    bpm: 105,
    preset: "darin-bewhatyouwanna",
    vibe: "標誌性 105 BPM D 小調清脆拉丁風木吉他、彈跳歐陸舞曲 Europop 合成器弦樂 × Darin 清亮熱血排比點名副歌（「當沖客、波段手、存股族或夢想家！Day trader, swing trader, holder or a dreamer! 你想成為哪種股神都行！You can be just the trader you wanna be!」）× 找到專屬交易系統八連押勵志說唱！",
    dna: ["🌟 105 BPM D小調歐陸 Europop×彈跳合成器弦樂", "🔥 \"Be What You Wanna Be!\" 你想當哪種股神都行", "🎯 當沖/波段/存股排比點名×找到專屬系統", "🎤 清亮熱血歐陸男聲×勵志八連押流行說唱"]
  },
  "ZSM3w1v-A_Y": {
    title: "Timbaland ft. OneRepublic《Apologize》118 BPM 史詩弦樂 R&B × 現在道歉已經太遲了！覺醒神曲",
    bpm: 118,
    preset: "timbaland-apologize",
    vibe: "標誌性 118 BPM（59 Half-Time）C 小調淒美鋼琴、史詩交響大提琴弦樂與 Timbaland 招牌「Eh, eh, eh!」R&B 碎拍鼓點 × Ryan Tedder 穿透靈魂假音副歌（「現在想道歉已經太遲了！It's too late to apologize, it's too late! 管你假利多還是空頭嘴硬，現在認錯已經太遲了！」）× 砍掉妖股八連押史詩說唱！",
    dna: ["🎻 118 BPM C小調史詩鋼琴×交響大提琴弦樂", "🔥 \"It's Too Late to Apologize!\" 現在道歉太遲了", "🥁 Timbaland 招牌「Eh, eh!」R&B 碎拍重鼓", "🎤 Ryan Tedder 穿透靈魂假音×覺醒八連押說唱"]
  },
  "09R8_2nJtjg": {
    title: "Maroon 5《Sugar》120 BPM 復古迪斯可放克 × 國安糖漿！紅K來點甜頭神曲",
    bpm: 120,
    preset: "maroon5-sugar",
    vibe: "標誌性 120 BPM C♯ 大調甜蜜復古 Disco-Pop 弦樂、彈跳放克電吉他刷弦與 Slap Bass × Adam Levine 絲滑高亢假音副歌（「Sugar! Yes, please! 給我一口紅K甜頭跟國安糖漿！Won't you come and put it down on me?」）× 跌深反彈與高息甜頭八連押放克說唱！",
    dna: ["🍬 120 BPM C♯大調復古迪斯可放克×電吉他刷弦", "📈 \"Sugar! Yes, Please!\" 國安糖漿與紅K甜頭", "🎤 Adam Levine 絲滑高亢假音×甜蜜副歌爆發", "🕺 四拍迪斯可舞池律動×反彈慶功八連押說唱"]
  },
  "H7HmzwI67ec": {
    title: "Owl City & Carly Rae Jepsen《Good Time》126 BPM 陽光電音流行 × 進場永遠是好時機！男女對唱神曲",
    bpm: 126,
    preset: "owlcity-goodtime",
    vibe: "標誌性 126 BPM E♭ 大調陽光亮晶晶合成器 Riff、活力四拍 Dance-Pop 拍手鼓點 × Owl City 清亮男聲與 Carly Rae Jepsen 甜美活力女聲歡樂對唱副歌（「Whoa-oh-oh-oh! 紀律進場永遠是好時機！It's always a good time! 根本不用猜高低點！」）× 定期定額佛系複利八連押陽光說唱！",
    dna: ["☀️ 126 BPM E♭大調陽光合成器×四拍派對鼓點", "🎉 \"It's Always a Good Time!\" 紀律進場永遠是好時機", "🎤 Owl City × Carly Rae Jepsen 活力男女大合唱", "📈 定期定額不猜低點×陽光複利八連押說唱"]
  },
  "JKxn2ZukzwY": {
    title: "Alec Benjamin《Let Me Down Slowly》150 BPM 憂鬱吉他流行 × 要跌也請你慢慢跌！散戶求饒神曲",
    bpm: 150,
    preset: "alec-letmedown",
    vibe: "標誌性 150 BPM（75 Half-Time）C♯ 小調極簡憂鬱吉他分解和弦、輕快冷冽彈跳節拍 × Alec Benjamin 清澈脆弱少年高音副歌（「能不能找個方式，要跌也請你慢慢跌！Could you find a way to let me down slowly? 給散戶一點憐憫，別直接跳空跌停鎖死！」）× 控管倉位八連押走心說唱！",
    dna: ["🎸 150 BPM C♯小調極簡憂鬱吉他分解和弦", "📉 \"Let Me Down Slowly!\" 要跌也請你慢慢跌", "🙏 拒被跳空一字跌停鎖死×留扇門體面停損", "🎤 清澈脆弱少年高音×Half-Time 八連押說唱"]
  },
  "79RLkH3T8hg": {
    title: "Sasha Alex Sloan《Dancing With Your Ghost》75 BPM 深夜鋼琴催淚抒情 × 與未實現獲利的幽靈共舞",
    bpm: 75,
    preset: "sasha-dancingghost",
    vibe: "標誌性 75 BPM B 大調／G♯ 小調深夜孤獨純鋼琴、溫暖大提琴交響弦樂與緩慢心跳重鼓 × Sasha Alex Sloan 空靈脆弱氣音催淚副歌（「我整夜沒睡，告訴自己一切都會好起來！I stay up all night, tell myself I'm alright! 每晚我都與那抹未實現獲利的幽靈共舞！Every night I'm dancing with your ghost!」）× 深夜復盤八連押走心說唱！",
    dna: ["👻 75 BPM B大調深夜純鋼琴×催淚大提琴弦樂", "💔 \"Dancing With Your Ghost!\" 與未實現獲利幽靈共舞", "🌙 凌晨三點翻舊高點截圖×紙上富貴醒悟", "🎤 空靈脆弱女聲高音×深夜走心八連押說唱"]
  },
  "3AtDnEC4zak": {
    title: "Charlie Puth ft. Selena Gomez《We Don't Talk Anymore》100 BPM 熱帶流行 R&B × 我們不再報明牌了！男女對唱神曲",
    bpm: 100,
    preset: "charlie-wedonttalk",
    vibe: "標誌性 100 BPM C♯ 小調清爽熱帶風悶音電吉他撥弦、輕快 Tropical Pop-R&B 律動 × Charlie Puth 絲滑假音與 Selena Gomez 溫柔毒舌男女對唱副歌（「我們不再聊股票了！We don't talk anymore! 像從前那樣每天互相報明牌！」）× 戒掉群組明牌八連押清爽說唱！",
    dna: ["🎸 100 BPM C♯小調熱帶風悶音電吉他撥弦", "💔 \"We Don't Talk Anymore!\" 我們不再報明牌了", "🎤 Charlie Puth 絲滑假音×Selena Gomez 男女對唱", "🌴 Tropical Pop-R&B 律動×戒明牌八連押說唱"]
  },
  "3O1_3zBUKM8": {
    title: "Naughty Boy ft. Sam Smith《La La La》125 BPM 英倫 UK Garage × 捂起耳朵聽不見！空頭雜音 La La La",
    bpm: 125,
    preset: "naughtyboy-lalala",
    vibe: "標誌性 125 BPM F♯ 小調魔性洗腦人聲切片「La la, la la la la la na na na na na!」、俐落彈跳英倫 UK Garage 2-Step 鼓點與深沉 Sub-Bass × Sam Smith 絲滑空靈靈魂假音副歌（「我像小孩一樣捂起耳朵不聽胡扯！I'm covering my ears like a kid! 當空頭雜音毫無意義，我就唱著 La la la!」）× 屏蔽市場噪音八連押碎拍快嘴！",
    dna: ["🙉 125 BPM F♯小調魔性「La La La」洗腦切片", "🇬🇧 英倫 UK Garage 2-Step 碎拍×深沉 Sub-Bass", "🎧 \"Covering My Ears!\" 屏蔽空頭雜音死抱好股", "🎤 Sam Smith 絲滑靈魂假音×八連押碎拍說唱"]
  },
  "2ScH_wTrAS8": {
    title: "Asher Monroe《Here With You》130 BPM 閃耀夢幻電音 × 死抱飆股陪到底 (鑽石手不離不棄神曲)",
    bpm: 130,
    preset: "asher-herewithyou",
    vibe: "標誌性 130 BPM A 大調星光閃耀夢幻合成器、四拍輕快 Dance-Pop 重鼓與璀璨電音副歌 Drop × 清澈明亮高音男聲（「我就守在你身旁，絕不輕易放手離場！I'm right here with you! 穿過洗盤與風浪，這波複利主升段我陪你一起飛翔！」）× 鑽石手八連押電音快嘴！",
    dna: ["✨ 130 BPM A大調星光夢幻合成器×Dance-Pop", "💎 \"Right Here With You!\" 鑽石手死抱飆股陪到底", "🪩 璀璨四拍電音舞曲 Drop×浪漫副歌綻放", "🎤 清澈高音男聲×不離不棄八連押電音說唱"]
  },
  "cHHLHGNpCSA": {
    title: "Avicii《Waiting For Love》128 BPM 璀璨歐陸電音 × 等待多頭的奇蹟 (週一到週五洗盤盼主升段神曲)",
    bpm: 128,
    preset: "avicii-waitingforlove",
    vibe: "標誌性 128 BPM F♯ 小調清亮跳動電鋼琴和弦、史上最經典「週一到週五交易日倒數」神改編（Monday left me broken → 感謝老天終於等到星期五！）× Avicii 璀璨 Progressive House 史詩電音 Drop × 溫柔高亢男聲與八連押電音說唱！",
    dna: ["🎹 128 BPM F♯小調清亮跳動電鋼琴×Progressive House", "📅 \"Monday to Friday!\" 週一到週五交易日神改編", "⚡ Avicii 史詩璀璨電音 Drop×萬人舉手狂歡", "🎤 清亮高亢男聲副歌×等待主升段八連押說唱"]
  },
  "7wtfhZwyrcc": {
    title: "Imagine Dragons《Believer》125 BPM 震天戰鼓核爆搖滾 × 痛過才懂信仰！多頭信徒 (爆倉淬鍊重生神曲)",
    bpm: 125,
    preset: "dragons-believer",
    vibe: "標誌性 125 BPM B♭ 小調「咚、咚、啪！」震天跺腳戰鼓、連發機關槍節奏主歌（First things first / Second things second）× Dan Reynolds 核爆撕裂吼腔副歌（「痛！PAIN! 每次暴跌洗盤都把我練成鋼鐵信徒！You made me a believer, believer!」）× 爆倉淬鍊八連押戰鼓快嘴！",
    dna: ["🥁 125 BPM B♭小調「咚咚啪」震天跺腳戰鼓", "⚡ \"PAIN! You Made Me a Believer!\" 痛過淬鍊成神", "🔥 First/Second/Third Things 連發機關槍主歌", "🎤 Dan Reynolds 撕裂核爆吼腔×八連押重生快嘴"]
  },
  "GspDybPhOeY": {
    title: "Hawk Nelson《Sold Out》120 BPM 熱血流行搖滾 × 全部歐印！絕不回頭 (全力以赴信念戰歌)",
    bpm: 120,
    preset: "hawknelson-soldout",
    vibe: "標誌性 120 BPM E 小調疾馳清亮電吉他 Riff、震撼體育館鼓點與萬人 Whoa-oh-oh 大合唱 × 熱血爆發流行搖滾男主唱副歌（「我全心投入絕不退後！I'm sold out! All in on my conviction! 這條多頭信仰之路我全力以赴絕不回頭！」）× 紀律操盤八連押搖滾快嘴！",
    dna: ["🎸 120 BPM E小調疾馳電吉他×體育館搖滾鼓點", "🔥 \"I'm Sold Out!\" 不是賣飛而是對信念全力以赴", "🙌 萬人 Whoa-oh-oh 拍手大合唱×熱血副歌爆發", "🎤 清亮爆發流行搖滾嗓音×紀律操盤八連押說唱"]
  },
  "fXw0jcYbqdo": {
    title: "Bruno Mars《Talking to the Moon》76 BPM 深夜鋼琴靈魂抒情 × 對著月亮喊解套 (熬夜盯盤 To The Moon 神曲)",
    bpm: 76,
    preset: "bruno-talkingmoon",
    vibe: "標誌性 76 BPM C♯ 小調深夜孤獨純鋼琴、厚實深沉靈魂重鼓與澎湃交響弦樂 × Bruno Mars 撕裂深情男高音副歌（「深夜星光照亮我的房間，我獨自對著月亮祈禱！Talking to the moon, trying to get to you! 盼著這檔愛股何時能 To The Moon 帶我解套！」）× 熬夜盯夜盤八連押走心說唱！",
    dna: ["🌙 76 BPM C♯小調深夜純鋼琴×澎湃弦樂", "💔 \"Talking to the Moon!\" 深夜盯盤祈禱 To The Moon", "🎤 Bruno Mars 撕裂深情靈魂男高音×真假音轉換", "🕯️ 凌晨三點守倉信仰八連押走心說唱"]
  },
  "YykjpeuMNEk": {
    title: "Coldplay《Hymn For The Weekend》90 BPM 史詩鋼琴銅管 × 週末獲利慶功聖歌 (週五收盤紅K狂歡)",
    bpm: 90,
    preset: "coldplay-hymnweekend",
    vibe: "標誌性 90 BPM C 小調震撼鋼琴和弦、空靈女神和聲（Beyoncé 風格）× 史詩交響銅管弦樂與重拍律動鼓點 × Chris Martin 清澈高亢萬人副歌（「週五收盤獲利全入袋，感覺飛得這麼高！Feeling drunk and high, so high, so high!」）× 週末慶功八連押史詩說唱！",
    dna: ["🎹 90 BPM C小調震撼鋼琴×史詩銅管弦樂", "👼 Beyoncé 風格空靈女神開場和聲", "🥂 \"So High, So High!\" 週五收盤獲利慶功聖歌", "🎤 Chris Martin 清澈嗓音×萬人合唱八連押說唱"]
  },
  "cSnkWzZ7ZAA": {
    title: "Flo Rida《Whistle》104 BPM 陽光木吉他口哨 × 吹響多頭的哨音 (輕鬆數錢佛系贏家神曲)",
    bpm: 104,
    preset: "florida-whistle",
    vibe: "標誌性 104 BPM A 小調／C 大調陽光清爽木吉他掃弦、史上最洗腦口哨主旋律與輕快 Pop-Rap 節奏 × 慵懶自信副歌（「吹響多頭的哨音，Let me know! Blow the bull-run whistle, baby! 跟著陽光節奏慢慢佈局絕不急躁，紅K一路起飛我們吹著口哨數鈔票！」）× Flo Rida 風格八連押輕鬆派對說唱！",
    dna: ["😙 104 BPM 史上最洗腦陽光口哨主旋律", "🎸 清爽木吉他掃弦×輕快四拍 Pop-Rap 律動", "🌴 \"Start Real Slow!\" 慢慢佈局輕鬆數錢不焦慮", "🎤 Flo Rida 慵懶自信八連押流行說唱"]
  },
  "C-dvTjK_07c": {
    title: "Usher ft. Pitbull《DJ Got Us Fallin' In Love》120 BPM 夜店電音舞池 × 主力 DJ 讓我又愛上這波多頭",
    bpm: 120,
    preset: "usher-djgotusfallin",
    vibe: "標誌性 120 BPM G 小調 2010s 歐陸夜店電音合成器 Lead、強勁四拍 Dance-Pop 重低音 × Usher 絲滑 R&B 假音高音副歌（「因為今晚主力 DJ 讓我又愛上這波多頭！The DJ got us fallin' in love again! 雙手舉高跟著紅K節奏盡情搖擺！」）× Pitbull 風格 Mr. Wall Street 八連押派對快嘴！",
    dna: ["🎧 120 BPM G小調夜店電音合成器×四拍重鼓", "💘 \"DJ Got Us Fallin' In Love!\" 主力點火重燃愛火", "🎤 Usher 絲滑 R&B 假音高音×全場舉手大合唱", "🔥 Pitbull 風格 Mr. Wall Street 八連押派對快嘴"]
  },
  "0GoGcVs6pbU": {
    title: "Sia《Move Your Body (Single Mix)》128 BPM 狂暴電音舞池 × 讓資金動起來 (拒絕通膨輪動神曲)",
    bpm: 128,
    preset: "sia-moveyourbody",
    vibe: "標誌性 128 BPM B♭ 小調異國迷幻合成器 Riff、狂暴四拍 Electro-House 重低音 Drop × Sia 撕裂沙啞鐵肺女高音副歌（「讓資金動起來，讓資金動起來！Move your money, move your body! 甩開通膨的陰霾，今晚紅K舞池由我們主宰！」）× 資金輪動八連押電音快嘴！",
    dna: ["⚡ 128 BPM B♭小調異國合成器×狂暴 EDM Drop", "💸 \"Move Your Money!\" 拒絕通膨讓資金動起來", "🪩 強勁四拍舞池重低音×急促 Snare Roll 推升", "🎤 Sia 撕裂沙啞鐵肺女高音×八連押輪動快嘴"]
  },
  "7yBMlZw99WU": {
    title: "Delacey《Dream It Possible (夢想成真)》120 BPM 史詩鋼琴交響 × 跌過才懂飛翔，複利夢想成真",
    bpm: 120,
    preset: "delacey-dreamitpossible",
    vibe: "標誌性 120 BPM C 小調／E♭ 大調優雅純鋼琴分解和弦轉澎湃史詩交響弦樂與磅礴鼓點 × 清亮穿透女高音副歌（「我會奔跑，我會攀登，我會展翅翱翔！跌倒過才懂怎麼飛翔，當夢想成真誰也無法阻擋！Dream it possible!」）× 勵志複利八連押說唱，致敬堅持到底的財富自由夢！",
    dna: ["🎹 120 BPM 優雅純鋼琴前奏×史詩交響弦樂", "🌟 \"Dream It Possible!\" 跌過才懂飛翔", "🚀 \"I Will Run, Climb, Soar!\" 勢不可擋副歌", "🎤 清亮穿透女高音×複利夢想八連押說唱"]
  },
  "rYEDA3JcQqw": {
    title: "Adele《Rolling in the Deep》105 BPM 藍調靈魂戰鼓 × 深水洗盤裡的怒火 (絕地反擊神曲)",
    bpm: 105,
    preset: "adele-rollingdeep",
    vibe: "標誌性 105 BPM C 小調悶音木吉他刷弦、震撼跺腳戰鼓拍手與澎湃福音大合唱 × Adele 撕裂爆發靈魂女中音副歌（「我們本可擁有一切！在深水洗盤裡翻滾淬鍊絕不妥協！Rolling in the deep!」）× 藍調靈魂八連押反擊說唱，唱出深水區低接反殺空頭的霸氣！",
    dna: ["🎸 105 BPM C小調悶音木吉他×震撼跺腳戰鼓", "🔥 \"Rolling in the Deep!\" 深水洗盤淬鍊反殺", "🙌 澎湃福音大合唱×純拍手高潮堆疊", "🎤 撕裂爆發靈魂女聲×藍調八連押復仇說唱"]
  },
  "PKWHYLtmAGA": {
    title: "Ava Max《Salt》128 BPM 迪斯可電音舞曲 × 眼淚早已流乾，絕不交出籌碼 (女王覺醒神曲)",
    bpm: 128,
    preset: "avamax-salt",
    vibe: "標誌性 128 BPM F# 大調閃耀迪斯可弦樂、強勁四拍 Dance-Pop 重鼓與霓虹合成器 × Ava Max 鐵肺女王高音副歌（「我早流乾了鹽分，一滴眼淚都絕不浪費！I'm all out of salt, I'm not gonna cry!」）× 霸氣女王八連押舞曲說唱，面對洗盤笑看空軍跳腳！",
    dna: ["💎 128 BPM F#大調閃耀迪斯可弦樂×Dance-Pop", "🔥 \"All Out of Salt!\" 眼淚流乾絕不砍在地板", "🪩 強勁四拍霓虹舞池重鼓×女王氣場轉調", "🎤 鐵肺高音女聲×霸氣反擊八連押快嘴"]
  },
  "FM7MFYoylVs": {
    title: "The Chainsmokers & Coldplay《Something Just Like This》103 BPM Future Bass × 我只想穩穩賺，就像這樣",
    bpm: 103,
    preset: "chainsmokers-justlikethis",
    vibe: "標誌性 103 BPM B 小調溫暖電鋼琴前奏轉 The Chainsmokers 寬廣迷幻 Future Bass 鋸齒合成器 Drop × Chris Martin 溫柔英倫嗓音（「我不要當神話英雄在K線裡硬扛，我要的就只是這樣！Something just like this! Doo-doo-doo!」）× Coldplay 史詩電吉他 Solo，唱出佛系複利的極致浪漫！",
    dna: ["🎹 103 BPM B小調溫暖電鋼琴×Future Bass Drop", "✨ \"Something Just Like This!\" 佛系穩穩賺", "🎸 Coldplay 史詩清亮電吉他 Solo×萬人星海", "🎤 溫柔英倫敘事男聲×八連押複利說唱"]
  },
  "mk48xRzuNvA": {
    title: "The Script ft. will.i.am《Hall of Fame (名人堂)》85 BPM 史詩鋼琴交響 × 站上股神名人堂 (小散戶逆襲聖歌)",
    bpm: 85,
    preset: "script-halloffame",
    vibe: "標誌性 85 BPM G 小調史詩鋼琴迴旋 Riff、澎湃交響弦樂與磅礴大鼓 × The Script 熱血排比高音副歌（「站上股神名人堂！Standing in the Hall of Fame! 全世界都會記住你的名字在榜上閃亮！」）× will.i.am 式堅定勵志八連押說唱與「Be a champion!」萬人大合唱！",
    dna: ["🎹 85 BPM G小調史詩鋼琴 Riff×交響弦樂", "🏆 \"Standing in the Hall of Fame!\" 股神名人堂", "🔥 \"Be a Champion!\" 勵志排比萬人大合唱", "🎤 熱血英倫男聲×will.i.am 逆襲八連押說唱"]
  },
  "3q2IXr6fjh0": {
    title: "Olly Murs《That Girl》89 BPM 英倫復古放克流行 × 那檔被我賣飛的飆股 (嘴硬懊悔神曲)",
    bpm: 89,
    preset: "olly-thatgirl",
    vibe: "標誌性 89 BPM B♭ 小調輕快復古放克電吉他刷弦、清脆拍手與彈跳低音 × Olly Murs 迷人英倫假音跳躍副歌（「有一檔神股我居然親手讓她飛走！There's a stock, but I let her get away!」）× 賣飛自嘲八連押快嘴，笑中帶淚唱出所有散戶的共同痛點！",
    dna: ["🎸 89 BPM B♭小調英倫復古放克電吉他", "😭 \"The One I Let Get Away!\" 賣飛神股洗腦副歌", "👏 清脆拍手節奏×絲滑假音跳躍唱腔", "🎤 嘴硬自嘲八連押快嘴×下檔絕不放手"]
  },
  "4G6QDNC4jPs": {
    title: "Cascada《Everytime We Touch》142 BPM 歐陸電音 Eurodance × 每次碰均線就起飛 (回測暴衝聖歌)",
    bpm: 142,
    preset: "cascada-everytimewetouch",
    vibe: "標誌性 142 BPM A♭ 大調夢幻鋼琴前奏突轉狂飆歐陸電音 Eurodance Supersaw 合成器與四拍重鼓 × 清亮高亢女高音副歌（「每次一碰均線我就感覺全身通電起飛！Everytime we touch, I get this feeling!」）× Hands-Up 狂歡八連押快嘴，唱出回測即買點的極致爽感！",
    dna: ["🎹 142 BPM 夢幻鋼琴突轉 Eurodance Supersaw", "🚀 \"Everytime We Touch!\" 每次碰均線就起飛", "⚡ 四拍重鼓×Hands-Up 歐陸舞曲核爆 Drop", "🎤 清亮高亢女高音×狂歡八連押快嘴"]
  },
  "q0hyYWKXF0Q": {
    title: "Tones and I《Dance Monkey》98 BPM 魔性彈跳電鋼琴 × 別當主力跳舞猴 (拒被洗盤覺醒神曲)",
    bpm: 98,
    preset: "tones-dancemonkey",
    vibe: "標誌性 98 BPM F# 小調彈跳電鋼琴四和弦 Loop、清脆拍手與強勁 Dance-Pop 鼓點 × Tones and I 怪奇俏皮高張力女聲副歌（「莊家喊著：跳給我看，跳給我看，oh-oh-oh！這次我偏不當主力跳舞猴！」）× 辛辣吐槽洗盤八連押快嘴，反轉掌控籌碼主導權！",
    dna: ["🎹 98 BPM F#小調魔性彈跳電鋼琴 Loop", "🐒 \"Dance For Me, Oh-Oh-Oh!\" 拒當主力跳舞猴", "👏 清脆拍手停頓×怪奇俏皮高張力女聲", "⚡ 吐槽洗盤八連押快嘴×看空軍原地跳腳"]
  },
  "dZDj2CnG5dE": {
    title: "Ricky Martin《The Cup of Life (生命之盃)》120 BPM 拉丁森巴銅管 × 漲停之盃 (Go, Go, Go! Alé, Alé, Alé!)",
    bpm: 120,
    preset: "ricky-cupoflife",
    vibe: "標誌性 120 BPM 1998 世足賽史上最燃拉丁森巴戰鼓與炸裂銅管號角 × Ricky Martin 熱力高音副歌（「Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! 今晚就要舉起這座漲停之盃！」）× 萬人球場互動吶喊與嘉年華八連押快嘴，點燃牛市奪冠狂潮！",
    dna: ["🏆 120 BPM 拉丁森巴戰鼓×炸裂銅管號角", "🔥 \"Go, Go, Go! Alé, Alé, Alé!\" 萬人聖歌", "⚡ \"Do You Really Want It?\" 球場高燃互動", "🎤 熱力拉丁男高音×嘉年華八連押快嘴"]
  },
  "TT8vf1qi2uM": {
    title: "Shakira & Burna Boy《Dai Dai》(2026世足賽主題曲) 116 BPM Afrobeats × 拉丁狂歡 × 帶我飛世界盃牛市神曲",
    bpm: 116,
    preset: "shakira-daidai",
    vibe: "標誌性 116 BPM C# 小調非洲談話鼓與 Afrobeats 律動融合拉丁流行銅管 × Shakira 熱力穿透女聲副歌（「Dai! Dai! Dai! 帶我飛起來！跟著多頭節奏衝向雲端舞台！」）× Burna Boy 渾厚 Afrobeats 八連押霸氣說唱，打造 2026 世界盃等級的股市狂歡聖歌！",
    dna: ["⚽ 116 BPM 2026世足 Afrobeats×拉丁流行", "🔥 \"Dai! Dai! Dai!\" 帶我飛漲停萬人副歌", "🥁 非洲談話鼓×拉丁銅管體育場大合唱", "🎤 Shakira 穿透女聲×Burna Boy 渾厚說唱"]
  },
  "kJQP7kiw5Fk": {
    title: "Luis Fonsi ft. Daddy Yankee《Despacito》89 BPM 拉丁雷鬼頓 × 慢慢來，複利滾雪球 (慢就是快神曲)",
    bpm: 89,
    preset: "fonsi-despacito",
    vibe: "標誌性 89 BPM B 小調波多黎各木吉他前奏轉魔性 Reggaeton Dembow 雷鬼頓律動 × Luis Fonsi 絲滑深情副歌（「Des-pa-ci-to! 慢慢來！想要順著趨勢慢慢把部位建好，讓複利雪球一圈一圈悄悄越滾越高！」）× Daddy Yankee 式機關槍雷鬼頓八連押快嘴！",
    dna: ["🌴 89 BPM 波多黎各木吉他×Reggaeton 雷鬼頓", "🔥 \"Des-pa-ci-to!\" 慢就是快複利副歌", "⚡ \"Pasito a Pasito!\" 一步一步滾雪球", "🎤 絲滑拉丁男聲×Daddy Yankee 機關槍快嘴"]
  },
  "OPf0YbXqDm0": {
    title: "Mark Ronson ft. Bruno Mars《Uptown Funk》115 BPM 復古銅管放克 × 華爾街放克狂潮 (別不信，盯著紅K看！)",
    bpm: 115,
    preset: "bruno-uptownfunk",
    vibe: "標誌性 115 BPM D 小調 80s 復古 Slap Bass、炸裂銅管齊奏與機器人聲和聲 × Bruno Mars 式超狂傲放克互動唱腔（「我這波太燙！Hot damn! 連空頭巨龍都想直接退休不玩！別不信我，睜大眼睛盯著看！Don't believe me, just watch!」）× 霸氣放克連押說唱把空軍直接軋爆！",
    dna: ["🎺 115 BPM D小調 80s 銅管放克 Slap Bass", "🔥 \"I'm Too Hot! Hot Damn!\"", "😎 \"Don't Believe Me, Just Watch!\" 盯著紅K看", "🎤 狂傲放克男聲×炸場銅管連押說唱"]
  },
  "pRpeEdMmmQ0": {
    title: "Shakira ft. Freshlyground《Waka Waka》127 BPM 世界盃非洲拉丁戰鼓聖歌 × 跌倒站起來！",
    bpm: 127,
    preset: "shakira-wakawaka",
    vibe: "標誌性 127 BPM D 大調南非清脆節奏電吉他、世界盃狂歡戰鼓與部落合唱 × Shakira 式熱力女聲（「跌倒就站起來 Oh, oh! Tsamina mina, eh, eh! Waka waka, eh, eh! 這次換多頭站上大舞台！」）× 嘉年華連押說唱點燃全場逆襲氣勢！",
    dna: ["🥁 127 BPM D大調非洲拉丁世界盃戰鼓", "🔥 \"Waka Waka, Eh, Eh!\" 萬人狂歡合唱", "💪 跌倒拍拍灰塵再上馬×這次換多頭主場", "🎤 熱力女聲×嘉年華連押逆襲說唱"]
  },
  "kOkQ4T5WO9E": {
    title: "Calvin Harris ft. Rihanna《This Is What You Came For》124 BPM 閃電電音 House × 這就是你進場的理由",
    bpm: 124,
    preset: "calvin-whatyoucamefor",
    vibe: "標誌性 124 BPM A 小調璀璨 EDM House 合成器與經典「You, ooh-ooh!」人聲切片 Drop × Rihanna 式冷豔霸氣女聲（「寶貝，這就是你進場守候的感動！每次這檔飆股一發動，就像閃電劃破多頭夜空！」）× 高能電音連押說唱引爆突破瞬間！",
    dna: ["⚡ 124 BPM 音樂節 EDM House 舞曲", "🔥 \"Baby, This Is What You Came For!\"", "💥 \"You, Ooh-Ooh!\" 標誌性人聲切片 Drop", "🎤 冷豔霸氣女聲×高能電音連押說唱"]
  },
  "HCjNJDNzw8Y": {
    title: "Camila Cabello ft. Young Thug《Havana》105 BPM 拉丁爵士鋼琴 Pop × 那斯達克 Ooh Na-Na (半顆心在華爾街)",
    bpm: 105,
    preset: "camila-havana",
    vibe: "標誌性 105 BPM G 小調古巴拉丁鋼琴 Riff、微醺銅管與彈跳貝斯 × Camila Cabello 式慵懶性感女聲（「那斯達克，Ooh na-na! 我半顆心都留在那斯達克，剛從台北早盤飛去華爾街打卡！」）× Young Thug 式絲滑旋律 Trap 八連押饒舌！",
    dna: ["🎹 105 BPM G小調古巴拉丁鋼琴 Riff", "🔥 \"Nasdaq, Ooh Na-Na!\" 洗腦副歌", "🌃 台北早盤飛華爾街×半顆心留在美股", "🎤 慵懶性感女聲×Young Thug 絲滑說唱"]
  },
  "hT_nvWreIhg": {
    title: "OneRepublic《Counting Stars》122 BPM 民謠電音搖滾聖歌 × 不再數零錢，我們數漲停星光",
    bpm: 122,
    preset: "onerepublic-countingstars",
    vibe: "標誌性 122 BPM C♯ 小調木吉他鋼琴漸強轉狂飆四拍民謠搖滾舞曲鼓點 × Ryan Tedder 式穿透力高音副歌（「別再數著碎銀零錢，我們數著滿天星光閃耀！No more counting pennies, we'll be counting stars!」）×「Take that tuition, watch it burn!」熱血戰鼓與疾馳說唱！",
    dna: ["🌟 122 BPM C♯小調民謠×四拍搖滾舞曲", "✨ \"No More Counting Pennies, Counting Stars!\"", "🔥 暴跌讓我活得更痛快×學費化作燃料", "🎤 穿透高音男聲×疾馳體育館民謠說唱"]
  },
  "oyEuk8j8imI": {
    title: "Justin Bieber《Love Yourself》100 BPM 極簡電吉他×爵士小號 Pop-R&B × 爛股請你去愛你自己 (果斷停損毒舌神曲)",
    bpm: 100,
    preset: "bieber-loveyourself",
    vibe: "標誌性 100 BPM E 大調極簡清音指彈電吉他與 Bridge 溫暖弱音爵士小號獨奏 × Justin Bieber & Ed Sheeran 式輕柔毒舌口語唱腔（「如果你那麼愛自己吹捧的假利多跟演技，寶貝，你乾脆去愛你自己！Oh, baby, you should go and love yourself!」）× 慵懶吐槽說唱帥氣砍掉妖股、擁抱真正績優龍頭！",
    dna: ["🎸 100 BPM E大調極簡清音電吉他", "🎺 標誌性 Bridge 溫暖弱音爵士小號", "💅 \"You Should Go And Love Yourself!\"", "🎤 輕柔毒舌男聲×果斷停損吐槽說唱"]
  },
  "ZbZSe6N_BXs": {
    title: "Pharrell Williams《Happy》160 BPM 復古放克拍手靈魂樂 × 帳戶全紅好開心 (漲停數錢拍手神曲)",
    bpm: 160,
    preset: "pharrell-happy",
    vibe: "標誌性 160 BPM（80 Half-Time 搖擺律動）F 小調復古 Neo-Soul 拍手鼓組、溫暖風琴和弦與彈跳放克貝斯 × Pharrell 式陽光假音與福音大合唱（「Because I'm HAPPY! 帳戶衝破天花板像沒有屋頂的高樓，跟著節奏拍拍手！」）× 歡樂放克饒舌與「Bring me down? 門都沒有！」慶功洗腦神曲！",
    dna: ["👏 160 BPM 復古放克×Neo-Soul 拍手律動", "😄 \"Because I'm HAPPY!\" 帳戶全紅大合唱", "🎈 衝破天花板×空軍拉不動我半分毫", "🎤 陽光假音男聲×歡樂放克連押饒舌"]
  },
  "RBumgq5yVrA": {
    title: "Passenger《Let Her Go》76 BPM 指彈木吉他民謠搖滾 × 賣飛以後才懂她多好 (紙手心碎催淚神曲)",
    bpm: 76,
    preset: "passenger-lethergo",
    vibe: "標誌性 76 BPM G 大調清脆木吉他指彈與星光鐵琴前奏 × Passenger 式脆弱沙啞民謠男聲開場副歌（「只有在把飆股賣飛，才懂愛她有多煎熬！Only know you loved that stock when you let her go...」）× 溫柔走心民謠說唱與弦樂鼓組層層堆疊，唱盡砍在阿呆谷的撕心裂肺！",
    dna: ["🎸 76 BPM 指彈木吉他×星光鐵琴民謠", "💔 \"Only Know You Loved Her When You Let Her Go\"", "😢 砍在阿呆谷賣飛神股×深夜走心說唱", "🎻 沙啞脆弱男聲×溫暖弦樂漸強大合唱"]
  },
  "aJOTlE1K90k": {
    title: "Maroon 5 ft. Cardi B《Girls Like You》125 BPM 暖吉他 Pop-R&B × 就愛像你這樣的飆股 (鑽石手遇上女王饒舌)",
    bpm: 125,
    preset: "maroon5-girlslikeyou",
    vibe: "標誌性 125 BPM C 大調溫暖悶音清音電吉他分解和弦與彈跳鼓組 × Adam Levine 式絲滑假音副歌（「'Cause stocks like you run 'round with bulls like me! 因為像你這樣的飆股，只配像我這樣的多頭！I need a stock like you, yeah yeah!」）× Cardi B 式超霸氣連押女聲快嘴饒舌點燃漲停行情！",
    dna: ["🎸 125 BPM C大調暖吉他 Pop-R&B", "💎 \"I Need A Stock Like You, Yeah Yeah!\"", "👑 Cardi B 式霸氣女聲八連押快嘴", "🎤 絲滑假音男聲×火辣女王饒舌對撞"]
  },
  "QGJuMBdaqIw": {
    title: "Katy Perry《Firework》124 BPM 交響電音舞曲聖歌 × 帳戶點燃漫天煙火 (漲停爆發聖歌)",
    bpm: 124,
    preset: "katy-firework",
    vibe: "標誌性 124 BPM A♭ 大調璀璨交響弦樂鋪陳轉核爆歐陸電音舞曲副歌 × Katy Perry 式破頂高音大合唱（「'Cause baby, you're a FIREWORK! 你就是劃破夜空的漫天煙火，讓空頭驚呼 Oh, oh, oh!」×「Boom, boom, boom!」引爆全場）× 熱血連押電音說唱點燃突破行情！",
    dna: ["🎆 124 BPM 交響弦樂×歐陸電音舞曲", "🔥 \"Baby, You're A FIREWORK!\"", "💥 \"Boom, Boom, Boom!\" 突破量能引爆煙火", "🎤 破頂高音女聲×熱血連押 Dance-Rap"]
  },
  "chXJFjrl-Q4": {
    title: "Bon Jovi《Because We Can》108 BPM 體育館硬漢流行搖滾 × 因為我們做得到 (小散戶逆襲戰歌)",
    bpm: 108,
    preset: "bonjovi-becausewecan",
    vibe: "標誌性 108 BPM F 大調熱血體育館電吉他推進與重踏戰鼓 × Jon Bon Jovi 式沙啞硬漢萬人大合唱（「I don't wanna be another wave in the ocean, I am a rock! 我是屹立不搖的磐石，因為我們做得到！'Cause we can!」）× 底層逆襲熱血 Rap-Rock 說唱獻給不甘領死薪水的小散戶！",
    dna: ["🎸 108 BPM 體育館硬漢 Arena Pop-Rock", "🪨 \"I Am A Rock, Not Just A Grain Of Sand!\"", "🔥 \"因為我們做得到！\" 小散戶逆襲戰歌", "🎤 沙啞硬漢搖滾大合唱×熱血 Rap-Rock"]
  },
  "98WtmW-lfeE": {
    title: "Katy Perry《Teenage Dream》120 BPM 加州陽光電音流行搖滾 × 少年股神之夢 (主升段青春狂飆)",
    bpm: 120,
    preset: "katy-teenagedream",
    vibe: "標誌性 120 BPM B♭ 大調閃耀電吉他前奏與 Max Martin 級陽光 Synth-Pop 律動 × Katy Perry 式極致暢快青春爆發副歌（「You make me feel like I'm living a Teenage Dream! 你讓我感覺活在最狂的少年股神夢境，帶著籌碼一路狂飆永遠別回頭看！」）× 陽光疾馳說唱唱出主升段翻倍的純粹快樂！",
    dna: ["🌅 120 BPM 加州陽光 Synth-Pop×Pop-Rock", "✨ \"Living A Teenage Dream!\" 少年股神夢", "🚀 主升段突破起飛×永遠別再回頭看", "🎤 暢快青春女高音×陽光連押流行說唱"]
  },
  "CevxZvSJLk8": {
    title: "Katy Perry《Roar》90 BPM 叢林戰鼓力量流行聖歌 × 聽見我的多頭怒吼 (散戶王者覺醒)",
    bpm: 90,
    preset: "katy-roar",
    vibe: "標誌性 90 BPM B♭ 大調震撼重踏戰鼓與清脆節奏鋼琴 × Katy Perry 式高亢爆發女聲大合唱（「I got the eye of the tiger, a fighter, dancing through the fire! 因為我才是最後的王者，你將聽見我的多頭怒哮！ROAR!」）× 霸氣覺醒說唱宣告從溫順韭菜蛻變為叢林王者！",
    dna: ["🦁 90 BPM 叢林戰鼓×力量流行 Power-Pop", "🔥 \"You're Gonna Hear Me ROAR!\"", "🐯 猛虎之眼×火海起舞→散戶王者覺醒", "🎤 高亢爆發女聲×霸氣體育館說唱"]
  },
  "bkx9kCdaaMg": {
    title: "One Direction《Midnight Memories》155 BPM 80s 體育館拍手硬式搖滾 × 午夜夜盤回憶錄",
    bpm: 155,
    preset: "oned-midnight",
    vibe: "標誌性 155 BPM（78 Half-Time）F♯ 小調 80 年代體育館重踏鼓點與萬人拍手硬式搖滾吉他 Riff × 男團熱血嘶吼大合唱（「Midnight Memories, oh-oh-oh! 午夜夜盤的回憶！Do it, do it, do it, do it!」）× 熬夜盯美股夜盤與兄弟並肩作戰的熱血搖滾說唱！",
    dna: ["🎸 155 BPM 80s 體育館拍手硬式搖滾", "🌙 \"Midnight Memories, Oh-Oh-Oh!\"", "☕ 凌晨兩點盯美股夜盤×戰友不睡覺狂歡", "🎤 男團熱血大合唱×疾馳 Pop-Rock 說唱"]
  },
  "PstrAfoMKlc": {
    title: "Christina Aguilera《Fighter》95 BPM 交響弦樂×硬核電吉他戰歌 × 感謝主力把我練成戰士",
    bpm: 95,
    preset: "christina-fighter",
    vibe: "標誌性 95 BPM E 小調巴洛克緊張弦樂開場轉狂暴硬式搖滾失真電吉他 Riff × Christina Aguilera 式炸裂鐵肺靈魂高音怒吼（「Makes me that much stronger! 謝謝你的洗盤背叛，把我練成真正的戰士 Fighter！」）× 硬派 Rap-Rock 說唱痛快反擊！",
    dna: ["🎸 95 BPM 交響弦樂×硬式搖滾電吉他", "🔥 \"Thanks For Making Me A FIGHTER!\"", "⚔️ 感謝主力洗盤背叛→煉出鋼鐵交易戰士", "🎤 炸裂鐵肺靈魂怒吼×硬核 Rap-Rock 說唱"]
  },
  "F90Cw4l-8NY": {
    title: "Bastille《Pompeii》127 BPM 史詩英倫電音搖滾聖歌 × 閉上眼就沒賠錢 (股災古城樂觀主義)",
    bpm: 127,
    preset: "bastille-pompeii",
    vibe: "標誌性 127 BPM A 大調萬人部落合唱開場（「Eh, eh, oh, eh, oh!」）與疾馳英倫 Indie Synth-Pop 戰鼓 × 史詩級洗腦副歌（「But if you close your eyes, does it almost feel like nothing changed at all? 只要閉上雙眼，是不是感覺一切都沒改變！」）× 龐貝古城史詩說唱唱出在股災廢墟裡重建紀律！",
    dna: ["🌋 127 BPM 英倫 Indie Synth-Pop 聖歌", "🗣️ \"Eh, Eh, Oh, Eh, Oh!\" 萬人合唱", "🙈 \"只要閉上雙眼，就感覺一切都沒改變\"", "🥁 疾馳體育館戰鼓×股災廢墟重建說唱"]
  },
  "fLexgOxsZu0": {
    title: "Bruno Mars《The Lazy Song》88 BPM 陽光雷鬼口哨 Pop × 今天我不想看盤佛系躺平神曲",
    bpm: 88,
    preset: "bruno-lazysong",
    vibe: "標誌性 88 BPM B 大調海島雷鬼反拍烏克麗麗與俏皮吹口哨前奏 × Bruno Mars 式慵懶幽默大合唱副歌（「Today I don't feel like trading anything! 今天我真的不想下任何一筆單，關掉軟體躺平最舒坦！」）× 佛系雷鬼說唱道出「不手賤亂沖反而賺最多」的最高境界！",
    dna: ["🏝️ 88 BPM 海島雷鬼×俏皮吹口哨 Pop", "🛌 \"Today I Don't Feel Like Trading Anything!\"", "😎 關掉看盤軟體躺平×不手賤反而賺最多", "🎤 慵懶幽默男聲×輕鬆海島雷鬼說唱"]
  },
  "LjhCEhWiKXk": {
    title: "Bruno Mars《Just The Way You Are》109 BPM 浪漫鋼琴 R&B Pop × 就愛你這支飆股本來的樣子",
    bpm: 109,
    preset: "bruno-justtheway",
    vibe: "標誌性 109 BPM F 大調清脆鋼琴節奏和弦與輕快 Hip-Hop 鼓點 × Bruno Mars 式溫柔深情流行 R&B 告白副歌（「When I see your chart, there's not a thing that I would change! 就愛你這支飆股本來的樣子！」）× 絲滑浪漫 R&B 說唱獻給長抱核心績優股的鑽石手真愛！",
    dna: ["🎹 109 BPM F大調清脆鋼琴×R&B Pop", "💖 \"Just The Way You Are!\" 鑽石手告白", "📈 不追妖股一夜情×偏愛穩健績優股", "🎤 溫柔靈魂男聲×絲滑浪漫 R&B 說唱"]
  },
  "hLQl3WQQoQ0": {
    title: "Adele《Someone Like You》135 BPM 催淚純鋼琴靈魂抒情 × 賣飛千金股的釋懷告別",
    bpm: 135,
    preset: "adele-someonelikeyou",
    vibe: "標誌性 A 大調流淌鋼琴分解和弦（135 BPM 雙倍拍／68 BPM 慢板靈魂張力）× Adele 式極致沙啞催淚女中音爆發副歌（「Never mind, I'll find a winner just like you! 沒關係，我會找到下一檔飆股像你一樣！」）× 細膩走心說唱道盡賣飛飆股的遺憾與成熟釋懷！",
    dna: ["🎹 A大調催淚純鋼琴分解和弦", "😭 \"Never Mind, I'll Find Someone Like You\"", "💔 賣飛翻倍千金股×含淚祝福與釋懷", "🎤 沙啞靈魂女高音×深夜走心敘事 Rap"]
  },
  "Xn676-fLq7I": {
    title: "Kelly Clarkson《Stronger (What Doesn't Kill You)》116 BPM 核爆流行搖滾電音 × 殺不死我的崩盤只會讓我更強大",
    bpm: 116,
    preset: "kelly-stronger",
    vibe: "標誌性 116 BPM 動感 Electropop 合成器推進轉炸裂 Pop-Rock 電吉他音牆 × Kelly Clarkson 式鐵肺女高音爆發副歌（「What doesn't kill you makes you stronger! 殺不死我的暴跌洗盤只會讓我更強大！空手等待不代表孤單！」）× Bridge「你把我洗下車的那天，正是我逆襲的開始」× 硬派逆襲說唱！",
    dna: ["💪 116 BPM Electropop×Pop-Rock 鐵肺戰歌", "🔥 \"What Doesn't Kill You Makes You Stronger!\"", "🛡️ 殺不死我的暴跌洗盤→紀律戰士覺醒", "🎸 炸裂失真吉他副歌×熱血逆襲快嘴 Rap"]
  },
  "0ijm2Xui5N8": {
    title: "ADÉLA《Ain't In LA》140 BPM Y2K 重低音 Club Pop × 真贏家不在華爾街",
    bpm: 140,
    preset: "adela-aintinla",
    vibe: "標誌性 140 BPM Y2K 潮流重低音碎拍與震撼重低音砲 Refrain（「Uh, back it up! Honda Civic doin' donuts in the rain!」）× 態度爆棚副歌（「It's all a lie! 最強的操盤手根本不在華爾街跟 L.A.！」）× 草根獨立交易員反骨宣言「寧當無名贏家也不當跟風羊群」！",
    dna: ["🔊 140 BPM Y2K 重低音碎拍 Club Pop", "🏎️ \"Honda Civic Doin' Donuts In The Rain\"", "🔥 \"最強的贏家不在華爾街與 L.A.！\"", "💅 草根反骨宣言×酷帥快嘴說唱"]
  },
  "366CV87TguE": {
    title: "Bebe Rexha & Faithless《New Religion》128 BPM 霓虹電音 House × Ｋ線新信仰狂潮",
    bpm: 128,
    preset: "beberexha-newreligion",
    vibe: "標誌性 128 BPM Faithless 級歐陸迷幻電音合成器與炸裂四拍 House 舞池重拍 × Bebe Rexha 穿透力高亢女聲聖歌（「I feel the beat, it's like a new religion! 紀律與複利就是我的新信仰！」）× 深夜美股霓虹螢幕氛圍搭配電音快嘴說唱，全場腎上腺素拉滿！",
    dna: ["⚡ 128 BPM 霓虹 Deep House / EDM", "⛪ \"It's Like A New Religion!\"", "🌃 深夜美股霓虹交易室×複利新信仰", "🎤 穿透力高亢女聲×電音律動說唱"]
  },
  "RGq8HhCxYrM": {
    title: "Alex Warren《PASSENGER》熱血 Pop-Folk Rock × 拒當散戶乘客搶回方向盤",
    bpm: 136,
    preset: "alexwarren-passenger",
    vibe: "標誌性 136 BPM 疾馳民謠流行搖滾鼓點與木吉他推進 × Alex Warren 式沙啞熱血吶喊副歌（「How do I drive from the passenger side? Woop-woop! 坐在副駕駛座我怎麼開這台車？幫主力圓夢那我的夢想呢！」）× 撕心裂肺 Bridge「I try, try, try」後帥氣奪回投資方向盤！",
    dna: ["🚗 136 BPM 熱血 Pop-Folk 搖滾推進", "🔥 \"Drive From The Passenger Side! (Woop-woop!)\"", "🎯 拒當被動韭菜乘客×奪回操盤方向盤", "🎤 沙啞靈魂吶喊×清醒覺醒說唱"]
  },
  "DLV8FpyxZPQ": {
    title: "Ashe《Stop The Wedding!》戲劇交響流行 Orchestral Pop × 快撤單別跟爛股結婚！",
    bpm: 134,
    preset: "ashe-stopthewedding",
    vibe: "標誌性 134 BPM 宏大電影級交響弦樂與緊湊心跳鼓點 × 音樂劇般戲劇張力女聲大合唱（「The warning signs are flashing now! Stop the wedding! 快取消這筆下單，別跟爛股票結婚！」）× 揭穿假利多冰山陷阱，在委託成交前一秒果斷撤單逃跑！",
    dna: ["🎻 134 BPM 戲劇交響流行弦樂", "🚨 \"Stop The Wedding! (Ah-ah!)\"", "🧊 識破假利多冰山×最後一秒撤單逃生", "🎭 百老匯電影感大合唱×清醒風控說唱"]
  },
  "aSugSGCC12I": {
    title: "Sabrina Carpenter《Manchild》俏皮鄉村 Synth-Pop × 股市巨嬰毒舌吐槽神曲",
    bpm: 123,
    preset: "sabrina-manchild",
    vibe: "標誌性「Ha, oh boy!」俏皮口白開場 × 123 BPM 輕快復古鄉村融合 Synth-Pop 彈跳律動 × 毒舌又洗腦副歌（「Man-child! 股市巨嬰！從來不懂設停損，賺錢吹牛賠錢哭！」）× 超魔性 Bridge 互動合唱「Amen, hey, men!」配犀利說唱把巨嬰散戶吐槽到笑翻！",
    dna: ["🤠 123 BPM 復古鄉村×Synth-Pop", "🍼 \"Man-Child!\" 股市巨嬰洗腦副歌", "💅 俏皮毒舌吐槽×拒絕當免費明牌保母", "🙏 \"Amen, Hey, Men!\" 魔性互動合唱"]
  },
  "U8QhB8_0t2g": {
    title: "Benson Boone《Mystical Magical》80s 復古 Glam Pop-Rock × 魔幻主升段漲停狂歡",
    bpm: 126,
    preset: "benson-mystical",
    vibe: "標誌性 126 BPM 80s 復古華麗搖滾合成器與彈跳電貝斯（化用《Physical》經典洗腦旋律線）× Benson Boone 式高亢假音嘶吼與超戲劇化副歌（「Moonbeam ice cream! 這波主升段簡直 Mystical, Magical!」）× 吐槽盤面冷暴力洗盤後毫無預警噴出漲停的魔幻爽感！",
    dna: ["✨ 126 BPM 80s 復古 Glam Pop-Rock", "🍦 \"Moonbeam Ice Cream! Mystical Magical!\"", "🚀 橫盤冷暴力→無預警噴出漲停爽感", "🎤 炸裂搖滾假音高音×輕快節奏說唱"]
  },
  "V9PVRfjEBTI": {
    title: "Billie Eilish《BIRDS OF A FEATHER》80s 夢幻 Indie Synth-Pop × 鑽石手死抱到進墳墓",
    bpm: 105,
    preset: "billie-birds",
    vibe: "標誌性 105 BPM 溫暖陽光 80s 復古 New Wave 合成器與清脆吉他撥弦 × Billie 式貼耳氣音層次和聲與催淚高音爆發（「Birds of a feather, we should stick together! 鑽石手死抱到底，I'll hold you 'til the day that I die!」）× 穿插溫暖走心說唱，把長線存股與股市戰友不離不棄的偏執浪漫唱進骨子裡！",
    dna: ["🪶 105 BPM 80s 夢幻 Indie Synth-Pop", "💎 \"Birds Of A Feather, Stick Together\"", "🕊️ 鑽石手長抱到進墳墓×陽光催淚感", "🎤 貼耳氣音飆高音×走心旋律說唱"]
  },
  "ko70cExuzZM": {
    title: "Taylor Swift《The Fate of Ophelia》華麗 Synth-Pop 舞曲 × 逃離歐菲莉亞斷頭宿命",
    bpm: 124,
    preset: "taylor-ophelia",
    vibe: "標誌性鼓捲與小調鋼琴開場，瞬間展開 124 BPM Max Martin 級華麗 Synth-Pop / Funk New Wave 重貝斯舞曲律動 × 史詩級救贖副歌（「Saved my heart from the fate of Ophelia! 救我逃離山頂套牢溺水的宿命！」）× 洗腦互動和聲「Keep it 100 on the land, the sea, the sky」與犀利說唱聯手改寫散戶悲劇！",
    dna: ["👑 124 BPM 華麗 Synth-Pop 舞曲貝斯", "🎭 \"Saved From The Fate of Ophelia\"", "🌊 拒絕山頂套牢溺水×主升段逆轉勝", "✨ \"Keep It 100\" 洗腦互動大合唱"]
  },
  "82-jTNka3uc": {
    title: "Ariana Grande《hate that i made you love me》絲絨暗黑 Synth-Pop R&B × 飆股女王暈船告誡",
    bpm: 96,
    preset: "ariana-hatethatimadeyouloveme",
    vibe: "標誌性 96 BPM 暗黑迷幻 Synth-Pop × 絲絨氣音 R&B 層次和聲與清脆 Trap 鼓點 × 冷豔致命副歌（「Yeah, I, I, I, hate that I made you love me / 怪我讓你愛上我的 K 線紅，可我甚至都沒怎麼動！」）× 穿插清醒冷冽說唱揭穿追高暈船的致命幻覺，Bridge 一句「I don't really think so」氣場拉滿！",
    dna: ["🌙 96 BPM 絲絨暗黑 Synth-Pop R&B", "💎 \"Hate That I Made You Love Me\"", "💋 飆股女王冷豔獨白×散戶暈船陷阱", "🎤 空靈海豚音和聲×清醒 Trap 說唱"]
  },
  "5fjjOfgPLg4": {
    title: "Wiz_H 張子豪《說唱入門教學2.0》反諷毒舌教學 Trap × 韭菜入門教學2.0",
    bpm: 129,
    preset: "wizh-rap101",
    vibe: "標誌性一本正經口白開場（「OK 今天給大家帶來一個股市入門教學2.0，只要照著這套反指標做，賠錢會變得像呼吸一樣簡單！」）× 129 BPM 炸場重低音 808 現代 Trap 律動 × 洗腦反諷副歌（「Woo 沒難度！簡單函數，買在高點的愛因斯坦！」）× 後半段氣場全開展現真正風控實力（「足夠鋒利所以需要刀鞘，上坡路就低著頭，Little kid be humble！」）",
    dna: ["🎓 129 BPM 反諷教學系炸場 Trap", "🔥 \"沒難度！簡單函數，股市的愛因斯坦\"", "🤡 辛辣吐槽假股神×跟風抄明牌", "🗡️ \"上坡路低著頭，Little Kid Be Humble\""]
  },
  s8QYxmpuyxg: {
    title: "Avril Lavigne《My Happy Ending》硬派後油漬流行龐克 × 財富自由破滅吐槽說唱",
    bpm: 112,
    preset: "avril-happyending",
    vibe: "標誌性「Oh-oh, oh-oh!」悶音失真電吉他切分前奏與強勁搖滾鼓點 (112 BPM) × 副歌爽感爆棚的艾薇兒式怒吼（「So much for my happy ending! 說好的財富自由大結局呢！」）× 犀利吐槽男聲快嘴 Rap 拆穿法說會變法會與利多出盡的殘酷真相！",
    dna: ["🎸 112 BPM 後油漬龐克悶音電吉他", "🔥 \"So Much For My Happy Ending!\"", "😤 說好的財富自由大結局呢！", "🎤 艾薇兒式酷帥怒吼×犀利吐槽 Rap"]
  },
  "0G3_kG5FFfQ": {
    title: "Avril Lavigne《When You're Gone》鋼琴弦樂催淚搖滾抒情 × 本金離去後的走心說唱",
    bpm: 75,
    preset: "avril-whenyouregone",
    vibe: "標誌性淒美鋼琴獨奏與大提琴弦樂鋪陳 (75 BPM) × 副歌史詩級失真電吉他與艾薇兒式撕心裂肺高音（「When you're gone, 當多頭離去、本金不見以後，螢幕上每一根Ｋ線都好想念你」）× 中段走心敘事男聲 Rap 唱出爆倉後的沉澱與浴火重生！",
    dna: ["🎹 75 BPM 淒美鋼琴×交響弦樂搖滾", "😭 \"When You're Gone!\" 當多頭與本金離去", "🎸 史詩級電吉他爆發×撕裂高音", "🎤 艾薇兒式催淚女聲×深夜走心說唱"]
  },
  "VT1-sitWRtY": {
    title: "Avril Lavigne《Wish You Were Here》催淚深情流行龐克搖滾 × 賣飛在起漲點的吶喊說唱",
    bpm: 82,
    preset: "avril-wishyouwerehere",
    vibe: "清脆心碎木吉他刷弦與脆弱真誠女聲主歌 (82 BPM) × 副歌核爆級失真電吉他音牆與撕裂吶喊（「Damn, damn, damn! 真希望我的持股還在車上，I wish you were here!」）× 中段走心男聲快嘴 Rap 唱出砍在阿呆谷、眼睜睜看著飆股鎖漲停的痛徹心扉！",
    dna: ["💔 \"Damn, Damn, Damn! 賣飛在起漲點\"", "🎸 82 BPM 木吉他抒情轉核爆流行龐克", "🚀 \"I Wish You Were Here!\" 盼持股還在車上", "🎤 艾薇兒式撕裂高音×走心快嘴 Rap"]
  },
  X8COjmk4Jkg: {
    title: "KAFE.HU & KEY.L 劉聰《經濟艙》微醺詩意爵士說唱 × 雲層之上治癒副歌",
    bpm: 82,
    preset: "kafehu-economycabin",
    vibe: "溫暖爵士電鋼琴與薩克斯風微醺律動 (82 BPM) × KAFE.HU 磁性低沉意識流詩意敘事 Flow（「46A 我靠窗邊坐下，散戶坐在經濟艙面子傷不傷，我說這是通往財富自由的方向」）× KEY.L 劉聰靈魂穿透旋律副歌（「撥不通的電話，遍布Ｋ線的晚上，跟我輕輕唱，就算你在經濟艙」）",
    dna: ["✈️ \"46A 散戶坐在經濟艙\"", "🎷 82 BPM 詩意爵士鋼琴×Boom-Bap", "📞 \"撥不通的電話，遍布星辰的晚上\"", "🎤 KAFE.HU 磁性敘事×劉聰靈魂副歌"]
  },
  ktvTqknDobU: {
    title: "Imagine Dragons《Radioactive》末日工業戰鼓 Dubstep-Rock × 核爆級算力軋空說唱",
    bpm: 136,
    preset: "dragons-radioactive",
    vibe: "標誌性空靈木吉他前奏與深吸一口氣（「I'm waking up to ash and dust...」）× 136 BPM 震耳欲聾的末日體育館大鼓與失真 Dubstep 重低音 Drop × 爆發力嘶吼男主唱（「Welcome to the new age! Radioactive!」）與硬核炸裂快嘴 Rapper 雙軌轟炸",
    dna: ["☢️ 深呼吸開盤×末日工業重低音 Drop", "🥁 136 BPM 震天體育館戰鼓×Dubstep-Rock", "🔥 \"Welcome To The New Age!\" AI新紀元", "⚡ \"Radioactive!\" 核爆級嘶吼×快嘴 Rap"]
  },
  "5NPBIwQyPWE": {
    title: "Avril Lavigne《Complicated》Y2K 滑板流行搖滾 × 叛逆女聲吐槽 × 雙倍速快嘴 Rap",
    bpm: 78,
    preset: "avril-complicated",
    vibe: "標誌性「Uh-huh, life's like this!」清脆木吉他刷弦與 Boom-Bap 搖滾鼓點 (78 BPM) × 艾薇兒式酷帥叛逆女聲吐槽裝模作樣的假股神 ×「Why'd you have to go and make things so complicated?」爆發力失真電吉他大合唱 × 156 BPM 雙倍速快嘴 Rap 交鋒",
    dna: ["🛹 \"Uh-huh, Market's Like This!\"", "🎸 Y2K 木吉他刷弦×流行龐克搖滾", "🙄 \"Why'd You Make It So Complicated?\"", "⚡ 叛逆酷女聲×雙倍速吐槽快嘴 Rap"]
  },
  dvgZkm1xWPE: {
    title: "Coldplay《Viva La Vida》史詩巴洛克交響弦樂 × 教堂鐘聲定音鼓 × 股神王朝史詩說唱",
    bpm: 138,
    preset: "coldplay-viva",
    vibe: "標誌性斷奏巴洛克交響小提琴與大提琴齊奏 × 138 BPM 磅礴定音鼓與教堂大鐘敲響 × 英倫搖滾史詩敘事男聲（「I used to rule the world...」）與激昂敘事快嘴 Rap ×「Whoa-oh-oh-oh-oh!」五萬人體育館聖歌大合唱",
    dna: ["🎻 標誌性巴洛克交響弦樂齊奏", "🔔 138 BPM 教堂大鐘×磅礴定音鼓", "👑 \"I Used To Rule The World!\"", "🏟️ \"Whoa-oh-oh-oh!\" 萬人聖歌大合唱"]
  },
  kXYiU_JCYtU: {
    title: "Linkin Park《Numb》千禧 Nu-Metal 合成器 × 撕裂嘶吼高音 × 雙主唱交錯 Rap-Rock",
    bpm: 110,
    preset: "lp-numb",
    vibe: "標誌性空靈電子合成器前奏 Loop × 110 BPM 厚重失真 Nu-Metal 電吉他音牆與炸裂真鼓 × Mike 式冷靜犀利快嘴 Rap 與 Chester 式靈魂撕裂高音嘶吼（「I've become so numb!」）雙軌交錯對撞",
    dna: ["🎹 標誌性空靈電子合成器 Riff", "🎸 110 BPM 厚重 Nu-Metal 吉他音牆", "🔥 \"I've Become So Numb!\" 撕裂嘶吼", "🎤 雙主唱 Mike 快嘴×Chester 高音交疊"]
  },
  bo_efYhYU2A: {
    title: "Lady Gaga & Bradley Cooper《Shallow》木吉他深情男女對唱 × 靈魂撕裂高音 × 走心股市說唱",
    bpm: 96,
    preset: "gaga-shallow",
    vibe: "溫暖指彈木吉他與現場萬人歡呼開場 × 96 BPM 粗獷滄桑男聲低語與深情女聲對話 × 走心敘事 Melodic Rap 主歌 × Bridge「Ah-ah-ah-ah, ah-aaaaah!」核爆級女高音嘶吼破頂 ×「We're far from the shallow now!」體育館大合唱",
    dna: ["🎸 溫暖指彈木吉他×鋼琴搖滾", "👩‍❤️‍👨 滄桑男聲×鐵肺女聲靈魂對唱", "🔥 \"Ah-ah-ah-aaaah!\" 核爆高音 Bridge", "🌊 \"We're Far From The Shallow Now!\""]
  },
  qrO4YZeyl0I: {
    title: "Lady Gaga《Bad Romance》暗黑歌劇電音 Synth-Pop × 股市虐戀雙人說唱",
    bpm: 119,
    preset: "gaga-badromance",
    vibe: "標誌性歌劇合成器前奏與「Oh-oh-oh-oh-oh, caught in a bad romance!」× 119 BPM 狂暴工業電音鋸齒 Bass 與四四拍重鼓 × 超洗腦「Rah-rah-ah-ah-ah, Roma-roma-ma」咒語 Hook × 女王低沉戲劇唸唱與硬派快嘴 Rapper 雙軌對撞",
    dna: ["👑 \"Rah-rah-ah-ah-ah!\" 洗腦咒語", "🎹 119 BPM 暗黑歌劇電音 Synth-Pop", "💔 \"Caught in a Bad Romance!\" 股市虐戀", "⚡ 法語戲劇 Bridge × 炸裂快嘴 Rap"]
  },
  Thzt3Hi6ihM: {
    title: "Michael Jackson《Thriller (顫慄)》80s 暗黑放克合成器 × 午夜崩盤驚悚饒舌",
    bpm: 118,
    preset: "mj-thriller",
    vibe: "標誌性午夜狼嚎與木門嘎吱聲開場 × 118 BPM 傳奇 Minimoog 放克合成器 Bassline 與銅管齊奏 × 流行之王爆發力律動唱腔與緊湊 Funk-Rap 交錯 ×「'Cause this is Thriller, Thriller night!」萬人殭屍舞步副歌 × 結尾 Vincent Price 莊家低沉恐怖獨白與邪惡狂笑",
    dna: ["🧟 80s Minimoog 暗黑放克 Bassline", "🕺 118 BPM 流行之王律動×Funk-Rap", "🌕 \"'Cause This Is Thriller Night!\"", "🦇 結尾莊家低音恐怖獨白+邪惡笑聲"]
  },
  sOnqjkJTMaA: {
    title: "Michael Jackson《Thriller (Official 4K MV)》80s 暗黑放克合成器 × 午夜崩盤驚悚饒舌",
    bpm: 118,
    preset: "mj-thriller",
    vibe: "標誌性午夜狼嚎與木門嘎吱聲開場 × 118 BPM 傳奇 Minimoog 放克合成器 Bassline 與銅管齊奏 × 流行之王爆發力律動唱腔與緊湊 Funk-Rap 交錯 ×「'Cause this is Thriller, Thriller night!」萬人殭屍舞步副歌 × 結尾 Vincent Price 莊家低沉恐怖獨白與邪惡狂笑",
    dna: ["🧟 80s Minimoog 暗黑放克 Bassline", "🕺 118 BPM 流行之王律動×Funk-Rap", "🌕 \"'Cause This Is Thriller Night!\"", "🦇 結尾莊家低音恐怖獨白+邪惡笑聲"]
  },
  S3IQwuYX_ls: {
    title: "One Direction《What Makes You Beautiful》陽光衝浪吉他 Pop-Rock × 男團多巴胺饒舌",
    bpm: 125,
    preset: "oned-beautiful",
    vibe: "標誌性清脆衝浪搖滾電吉他 Riff × 125 BPM 青春熱血 Power-Pop 四四拍鼓點 × 少年男團活力接力 Melodic Rap ×「Baby you light up my account like nobody else!」超洗腦多巴胺大合唱（Na-na-na）",
    dna: ["🎸 陽光衝浪電吉他 Riff", "👦 125 BPM 男團接力 Pop-Rap", "✨ \"You Light Up My Account!\"", "🏖️ \"Na-na-na\" 漲停多巴胺大合唱"]
  },
  vx2u5uUu3DE: {
    title: "Bon Jovi《It's My Life》傳奇體育館硬式搖滾 × 華爾街熱血 Rap-Rock 戰歌",
    bpm: 120,
    preset: "bonjovi-mylife",
    vibe: "經典 Talk-Box 哇音失真電吉他 Riff (Bow-wow-wow) × 120 BPM 炸裂體育館真鼓與重低音 × 硬派 Rap-Rock 節奏主歌 ×「It's my life, it's now or never!」萬人嘶吼破頂大合唱",
    dna: ["🎸 Talk-Box 哇音電吉他 Riff", "🏟️ 120 BPM 體育館硬式搖滾", "🔥 \"It's My Life, Now or Never!\"", "⚡ 硬核 Rap-Rock 交易員戰歌"]
  },
  x3bDhtuC5yk: {
    title: "茄子蛋 EggPlantEgg《浪子回頭 (Back Here Again)》台式滄桑藍調搖滾 × 散戶浪子饒舌",
    bpm: 78,
    preset: "prodigal-return",
    vibe: "催淚雙電吉他 Solo 與復古 Hammond 風琴 (78 BPM) × 阿斌式極致沙啞撕裂滄桑菸酒嗓（「菸一支一支一支地點，酒一杯一杯一杯地乾」）× 台語國語交錯走心散戶浪子敘事 Rap × 萬人KTV熱血大合唱",
    dna: ["🎸 催淚藍調電吉他×復古風琴", "🚬 「單一張一張地敲」沙啞菸酒嗓", "🍺 台式浪子國台語交錯走心 Rap", "😭 結尾雙吉他 Solo 萬人大合唱"]
  },
  K1j4kneapVY: {
    title: "PACT 派克特 & 寶石Gem《你也是個Rapper》全場群嘲 Satire × 雙段變奏硬核說唱",
    bpm: 98,
    preset: "you-too-rapper",
    vibe: "戲謔銅管馬戲團感 Boom-Bap (98 BPM) × 寶石老舅幽默嘴替點名群嘲（「他也少年股神、你也少年股神」）× 派克特中段 Beat Switch 炸裂硬核技術流快嘴 Real Talk",
    dna: ["🤡 戲謔銅管×老學校 Boom-Bap", "🗣️ 「你也是個股神」群嘲大合唱", "🔥 寶石Gem幽默嘴替辛辣點名", "⚡ 派克特 Beat Switch 硬核快嘴"]
  },
  "j-iN8RD44dI": {
    title: "楊宗緯 & 寶石Gem & 王宇宙《若月亮沒來》治癒哭腔 × 催淚走心敘事說唱",
    bpm: 84,
    preset: "moon-notcome",
    vibe: "溫暖鋼琴與木吉他 R&B 抒情 Hip-Hop (84 BPM) × 王宇宙清亮治癒副歌（「若是月亮還沒來，路燈也可照窗台」）× 楊宗緯細膩催淚哭腔 × 寶石老舅深夜走心散戶獨白 Rap",
    dna: ["🌙 溫暖鋼琴×木吉他 R&B", "😭 楊宗緯式深情催淚哭腔", "🎙️ 寶石老舅深夜走心敘事 Rap", "🏮 「若是月亮還沒來」治癒大合唱"]
  },
  "s4pxJ-1QLQg": {
    title: "G.E.M. 鄧紫棋《差不多姑娘 (Miss Similar)》女王覺醒快嘴×鐵肺高音",
    bpm: 94,
    preset: "gem-misssimilar",
    vibe: "致敬熱狗《差不多先生》古典鋼琴迴圈 × 現代 Trap Boom-Bap 重鼓點 (94 BPM) ×「差不多的…」犀利排比反諷主歌 × 鄧紫棋式爆發力女聲快嘴與鐵肺高音覺醒副歌",
    dna: ["🎹 經典鋼琴 Loop×Trap 808", "👑 鄧紫棋式女聲快嘴+鐵肺高音", "🔁 「差不多的…」排比反諷 Flow", "🔥 撕掉韭菜標籤覺醒高潮"]
  },
  "50BCt8bptDg": {
    title: "GAI 周延《苦行僧 (Ascetic Monk)》江湖搖滾國風 Trap 說唱",
    bpm: 90,
    preset: "gai-ascetic",
    vibe: "崔健經典搖滾失真電吉他 Riff × 滄桑古琴竹笛國風 Trap 重低音 808 (90 BPM) × GAI 式霸氣江湖川味草莽唱腔 × 「我想要從南走到北」蒼涼大合唱副歌",
    dna: ["🎸 搖滾失真吉他×國風古琴", "🐉 GAI式霸氣江湖草莽腔", "🥁 沉重 Trap 808 × 戰鼓", "🍶 「從南走到北」蒼涼大合唱"]
  },
  IBaWc3C00kU: {
    title: "那吾克熱 & 尤長靖《飄向北方 (Stranger in the North)》史詩高音×機關槍快嘴 Live",
    bpm: 92,
    preset: "drift-north",
    vibe: "史詩古典鋼琴與管弦樂搖滾 Hip-Hop (92 BPM) × 尤長靖清澈穿透高音抒情副歌 × 那吾克熱窒息式雙倍速機關槍快嘴 × 結尾高音與快嘴燃炸交疊",
    dna: ["🎹 史詩鋼琴×管弦搖滾", "🎤 尤長靖式穿透高音副歌", "⚡ 那吾克熱機關槍快嘴", "🔥 高音×快嘴雙軌交疊高潮"]
  },
  "MywfB-ZXe8o": {
    title: "福克斯 FOX《慶功酒 (Jungle Juice)》國風戲腔江湖說唱",
    bpm: 95,
    preset: "fox-victorywine",
    vibe: "京劇老生戲腔取樣開場 × 古箏竹笛融合現代 Trap 808 (95 BPM) × 武俠豪傑傲骨敘事 Flow × 豪邁舉杯旋律副歌 (Turn it up / Drink up)",
    dna: ["🎭 京劇老生戲腔開場", "🪕 古箏/竹笛 × Trap 808", "⚔️ 武俠豪傑江湖敘事 Flow", "🍶 豪邁舉杯副歌 (Turn it up!)"]
  },
  GNPZZ55pBck: {
    title: "法老 PHARAOH《Ghost Face》硬核敘事技術流快嘴",
    bpm: 93,
    preset: "pharaoh-ghostface",
    vibe: "自傳敘事意識說唱 (Conscious Boom-Bap, 93 BPM) × 憂鬱古典鋼琴迴圈 × 層層堆疊窒息式多押快嘴 × 靈魂排比催淚高潮",
    dna: ["🎹 憂鬱古典鋼琴 Boom-Bap", "⚡ 窒息感技術流雙倍速快嘴", "🎭 No way 直到戴上 Ghost Face", "🔥 小散戶以紀律對抗巨鱷資本"]
  },
  VslVrOUnJX0: {
    title: "瘦子E.SO & 歐陽靖 & 李佳隆 & 小春《在Cypher裏》",
    bpm: 98,
    preset: "cypher-fourkings",
    vibe: "四人接力王牌 Cypher (98 BPM) × 雙語傳奇 OG × 台式江湖氣口 × 旋律快嘴 T0 × 低音壓軸神主牌 Punchline",
    dna: ["🎤 四人四色接力 Cypher", "🌐 歐陽靖式雙語切換開場", "⚡ 李佳隆式 T0 旋律快嘴", "👑 瘦子 E.SO 式低音壓軸山難 Punchline"]
  },
  "Qey0V-UtK6U": {
    title: "《中國說唱巔峰對決》張震嶽 & 熱狗《離開》Live 版",
    bpm: 88,
    preset: "leave-raprock",
    vibe: "滄桑抒情搖滾說唱 (Melodic Rap Rock) × 犀利剖析螢幕成癮寫實饒舌 × 張震嶽式靈魂吶喊副歌 × 機械呢喃 Outro",
    dna: ["🎸 木吉他轉破音搖滾電吉他", "🎤 張震嶽式滄桑搖滾副歌", "📱 盯盤成癮寫實批判饒舌", "🤖 開盤/收盤/待機/當機 Outro"]
  },
  IjltoDcgtV0: {
    title: "MC HotDog 熱狗《除了說唱我什麼都不會》Live 版",
    bpm: 94,
    preset: "hotdog-oldschool",
    vibe: "黃金年代 Old School Jazz Boom Bap × 蛋堡式微醺爵士鋼琴與刷碟 × 幽默自嘲卻霸氣自豪的 OG 敘事 Punchline",
    dna: ["🎷 90s 爵士銅管 & 鋼琴採樣", "💿 經典 DJ 刷碟 (Turntable)", "🐕 熱狗式幽默自嘲 Punchline", "🗣️ 洗腦大合唱 Hook"]
  },
  "z-4GQPIxppw": {
    title: "《中國新說唱》潘瑋柏 & 鄧紫棋 & 艾熱《攀登》Live 版",
    bpm: 90,
    preset: "climb-anthem",
    vibe: "史詩級體育館聖歌 Hip-Hop Pop-Rock × 高亢穿透力女聲 Diva 副歌 × 高密度多押熱血勵志說唱",
    dna: ["🎹 史詩鋼琴 & 管弦樂", "👩‍🎤 鄧紫棋式高音女聲 Hook", "🔥 高密度雙押/三押勵志 Flow", "🏟️ 萬人體育館大合唱氛圍"]
  },
  lEKuorDbaCQ: {
    title: "《中國新說唱》ICE & 李榮浩《王牌冤家》Live 改編版",
    bpm: 96,
    preset: "ace-rivals",
    vibe: "慵懶都會 R&B / Pop Rock 旋律 × 強勢俐落 Melodic Trap 說唱 × 結尾高張力交錯對唱 (Call & Response)",
    dna: ["🎸 Funky 電吉他 Riff", "🥁 現場真鼓 + 808", "🎤 雙男聲反差對唱", "⚡ Bridge 交錯疊句"]
  },
  FqRiJA8KOO0: {
    title: "寶石Gem《槍火 (相對那就針鋒相對)》港片江湖說唱",
    bpm: 92,
    preset: "gunfire-hk",
    vibe: "90年代港產警匪片電影感 Boom Bap × 機關槍密集連押 Flow × 滄桑熱血港風旋律副歌",
    dna: ["🔫 港片江湖銅管 & 電吉他", "🥁 硬派 Boom Bap 重鼓點", "🔥 八連押韻機關槍 Flow", "🎬 熱血港風旋律副歌"]
  }
};

const STYLE_PRESETS = {
  "darin-bewhatyouwanna": {
    nameZh: "🌟 Darin《Be What You Wanna Be》風：105 BPM 歐陸舞曲流行 ×「你想當哪種股神都行！」勵志神曲 (105 BPM)",
    defaultBpm: 105,
    sunoStyleZh:
      "Uplifting 2000s Swedish Europop & Bouncy Dance-Pop Anthem (Darin 'Be What You Wanna Be' style), {BPM} BPM, D minor crisp rhythmic acoustic guitar accents, dramatic bouncy synth strings, punchy mid-tempo dance-pop drums, and catchy chant-style chorus, bright energetic male pop Mandarin-English vocalist singing the iconic inspiring hook ('當沖客、波段手、存股族或夢想家！You can be just the trader you wanna be!') paired with a slick 105 BPM motivational pop-rap verse",
    sunoStyleEn:
      "Uplifting 2000s Swedish Europop & Bouncy Dance-Pop Anthem (Darin 'Be What You Wanna Be' style), {BPM} BPM, D minor crisp rhythmic acoustic guitar accents, dramatic bouncy synth strings, punchy mid-tempo dance-pop drums, and catchy chant-style chorus, bright energetic male pop vocalist singing the iconic inspiring hook ('Day trader, swing trader, holder or a dreamer—you can be just the trader you wanna be!') paired with a slick 105 BPM motivational pop-rap verse",
    sunoExclude: "slow sleepy funeral dirge, heavy distorted death metal, aggressive screaming, dark horror drone, chaotic noise",
    dnaTags: ["🌟 105 BPM D小調歐陸 Europop×彈跳合成器弦樂", "🔥 \"Be What You Wanna Be!\" 你想當哪種股神都行", "🎯 當沖/波段/存股排比點名×找到專屬系統", "🎤 清亮熱血歐陸男聲×勵志八連押流行說唱"]
  },
  "timbaland-apologize": {
    nameZh: "🎻 Timbaland ft. OneRepublic《Apologize》風：118 BPM 史詩弦樂 R&B ×「現在道歉已經太遲了！」覺醒神曲 (118 BPM)",
    defaultBpm: 118,
    sunoStyleZh:
      "Cinematic Orchestral Pop-R&B & Emotional Hip-Hop Ballad Anthem (Timbaland ft. OneRepublic 'Apologize' style), {BPM} BPM (59 half-time sway), C minor melancholic resonant piano chords, sweeping dramatic cello and symphonic strings, iconic crisp Timbaland R&B hip-hop drum groove with rhythmic 'eh, eh' vocal percussion, soaring emotive soulful male falsetto Mandarin-English vocalist singing the iconic hook ('現在想道歉已經太遲了！It's too late to apologize, it's too late!') paired with a sharp 118 BPM half-time R&B rap verse",
    sunoStyleEn:
      "Cinematic Orchestral Pop-R&B & Emotional Hip-Hop Ballad Anthem (Timbaland ft. OneRepublic 'Apologize' style), {BPM} BPM (59 half-time sway), C minor melancholic resonant piano chords, sweeping dramatic cello and symphonic strings, iconic crisp Timbaland R&B hip-hop drum groove with rhythmic 'eh, eh' vocal percussion, soaring emotive soulful male falsetto vocalist singing the iconic hook ('It's too late to apologize, it's too late—moving on from busted hype!') paired with a sharp 118 BPM half-time R&B rap verse",
    sunoExclude: "bubbly cute bubblegum pop, fast happy polka, heavy death metal screaming, chaotic dubstep, comical novelty horns",
    dnaTags: ["🎻 118 BPM C小調史詩鋼琴×交響大提琴弦樂", "🔥 \"It's Too Late to Apologize!\" 現在道歉太遲了", "🥁 Timbaland 招牌「Eh, eh!」R&B 碎拍重鼓", "🎤 Ryan Tedder 穿透靈魂假音×覺醒八連押說唱"]
  },
  "maroon5-sugar": {
    nameZh: "🍬 Maroon 5《Sugar》風：120 BPM 復古迪斯可放克 ×「國安糖漿！紅K來點甜頭」神曲 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "Sweet Glossy Disco-Pop & Retro Funk-Pop Party Anthem (Maroon 5 'Sugar' style), {BPM} BPM, C# major crisp bouncy funk electric guitar strums, groovy slap bassline, shimmering disco strings, and punchy four-on-the-floor dance drums, silky soaring high-register male falsetto Mandarin-English vocalist singing the irresistible hook ('Sugar! Yes, please! 給我一口紅K甜頭跟國安糖漿！Won't you come and put it down on me?') paired with a slick 120 BPM disco-funk rap verse",
    sunoStyleEn:
      "Sweet Glossy Disco-Pop & Retro Funk-Pop Party Anthem (Maroon 5 'Sugar' style), {BPM} BPM, C# major crisp bouncy funk electric guitar strums, groovy slap bassline, shimmering disco strings, and punchy four-on-the-floor dance drums, silky soaring high-register male falsetto vocalist singing the irresistible hook ('Sugar! Yes, please! Won't you come and put a green candle on me?') paired with a slick 120 BPM disco-funk rap verse",
    sunoExclude: "heavy distorted death metal, dark depressing funeral dirge, aggressive screaming, horror drone, chaotic noise",
    dnaTags: ["🍬 120 BPM C♯大調復古迪斯可放克×電吉他刷弦", "📈 \"Sugar! Yes, Please!\" 國安糖漿與紅K甜頭", "🎤 Adam Levine 絲滑高亢假音×甜蜜副歌爆發", "🕺 四拍迪斯可舞池律動×反彈慶功八連押說唱"]
  },
  "owlcity-goodtime": {
    nameZh: "☀️ Owl City & Carly Rae Jepsen《Good Time》風：126 BPM 陽光電音流行 ×「進場永遠是好時機！」男女對唱神曲 (126 BPM)",
    defaultBpm: 126,
    sunoStyleZh:
      "Sunny Euphoric Synth-Pop & Feel-Good Dance-Pop Duet Anthem (Owl City & Carly Rae Jepsen 'Good Time' style), {BPM} BPM, Eb major sparkling bright synth leads, energetic four-on-the-floor pop-dance beat, upbeat handclaps, and infectious 'Whoa-oh-oh-oh' gang chants, bright clear male and bubbly sweet female Mandarin-English duet singing the joyful hook ('Whoa-oh-oh-oh! 紀律進場永遠是好時機！It's always a good time!') paired with an upbeat 126 BPM feel-good compounding rap verse",
    sunoStyleEn:
      "Sunny Euphoric Synth-Pop & Feel-Good Dance-Pop Duet Anthem (Owl City & Carly Rae Jepsen 'Good Time' style), {BPM} BPM, Eb major sparkling bright synth leads, energetic four-on-the-floor pop-dance beat, upbeat handclaps, and infectious 'Whoa-oh-oh-oh' gang chants, bright clear male and bubbly sweet female duet singing the joyful hook ('Whoa-oh-oh-oh! We don't even have to time the low—it's always a good time!') paired with an upbeat 126 BPM feel-good compounding rap verse",
    sunoExclude: "dark depressing ballad, heavy distorted death metal, aggressive screaming, horror drone, slow sleepy lullaby",
    dnaTags: ["☀️ 126 BPM E♭大調陽光合成器×四拍派對鼓點", "🎉 \"It's Always a Good Time!\" 紀律進場永遠是好時機", "🎤 Owl City × Carly Rae Jepsen 活力男女大合唱", "📈 定期定額不猜低點×陽光複利八連押說唱"]
  },
  "alec-letmedown": {
    nameZh: "📉 Alec Benjamin《Let Me Down Slowly》風：150 BPM 憂鬱吉他流行 ×「要跌也請你慢慢跌！」散戶求饒神曲 (150 BPM)",
    defaultBpm: 150,
    sunoStyleZh:
      "Melancholic Minimalist Indie Pop & Storytelling Acoustic-Beat Anthem (Alec Benjamin 'Let Me Down Slowly' style), {BPM} BPM (75 BPM half-time bounce), C# minor iconic crisp moody arpeggiated guitar riff, clean snapped percussion, and subtle deep sub-bass, clear youthful vulnerable boyish male high-register Mandarin-English vocalist singing the iconic pleading hook ('能不能找個方式，要跌也請你慢慢跌！Could you find a way to let me down slowly?') paired with a crisp half-time storytelling rap verse",
    sunoStyleEn:
      "Melancholic Minimalist Indie Pop & Storytelling Acoustic-Beat Anthem (Alec Benjamin 'Let Me Down Slowly' style), {BPM} BPM (75 BPM half-time bounce), C# minor iconic crisp moody arpeggiated guitar riff, clean snapped percussion, and subtle deep sub-bass, clear youthful vulnerable boyish male high-register vocalist singing the iconic pleading hook ('Could you find a way to let me down slowly—don't gap down on the open!') paired with a crisp half-time storytelling rap verse",
    sunoExclude: "heavy distorted metal guitars, aggressive screaming, loud party EDM airhorns, dark horror noise, chaotic dubstep",
    dnaTags: ["🎸 150 BPM C♯小調極簡憂鬱吉他分解和弦", "📉 \"Let Me Down Slowly!\" 要跌也請你慢慢跌", "🙏 拒被跳空一字跌停鎖死×留扇門體面停損", "🎤 清澈脆弱少年高音×Half-Time 八連押說唱"]
  },
  "sasha-dancingghost": {
    nameZh: "👻 Sasha Alex Sloan《Dancing With Your Ghost》風：75 BPM 深夜鋼琴催淚抒情 ×「與未實現獲利的幽靈共舞」神曲 (75 BPM)",
    defaultBpm: 75,
    sunoStyleZh:
      "Heartbreaking Minimalist Indie Pop & Emotional Piano Ballad (Sasha Alex Sloan 'Dancing With Your Ghost' style), {BPM} BPM, B major / G# minor intimate late-night solo piano chords, lush melancholic cello & sweeping cinematic strings, slow echoing heartbeat percussion, delicate breathy vulnerable female Mandarin-English vocalist singing the tearful hook ('我整夜沒睡，告訴自己一切都會好起來！Every night I'm dancing with your ghost!') paired with a raw late-night 75 BPM introspective male rap verse",
    sunoStyleEn:
      "Heartbreaking Minimalist Indie Pop & Emotional Piano Ballad (Sasha Alex Sloan 'Dancing With Your Ghost' style), {BPM} BPM, B major / G# minor intimate late-night solo piano chords, lush melancholic cello & sweeping cinematic strings, slow echoing heartbeat percussion, delicate breathy vulnerable female vocalist singing the tearful hook ('I stay up all night, tell myself I'm alright—every night I'm dancing with your ghost!') paired with a raw late-night 75 BPM introspective male rap verse",
    sunoExclude: "upbeat party EDM, fast hyperpop, aggressive heavy metal screaming, comical novelty horns, chaotic dubstep",
    dnaTags: ["👻 75 BPM B大調深夜純鋼琴×催淚大提琴弦樂", "💔 \"Dancing With Your Ghost!\" 與未實現獲利幽靈共舞", "🌙 凌晨三點翻舊高點截圖×紙上富貴醒悟", "🎤 空靈脆弱女聲高音×深夜走心八連押說唱"]
  },
  "charlie-wedonttalk": {
    nameZh: "💔 Charlie Puth ft. Selena Gomez《We Don't Talk Anymore》風：100 BPM 熱帶流行 R&B ×「我們不再報明牌了！」男女對唱神曲 (100 BPM)",
    defaultBpm: 100,
    sunoStyleZh:
      "Smooth Tropical Pop & Sleek Dance-Pop R&B Duet (Charlie Puth ft. Selena Gomez 'We Don't Talk Anymore' style), {BPM} BPM, C# minor iconic crisp muted tropical electric guitar pluck riff, bouncy soft dance-pop drums, warm marimba-tinted synth bass, silky soaring male falsetto and breathy emotive female Mandarin-English duet singing the bittersweet catchy hook ('我們不再聊股票了！We don't talk anymore, like we used to do!') paired with a crisp 100 BPM tropical pop-rap verse",
    sunoStyleEn:
      "Smooth Tropical Pop & Sleek Dance-Pop R&B Duet (Charlie Puth ft. Selena Gomez 'We Don't Talk Anymore' style), {BPM} BPM, C# minor iconic crisp muted tropical electric guitar pluck riff, bouncy soft dance-pop drums, warm marimba-tinted synth bass, silky soaring male falsetto and breathy emotive female duet singing the bittersweet catchy hook ('We don't talk anymore, like we used to do—no more group-chat stock tips!') paired with a crisp 100 BPM tropical pop-rap verse",
    sunoExclude: "heavy distorted metal guitars, aggressive screaming, dark horror drone, slow sleepy orchestral dirge, harsh noise",
    dnaTags: ["🎸 100 BPM C♯小調熱帶風悶音電吉他撥弦", "💔 \"We Don't Talk Anymore!\" 我們不再報明牌了", "🎤 Charlie Puth 絲滑假音×Selena Gomez 男女對唱", "🌴 Tropical Pop-R&B 律動×戒明牌八連押說唱"]
  },
  "naughtyboy-lalala": {
    nameZh: "🙉 Naughty Boy ft. Sam Smith《La La La》風：125 BPM 英倫 UK Garage ×「捂起耳朵聽不見！空頭雜音 La La La」神曲 (125 BPM)",
    defaultBpm: 125,
    sunoStyleZh:
      "Hypnotic UK Garage 2-Step & Soulful Deep-House Pop Anthem (Naughty Boy ft. Sam Smith 'La La La' style), {BPM} BPM, F# minor iconic addictive chopped vocal chant ('La la, la la la la la na na na na na'), bouncy syncopated UK 2-step garage drums, and deep warm sub-bass, silky soaring soulful male falsetto Mandarin-English vocalist singing the iconic hook ('我像小孩一樣捂起耳朵不聽胡扯！I'm covering my ears like a kid! La la la!') paired with a slick 125 BPM UK-garage rap verse",
    sunoStyleEn:
      "Hypnotic UK Garage 2-Step & Soulful Deep-House Pop Anthem (Naughty Boy ft. Sam Smith 'La La La' style), {BPM} BPM, F# minor iconic addictive chopped vocal chant ('La la, la la la la la na na na na na'), bouncy syncopated UK 2-step garage drums, and deep warm sub-bass, silky soaring soulful male falsetto vocalist singing the iconic hook ('I'm covering my ears like a kid—when the bear noise means nothing, I go la la la!') paired with a slick 125 BPM UK-garage rap verse",
    sunoExclude: "heavy distorted metal guitars, country acoustic twang, slow sleepy lullaby, dark horror screams, chaotic noise",
    dnaTags: ["🙉 125 BPM F♯小調魔性「La La La」洗腦切片", "🇬🇧 英倫 UK Garage 2-Step 碎拍×深沉 Sub-Bass", "🎧 \"Covering My Ears!\" 屏蔽空頭雜音死抱好股", "🎤 Sam Smith 絲滑靈魂假音×八連押碎拍說唱"]
  },
  "asher-herewithyou": {
    nameZh: "✨ Asher Monroe《Here With You》風：130 BPM 閃耀夢幻電音 ×「死抱飆股陪到底」鑽石手神曲 (130 BPM)",
    defaultBpm: 130,
    sunoStyleZh:
      "Shimmering Euphoric Dance-Pop & Dreamy Melodic EDM Anthem (Asher Monroe 'Here With You' style), {BPM} BPM, A major sparkling starlight synth plucks, uplifting four-on-the-floor dance kick, lush melodic drop, and glossy pop-EDM production, bright soaring romantic male Mandarin-English vocalist singing the radiant hook ('我就守在你身旁，絕不輕易放手離場！I'm right here with you!') paired with an uplifting 130 BPM diamond-hand electro-rap verse",
    sunoStyleEn:
      "Shimmering Euphoric Dance-Pop & Dreamy Melodic EDM Anthem (Asher Monroe 'Here With You' style), {BPM} BPM, A major sparkling starlight synth plucks, uplifting four-on-the-floor dance kick, lush melodic drop, and glossy pop-EDM production, bright soaring romantic male vocalist singing the radiant hook ('I'm right here with you—diamond hands through every storm and flame!') paired with an uplifting 130 BPM diamond-hand electro-rap verse",
    sunoExclude: "slow sad acoustic ballad, heavy death metal screams, dark horror drone, country twang, harsh distortion",
    dnaTags: ["✨ 130 BPM A大調星光夢幻合成器×Dance-Pop", "💎 \"Right Here With You!\" 鑽石手死抱飆股陪到底", "🪩 璀璨四拍電音舞曲 Drop×浪漫副歌綻放", "🎤 清澈高音男聲×不離不棄八連押電音說唱"]
  },
  "avicii-waitingforlove": {
    nameZh: "🎹 Avicii《Waiting For Love》風：128 BPM 璀璨歐陸電音 ×「等待多頭的奇蹟」週一到週五神曲 (128 BPM)",
    defaultBpm: 128,
    sunoStyleZh:
      "Euphoric Melodic Progressive House & Festival EDM Anthem (Avicii 'Waiting For Love' style), {BPM} BPM, F# minor iconic bouncy staccato piano chords, rapid snare risers, and soaring supersaw synth festival drop, clear emotive uplifting male Mandarin-English vocalist singing the iconic Monday-to-Friday build and triumphant hook ('只要心中有信仰，就能迎來多頭的光！Where there's a will, there's a way!') paired with an exhilarating 128 BPM melodic EDM rap verse",
    sunoStyleEn:
      "Euphoric Melodic Progressive House & Festival EDM Anthem (Avicii 'Waiting For Love' style), {BPM} BPM, F# minor iconic bouncy staccato piano chords, rapid snare risers, and soaring supersaw synth festival drop, clear emotive uplifting male vocalist singing the iconic Monday-to-Friday build and triumphant hook ('Where there's a will, there's a way—we're waiting for the bull run!') paired with an exhilarating 128 BPM melodic EDM rap verse",
    sunoExclude: "slow sad acoustic ballad, heavy death metal screams, dark horror drone, sleepy lo-fi, country twang",
    dnaTags: ["🎹 128 BPM F♯小調清亮跳動電鋼琴×Progressive House", "📅 \"Monday to Friday!\" 週一到週五交易日神改編", "⚡ Avicii 史詩璀璨電音 Drop×萬人舉手狂歡", "🎤 清亮高亢男聲副歌×等待主升段八連押說唱"]
  },
  "dragons-believer": {
    nameZh: "🥁 Imagine Dragons《Believer》風：125 BPM 震天戰鼓核爆搖滾 ×「痛過才懂信仰！多頭信徒」重生戰歌 (125 BPM)",
    defaultBpm: 125,
    sunoStyleZh:
      "Stomping Arena Alternative Rock & Industrial Pop-Rock Anthem (Imagine Dragons 'Believer' style), {BPM} BPM, Bb minor thunderous 'boom-boom-clap' war-drum stomp beat, gritty pulsing synth bass, punchy rapid-fire rhythmic verses, and explosive distorted rock chorus, raw gritty powerful male Mandarin-English vocalist roaring the iconic hook ('痛！PAIN! 每次暴跌洗盤都把我練成鋼鐵信徒！You made me a believer, believer!') paired with a fierce 125 BPM war-drum rap verse",
    sunoStyleEn:
      "Stomping Arena Alternative Rock & Industrial Pop-Rock Anthem (Imagine Dragons 'Believer' style), {BPM} BPM, Bb minor thunderous 'boom-boom-clap' war-drum stomp beat, gritty pulsing synth bass, punchy rapid-fire rhythmic verses, and explosive distorted rock chorus, raw gritty powerful male vocalist roaring the iconic hook ('PAIN! Every brutal selloff made me a believer, believer!') paired with a fierce 125 BPM war-drum rap verse",
    sunoExclude: "soft acoustic lullaby, bubbly cute pop, slow jazz lounge, country twang, sleepy lo-fi",
    dnaTags: ["🥁 125 BPM B♭小調「咚咚啪」震天跺腳戰鼓", "⚡ \"PAIN! You Made Me a Believer!\" 痛過淬鍊成神", "🔥 First/Second/Third Things 連發機關槍主歌", "🎤 Dan Reynolds 撕裂核爆吼腔×八連押重生快嘴"]
  },
  "hawknelson-soldout": {
    nameZh: "🎸 Hawk Nelson《Sold Out》風：120 BPM 熱血流行搖滾 ×「全部歐印！絕不回頭」信念戰歌 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "High-Energy Uplifting Pop-Rock & Arena Power-Pop Anthem (Hawk Nelson 'Sold Out' style), {BPM} BPM, E minor driving crisp electric guitar riffs, punchy stadium rock drums, energetic handclaps, and soaring 'Whoa-oh-oh' gang chants, bright powerful male pop-rock Mandarin-English vocalist belting the triumphant hook ('我全心投入絕不退後！I'm sold out! All in on my conviction!') paired with a fiery 120 BPM rock-rap discipline verse",
    sunoStyleEn:
      "High-Energy Uplifting Pop-Rock & Arena Power-Pop Anthem (Hawk Nelson 'Sold Out' style), {BPM} BPM, E minor driving crisp electric guitar riffs, punchy stadium rock drums, energetic handclaps, and soaring 'Whoa-oh-oh' gang chants, bright powerful male pop-rock vocalist belting the triumphant hook ('I'm sold out—all in on my discipline, never turning back!') paired with a fiery 120 BPM rock-rap verse",
    sunoExclude: "slow sad acoustic ballad, dark horror drone, sleepy lo-fi, mumble trap, heavy death metal growls",
    dnaTags: ["🎸 120 BPM E小調疾馳電吉他×體育館搖滾鼓點", "🔥 \"I'm Sold Out!\" 不是賣飛而是對信念全力以赴", "🙌 萬人 Whoa-oh-oh 拍手大合唱×熱血副歌爆發", "🎤 清亮爆發流行搖滾嗓音×紀律操盤八連押說唱"]
  },
  "bruno-talkingmoon": {
    nameZh: "🌙 Bruno Mars《Talking to the Moon》風：76 BPM 深夜鋼琴 R&B 抒情 ×「對著月亮喊解套」盯盤催淚神曲 (76 BPM)",
    defaultBpm: 76,
    sunoStyleZh:
      "Heartbreaking Late-Night Piano R&B & Soul Pop Ballad (Bruno Mars 'Talking to the Moon' style), {BPM} BPM, C# minor intimate solitary grand piano building into deep echoing soul drums and sweeping emotional orchestral strings, raw aching soaring male R&B-soul Mandarin-English tenor belting the tear-jerking hook ('深夜星光照亮我的房間，我獨自對著月亮祈禱！Talking to the moon, trying to get to you!') paired with a heartfelt 76 BPM midnight confession rap verse",
    sunoStyleEn:
      "Heartbreaking Late-Night Piano R&B & Soul Pop Ballad (Bruno Mars 'Talking to the Moon' style), {BPM} BPM, C# minor intimate solitary grand piano building into deep echoing soul drums and sweeping emotional orchestral strings, raw aching soaring male R&B-soul tenor belting the tear-jerking hook ('Talking to the moon, praying my portfolio flies to the moon!') paired with a heartfelt 76 BPM midnight confession rap verse",
    sunoExclude: "fast happy eurodance, upbeat disco funk, aggressive heavy metal screams, comedic cartoon effects, frantic EDM drop",
    dnaTags: ["🌙 76 BPM C♯小調深夜純鋼琴×澎湃弦樂", "💔 \"Talking to the Moon!\" 深夜盯盤祈禱 To The Moon", "🎤 Bruno Mars 撕裂深情靈魂男高音×真假音轉換", "🕯️ 凌晨三點守倉信仰八連押走心說唱"]
  },
  "coldplay-hymnweekend": {
    nameZh: "🥂 Coldplay《Hymn For The Weekend》風：90 BPM 史詩鋼琴銅管 ×「週末獲利慶功聖歌」週五狂歡神曲 (90 BPM)",
    defaultBpm: 90,
    sunoStyleZh:
      "Cinematic Arena Indie-Pop & Orchestral Gospel-R&B Anthem (Coldplay ft. Beyoncé 'Hymn For The Weekend' style), {BPM} BPM, C minor bold dramatic piano chords, ethereal soulful female diva backing harmonies, booming hip-hop-infused stadium drums, soaring brass horns and sweeping strings, clear expressive British-style male Mandarin-English vocalist singing the ecstatic hook ('週五收盤獲利全入袋，感覺飛得這麼高！Feeling drunk and high, so high, so high!') paired with an uplifting 90 BPM orchestral rap verse",
    sunoStyleEn:
      "Cinematic Arena Indie-Pop & Orchestral Gospel-R&B Anthem (Coldplay ft. Beyoncé 'Hymn For The Weekend' style), {BPM} BPM, C minor bold dramatic piano chords, ethereal soulful female diva backing harmonies, booming hip-hop-infused stadium drums, soaring brass horns and sweeping strings, clear expressive British-style male vocalist singing the ecstatic hook ('Friday close and profits locked—we're feeling drunk and high, so high, so high!') paired with an uplifting 90 BPM orchestral rap verse",
    sunoExclude: "heavy metal screams, harsh distorted guitars, fast frantic gabber techno, dark horror drone, sleepy mumbling",
    dnaTags: ["🎹 90 BPM C小調震撼鋼琴×史詩銅管弦樂", "👼 Beyoncé 風格空靈女神開場和聲", "🥂 \"So High, So High!\" 週五收盤獲利慶功聖歌", "🎤 Chris Martin 清澈嗓音×萬人合唱八連押說唱"]
  },
  "florida-whistle": {
    nameZh: "😙 Flo Rida《Whistle》風：104 BPM 陽光木吉他口哨 ×「吹響多頭的哨音」輕鬆數錢神曲 (104 BPM)",
    defaultBpm: 104,
    sunoStyleZh:
      "Sunny Acoustic-Guitar Pop-Rap & Catchy Whistle Electropop Anthem (Flo Rida 'Whistle' style), {BPM} BPM, A minor / C major bright breezy acoustic guitar strumming, iconic catchy whistled lead melody, bouncy four-on-the-floor pop-rap groove, and warm synth pads, smooth charismatic male Mandarin-English pop-rapper singing the breezy hook ('吹響多頭的哨音，Let me know! Blow the bull-run whistle, baby!') paired with laid-back confident rhythmic rap verses",
    sunoStyleEn:
      "Sunny Acoustic-Guitar Pop-Rap & Catchy Whistle Electropop Anthem (Flo Rida 'Whistle' style), {BPM} BPM, A minor / C major bright breezy acoustic guitar strumming, iconic catchy whistled lead melody, bouncy four-on-the-floor pop-rap groove, and warm synth pads, smooth charismatic male pop-rapper singing the breezy hook ('Can you blow the bull-run whistle, baby, whistle baby, let me know!') paired with laid-back confident rhythmic rap verses",
    sunoExclude: "heavy metal screams, dark horror drone, aggressive distorted bass, sad slow crying ballad, chaotic noise",
    dnaTags: ["😙 104 BPM 史上最洗腦陽光口哨主旋律", "🎸 清爽木吉他掃弦×輕快四拍 Pop-Rap 律動", "🌴 \"Start Real Slow!\" 慢慢佈局輕鬆數錢不焦慮", "🎤 Flo Rida 慵懶自信八連押流行說唱"]
  },
  "usher-djgotusfallin": {
    nameZh: "🎧 Usher ft. Pitbull《DJ Got Us Fallin' In Love》風：120 BPM 夜店電音舞池 ×「主力 DJ 讓我又愛上這波多頭」派對神曲 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "Euphoric 2010s Euro-Club Dance-Pop & Electropop R&B Anthem (Usher ft. Pitbull 'DJ Got Us Fallin' In Love' style), {BPM} BPM, G minor gleaming anthemic synth lead, pumping four-on-the-floor club kick, driving electro bassline, and hands-up risers, silky soaring male R&B falsetto Mandarin-English vocalist singing the ecstatic hook ('因為今晚主力 DJ 讓我又愛上這波多頭！The DJ got us fallin' in love again!') paired with an explosive Pitbull-style hype party rap verse ('Mr. Wall Street! Dale!')",
    sunoStyleEn:
      "Euphoric 2010s Euro-Club Dance-Pop & Electropop R&B Anthem (Usher ft. Pitbull 'DJ Got Us Fallin' In Love' style), {BPM} BPM, G minor gleaming anthemic synth lead, pumping four-on-the-floor club kick, driving electro bassline, and hands-up risers, silky soaring male R&B falsetto vocalist singing the ecstatic hook ('Cause baby tonight, the market DJ got us fallin' in love again!') paired with an explosive Pitbull-style hype party rap verse ('Mr. Wall Street! Dale!')",
    sunoExclude: "slow sad acoustic ballad, sleepy lo-fi, country twang, heavy death metal screams, dark funeral organ",
    dnaTags: ["🎧 120 BPM G小調夜店電音合成器×四拍重鼓", "💘 \"DJ Got Us Fallin' In Love!\" 主力點火重燃愛火", "🎤 Usher 絲滑 R&B 假音高音×全場舉手大合唱", "🔥 Pitbull 風格 Mr. Wall Street 八連押派對快嘴"]
  },
  "sia-moveyourbody": {
    nameZh: "⚡ Sia《Move Your Body》風：128 BPM 狂暴電音舞池 ×「讓資金動起來」拒絕通膨輪動神曲 (128 BPM)",
    defaultBpm: 128,
    sunoStyleZh:
      "High-Octane Electro-House & Exotic Dance-Pop Club Anthem (Sia 'Move Your Body' Single Mix style), {BPM} BPM, Bb minor hypnotic exotic synth riff, thunderous four-on-the-floor EDM drop, driving bassline, and rapid snare builds, raw raspy powerhouse female Mandarin-English vocalist belting the electrifying hook ('讓資金動起來，讓資金動起來！Move your money, move your body!') paired with an explosive 128 BPM club rap verse",
    sunoStyleEn:
      "High-Octane Electro-House & Exotic Dance-Pop Club Anthem (Sia 'Move Your Body' Single Mix style), {BPM} BPM, Bb minor hypnotic exotic synth riff, thunderous four-on-the-floor EDM drop, driving bassline, and rapid snare builds, raw raspy powerhouse female vocalist belting the electrifying hook ('Move your money, move your body—get into the flow!') paired with an explosive 128 BPM club rap verse",
    sunoExclude: "slow sad acoustic ballad, sleepy lo-fi, country guitar, heavy death metal growls, dark funeral organ",
    dnaTags: ["⚡ 128 BPM B♭小調異國合成器×狂暴 EDM Drop", "💸 \"Move Your Money!\" 拒絕通膨讓資金動起來", "🪩 強勁四拍舞池重低音×急促 Snare Roll 推升", "🎤 Sia 撕裂沙啞鐵肺女高音×八連押輪動快嘴"]
  },
  "delacey-dreamitpossible": {
    nameZh: "🌟 Delacey《Dream It Possible》風：120 BPM 史詩鋼琴交響 ×「跌過才懂飛翔，複利夢想成真」勵志聖歌 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "Cinematic Orchestral Electropop & Inspirational Piano Anthem (Delacey 'Dream It Possible' style), {BPM} BPM, C minor to Eb major graceful flowing grand piano arpeggios exploding into sweeping orchestral strings, booming epic pop drums, and uplifting synth pads, crystalline soaring female Mandarin-English vocalist belting the triumphant hook ('我會奔跑，我會攀登，我會展翅翱翔！跌倒過才懂怎麼飛翔，Dream it possible!') paired with an inspiring rhythmic compounding rap verse",
    sunoStyleEn:
      "Cinematic Orchestral Electropop & Inspirational Piano Anthem (Delacey 'Dream It Possible' style), {BPM} BPM, C minor to Eb major graceful flowing grand piano arpeggios exploding into sweeping orchestral strings, booming epic pop drums, and uplifting synth pads, crystalline soaring female vocalist belting the iconic hook ('I will run, I will climb, I will soar—I'm undefeated! Dream it possible!') paired with an inspirational rhythmic rap verse",
    sunoExclude: "heavy death metal screams, dark horror drone, aggressive trap mumble, country twang, chaotic distortion",
    dnaTags: ["🎹 120 BPM 優雅純鋼琴前奏×史詩交響弦樂", "🌟 \"Dream It Possible!\" 跌過才懂飛翔", "🚀 \"I Will Run, Climb, Soar!\" 勢不可擋副歌", "🎤 清亮穿透女高音×複利夢想八連押說唱"]
  },
  "adele-rollingdeep": {
    nameZh: "🔥 Adele《Rolling in the Deep》風：105 BPM 藍調靈魂戰鼓 ×「深水洗盤裡的怒火」絕地反擊神曲 (105 BPM)",
    defaultBpm: 105,
    sunoStyleZh:
      "Powerhouse Blues-Soul & Gospel Pop-Rock Anthem (Adele 'Rolling in the Deep' style), {BPM} BPM, C minor iconic muted acoustic guitar strumming, thunderous floor-tom stomps, rhythmic handclaps, heavy piano chords, and soaring gospel backing choir, raw gritty soulful female Mandarin-English vocalist belting the explosive chorus ('我們本可擁有一切！在深水洗盤裡翻滾淬鍊絕不妥協！Rolling in the deep!') paired with a fierce blues-soul rhythmic rap verse",
    sunoStyleEn:
      "Powerhouse Blues-Soul & Gospel Pop-Rock Anthem (Adele 'Rolling in the Deep' style), {BPM} BPM, C minor iconic muted acoustic guitar strumming, thunderous floor-tom stomps, rhythmic handclaps, heavy piano chords, and soaring gospel backing choir, raw gritty soulful female vocalist belting the explosive chorus ('We could have had it all—rolling in the deep!') paired with a fierce blues-soul stomp rap verse",
    sunoExclude: "bubbly bubblegum synth, fast techno EDM, cute kawaii vocals, heavy death metal screams, sleepy lo-fi",
    dnaTags: ["🎸 105 BPM C小調悶音木吉他×震撼跺腳戰鼓", "🔥 \"Rolling in the Deep!\" 深水洗盤淬鍊反殺", "🙌 澎湃福音大合唱×純拍手高潮堆疊", "🎤 撕裂爆發靈魂女聲×藍調八連押復仇說唱"]
  },
  "avamax-salt": {
    nameZh: "💎 Ava Max《Salt》風：128 BPM 迪斯可電音舞曲 ×「眼淚早已流乾，絕不交出籌碼」女王覺醒神曲 (128 BPM)",
    defaultBpm: 128,
    sunoStyleZh:
      "Glittering Disco-Infused Dance-Pop & Electropop Club Anthem (Ava Max 'Salt' style), {BPM} BPM, F# major sparkling disco strings, pulsing four-on-the-floor club beat, punchy synth bass, and shimmering synths, powerhouse confident female Mandarin-English pop diva belting the fierce hook ('我早流乾了鹽分，一滴眼淚都絕不浪費！I'm all out of salt, I'm not gonna cry!') with a fierce rhythmic disco-rap verse",
    sunoStyleEn:
      "Glittering Disco-Infused Dance-Pop & Electropop Club Anthem (Ava Max 'Salt' style), {BPM} BPM, F# major sparkling disco strings, pulsing four-on-the-floor club beat, punchy synth bass, and shimmering synths, powerhouse confident female pop diva belting the fierce hook ('Oh, I'm all out of salt, I'm not gonna cry! Won't give the bears what they want!') with a sassy disco-pop rap verse",
    sunoExclude: "slow sad acoustic guitar, heavy death metal screams, dark horror drone, country twang, sleepy lo-fi",
    dnaTags: ["💎 128 BPM F#大調閃耀迪斯可弦樂×Dance-Pop", "🔥 \"All Out of Salt!\" 眼淚流乾絕不砍在地板", "🪩 強勁四拍霓虹舞池重鼓×女王氣場轉調", "🎤 鐵肺高音女聲×霸氣反擊八連押快嘴"]
  },
  "chainsmokers-justlikethis": {
    nameZh: "✨ The Chainsmokers & Coldplay《Something Just Like This》風：103 BPM Future Bass ×「我只想穩穩賺，就像這樣」複利神曲 (103 BPM)",
    defaultBpm: 103,
    sunoStyleZh:
      "Euphoric Future Bass & Arena Electropop Anthem (The Chainsmokers & Coldplay 'Something Just Like This' style), {BPM} BPM, B minor warm dreamy electric piano chords building into lush sidechained Future Bass supersaw synth drops, bright Coldplay-style soaring electric guitar solo, and stadium claps, warm British-style male Mandarin-English vocalist singing the heartfelt hook ('我要的就只是這樣！I want something just like this! Doo-doo-doo!') paired with a smooth reflective compounding rap verse",
    sunoStyleEn:
      "Euphoric Future Bass & Arena Electropop Anthem (The Chainsmokers & Coldplay 'Something Just Like This' style), {BPM} BPM, B minor warm dreamy electric piano chords building into lush sidechained Future Bass supersaw synth drops, bright Coldplay-style soaring electric guitar solo, and stadium claps, warm British-style male vocalist singing the iconic hook ('Oh, I want something just like this! Doo-doo-doo!') paired with a smooth compounding rap verse",
    sunoExclude: "heavy metal distortion, aggressive screaming, dark horror drone, sad funeral organ, hardcore gabber",
    dnaTags: ["🎹 103 BPM B小調溫暖電鋼琴×Future Bass Drop", "✨ \"Something Just Like This!\" 佛系穩穩賺", "🎸 Coldplay 史詩清亮電吉他 Solo×萬人星海", "🎤 溫柔英倫敘事男聲×八連押複利說唱"]
  },
  "script-halloffame": {
    nameZh: "🏆 The Script ft. will.i.am《Hall of Fame》風：85 BPM 史詩鋼琴交響 ×「站上股神名人堂」小散戶逆襲聖歌 (85 BPM)",
    defaultBpm: 85,
    sunoStyleZh:
      "Inspirational Orchestral Pop-Rock & Anthem Pop-Rap (The Script ft. will.i.am 'Hall of Fame' style), {BPM} BPM, G minor iconic driving piano riff, sweeping cinematic strings, booming stadium drums, and uplifting choir swells, passionate male Mandarin-English pop-rock vocalist belting the triumphant hook ('站上股神名人堂！Standing in the Hall of Fame!') paired with a determined will.i.am-style inspirational rap verse and 'Be a champion!' climax",
    sunoStyleEn:
      "Inspirational Orchestral Pop-Rock & Anthem Pop-Rap (The Script ft. will.i.am 'Hall of Fame' style), {BPM} BPM, G minor iconic driving piano riff, sweeping cinematic strings, booming stadium drums, and uplifting choir swells, passionate male pop-rock vocalist belting the iconic hook ('Standing in the Hall of Fame! And Wall Street's gonna know your name!') paired with a motivational will.i.am-style rap verse and 'Be a champion!' chant",
    sunoExclude: "heavy death metal screams, dark horror drone, sad weeping slow funeral ballad, chaotic noise, country twang",
    dnaTags: ["🎹 85 BPM G小調史詩鋼琴 Riff×交響弦樂", "🏆 \"Standing in the Hall of Fame!\" 股神名人堂", "🔥 \"Be a Champion!\" 勵志排比萬人大合唱", "🎤 熱血英倫男聲×will.i.am 逆襲八連押說唱"]
  },
  "olly-thatgirl": {
    nameZh: "😭 Olly Murs《That Girl》風：89 BPM 英倫復古放克流行 ×「那檔被我賣飛的飆股」嘴硬懊悔神曲 (89 BPM)",
    defaultBpm: 89,
    sunoStyleZh:
      "Upbeat British Retro Funk-Pop & Soulful Dance-Pop (Olly Murs 'That Girl' style), {BPM} BPM, Bb minor crisp muted funk guitar riffs, snappy handclaps, bouncy bassline, and bright brass accents, charismatic male Mandarin-English vocalist delivering catchy falsetto jumps on the bittersweet hook ('有一檔神股，我居然親手讓她飛走！There's a stock, but I let her get away!') paired with a witty self-deprecating rhythmic rap verse",
    sunoStyleEn:
      "Upbeat British Retro Funk-Pop & Soulful Dance-Pop (Olly Murs 'That Girl' style), {BPM} BPM, Bb minor crisp muted funk guitar riffs, snappy handclaps, bouncy bassline, and bright brass accents, charismatic British-style male vocalist delivering catchy falsetto jumps on the iconic hook ('There's a stock, but I let her get away! It's all my fault cause ego got in the way!') paired with a groovy self-deprecating rap verse",
    sunoExclude: "heavy metal distortion, dark horror synth, depressing slow funeral piano, screaming, hardcore techno",
    dnaTags: ["🎸 89 BPM B♭小調英倫復古放克電吉他", "😭 \"The One I Let Get Away!\" 賣飛神股洗腦副歌", "👏 清脆拍手節奏×絲滑假音跳躍唱腔", "🎤 嘴硬自嘲八連押快嘴×下檔絕不放手"]
  },
  "cascada-everytimewetouch": {
    nameZh: "🚀 Cascada《Everytime We Touch》風：142 BPM 歐陸電音 Eurodance ×「每次碰均線就起飛」回測暴衝聖歌 (142 BPM)",
    defaultBpm: 142,
    sunoStyleZh:
      "Euphoric 2000s Eurodance & Hands-Up Trance Anthem (Cascada 'Everytime We Touch' style), {BPM} BPM, Ab major dreamy sentimental piano intro exploding into blazing supersaw synth leads, pounding four-on-the-floor kick drums, and crisp snare rolls, soaring powerhouse female Mandarin-English vocalist belting the euphoric hook ('每次一碰均線我就感覺全身通電起飛！Everytime we touch, I get this feeling!') paired with a high-octane 142 BPM rhythmic rap verse",
    sunoStyleEn:
      "Euphoric 2000s Eurodance & Hands-Up Trance Anthem (Cascada 'Everytime We Touch' style), {BPM} BPM, Ab major dreamy sentimental piano intro exploding into blazing supersaw synth leads, pounding four-on-the-floor kick drums, and crisp snare rolls, soaring powerhouse female vocalist belting the iconic hook ('Everytime we touch that moving line, I get this feeling! I swear my portfolio could fly!') paired with a rapid Hands-Up Eurodance rap verse",
    sunoExclude: "slow sad acoustic ballad, heavy death metal screams, country guitar, dark horror drone, sleepy lo-fi",
    dnaTags: ["🎹 142 BPM 夢幻鋼琴突轉 Eurodance Supersaw", "🚀 \"Everytime We Touch!\" 每次碰均線就起飛", "⚡ 四拍重鼓×Hands-Up 歐陸舞曲核爆 Drop", "🎤 清亮高亢女高音×狂歡八連押快嘴"]
  },
  "tones-dancemonkey": {
    nameZh: "🐒 Tones and I《Dance Monkey》風：98 BPM 魔性彈跳電鋼琴 ×「別當主力跳舞猴」拒被洗盤覺醒神曲 (98 BPM)",
    defaultBpm: 98,
    sunoStyleZh:
      "Quirky Infectious Dance-Pop & Bouncy Electro-Pop Anthem (Tones and I 'Dance Monkey' style), {BPM} BPM, F# minor iconic staccato bouncy electric piano chord loop, crisp handclaps, punchy synth bass, and dramatic drum drops, expressive raspy-quirky female Mandarin-English vocalist delivering the addictive hook ('跳給我看，跳給我看，oh-oh-oh！這次我偏不當主力跳舞猴！') with playful sassy rhythmic rap verses mocking market-maker shakeouts",
    sunoStyleEn:
      "Quirky Infectious Dance-Pop & Bouncy Electro-Pop Anthem (Tones and I 'Dance Monkey' style), {BPM} BPM, F# minor iconic staccato bouncy electric piano chord loop, crisp handclaps, punchy synth bass, and dramatic drum drops, expressive raspy-quirky female vocalist belting the addictive hook ('Dance for me, dance for me, dance for me, oh-oh-oh! Not your Dance Monkey anymore!') with sassy rhythmic flow mocking Wall Street shakeouts",
    sunoExclude: "heavy death metal growls, slow funeral organ, acoustic country twang, dark ambient drone, sleepy lo-fi",
    dnaTags: ["🎹 98 BPM F#小調魔性彈跳電鋼琴 Loop", "🐒 \"Dance For Me, Oh-Oh-Oh!\" 拒當主力跳舞猴", "👏 清脆拍手停頓×怪奇俏皮高張力女聲", "⚡ 吐槽洗盤八連押快嘴×看空軍原地跳腳"]
  },
  "ricky-cupoflife": {
    nameZh: "🏆 Ricky Martin《The Cup of Life》風：120 BPM 拉丁森巴銅管 ×「漲停之盃 (Go, Go, Go! Alé!)」嘉年華聖歌 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "Explosive Latin-Pop & Brazilian Samba World Cup Stadium Anthem (Ricky Martin 'The Cup of Life' style), {BPM} BPM, blasting brass horn fanfare, thunderous carnival samba batucada percussion, punchy bassline, and roaring stadium crowd chants, powerhouse charismatic male Mandarin-English vocalist belting the iconic chorus ('Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! 今晚舉起漲停之盃！') paired with an electric carnival rapid-fire rap verse",
    sunoStyleEn:
      "Explosive Latin-Pop & Brazilian Samba World Cup Stadium Anthem (Ricky Martin 'The Cup of Life' style), {BPM} BPM, blasting brass horn fanfare, thunderous carnival samba batucada percussion, punchy bassline, and roaring stadium crowd chants, powerhouse charismatic male vocalist belting the iconic hook ('Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! Lifting up the Cup of Green!') paired with a high-energy samba carnival rap verse",
    sunoExclude: "sad slow ballad, weeping acoustic piano, heavy death metal growls, dark horror drone, lo-fi sleepy beats",
    dnaTags: ["🏆 120 BPM 拉丁森巴戰鼓×炸裂銅管號角", "🔥 \"Go, Go, Go! Alé, Alé, Alé!\" 萬人聖歌", "⚡ \"Do You Really Want It?\" 球場高燃互動", "🎤 熱力拉丁男高音×嘉年華八連押快嘴"]
  },
  "shakira-daidai": {
    nameZh: "⚽ Shakira & Burna Boy《Dai Dai》風：116 BPM 2026世足賽 Afrobeats × 拉丁狂歡「帶我飛，牛市世界盃」聖歌 (116 BPM)",
    defaultBpm: 116,
    sunoStyleZh:
      "2026 World Cup Afrobeats & Latin-Pop Stadium Anthem (Shakira & Burna Boy 'Dai Dai' style), {BPM} BPM, C# minor infectious African talking drums, syncopated Afrobeats percussion, bright Latin brass stabs, and booming stadium crowd chants, vibrant Shakira-style female Mandarin-English vocalist belting the euphoric hook ('Dai! Dai! Dai! 帶我飛起來！') contrasted with a deep charismatic Burna Boy-style Afrobeats melodic rap verse celebrating a championship bull run",
    sunoStyleEn:
      "2026 World Cup Afrobeats & Latin-Pop Stadium Anthem (Shakira & Burna Boy 'Dai Dai' style), {BPM} BPM, C# minor infectious African talking drums, syncopated Afrobeats log-drum groove, bright Latin brass hits, and massive stadium crowd chants, energetic Shakira-style female vocalist belting the triumphant hook ('Dai! Dai! Dai! Feel the bull-run rhythm taking us sky high!') paired with a deep Burna Boy-style Afrobeats rap verse",
    sunoExclude: "sad funeral piano, heavy death metal screams, slow depressing ballad, dark horror noise, lo-fi mumble",
    dnaTags: ["⚽ 116 BPM 2026世足 Afrobeats×拉丁流行", "🔥 \"Dai! Dai! Dai!\" 帶我飛漲停萬人副歌", "🥁 非洲談話鼓×拉丁銅管體育場大合唱", "🎤 Shakira 穿透女聲×Burna Boy 渾厚說唱"]
  },
  "fonsi-despacito": {
    nameZh: "🌴 Luis Fonsi ft. Daddy Yankee《Despacito》風：89 BPM 拉丁雷鬼頓 ×「慢慢來，複利滾雪球」慢就是快神曲 (89 BPM)",
    defaultBpm: 89,
    sunoStyleZh:
      "Sensual Latin-Pop & Infectious Reggaeton Dembow Smash (Luis Fonsi ft. Daddy Yankee 'Despacito' style), {BPM} BPM, B minor iconic Puerto Rican cuatro acoustic guitar riff intro exploding into a hypnotic bouncy reggaeton dembow drum beat and warm deep Latin bassline, smooth charismatic romantic male Latin-pop vocalist delivering the signature dramatic pause hook ('Des-pa-ci-to! 慢慢來！讓複利雪球一圈一圈悄悄越滾越高！') paired with a fiery rapid-fire Daddy Yankee-style reggaeton rap verse ('Pasito a pasito, suave suavecito!') celebrating slow-and-steady compounding wealth",
    sunoStyleEn:
      "Sensual Latin-Pop & Infectious Reggaeton Dembow Anthem (Luis Fonsi ft. Daddy Yankee 'Despacito' style), {BPM} BPM, B minor signature Puerto Rican acoustic cuatro guitar intro slamming into a hypnotic reggaeton dembow groove and warm sub-bass, smooth charismatic male Latin-pop vocalist belting the iconic hook ('Des-pa-ci-to! Build my position slow and clean, let compounding snowballs roll!') contrasted with an explosive rapid-fire Daddy Yankee-style reggaeton rap verse ('Pasito a pasito, suave suavecito!')",
    sunoExclude: "heavy death metal growls, fast hardcore techno, sad weeping funeral organ, country twang, dark horror noise",
    dnaTags: ["🌴 89 BPM 波多黎各木吉他×Reggaeton 雷鬼頓", "🔥 \"Des-pa-ci-to!\" 慢就是快複利副歌", "⚡ \"Pasito a Pasito!\" 一步一步滾雪球", "🎤 絲滑拉丁男聲×Daddy Yankee 機關槍快嘴"]
  },
  "bruno-uptownfunk": {
    nameZh: "🕶️ Mark Ronson ft. Bruno Mars《Uptown Funk》風：115 BPM 復古銅管放克 ×「華爾街放克狂潮」別不信盯著紅K看神曲 (115 BPM)",
    defaultBpm: 115,
    sunoStyleZh:
      "Swaggering 1980s Minneapolis Funk-Pop, Boogie & Blazing Brass-Horn Dance Anthem (Mark Ronson ft. Bruno Mars 'Uptown Funk' style), {BPM} BPM, D minor punchy slap bassline, crisp snare and handclaps, infectious vocoder bass chants ('Doh! Doh-doh-doh!'), explosive funky brass horn stabs, charismatic electric male funk-soul vocalist delivering cocky call-and-response hooks ('我這波太燙！Hot damn! 別不信我，睜大眼睛盯著看！Don't believe me, just watch!') paired with a slick tight-rhyming funk-rap verse celebrating unstoppable bull-market breakouts",
    sunoStyleEn:
      "Swaggering 1980s Minneapolis Funk-Pop, Boogie & Blazing Brass-Horn Party Anthem (Mark Ronson ft. Bruno Mars 'Uptown Funk' style), {BPM} BPM, D minor groovy slap bass, crisp snare, vocoder chants ('Doh! Doh-doh-doh!'), explosive funky horn section stabs, charismatic high-energy male funk vocalist belting the iconic call-and-response hooks ('I'm too hot! Hot damn! Don't believe me, just watch! Bull-market funk gon' give it to ya!') alongside a tight funky swagger rap verse",
    sunoExclude: "slow sad acoustic ballad, sleepy lo-fi ambient, heavy death metal growls, dark horror trap, classical opera",
    dnaTags: ["🎺 115 BPM D小調 80s 銅管放克 Slap Bass", "🔥 \"I'm Too Hot! Hot Damn!\"", "😎 \"Don't Believe Me, Just Watch!\" 盯著紅K看", "🎤 狂傲放克男聲×炸場銅管連押說唱"]
  },
  "shakira-wakawaka": {
    nameZh: "🥁 Shakira ft. Freshlyground《Waka Waka》風：127 BPM 世界盃非洲拉丁戰鼓聖歌 ×「跌倒站起來」多頭狂歡神曲 (127 BPM)",
    defaultBpm: 127,
    sunoStyleZh:
      "Euphoric Afro-Latin Stadium Pop, World Cup Carnival Anthem & Tribal Percussion Dance-Pop (Shakira ft. Freshlyground 'Waka Waka' style), {BPM} BPM, D major bright jangly South African electric guitar riffs, pounding celebratory tribal drums, rhythmic crowd handclaps and joyous African choir harmonies, energetic powerhouse female Latin-pop vocalist belting the iconic chant chorus ('Tsamina mina, eh, eh! Waka waka, eh, eh! 這次換多頭站上大舞台！') paired with an uplifting festival carnival rap verse about dusting off market losses and charging back into the bull run",
    sunoStyleEn:
      "Euphoric Afro-Latin Stadium Pop, World Cup Carnival Anthem & Tribal Percussion Dance-Pop (Shakira ft. Freshlyground 'Waka Waka' style), {BPM} BPM, D major sparkling South African rhythmic electric guitars, pounding carnival tribal drums, stadium handclaps and joyous choir chants, charismatic powerhouse female Latin-pop vocalist delivering the iconic singalong chorus ('Tsamina mina, eh, eh! Waka waka, eh, eh! This time for the bull run!') alongside a high-energy tight-rhyming festival rap verse celebrating trading comebacks",
    sunoExclude: "sad slow ballad, dark horror trap, heavy death metal growls, sleepy lo-fi ambient, gloomy industrial",
    dnaTags: ["🥁 127 BPM D大調非洲拉丁世界盃戰鼓", "🔥 \"Waka Waka, Eh, Eh!\" 萬人狂歡合唱", "💪 跌倒拍拍灰塵再上馬×這次換多頭主場", "🎤 熱力女聲×嘉年華連押逆襲說唱"]
  },
  "calvin-whatyoucamefor": {
    nameZh: "⚡ Calvin Harris ft. Rihanna《This Is What You Came For》風：124 BPM 閃電電音 House ×「這就是你進場的理由」突破神曲 (124 BPM)",
    defaultBpm: 124,
    sunoStyleZh:
      "Electrifying Festival EDM House & Dance-Pop Club Anthem (Calvin Harris ft. Rihanna 'This Is What You Came For' style), {BPM} BPM, A minor shimmering pulsing synth chords, pounding four-on-the-floor festival house kick, crisp sidechained bassline and iconic pitched vocal-chop drop ('You, ooh-ooh! You, ooh-ooh!'), cool commanding powerhouse female pop vocalist singing an unforgettable hook ('寶貝，這就是你進場守候的感動！每次這檔飆股一發動，就像閃電劃破多頭夜空！Lightning strikes every time she moves!') paired with a high-voltage tight-rhyming festival EDM male rap verse celebrating explosive volume breakouts",
    sunoStyleEn:
      "Electrifying Festival EDM House & Dance-Pop Club Anthem (Calvin Harris ft. Rihanna 'This Is What You Came For' style), {BPM} BPM, A minor glittering synth stabs, pounding four-on-the-floor house kick, bouncy sub-bass and iconic euphoric vocal-chop drop ('You, ooh-ooh! You, ooh-ooh!'), cool charismatic powerhouse female pop vocalist delivering the anthem hook ('Baby, this is what you came for! Lightning strikes every time she moves!') alongside a crisp high-voltage EDM-rap verse celebrating sudden breakout trades",
    sunoExclude: "slow acoustic folk, sleepy lo-fi ambient, heavy death metal growls, country twang, sad weeping ballad",
    dnaTags: ["⚡ 124 BPM 音樂節 EDM House 舞曲", "🔥 \"Baby, This Is What You Came For!\"", "💥 \"You, Ooh-Ooh!\" 標誌性人聲切片 Drop", "🎤 冷豔霸氣女聲×高能電音連押說唱"]
  },
  "camila-havana": {
    nameZh: "💃 Camila Cabello ft. Young Thug《Havana》風：105 BPM 拉丁爵士鋼琴 Pop ×「那斯達克 Ooh Na-Na」華爾街夜盤神曲 (105 BPM)",
    defaultBpm: 105,
    sunoStyleZh:
      "Sultry Latin-Pop, Cuban Montuno Piano Groove & Melodic Trap-Pop Crossover (Camila Cabello ft. Young Thug 'Havana' style), {BPM} BPM, G minor iconic hypnotic salsa-jazz piano riff, warm bouncy Latin bassline, crisp rimshot percussion and seductive brass horn stabs, smoky charismatic female pop vocalist delivering an addictive hook ('那斯達克，Ooh na-na! 我半顆心都留在那斯達克，剛從台北早盤飛去華爾街打卡！') paired with a smooth swaggering Young Thug-style melodic male trap-rap verse celebrating midnight US-market rallies",
    sunoStyleEn:
      "Sultry Latin-Pop, Cuban Montuno Piano Groove & Melodic Trap-Pop Crossover (Camila Cabello ft. Young Thug 'Havana' style), {BPM} BPM, G minor iconic rhythmic salsa-jazz piano loop, warm deep bassline, crisp Latin percussion and brass horn swells, smoky seductive female vocalist delivering the unforgettable hook ('Nasdaq, ooh na-na! Half of my cash is in the Nasdaq, ooh na-na!') contrasted with a sleek hypnotic Young Thug-style melodic male trap-rap verse about riding Taipei and Wall Street breakouts",
    sunoExclude: "heavy death metal growls, fast hardcore techno, loud punk screaming, sad slow funeral organ, country twang",
    dnaTags: ["🎹 105 BPM G小調古巴拉丁鋼琴 Riff", "🔥 \"Nasdaq, Ooh Na-Na!\" 洗腦副歌", "🌃 台北早盤飛華爾街×半顆心留在美股", "🎤 慵懶性感女聲×Young Thug 絲滑說唱"]
  },
  "onerepublic-countingstars": {
    nameZh: "🌟 OneRepublic《Counting Stars》風：122 BPM 民謠電音搖滾聖歌 ×「不再數零錢，我們數漲停星光」翻倍戰歌 (122 BPM)",
    defaultBpm: 122,
    sunoStyleZh:
      "Anthemic Folk-Pop, Arena Pop-Rock & Four-on-the-Floor Disco-Folk Banger (OneRepublic 'Counting Stars' style), {BPM} BPM, C# minor brooding acoustic guitar and piano intro erupting into urgent stomping four-on-the-floor kick drums, rhythmic acoustic strumming, handclaps and soaring orchestral cello swells, passionate high-tenor male vocalist belting the iconic chorus ('別再數著碎銀零錢，我們數著滿天星光閃耀！No more counting pennies, we'll be counting stars!') paired with a driving fast-flow folk-rock rap verse and a fierce 'Take that tuition, watch it burn!' drum-chant bridge",
    sunoStyleEn:
      "Anthemic Folk-Pop, Arena Pop-Rock & Four-on-the-Floor Disco-Folk Anthem (OneRepublic 'Counting Stars' style), {BPM} BPM, C# minor intimate acoustic guitar and piano opening exploding into pounding stomping drums, frantic strummed acoustic guitar, handclaps and dramatic strings, soaring impassioned male tenor vocalist delivering the iconic hook ('Lately I've been losing sleep, no more counting pennies, we'll be counting stars!') alongside a high-energy tight-rhyming folk-rock rap verse and explosive 'Take that tuition, watch it burn!' chant bridge",
    sunoExclude: "sleepy lo-fi ambient, slow weeping lullaby, heavy death metal growls, dark horror trap, elevator jazz",
    dnaTags: ["🌟 122 BPM C♯小調民謠×四拍搖滾舞曲", "✨ \"No More Counting Pennies, Counting Stars!\"", "🔥 暴跌讓我活得更痛快×學費化作燃料", "🎤 穿透高音男聲×疾馳體育館民謠說唱"]
  },
  "bieber-loveyourself": {
    nameZh: "🎺 Justin Bieber《Love Yourself》風：100 BPM 極簡電吉他×爵士小號 Pop-R&B ×「爛股請你去愛你自己」果斷停損毒舌神曲 (100 BPM)",
    defaultBpm: 100,
    sunoStyleZh:
      "Minimalist Acoustic Pop-R&B & Laid-Back Singer-Songwriter Ballad with Warm Jazz Trumpet (Justin Bieber & Ed Sheeran 'Love Yourself' style), {BPM} BPM, E major intimate clean fingerpicked electric guitar groove with subtle finger snaps, smooth conversational charismatic male pop-R&B vocalist delivering effortlessly sassy, witty breakup hooks ('如果你那麼愛自己吹捧的假利多跟演技，寶貝，你乾脆去愛你自己！Oh, baby, you should go and love yourself!') paired with a cool laid-back melodic rap verse roasting toxic pump-and-dump stocks and an iconic warm muted jazz trumpet solo in the bridge",
    sunoStyleEn:
      "Minimalist Acoustic Pop-R&B & Laid-Back Singer-Songwriter Groove with Warm Jazz Trumpet (Justin Bieber & Ed Sheeran 'Love Yourself' style), {BPM} BPM, E major clean fingerpicked electric guitar riff, sparse intimate percussion, smooth effortless male pop-R&B vocalist delivering sly witty kiss-off hooks ('Cause if you like the way you pump that much, oh baby, you should go and love yourself!') paired with a relaxed conversational melodic rap verse about cutting toxic hype stocks and a signature soulful muted trumpet solo in the bridge",
    sunoExclude: "heavy metal distortion, loud EDM festival drops, aggressive screaming, fast hardstyle techno, dark horror trap",
    dnaTags: ["🎸 100 BPM E大調極簡清音電吉他", "🎺 標誌性 Bridge 溫暖弱音爵士小號", "💅 \"You Should Go And Love Yourself!\"", "🎤 輕柔毒舌男聲×果斷停損吐槽說唱"]
  },
  "pharrell-happy": {
    nameZh: "👏 Pharrell Williams《Happy》風：160 BPM 復古放克拍手靈魂樂 ×「帳戶全紅好開心」漲停數錢慶功神曲 (160 BPM)",
    defaultBpm: 160,
    sunoStyleZh:
      "Joyful retro Neo-Soul, Funk-Pop & Gospel-Clap Feel-Good Anthem (Pharrell Williams 'Happy' style), {BPM} BPM upbeat shuffle groove, F minor crispy rhythmic handclaps, warm vintage Hammond organ chords, bouncy walking funk bassline and bright Motown drums, infectious sunny male falsetto lead vocalist backed by an ecstatic gospel-pop choir ('Because I'm HAPPY! 帳戶衝破天花板像沒有屋頂的高樓，跟著節奏拍拍手！') paired with a playful call-and-response 'Bring me down? Can't nothing bring me down!' bridge and an upbeat tight-rhyming funk-rap verse celebrating a green bull-market celebration",
    sunoStyleEn:
      "Joyful retro Neo-Soul, Funk-Pop & Gospel-Clap Feel-Good Anthem (Pharrell Williams 'Happy' style), {BPM} BPM upbeat shuffle groove, F minor crisp handclaps, warm vintage organ stabs, bouncy funk bassline and lively Motown-style drums, bright charismatic male falsetto vocalist and jubilant gospel backing choir delivering the iconic singalong chorus ('Because I'm HAPPY! Clap along if you feel like a chart without a roof!') alongside a cheeky 'Can't nothing bring me down!' breakdown and an upbeat tight-rhyming funk-rap verse",
    sunoExclude: "dark horror trap, sad crying ballad, heavy death metal growls, gloomy industrial noise, sleepy ambient",
    dnaTags: ["👏 160 BPM 復古放克×Neo-Soul 拍手律動", "😄 \"Because I'm HAPPY!\" 帳戶全紅大合唱", "🎈 衝破天花板×空軍拉不動我半分毫", "🎤 陽光假音男聲×歡樂放克連押饒舌"]
  },
  "passenger-lethergo": {
    nameZh: "🍂 Passenger《Let Her Go》風：76 BPM 指彈木吉他民謠搖滾 ×「賣飛以後才懂她多好」紙手心碎催淚神曲 (76 BPM)",
    defaultBpm: 76,
    sunoStyleZh:
      "Heartbreaking Indie Folk-Pop Ballad & Acoustic Folk-Rock with Intimate Storytelling Rap (Passenger 'Let Her Go' style), {BPM} BPM, delicate fingerpicked acoustic guitar and shimmering glockenspiel intro, raw fragile raspy male folk vocalist opening with an unforgettable tearjerking chorus ('只有在賣飛那刻，才懂她曾讓你多驕傲！Only know you loved that stock when you let her go!'), gradually building with warm acoustic drums, gentle cello strings, and a deeply sincere acoustic folk-rap verse about paper-handing a ten-bagger right before the breakout, soaring bittersweet singalong finale",
    sunoStyleEn:
      "Heartbreaking Indie Folk-Pop Ballad & Acoustic Folk-Rock with Gentle Melodic Rap Interlude (Passenger 'Let Her Go' style), {BPM} BPM, delicate fingerpicked steel-string acoustic guitar and twinkling glockenspiel chime intro, raw fragile raspy male folk tenor delivering the iconic bittersweet chorus ('Only need the green when the candles burn low, only miss the bull run when the bear starts to snow, only know you loved that stock when you let her go!'), swelling with warm acoustic percussion, sweeping strings, and a heartfelt conversational acoustic rap verse about selling a legendary winner too early",
    sunoExclude: "heavy EDM drops, aggressive death metal, loud trap airhorns, hyperpop autotune, fast club techno",
    dnaTags: ["🎸 76 BPM 指彈木吉他×星光鐵琴民謠", "💔 \"Only Know You Loved Her When You Let Her Go\"", "😢 砍在阿呆谷賣飛神股×深夜走心說唱", "🎻 沙啞脆弱男聲×溫暖弦樂漸強大合唱"]
  },
  "maroon5-girlslikeyou": {
    nameZh: "Maroon 5 ft. Cardi B《Girls Like You》風：125 BPM 暖吉他輕快 Pop-R&B ×「就愛像你這樣的飆股」鑽石手遇上霸氣女饒舌 (125 BPM)",
    defaultBpm: 125,
    sunoStyleZh:
      "Warm radio-ready Pop-R&B & Soft Pop-Rock Crossover with Fierce Female Hip-Hop Feature (Maroon 5 ft. Cardi B 'Girls Like You' style), {BPM} BPM, C major iconic clean palm-muted electric guitar arpeggio loop, crisp finger snaps, bouncy subtle bassline and bright four-on-the-floor pop drums, smooth charismatic high-tenor male pop vocalist with silky falsetto hooks ('Cause stocks like you run 'round with bulls like me! 因為像你這樣的飆股，只配像我這樣的多頭！I need a stock like you, yeah yeah!') building through a heartfelt 'Maybe it's 6:45' bridge into an explosive, sassy, razor-tight Cardi B-style female rap verse celebrating breakout leaders",
    sunoStyleEn:
      "Warm radio-ready Pop-R&B & Soft Pop-Rock Crossover with Fierce Female Rap Feature (Maroon 5 ft. Cardi B 'Girls Like You' style), {BPM} BPM, C major signature clean palm-muted electric guitar arpeggio riff, crisp claps, warm bouncy bass and upbeat pop drums, smooth charismatic high-tenor male vocalist delivering an effortless falsetto singalong chorus ('Cause stocks like you run 'round with bulls like me, 'til the closing bell when I come through, I need a stock like you, yeah yeah!) contrasted with a fiery, swaggering Cardi B-style female hip-hop rap verse that lights up the final chorus",
    sunoExclude: "heavy death metal growls, dark horror trap, slow funeral ballad, harsh industrial noise, sleepy lo-fi mumble",
    dnaTags: ["🎸 125 BPM C大調暖吉他 Pop-R&B", "💎 \"I Need A Stock Like You, Yeah Yeah!\"", "👑 Cardi B 式霸氣女聲八連押快嘴", "🎤 絲滑假音男聲×火辣女王饒舌對撞"]
  },
  "katy-firework": {
    nameZh: "Katy Perry《Firework》風：124 BPM 交響弦樂×歐陸電音舞曲聖歌 ×「帳戶點燃漫天煙火」漲停爆發神曲 (124 BPM)",
    defaultBpm: 124,
    sunoStyleZh:
      "Euphoric Orchestral Dance-Pop, Eurodance & Stadium Empowerment Anthem (Katy Perry 'Firework' style), {BPM} BPM, Ab major shimmering emotional orchestral violin strings building into a massive four-on-the-floor festival EDM synth drop and pounding club kick, powerhouse soaring female pop vocalist belting a sky-shattering chorus ('Cause baby, you're a FIREWORK! 你就是劃破夜空的漫天煙火！讓空頭全都驚呼 Oh, oh, oh!') paired with an uplifting tight-rhyming dance-pop male rap verse and explosive 'Boom, boom, boom!' bridge",
    sunoStyleEn:
      "Euphoric Orchestral Dance-Pop, Eurodance & Stadium Empowerment Anthem (Katy Perry 'Firework' style), {BPM} BPM, Ab major shimmering emotional orchestral strings exploding into a massive four-on-the-floor festival Eurodance synth drop, powerhouse soaring female pop vocalist belting the iconic chorus ('Cause baby, you're a FIREWORK, come on show 'em what you're worth, make 'em go Oh, oh, oh!') paired with an uplifting tight-rhyming dance-pop rap verse and huge 'Boom, boom, boom!' fireworks climax",
    sunoExclude: "slow acoustic folk, dark horror trap, heavy death metal growls, sleepy lo-fi mumble, minimal solo jazz",
    dnaTags: ["🎆 124 BPM 交響弦樂×歐陸電音舞曲", "🔥 \"Baby, You're A FIREWORK!\"", "💥 \"Boom, Boom, Boom!\" 突破量能引爆煙火", "🎤 破頂高音女聲×熱血連押 Dance-Rap"]
  },
  "bonjovi-becausewecan": {
    nameZh: "Bon Jovi《Because We Can》風：108 BPM 體育館硬漢流行搖滾 ×「因為我們做得到」小散戶逆襲聖歌 (108 BPM)",
    defaultBpm: 108,
    sunoStyleZh:
      "Anthemic Stadium Arena Pop-Rock & Working-Class Heartfelt Hard-Rock anthem (Bon Jovi 'Because We Can' style), {BPM} BPM, F major driving distorted electric guitar power chords, stomping stadium drums, soaring warm organ pads, gritty passionate raspy male rock vocalist belting a massive fist-pumping singalong chorus ('I don't wanna be another wave in the ocean, I am a rock! 我是屹立不搖的磐石，因為我們做得到！'Cause we can!') paired with a fierce underdog Rap-Rock verse about rising from a nine-to-five grind to market mastery",
    sunoStyleEn:
      "Anthemic Stadium Arena Pop-Rock & Working-Class Heartfelt Hard-Rock anthem (Bon Jovi 'Because We Can' style), {BPM} BPM, F major driving crunchy electric guitar chords, stomping stadium drums, soaring arena backing harmonies, gritty passionate raspy male rock vocalist delivering the huge triumphant hook ('I don't wanna be another wave in the ocean, I am a rock, not just another grain of sand! 'Cause we can, 'cause we can!') paired with a determined underdog Rap-Rock verse and roaring guitar solo",
    sunoExclude: "sleepy lo-fi ambient, dark horror trap, slow weeping acoustic solo, hyperpop autotune, elevator jazz",
    dnaTags: ["🎸 108 BPM 體育館硬漢 Arena Pop-Rock", "🪨 \"I Am A Rock, Not Just A Grain Of Sand!\"", "🔥 \"因為我們做得到！\" 小散戶逆襲戰歌", "🎤 沙啞硬漢搖滾大合唱×熱血 Rap-Rock"]
  },
  "katy-teenagedream": {
    nameZh: "Katy Perry《Teenage Dream》風：120 BPM 加州陽光電音流行搖滾 ×「少年股神之夢」主升段狂飆神曲 (120 BPM)",
    defaultBpm: 120,
    sunoStyleZh:
      "Euphoric sun-drenched Synth-Pop, Electropop & Power-Pop Rock anthem (Katy Perry 'Teenage Dream' style), {BPM} BPM, Bb major shimmering palm-muted electric guitar intro exploding into lush Max Martin-style pulsing synths and driving four-on-the-floor pop drums, radiant soaring female pop vocalist delivering an ecstatic nostalgic chorus ('You make me feel like I'm living a Teenage Dream! 你讓我感覺活在最狂的少年股神夢境，永遠別再回頭看！') paired with a sunny upbeat tight-rhyming male pop-rap verse celebrating a golden bull-run breakout",
    sunoStyleEn:
      "Euphoric sun-drenched Synth-Pop, Electropop & Power-Pop Rock anthem (Katy Perry 'Teenage Dream' style), {BPM} BPM, Bb major shimmering electric guitar riff exploding into lush Max Martin-style pulsing synths and driving four-on-the-floor pop drums, radiant soaring female pop vocalist belting the iconic ecstatic hook ('You make me feel like I'm living a Teenage Dream! Let's run away and don't ever look back!') paired with a sunny upbeat tight-rhyming pop-rap verse about catching a dream bull run",
    sunoExclude: "dark horror trap, heavy death metal growls, sad funeral ballad, sleepy lo-fi ambient, sluggish acoustic folk",
    dnaTags: ["🌅 120 BPM 加州陽光 Synth-Pop×Pop-Rock", "✨ \"Living A Teenage Dream!\" 少年股神夢", "🚀 主升段突破起飛×永遠別再回頭看", "🎤 暢快青春女高音×陽光連押流行說唱"]
  },
  "katy-roar": {
    nameZh: "Katy Perry《Roar》風：90 BPM 叢林戰鼓力量流行聖歌 ×「聽見我的多頭怒吼」散戶王者覺醒戰歌 (90 BPM)",
    defaultBpm: 90,
    sunoStyleZh:
      "Empowering Arena Power-Pop, Stomping Stadium Drum Anthem & Pop-Rock banger (Katy Perry 'Roar' style), {BPM} BPM, Bb major pounding tribal stadium drums, bright rhythmic piano chords, soaring shimmering synth swells, powerhouse commanding female pop vocalist belting a massive triumphant chorus ('I got the eye of the tiger, a fighter, dancing through the fire! 因為我才是最後的王者，你將聽見我的勝利怒哮！You're gonna hear me ROAR!') paired with a fierce confident arena pop-rap verse about rising from retail sheep to market champion",
    sunoStyleEn:
      "Empowering Arena Power-Pop, Stomping Stadium Drum Anthem & Pop-Rock banger (Katy Perry 'Roar' style), {BPM} BPM, Bb major pounding tribal stadium drums, bright rhythmic piano chords, soaring anthemic synths, powerhouse commanding female pop vocalist delivering the huge triumphant hook ('I got the eye of the tiger, a fighter, dancing through the fire, 'cause I am a champion and you're gonna hear me ROAR!') paired with a fierce confident arena pop-rap verse celebrating total market transformation",
    sunoExclude: "sad crying ballad, sleepy lo-fi chill, dark horror trap, heavy death metal growls, minimal solo flute",
    dnaTags: ["🦁 90 BPM 叢林戰鼓×力量流行 Power-Pop", "🔥 \"You're Gonna Hear Me ROAR!\"", "🐯 猛虎之眼×火海起舞→散戶王者覺醒", "🎤 高亢爆發女聲×霸氣體育館說唱"]
  },
  "oned-midnight": {
    nameZh: "One Direction《Midnight Memories》風：155 BPM 80s 體育館拍手硬式搖滾 ×「午夜夜盤回憶錄」不睡覺狂歡戰歌 (155 BPM)",
    defaultBpm: 155,
    sunoStyleZh:
      "High-energy 80s-inspired Arena Pop-Rock, Glam-Rock Clap-Along & Anthemic Boyband Rock banger (One Direction 'Midnight Memories' style), {BPM} BPM half-time stomp feel, F# minor crunchy distorted power-chord electric guitar riff, thunderous stomping stadium drums and rhythmic crowd handclaps, energetic youthful male rock-pop group vocals shouting an explosive singalong chorus ('Midnight Memories, oh-oh-oh! 午夜夜盤的回憶！Do it, do it, do it, do it!') paired with a fiery fast-paced rock-rap verse celebrating midnight US-market trading sessions",
    sunoStyleEn:
      "High-energy 80s-inspired Arena Pop-Rock, Glam-Rock Clap-Along & Anthemic Boyband Rock banger (One Direction 'Midnight Memories' style), {BPM} BPM half-time stomp feel, F# minor crunchy distorted power-chord electric guitar riff, thunderous stomping stadium drums and crowd handclaps, energetic male rock-pop group vocals belting the huge singalong hook ('Midnight Memories, oh-oh-oh! Baby you and me, chasing green candles on the screen! Do it, do it, do it, do it!') paired with an adrenaline-pumped rock-rap verse about late-night Wall Street sessions",
    sunoExclude: "slow acoustic folk, sleepy lo-fi ambient, sad piano ballad, classical opera, minimal jazz",
    dnaTags: ["🎸 155 BPM 80s 體育館拍手硬式搖滾", "🌙 \"Midnight Memories, Oh-Oh-Oh!\"", "☕ 凌晨兩點盯美股夜盤×戰友不睡覺狂歡", "🎤 男團熱血大合唱×疾馳 Pop-Rock 說唱"]
  },
  "christina-fighter": {
    nameZh: "Christina Aguilera《Fighter》風：95 BPM 交響弦樂×狂暴電吉他靈魂搖滾 ×「感謝主力把我練成戰士」覺醒戰歌 (95 BPM)",
    defaultBpm: 95,
    sunoStyleZh:
      "Fierce Arena Pop-Rock, Soul-Rock & Hard-Rock Rap-Rock anthem (Christina Aguilera 'Fighter' style), {BPM} BPM, E minor dramatic classical baroque string stabs exploding into heavy distorted hard-rock electric guitar riffs and thunderous stomping arena drums, powerhouse raspy diva female soul-rock belter unleashing a fierce triumphant chorus ('Makes me that much stronger! Thanks for making me a FIGHTER! 謝謝你的洗盤背叛，把我練成真正的戰士！') paired with a razor-sharp aggressive Rap-Rock verse about turning brutal market traps into iron trading mastery",
    sunoStyleEn:
      "Fierce Arena Pop-Rock, Soul-Rock & Hard-Rock anthem (Christina Aguilera 'Fighter' style), {BPM} BPM, E minor dramatic classical string stabs slamming into crunchy distorted electric guitar riffs and heavy stomping stadium drums, powerhouse raspy diva female soul-rock belter delivering the iconic defiant chorus ('Makes me that much stronger, makes me work a little bit harder, makes me that much wiser, so thanks for making me a FIGHTER!') paired with a gritty Rap-Rock comeback verse and blistering electric guitar solo",
    sunoExclude: "soft lullaby, sleepy lo-fi chill, cheerful ukulele pop, gentle elevator jazz, slow acoustic folk",
    dnaTags: ["🎸 95 BPM 交響弦樂×硬式搖滾電吉他", "🔥 \"Thanks For Making Me A FIGHTER!\"", "⚔️ 感謝主力洗盤背叛→煉出鋼鐵交易戰士", "🎤 炸裂鐵肺靈魂怒吼×硬核 Rap-Rock 說唱"]
  },
  "bastille-pompeii": {
    nameZh: "Bastille《Pompeii》風：127 BPM 史詩英倫電音搖滾聖歌 ×「閉上眼就沒賠錢」股災樂觀主義大合唱 (127 BPM)",
    defaultBpm: 127,
    sunoStyleZh:
      "Anthemic British Indie Synth-Pop, Stadium Pop-Rock & Cinematic Choral Anthem (Bastille 'Pompeii' style), {BPM} BPM, A major iconic rhythmic male choir chant intro ('Eh, eh, oh, eh, oh!'), driving four-on-the-floor festival tom drums, sparkling soaring synth arpeggios, emotional resonant British indie tenor vocals delivering the huge euphoric singalong chorus ('But if you close your eyes, does it almost feel like nothing changed at all? 只要你閉上雙眼，是不是感覺一切都沒改變！') paired with an urgent cinematic indie-rock rap verse about surviving a market Pompeii and rebuilding with discipline",
    sunoStyleEn:
      "Anthemic British Indie Synth-Pop, Stadium Pop-Rock & Cinematic Choral Anthem (Bastille 'Pompeii' style), {BPM} BPM, A major iconic rhythmic male choir chant ('Eh, eh, oh, eh, oh!'), driving festival tom drums, soaring shimmering synth hooks and orchestral strings, emotive British indie tenor vocalist delivering the massive euphoric chorus ('But if you close your eyes, does it almost feel like nothing changed at all? How am I gonna be an optimist about this?') paired with a cinematic indie-rock rap verse about rising from market ashes",
    sunoExclude: "slow country acoustic, sleepy lo-fi mumble, harsh death metal growls, aggressive dark drill, minimal solo flute",
    dnaTags: ["🌋 127 BPM 英倫 Indie Synth-Pop 聖歌", "🗣️ \"Eh, Eh, Oh, Eh, Oh!\" 萬人合唱", "🙈 \"只要閉上雙眼，就感覺一切都沒改變\"", "🥁 疾馳體育館戰鼓×股災廢墟重建說唱"]
  },
  "bruno-lazysong": {
    nameZh: "Bruno Mars《The Lazy Song》風：88 BPM 陽光海島雷鬼口哨 Pop ×「今天我不想看盤」佛系躺平神曲 (88 BPM)",
    defaultBpm: 88,
    sunoStyleZh:
      "Sunny laid-back Reggae-Pop, Hawaiian Island Pop & Playful Acoustic Groove (Bruno Mars 'The Lazy Song' style), {BPM} BPM, B major cheerful catchy whistling hook, bouncy offbeat reggae ukulele and acoustic guitar skank, warm groovy bassline and relaxed rimshot drums, playful humorous male pop vocalist singing a super catchy lazy anthem ('Today I don't feel like trading anything! 今天我真的不想下任何一筆單！關掉軟體躺平最舒坦！Nothing at all!') paired with a breezy island reggae-rap verse celebrating hands-off long-term chilling",
    sunoStyleEn:
      "Sunny laid-back Reggae-Pop, Hawaiian Island Pop & Playful Acoustic Groove (Bruno Mars 'The Lazy Song' style), {BPM} BPM, B major cheerful catchy whistling hook, bouncy offbeat reggae ukulele and clean guitar skank, warm groovy bassline and relaxed drums, playful charismatic male pop vocalist delivering the iconic carefree hook ('Today I don't feel like trading anything, I just wanna lay in my bed, leave a message at the tone!') paired with a breezy humorous reggae-rap verse about skipping intraday noise and letting compounders chill",
    sunoExclude: "heavy distorted metal, dark horror trap, sad crying ballad, aggressive industrial EDM, fast techno",
    dnaTags: ["🏝️ 88 BPM 海島雷鬼×俏皮吹口哨 Pop", "🛌 \"Today I Don't Feel Like Trading Anything!\"", "😎 關掉看盤軟體躺平×不手賤反而賺最多", "🎤 慵懶幽默男聲×輕鬆海島雷鬼說唱"]
  },
  "bruno-justtheway": {
    nameZh: "Bruno Mars《Just The Way You Are》風：109 BPM 浪漫鋼琴 R&B Pop ×「就愛你這支飆股本來的樣子」鑽石手情歌 (109 BPM)",
    defaultBpm: 109,
    sunoStyleZh:
      "Warm romantic R&B Pop & Uplifting Piano Pop-Soul serenade (Bruno Mars 'Just The Way You Are' style), {BPM} BPM, F major bright percussive staccato acoustic piano chords, crisp hip-hop snare and bouncing kick groove, lush warm synth pads, charismatic silky tenor male pop vocalist singing a heartfelt sweet chorus ('When I see your chart, there's not a thing that I would change! 就愛你這支飆股本來的樣子！Just the way you are!') paired with a smooth charming melodic R&B rap verse celebrating diamond-hand love for quality blue-chip stocks",
    sunoStyleEn:
      "Warm romantic R&B Pop & Uplifting Piano Pop-Soul serenade (Bruno Mars 'Just The Way You Are' style), {BPM} BPM, F major bright percussive staccato grand piano chords, crisp hip-hop snare and bouncing kick groove, lush warm synth pads, charismatic silky tenor male pop vocalist delivering the sweet singalong hook ('Cause you're amazing, just the way you are! When you climb, the whole street stops and stares for a while!') paired with a smooth charming melodic R&B rap verse about loving steady compounding leaders",
    sunoExclude: "heavy distorted metal, dark horror trap, aggressive screaming, sluggish funeral ballad, harsh industrial noise",
    dnaTags: ["🎹 109 BPM F大調清脆鋼琴×R&B Pop", "💖 \"Just The Way You Are!\" 鑽石手告白", "📈 不追妖股一夜情×偏愛穩健績優股", "🎤 溫柔靈魂男聲×絲滑浪漫 R&B 說唱"]
  },
  "adele-someonelikeyou": {
    nameZh: "Adele《Someone Like You》風：催淚純鋼琴靈魂抒情 ×「下一檔飆股像你一樣」賣飛釋懷神曲 (135 BPM / 68 Half-Time)",
    defaultBpm: 135,
    sunoStyleZh:
      "Heartbreaking minimalist Soul Pop Piano Ballad & Emotional Storytelling Rap-Ballad (Adele 'Someone Like You' style), {BPM} BPM half-time 68 BPM feel, A major flowing melancholic acoustic grand piano arpeggio accompaniment, raw deeply emotional husky powerhouse female soul vocalist soaring into a cathartic tearjerking chorus ('Never mind, I'll find a winner just like you! 沒關係，我會找到下一檔飆股像你一樣！有時行情能長留，有時卻只剩難受！') paired with an intimate reflective male melodic rap verse about selling a ten-bagger too early and finding peace, subtle warm cello swell at climax",
    sunoStyleEn:
      "Heartbreaking minimalist Soul Pop Piano Ballad & Emotional Storytelling Ballad (Adele 'Someone Like You' style), {BPM} BPM half-time 68 BPM feel, A major flowing melancholic grand piano arpeggios, raw deeply emotional husky powerhouse female soul vocalist building from intimate vulnerability to a soaring cathartic chorus ('Never mind, I'll find a winner just like you, I wish nothing but new highs for you too, sometimes it lasts in green, sometimes it hurts instead!') paired with a heartfelt reflective male rap verse about selling a legendary stock too early and growing wiser",
    sunoExclude: "heavy EDM drops, aggressive metal guitars, fast club techno, trap airhorns, hyperpop autotune",
    dnaTags: ["🎹 A大調催淚純鋼琴分解和弦", "😭 \"Never Mind, I'll Find Someone Like You\"", "💔 賣飛翻倍千金股×含淚祝福與釋懷", "🎤 沙啞靈魂女高音×深夜走心敘事 Rap"]
  },
  "kelly-stronger": {
    nameZh: "Kelly Clarkson《Stronger (What Doesn't Kill You)》風：116 BPM 核爆流行搖滾電音 ×「殺不死我的崩盤只會讓我更強大」逆襲戰歌 (116 BPM)",
    defaultBpm: 116,
    sunoStyleZh:
      "Anthemic high-energy Electropop, Dance-Rock & Powerhouse Pop-Rock comeback banger (Kelly Clarkson 'Stronger (What Doesn't Kill You)' style), {BPM} BPM, A minor pulsing synth-pop verse building into explosive crunchy distorted electric guitars and pounding four-on-the-floor stadium drums, powerhouse soaring female pop-rock belt vocalist delivering an unforgettable empowering chorus ('What doesn't kill you makes you stronger! Stand a little taller! 殺不死我的暴跌洗盤只會讓我更強大！空手等待不代表孤單！') paired with a fierce resilient male rap verse about surviving market crashes and coming back swinging",
    sunoStyleEn:
      "Anthemic high-energy Electropop, Dance-Rock & Powerhouse Pop-Rock comeback anthem (Kelly Clarkson 'Stronger (What Doesn't Kill You)' style), {BPM} BPM, A minor driving synth-pop pulse exploding into crunchy distorted power-chord electric guitars and thunderous stadium drums, powerhouse soaring female pop-rock belter delivering the iconic triumphant chorus ('What doesn't kill you makes you stronger, stand a little taller, doesn't mean I'm lonely when I'm alone!') paired with a fiery comeback male rap verse about surviving brutal market drawdowns and standing taller than ever",
    sunoExclude: "slow acoustic ballad, sleepy lo-fi ambient, sluggish mumble rap, classical opera, heavy death metal growls",
    dnaTags: ["💪 116 BPM Electropop×Pop-Rock 鐵肺戰歌", "🔥 \"What Doesn't Kill You Makes You Stronger!\"", "🛡️ 殺不死我的暴跌洗盤→紀律戰士覺醒", "🎸 炸裂失真吉他副歌×熱血逆襲快嘴 Rap"]
  },
  "adela-aintinla": {
    nameZh: "ADÉLA《Ain't In LA》風：140 BPM Y2K 重低音碎拍 Club Pop ×「真贏家不在華爾街」草根反骨神曲",
    defaultBpm: 140,
    sunoStyleZh:
      "High-energy Y2K-inflected Club Synth-Pop, Broken-Beat R&B & heavy-subwoofer Electronic Pop banger (ADÉLA 'Ain't In LA' style), {BPM} BPM, C# minor trunk-rattling 808 subwoofer drops, gritty lo-fi breakbeat drums, glittering early-2000s synth hooks, and swaggering chant refrain ('Uh, back it up, subwoofers in the trunk! Honda Civic doin' donuts in the rain!'), confident edgy female pop vocalist delivering an addictive rebellious chorus ('It's all a lie, the sharpest traders ain't in L.A.! 最強的操盤手不在華爾街！') trading fire with a slick street-smart male rap verse celebrating independent retail underdogs",
    sunoStyleEn:
      "High-energy Y2K-inflected Club Synth-Pop, Broken-Beat R&B & trunk-rattling Electronic Pop banger (ADÉLA 'Ain't In LA' style), {BPM} BPM, C# minor booming subwoofer bass, crisp broken-beat club drums, glossy early-2000s synth stabs, and hypnotic swagger refrain ('Uh, back it up, subwoofers in the trunk! Honda Civic doin' donuts in the rain!'), bold charismatic female vocalist delivering a catchy rebellious hook ('It's all a lie, the sharpest traders ain't in L.A.!') paired with a razor-sharp underdog male rap verse about outperforming Wall Street from a bedroom desk",
    sunoExclude: "slow country ballad, acoustic folk, classical opera, sluggish sleepy ambient, heavy death metal",
    dnaTags: ["🔊 140 BPM Y2K 重低音碎拍 Club Pop", "🏎️ \"Honda Civic Doin' Donuts In The Rain\"", "🔥 \"最強的贏家不在華爾街與 L.A.！\"", "💅 草根反骨宣言×酷帥快嘴說唱"]
  },
  "beberexha-newreligion": {
    nameZh: "Bebe Rexha & Faithless《New Religion》風：128 BPM 霓虹電音 Deep House ×「Ｋ線新信仰」舞池聖歌大合唱",
    defaultBpm: 128,
    sunoStyleZh:
      "Euphoric high-energy Electronic Dance-Pop, Deep House & European Trance-House club anthem (Bebe Rexha & Faithless 'New Religion' style), {BPM} BPM, B minor iconic hypnotic pizzicato synth riff, pounding four-on-the-floor club kick, deep pulsing sidechained bass, and soaring atmospheric rave pads, powerhouse commanding female pop-EDM vocalist belting uplifting anthemic chorus ('I feel the beat, it's like a new religion! 紀律與複利就是我的新信仰！') paired with a razor-sharp rhythmic electronic rap verse about midnight Wall Street trading discipline, festival neon climax",
    sunoStyleEn:
      "Euphoric high-energy Electronic Dance-Pop, Deep House & classic European Trance-House club anthem (Bebe Rexha & Faithless 'New Religion' style), {BPM} BPM, B minor iconic hypnotic synth riff, driving four-on-the-floor club kick, deep rolling bassline, and shimmering neon synth risers, powerhouse commanding female EDM-pop vocalist soaring into an ecstatic singalong chorus ('I feel the trend, I feel the pulse, it's like a new religion! Compounding discipline is my new religion!') paired with a sleek rhythmic rap verse capturing midnight market mastery, huge festival club drop",
    sunoExclude: "slow country ballad, acoustic folk, heavy metal screamo, sluggish lo-fi mumble, jazz elevator music",
    dnaTags: ["⚡ 128 BPM 霓虹 Deep House / EDM", "⛪ \"It's Like A New Religion!\"", "🌃 深夜美股霓虹交易室×複利新信仰", "🎤 穿透力高亢女聲×電音律動說唱"]
  },
  "alexwarren-passenger": {
    nameZh: "Alex Warren《PASSENGER》風：疾馳 Pop-Folk 搖滾 ×「副駕駛座怎麼開車？(Woop-woop!)」搶回操盤方向盤大合唱",
    defaultBpm: 136,
    sunoStyleZh:
      "Anthemic driving Pop-Rock & energetic Indie Pop-Folk stadium banger (Alex Warren 'PASSENGER' style), {BPM} BPM, G minor pulsing acoustic guitar strums, stomping four-on-the-floor kick drums, bright soaring electric guitars, and infectious crowd shout hooks ('Woop-woop!'), raw gritty passionate male vocalist belting emotionally vulnerable yet exhilarating chorus ('How do I drive from the passenger side? 坐在副駕駛座我怎麼開這台車？Living your dream, what about mine?') trading momentum with a fierce awakening male rap verse about taking back control of your own portfolio, massive cathartic singalong finale",
    sunoStyleEn:
      "Anthemic driving Pop-Rock & energetic Indie Pop-Folk arena anthem (Alex Warren 'PASSENGER' style), {BPM} BPM, G minor urgent strumming acoustic guitar, stomping driving drums, soaring electric guitar chords, and infectious crowd callouts ('Woop-woop!'), raw gritty impassioned male vocalist delivering a soaring cathartic chorus ('How do I drive from the passenger side? Living your dream, baby, what about mine?') paired with a punchy motivational male rap verse about stepping out of the retail passenger seat and taking back the trading wheel, huge festival energy",
    sunoExclude: "slow sleepy ballad, monotone mumble rap, dark horror industrial, harsh death metal, elevator jazz",
    dnaTags: ["🚗 136 BPM 熱血 Pop-Folk 搖滾推進", "🔥 \"Drive From The Passenger Side! (Woop-woop!)\"", "🎯 拒當被動韭菜乘客×奪回操盤方向盤", "🎤 沙啞靈魂吶喊×清醒覺醒說唱"]
  },
  "ashe-stopthewedding": {
    nameZh: "Ashe《Stop The Wedding!》風：宏大戲劇交響流行 ×「快取消下單！別跟爛股結婚」撤單逃生大合唱",
    defaultBpm: 134,
    sunoStyleZh:
      "Theatrical cinematic Orchestral Pop & sweeping Baroque-Pop anthem (Ashe 'Stop The Wedding!' style), {BPM} BPM, grand surging string orchestra, dramatic piano chords, urgent racing drums, and rich Broadway-style backing vocal harmonies, expressive powerhouse female pop vocalist shifting from suspenseful whispered warning verses to an explosive urgent singalong chorus ('The warning signs are flashing now! Stop the wedding! Ah-ah! 快取消這筆下單，別跟爛股票結婚！') interwoven with a sharp cinematic male rap verse exposing fake stock hype and last-second risk-management escapes, dramatic tempo-shift bridge",
    sunoStyleEn:
      "Theatrical cinematic Orchestral Pop & sweeping Baroque-Pop anthem (Ashe 'Stop The Wedding!' style), {BPM} BPM, lush soaring string section, urgent racing percussion, dramatic grand piano hits, and stacked Broadway-style vocal harmonies, expressive powerhouse female pop vocalist building from tense conspiratorial verses into a thrilling urgent chorus ('The warning signs are flashing now! Stop the wedding! Ah-ah! Cancel the trade and run away!') paired with a razor-sharp cinematic male rap verse calling out pump-and-dump icebergs and last-second discipline, grand orchestral finale",
    sunoExclude: "mumble trap, monotone lo-fi, heavy death metal, harsh dubstep, dry acoustic folk",
    dnaTags: ["🎻 134 BPM 戲劇交響流行弦樂", "🚨 \"Stop The Wedding! (Ah-ah!)\"", "🧊 識破假利多冰山×最後一秒撤單逃生", "🎭 百老匯電影感大合唱×清醒風控說唱"]
  },
  "sabrina-manchild": {
    nameZh: "Sabrina Carpenter《Manchild》風：復古鄉村 Synth-Pop ×「股市巨嬰」俏皮毒舌吐槽 ×「Amen, hey, men!」魔性合唱",
    defaultBpm: 123,
    sunoStyleZh:
      "Playful witty Country-inflected 1980s Synth-Pop & bouncy Disco-Pop anthem (Sabrina Carpenter 'Manchild' style), {BPM} BPM, G major bright twangy acoustic guitar strums blended with sparkling retro synthesizers, groovy bouncy bassline, and crisp snappy drums, cheeky sassy female pop vocalist opening with a playful sigh ('Ha, oh boy!') delivering razor-sharp tongue-in-cheek roast hooks ('Man-child! 股市巨嬰！Why you always come a-running to me?') and a hilarious call-and-response gospel-pop bridge ('Amen! Hey, men!') paired with a witty conversational male rap verse roasting immature stock-market FOMO chasers",
    sunoStyleEn:
      "Playful witty Country-inflected 1980s Synth-Pop & bouncy Disco-Pop anthem (Sabrina Carpenter 'Manchild' style), {BPM} BPM, bright twangy country-pop guitar licks layered with sparkling retro synth pads, lively bouncy bass, and crisp four-on-the-floor drums, sassy charismatic female pop vocalist opening with a cheeky 'Ha, oh boy!' delivering sarcastic laugh-out-loud hooks ('Man-child! Why you always come a-running to me? Never heard of a stop-loss!') and an infectious call-and-response bridge ('Amen! Hey, men!') trading punchlines with a sharp playful male rap verse roasting immature retail traders",
    sunoExclude: "heavy metal, dark horror trap, sad slow piano ballad, aggressive screaming, mumble lo-fi",
    dnaTags: ["🤠 123 BPM 復古鄉村×Synth-Pop", "🍼 \"Man-Child!\" 股市巨嬰洗腦副歌", "💅 俏皮毒舌吐槽×拒絕當免費明牌保母", "🙏 \"Amen, Hey, Men!\" 魔性互動合唱"]
  },
  "benson-mystical": {
    nameZh: "Benson Boone《Mystical Magical》風：80s 復古華麗搖滾 ×「Moonbeam Ice Cream! Mystical Magical!」主升段魔幻噴出大合唱",
    defaultBpm: 126,
    sunoStyleZh:
      "Upbeat 1980s-inspired Glam Pop-Rock & energetic Synth-Rock anthem (Benson Boone 'Mystical Magical' style with playful retro 'Physical' melodic bounce), {BPM} BPM, driving retro synth bassline, punchy snappy snare drums, bright electric guitar riffs, and glittering vintage piano stabs, powerhouse charismatic male rock-pop vocalist soaring effortlessly into raspy falsetto belts ('Moonbeam ice cream! Mystical, magical! Oh baby, once you know!') interwoven with a cheeky upbeat rhythmic rap verse celebrating sudden stock-market breakouts after endless sideways chop, joyous arena singalong energy",
    sunoStyleEn:
      "Upbeat 1980s-inspired Glam Pop-Rock & energetic Synth-Rock anthem (Benson Boone 'Mystical Magical' style with infectious retro bounce), {BPM} BPM, driving funky synth bassline, punchy arena drums, sparkling electric guitar chords, and retro synth brass stabs, powerhouse theatrical male rock-pop vocalist delivering playful phrasing and soaring raspy falsetto belts ('Moonbeam ice cream! Mystical, magical! Oh baby, once you know!') paired with a slick upbeat rap verse about turning sideways market boredom into an explosive bull-run celebration, huge stadium feel-good energy",
    sunoExclude: "slow depressing ballad, dark horror ambient, heavy death metal, mumble lo-fi, acoustic folk lullaby",
    dnaTags: ["✨ 126 BPM 80s 復古 Glam Pop-Rock", "🍦 \"Moonbeam Ice Cream! Mystical Magical!\"", "🚀 橫盤冷暴力→無預警噴出漲停爽感", "🎤 炸裂搖滾假音高音×輕快節奏說唱"]
  },
  "billie-birds": {
    nameZh: "Billie Eilish《BIRDS OF A FEATHER》風：80s 夢幻復古 Indie Synth-Pop ×「鑽石手死抱到底」陽光催淚高音 × 走心說唱",
    defaultBpm: 105,
    sunoStyleZh:
      "Warm nostalgic 1980s-inflected Indie Synth-Pop & dreamy New Wave Pop (Billie Eilish 'BIRDS OF A FEATHER' / FINNEAS production style), {BPM} BPM, D major bright shimmering analog synth plucks, jangly clean electric guitar textures, warm bouncy synth bassline, and steady driving vintage drum machine groove, intimate close-mic'd breathy female vocals building into soaring emotional head-voice belt harmonies ('Birds of a feather, we should stick together! I'll hold you 'til the day that I die!') interwoven with a heartfelt melodic male rap verse celebrating long-term diamond-hands conviction and true compounding friendship, sunlit bittersweet euphoria",
    sunoStyleEn:
      "Warm nostalgic 1980s-inflected Indie Synth-Pop & dreamy New Wave Pop (Billie Eilish 'BIRDS OF A FEATHER' / FINNEAS style), {BPM} BPM, bright shimmering analog synth chords, jangly sunlit guitar strums, warm driving bassline, and crisp steady retro drum machine pulse, intimate close-mic'd airy female lead vocal stacking into soaring cathartic belting harmonies ('Birds of a feather, we should stick together! I'll hold you 'til the day that I die!') blended with a warm reflective melodic male rap verse about diamond-hands conviction and weathering market storms together, bittersweet golden-hour euphoria",
    sunoExclude: "heavy metal, harsh distortion, aggressive trap screaming, dark horror drone, club EDM drop, country twang",
    dnaTags: ["🪶 105 BPM 80s 夢幻 Indie Synth-Pop", "💎 \"Birds Of A Feather, Stick Together\"", "🕊️ 鑽石手長抱到進墳墓×陽光催淚感", "🎤 貼耳氣音飆高音×走心旋律說唱"]
  },
  "taylor-ophelia": {
    nameZh: "Taylor Swift《The Fate of Ophelia》風：小調鋼琴轉華麗 Synth-Pop 舞曲 ×「逃離歐菲莉亞斷頭宿命」逆轉勝大合唱",
    defaultBpm: 124,
    sunoStyleZh:
      "Glittering theatrical Synth-Pop & Dance-Pop anthem with Funk and New Wave groove (Taylor Swift 'The Fate of Ophelia' / Max Martin & Shellback style), {BPM} BPM, opening with a crisp snare drum roll and moody minor-key piano chords before bursting into a buoyant, driving bassline, sparkling retro-modern synthesizers, and bright acoustic strums, expressive storytelling female pop vocalist soaring into an euphoric singalong chorus ('Saved my heart from the fate of Ophelia! Keep it one hundred on the land, the sea, the sky!') paired with a sharp melodic male rap verse breaking down stock-market survival and disciplined comebacks, stadium showgirl finale",
    sunoStyleEn:
      "Glittering theatrical Synth-Pop & Dance-Pop anthem infused with Funk and New Wave bounce (Taylor Swift 'The Fate of Ophelia' / Max Martin & Shellback production style), {BPM} BPM, dramatic drum roll and minor-key piano intro erupting into a heavy driving funk-synth bassline, sparkling arpeggios, and crisp four-on-the-floor dance drums, cinematic storytelling female pop vocalist delivering an infectious euphoric chorus ('Saved my heart from the fate of Ophelia! Keep it one hundred on the land, the sea, the sky!') trading energy with a crisp melodic male rap verse about escaping retail bagholding and reclaiming bull-market conviction, grand showgirl chorus climax",
    sunoExclude: "heavy metal screamo, sluggish lo-fi mumble, dark horror ambient, country twang ballad, harsh dubstep noise",
    dnaTags: ["👑 124 BPM 華麗 Synth-Pop 舞曲貝斯", "🎭 \"Saved From The Fate of Ophelia\"", "🌊 拒絕山頂套牢溺水×主升段逆轉勝", "✨ \"Keep It 100\" 洗腦互動大合唱"]
  },
  "ariana-hatethatimadeyouloveme": {
    nameZh: "Ariana Grande《hate that i made you love me》風：絲絨暗黑 Synth-Pop R&B ×「Hate that I made you love me」飆股女王冷豔獨白 × 清醒 Trap 說唱",
    defaultBpm: 96,
    sunoStyleZh:
      "Sultry dark Alt-Pop & glossy Synth-Pop R&B with crisp modern Trap percussion (Ariana Grande 'hate that i made you love me' / Max Martin style), {BPM} BPM, shimmering moody analog synth pads, deep pulsing sub-bass, snappy hi-hats, and lush multi-layered breathy female soprano harmonies, cool effortless female vocalist singing intoxicating detached hooks ('Yeah, I, I, I, hate that I made you love me / 怪我讓你愛上我的 K 線紅，可我甚至都沒怎麼動！') paired with a razor-sharp nocturnal male R&B-Trap rapper breaking down stock-market FOMO traps and margin illusions, icy cinematic bridge with soaring whistle-register ad-libs and devastating 'I don't really think so' drop",
    sunoStyleEn:
      "Sultry dark Alt-Pop & glossy Synth-Pop R&B with crisp modern Trap drums (Ariana Grande 'hate that i made you love me' / Max Martin production style), {BPM} BPM, shimmering midnight synth arpeggios, deep velvety 808 sub-bass, tight trap hi-hats, and lush stacked breathy female vocal harmonies, detached confident female soprano delivering addictive hooks ('Yeah, I, I, I, hate that I made you love me / Sorry if I made me your type / Cause I barely tried') trading tension with a sleek midnight male R&B-Trap rapper exposing FOMO chasers and margin euphoria, hypnotic bridge climaxing with ethereal high harmonies and a cold 'I don't really think so' beat drop",
    sunoExclude: "heavy metal, punk rock screaming, acoustic country, cheesy EDM festival drop, cheerful bubblegum pop, lo-fi mumble",
    dnaTags: ["🌙 96 BPM 絲絨暗黑 Synth-Pop R&B", "💎 \"Hate That I Made You Love Me\"", "💋 飆股女王冷豔獨白×散戶暈船陷阱", "🎤 空靈海豚音和聲×清醒 Trap 說唱"]
  },
  "wizh-rap101": {
    nameZh: "Wiz_H 張子豪《說唱入門教學2.0》風：反諷教學口白 ×「沒難度！簡單函數」洗腦炸場 Trap × 犀利快嘴吐槽",
    defaultBpm: 129,
    sunoStyleZh:
      "Hard-hitting modern Mandarin satirical Trap Hip-Hop live-stage banger (Wiz_H Zhang Zihao Rap 101 v2.0 style), {BPM} BPM, deadpan humorous spoken-word tutorial intro over bouncy dark synth plucks, dropping into heavy booming 808 sub-bass, crisp rapid hi-hat rolls, and punchy club-ready trap drums, razor-sharp charismatic male rapper switching effortlessly between playful sarcastic punchlines, mock-Chinglish parody hooks (Woo! 沒難度！簡單函數，玩股市的愛因斯坦！), and lethal razor-tight technical double-time rap bars in the final verse about real risk management and staying humble on the climb, massive live crowd hype energy",
    sunoStyleEn:
      "Hard-hitting modern satirical Trap Hip-Hop festival banger, {BPM} BPM, cheeky deadpan spoken-word trading tutorial intro over bouncy dark synth stabs, exploding into heavy booming 808 sub-bass, snappy hi-hat rolls, and infectious bounce drums, charismatic sharp-tongued male rapper delivering sarcastic punchlines mocking fake stock gurus and FOMO chasers with a catchy chant chorus (Woo! Too easy! Simple math, I'm the Einstein of buying the top!), shifting into a fierce lethal double-time technical flow about true trading discipline and staying humble, huge live-stage energy",
    sunoExclude: "slow ballad, acoustic folk, country, lullaby, soft jazz elevator music, heavy metal screamo, robotic mumble",
    dnaTags: ["🎓 129 BPM 反諷教學系炸場 Trap", "🔥 \"沒難度！簡單函數，股市的愛因斯坦\"", "🤡 辛辣吐槽假股神×跟風抄明牌", "🗡️ \"上坡路低著頭，Little Kid Be Humble\""]
  },
  "avril-happyending": {
    nameZh: "Avril Lavigne《My Happy Ending》風：硬派後油漬流行龐克 ×「So much for my happy ending!」說好的財富自由大結局呢 × 犀利吐槽說唱",
    defaultBpm: 112,
    sunoStyleZh:
      "2000s post-grunge pop-punk and alternative rock anthem fused with sharp sarcastic Mandarin rap, {BPM} BPM, iconic vocal hook intro (Oh-oh, oh-oh!) over crunchy palm-muted distorted electric guitar chugs and punchy live rock drums, fierce edgy female rock lead vocal (Avril Lavigne Under My Skin era) belting an explosive cathartic chorus (So much for my happy ending! 說好的財富自由大結局呢！), trading razor-sharp biting rap bars with an energetic male rapper in Verse 2 about sell-the-news traps and kicking toxic stocks to the curb, massive stadium rock guitars and raw rebellious attitude",
    sunoStyleEn:
      "2000s post-grunge pop-punk and alternative rock smash fused with biting sarcastic rap verse, {BPM} BPM, signature haunting Oh-oh vocal hook over driving palm-muted distorted electric guitars and thunderous live rock drums, fierce edgy female rock vocalist belting a massive cathartic chorus (So much for my happy ending!), paired with a punchy rapid-fire male rapper calling out sell-the-news dumps and fake guru promises, huge power-chord finale",
    sunoExclude: "EDM, techno, trap cowbell, slow lullaby, country twang, cheerful ukulele, robotic autotune",
    dnaTags: ["🎸 112 BPM 後油漬龐克悶音電吉他", "🔥 \"So Much For My Happy Ending!\"", "😤 說好的財富自由大結局呢！", "🎤 艾薇兒式酷帥怒吼×犀利吐槽 Rap"]
  },
  "avril-whenyouregone": {
    nameZh: "Avril Lavigne《When You're Gone》風：淒美鋼琴與交響弦樂搖滾抒情 ×「When you're gone」催淚女高音 × 爆倉重生說唱",
    defaultBpm: 75,
    sunoStyleZh:
      "Heartbreaking 2000s piano-and-strings power rock ballad fused with emotional Mandarin storytelling rap, {BPM} BPM, delicate melancholic grand piano intro and sweeping orchestral cello and violins with fragile breathy female vocal in the verse, erupting into a massive cinematic pop-rock chorus with crashing arena drums, soaring distorted electric guitars, and a raw tear-jerking female high-note belt (When you're gone, the pieces of my account are missing you!), paired with a deeply sincere melodic male rap verse about rebuilding from a bear market drawdown, unforgettable goosebump climax",
    sunoStyleEn:
      "Heartbreaking 2000s piano and orchestral strings rock power ballad with an emotional storytelling rap verse, {BPM} BPM, tender melancholic grand piano and cello intro with intimate fragile female vocal, building into an explosive stadium rock chorus with soaring distorted guitars, crashing cymbals, and a raw emotional female power belt (When you're gone, the pieces of my portfolio are missing you!), heartfelt melodic male rap verse about surviving the bear market and rising again, cinematic emotional finale",
    sunoExclude: "EDM, techno, trap cowbell, fast drill, cheerful pop, bubblegum pop, robotic autotune",
    dnaTags: ["🎹 75 BPM 淒美鋼琴×交響弦樂搖滾", "😭 \"When You're Gone!\" 當多頭與本金離去", "🎸 史詩級電吉他爆發×撕裂高音", "🎤 艾薇兒式催淚女聲×深夜走心說唱"]
  },
  "avril-wishyouwerehere": {
    nameZh: "Avril Lavigne《Wish You Were Here》風：催淚木吉他轉核爆流行龐克搖滾 ×「Damn, damn, damn!」賣飛吶喊女高音 × 走心說唱",
    defaultBpm: 82,
    sunoStyleZh:
      "Emotional 2010s pop-rock power ballad and pop-punk anthem fused with heartfelt Mandarin hip-hop rap, {BPM} BPM, crisp tender strummed acoustic guitar and vulnerable intimate female rock vocal in the verse building into an explosive arena chorus with crashing distorted power-chord electric guitars, pounding live stadium drums, and a raw soaring high-belt female vocal screaming with bittersweet longing (Damn, damn, damn! What I'd do to have you here! I wish you were here!), trading bars with an emotional melodic male rapper in Verse 2 about selling too early before a massive bull run, goosebump-inducing dynamic contrast",
    sunoStyleEn:
      "Emotional 2010s pop-punk power ballad and stadium alternative rock crossover with heartfelt melodic rap verse, {BPM} BPM, intimate strummed acoustic guitar and fragile raw female vocal in the verse exploding into thunderous distorted power-chord guitars, soaring high-note female rock belt (Damn, damn, damn! What I'd do to have you here, here, here! I wish you were here!), crashing cymbals and an emotional rapid-fire male rap verse about paper-handing right before the breakout, cathartic anthemic finale",
    sunoExclude: "EDM, techno, trap cowbell, death metal, dark drill, robotic autotune, cheerful ukulele",
    dnaTags: ["💔 \"Damn, Damn, Damn! 賣飛在起漲點\"", "🎸 82 BPM 木吉他抒情轉核爆流行龐克", "🚀 \"I Wish You Were Here!\" 盼持股還在車上", "🎤 艾薇兒式撕裂高音×走心快嘴 Rap"]
  },
  "kafehu-economycabin": {
    nameZh: "KAFE.HU & 劉聰《經濟艙》風：微醺爵士鋼琴 Boom-Bap × 磁性意識流詩意說唱 ×「就算你在經濟艙」走心旋律副歌",
    defaultBpm: 82,
    sunoStyleZh:
      "Mandarin poetic jazz-hop and emotional conscious boom-bap duet, {BPM} BPM, warm Rhodes electric piano chords, mellow late-night saxophone and gentle vinyl crackle with cabin announcement ambience, Rapper A with a deep magnetic laid-back conversational spoken-word jazz flow (Kafe.Hu style) delivering poetic introspective metaphors, Chorus and Verse 2 by a soulful raspy melodic male vocalist/rapper (KEY.L Liu Cong style) singing an unforgettable soaring hook (撥不通的電話，遍布星辰的晚上，跟我輕輕唱，就算你在經濟艙) and resilient gritty boom-bap bars, deeply moving live stage atmosphere",
    sunoStyleEn:
      "Poetic conscious jazz hip-hop and soulful melodic boom-bap duet, {BPM} BPM, warm Rhodes piano, dusty upright bass and late-night saxophone over gentle boom-bap drums with airplane cabin chime intro, Rapper A delivering a deep magnetic laid-back spoken-word poetic narrative, Rapper B singing a soaring soulful melodic chorus (Unanswered phone calls on a starlit night, sing along with me even from the economy cabin) and gritty inspirational second verse, raw heartfelt hip-hop masterpiece",
    sunoExclude: "EDM, techno, heavy metal screaming, trap cowbell, bubblegum pop, fast drill",
    dnaTags: ["✈️ \"46A 散戶坐在經濟艙\"", "🎷 82 BPM 詩意爵士鋼琴×Boom-Bap", "📞 \"撥不通的電話，遍布星辰的晚上\"", "🎤 KAFE.HU 磁性敘事×劉聰靈魂副歌"]
  },
  "dragons-radioactive": {
    nameZh: "Imagine Dragons《Radioactive》風：末日工業重低音 Drop × 震天體育館戰鼓 ×「Welcome to the new age!」核爆嘶吼與快嘴說唱",
    defaultBpm: 136,
    sunoStyleZh:
      "Apocalyptic arena electronic rock and industrial dubstep-rock anthem fused with explosive hardcore hip-hop rap, {BPM} BPM, haunting acoustic guitar intro followed by a sharp deep inhale and a massive earth-shaking distorted dubstep sub-bass and taiko war-drum drop, gritty powerhouse male rock vocalist roaring with raw stadium intensity (Welcome to the new age, I'm radioactive!), trading high-voltage rapid-fire bars with an aggressive double-time male rapper, massive gang-vocal stadium chant (Whoa-oh-oh-oh, I'm radioactive!), unstoppable nuclear bull-run energy",
    sunoStyleEn:
      "2010s apocalyptic stadium alternative rock and industrial dubstep-rock crossover fused with hard-hitting hip-hop rap, {BPM} BPM, atmospheric acoustic guitar intro, audible deep breath before a thunderous distorted bass and booming arena war-drum drop, raspy powerhouse male rock lead vocal belting an explosive chorus (Welcome to the new age, radioactive!) alongside a fierce rapid-fire male rapper, epic stadium choir harmonies and earth-shattering low end",
    sunoExclude: "gentle jazz lounge, country twang, cute bubblegum pop, soft lullaby, disco",
    dnaTags: ["☢️ 深呼吸開盤×末日工業重低音 Drop", "🥁 136 BPM 震天體育館戰鼓×Dubstep-Rock", "🔥 \"Welcome To The New Age!\" AI新紀元", "⚡ \"Radioactive!\" 核爆級嘶吼×快嘴 Rap"]
  },
  "avril-complicated": {
    nameZh: "Avril Lavigne《Complicated》風：Y2K 木吉他流行龐克搖滾 ×「Why'd you make it so complicated?」叛逆女聲 × 吐槽假股神快嘴 Rap",
    defaultBpm: 78,
    sunoStyleZh:
      "Early 2000s Y2K teen pop-rock and skate-punk acoustic-rock crossover fused with witty double-time melodic rap, {BPM} BPM, iconic laid-back spoken intro (Uh-huh, market's like this!) over bright strummed acoustic guitar and punchy mid-tempo boom-bap rock drums, charismatic rebellious young female rock vocalist with attitude and crystal-clear angst, exploding into crunchy distorted power-chord electric guitars on the anthemic sing-along chorus (Why'd you have to go and make trading so complicated?), trading sharp satirical double-time rap bars with a witty male rapper",
    sunoStyleEn:
      "2002 Y2K skate-pop-rock and alternative acoustic-punk anthem fused with playful double-time hip-hop rap, {BPM} BPM, signature spoken intro (Uh-huh, life's like this!) over crisp acoustic guitar strumming and hip-hop-inflected live rock drums, sassy rebellious female rock lead vocal exploding into a massive distorted electric guitar chorus belt (Why'd you have to go and make trading so complicated?), paired with a rapid-fire satirical rap verse roasting fake Wall Street gurus, pure early-2000s nostalgia energy",
    sunoExclude: "dark horror metal, slow funeral organ, EDM trance, country twang, robotic autotune",
    dnaTags: ["🛹 \"Uh-huh, Market's Like This!\"", "🎸 Y2K 木吉他刷弦×流行龐克搖滾", "🙄 \"Why'd You Make It So Complicated?\"", "⚡ 叛逆酷女聲×雙倍速吐槽快嘴 Rap"]
  },
  "coldplay-viva": {
    nameZh: "Coldplay《Viva La Vida》風：史詩巴洛克交響弦樂 × 教堂鐘聲定音鼓 ×「Whoa-oh-oh」萬人聖歌與王朝說唱",
    defaultBpm: 138,
    sunoStyleZh:
      "Epic baroque pop-rock and orchestral stadium anthem fused with cinematic storytelling hip-hop rap, {BPM} BPM, iconic staccato orchestral string section (violins and cellos) driving the main rhythm, booming timpani drums and resonant cathedral church bells, warm emotional British rock male vocalist singing a fallen-king narrative (I used to rule the trading floor!) answered by a passionate rapid-fire storytelling male rapper, massive euphoric 50,000-crowd stadium choir chant (Whoa-oh-oh-oh-oh-oh!), triumphant and majestic live concert atmosphere",
    sunoStyleEn:
      "2000s British baroque pop-rock and orchestral arena anthem fused with cinematic conscious hip-hop rap, {BPM} BPM, signature driving staccato violin and cello string ostinato, booming orchestral timpani and tolling cathedral bells, soulful warm British rock male lead vocal trading verses with an intense multi-syllable storytelling male rapper, soaring anthemic chorus and massive stadium crowd chant (Whoa-oh-oh-oh-oh-oh!), majestic uplifting triumph",
    sunoExclude: "dark underground drill, trap cowbell, heavy metal screaming, lo-fi mumble, country",
    dnaTags: ["🎻 標誌性巴洛克交響弦樂齊奏", "🔔 138 BPM 教堂大鐘×磅礴定音鼓", "👑 \"I Used To Rule The World!\"", "🏟️ \"Whoa-oh-oh-oh!\" 萬人聖歌大合唱"]
  },
  "lp-numb": {
    nameZh: "Linkin Park《Numb》風：標誌性電子合成器 Loop × 厚重 Nu-Metal 電吉他音牆 × 撕裂高音嘶吼與雙主唱 Rap-Rock",
    defaultBpm: 110,
    sunoStyleZh:
      "2000s nu-metal and alternative rap-rock stadium anthem, {BPM} BPM, iconic haunting electronic synth-pad melody intro and turntable DJ scratch textures, massive wall of drop-D distorted electric guitars and thunderous live acoustic drums, dual male vocalists: calm urgent emotional clean rock tenor in the verses exploding into raw agonizing raspy high-note vocal screams on the chorus (I've become so numb, I can't feel my portfolio!), interlocked with a razor-sharp rhythmic hip-hop male rapper delivering rapid-fire counter-bars, cathartic stadium angst and awakening energy",
    sunoStyleEn:
      "2000s Meteora-era nu-metal and alternative rap-rock crossover anthem, {BPM} BPM, signature haunting electronic synth lead intro, massive distorted power-chord guitar wall, heavy bass and punchy live rock drums, dual male vocal interplay between a urgent melodic rock tenor exploding into raw emotional high-register fry-scream chorus belts (I've become so numb!) and a tight rhythmic male rapper trading overlapping counter-verses, pure cathartic arena rock power",
    sunoExclude: "bubblegum pop, country, gentle jazz lounge, cheerful ukulele, disco",
    dnaTags: ["🎹 標誌性空靈電子合成器 Riff", "🎸 110 BPM 厚重 Nu-Metal 吉他音牆", "🔥 \"I've Become So Numb!\" 撕裂嘶吼", "🎤 雙主唱 Mike 快嘴×Chester 高音交疊"]
  },
  "gaga-shallow": {
    nameZh: "Lady Gaga & Bradley Cooper《Shallow》風：木吉他深情男女對唱 ×「Ah-ah-aaaah」核爆女高音 × 走心股市說唱",
    defaultBpm: 96,
    sunoStyleZh:
      "Cinematic arena folk-pop rock ballad and emotional melodic hip-hop duet, {BPM} BPM, intimate fingerpicked acoustic guitar and warm grand piano intro with live stadium crowd ambience, warm gravelly raspy male baritone vocalist opening in a tender conversational tone, answered by a powerhouse soulful female vocalist building from intimate vulnerability into an earth-shattering chest-voice high-note scream in the bridge (Ah-ah-ah-ah, ah-aaaaah!), heartfelt melodic storytelling rap interlude, crashing live stadium rock drums and soaring electric guitars in the final duet chorus (I'm off the deep end, watch as I dive in, we're far from the shallow now!)",
    sunoStyleEn:
      "Academy-Award style cinematic acoustic rock ballad fused with heartfelt melodic rap duet, {BPM} BPM, delicate fingerpicked acoustic guitar and grand piano building into a massive live stadium rock climax, weathered raspy male vocalist and powerhouse soulful female diva trading intimate verses, emotional storytelling rap bars, explosive goosebump-inducing female vocal belt bridge (Ah-ah-ah-ah, ah-aaaaah!), triumphant duet chorus (I'm off the deep end, watch as I dive in, we're far from the shallow now!)",
    sunoExclude: "EDM, techno, trap cowbell, robotic autotune, mumble rap, disco",
    dnaTags: ["🎸 溫暖指彈木吉他×鋼琴搖滾", "👩‍❤️‍👨 滄桑男聲×鐵肺女聲靈魂對唱", "🔥 \"Ah-ah-ah-aaaah!\" 核爆高音 Bridge", "🌊 \"We're Far From The Shallow Now!\""]
  },
  "gaga-badromance": {
    nameZh: "Lady Gaga《Bad Romance》風：暗黑歌劇電音 Synth-Pop ×「Rah-rah-ah-ah-ah」洗腦咒語 × 股市虐戀雙人說唱",
    defaultBpm: 119,
    sunoStyleZh:
      "Dark theatrical Euro-dance electropop and industrial synth-pop anthem fused with hard-hitting hip-hop rap duet, {BPM} BPM, iconic dramatic operatic synth-choir intro (Oh-oh-oh-oh-oh, caught in a bad romance!) and hypnotic stuttering vocal chant (Rah-rah-ah-ah-ah, roma-roma-ma, gaga-ooh-la-la!), heavy distorted sawtooth synth bassline and pounding four-on-the-floor stadium club drums, powerhouse theatrical female vocalist switching between deep sultry spoken-sung verses and soaring stadium diva chorus belts, trading fiery rapid-fire bars with an aggressive male rapper, dramatic spoken-word French-style bridge build-up",
    sunoStyleEn:
      "2010s dark theatrical electro-house synth-pop and industrial dance-pop anthem fused with explosive hip-hop rap duet, {BPM} BPM, iconic operatic synth intro and infectious stuttering chant hook (Rah-rah-ah-ah-ah, roma-roma-ma, gaga-ooh-la-la!), gritty sawtooth synth bass and thumping four-on-the-floor club drums, fierce theatrical female pop diva delivering sultry low-register verses and massive soaring stadium chorus vocals alongside a razor-sharp rapid-fire male rapper, dramatic French-inflected spoken bridge climax",
    sunoExclude: "gentle acoustic folk, country, slow sleepy lullaby, soft jazz lounge, monotone mumble",
    dnaTags: ["👑 \"Rah-rah-ah-ah-ah!\" 洗腦咒語", "🎹 119 BPM 暗黑歌劇電音 Synth-Pop", "💔 \"Caught in a Bad Romance!\" 股市虐戀", "⚡ 法語戲劇 Bridge × 炸裂快嘴 Rap"]
  },
  "mj-thriller": {
    nameZh: "Michael Jackson《Thriller 顫慄》風：80s 暗黑放克合成器 Bass × 午夜驚悚律動 Rap × 莊家邪惡笑聲獨白",
    defaultBpm: 118,
    sunoStyleZh:
      "80s dark cinematic synth-funk disco-pop and theatrical horror-funk hip-hop anthem, {BPM} BPM, creaking door and midnight wolf howl intro into iconic driving Minimoog synth-bass groove, punchy LinnDrum machine beat, funky rhythm guitar strums and blazing brass horn stabs, electrifying high-tenor King-of-Pop style male vocalist with crisp hiccup ad-libs (Hee-hee! Ow!) trading bars with a sharp rhythmic funk-rapper, explosive anthemic chorus ('Cause this is Thriller, Margin-Call Thriller Night!), theatrical deep baritone Vincent Price style sinister spoken-word bridge and evil laugh outro",
    sunoStyleEn:
      "1980s Quincy Jones style cinematic dark synth-funk pop-disco fused with theatrical horror-funk rap, {BPM} BPM, midnight wolf howl and footsteps intro into legendary punchy Minimoog bassline, crisp 80s drum machine and funky horn section stabs, charismatic dynamic high-tenor male lead vocal with percussive vocal hiccups and ad-libs trading verses with a tight rhythmic funk-rapper, massive stadium dance chorus ('Cause this is Thriller, Liquidation Night!), sinister deep-voiced theatrical spoken-word monologue and evil laugh finale",
    sunoExclude: "slow acoustic folk, country, gentle lullaby, monotone mumble rap, heavy metal screaming",
    dnaTags: ["🧟 80s Minimoog 暗黑放克 Bassline", "🕺 118 BPM 流行之王律動×Funk-Rap", "🌕 \"'Cause This Is Thriller Night!\"", "🦇 結尾莊家低音恐怖獨白+邪惡笑聲"]
  },
  "oned-beautiful": {
    nameZh: "One Direction《What Makes You Beautiful》風：陽光衝浪吉他 × 男團多巴胺接力 Rap × 超洗腦大合唱",
    defaultBpm: 125,
    sunoStyleZh:
      "Upbeat sunny teen pop-rock and power-pop boyband anthem fused with bouncy melodic pop-rap, {BPM} BPM, iconic bright surf-rock electric guitar riff and cowbell intro, driving four-on-the-floor live drums and punchy bass, charismatic youthful male vocal group trading verses and playful rapid-fire melodic rap bars, explosive euphoric gang-vocal sing-along chorus with handclaps and Na-na-na post-chorus chant, pure summer beach party dopamine energy",
    sunoStyleEn:
      "Upbeat British boyband power-pop and pop-rock anthem fused with playful melodic pop-rap, {BPM} BPM, iconic bright surf-rock electric guitar riff and cowbell intro, energetic live drums and driving bass, five youthful charismatic male vocalists trading verses, harmonies and bouncy rap bars, massive euphoric stadium sing-along chorus (Baby you light up my chart like nobody else!) and Na-na-na hook, pure sunshine feel-good energy",
    sunoExclude: "dark depressing ballad, heavy metal screaming, slow doom, gritty underground drill, funeral organ",
    dnaTags: ["🎸 陽光衝浪電吉他 Riff", "👦 125 BPM 男團接力 Pop-Rap", "✨ \"You Light Up My Account!\"", "🏖️ \"Na-na-na\" 漲停多巴胺大合唱"]
  },
  "bonjovi-mylife": {
    nameZh: "Bon Jovi《It's My Life》風：Talk-Box 哇音電吉他 × 體育館硬式搖滾嘶吼 × 熱血 Rap-Rock 戰歌",
    defaultBpm: 120,
    sunoStyleZh:
      "2000s stadium hard rock and rap-rock anthem, {BPM} BPM, iconic talk-box wah-wah distorted electric guitar riff intro, massive arena live acoustic drums and driving bassline, palm-muted rock guitar with punchy rhythmic rap-rock male vocals in the verses, explosive raspy high-energy stadium rock male lead vocalist belting an unstoppable anthemic gang-vocal chorus (It's my life, it's now or never!), soaring melodic guitar solo, pure adrenaline concert energy",
    sunoStyleEn:
      "2000s arena hard rock and rap-rock crossover anthem, {BPM} BPM, signature talk-box wah-wah distorted electric guitar riff intro, booming stadium drums and driving bass, tight palm-muted guitar chugs with fiery rhythmic rap-rock delivery in verses, powerhouse raspy rock tenor vocalist belting a massive stadium chant chorus (It's my trade, it's now or never!), epic melodic rock guitar solo, Bon Jovi meets Linkin Park stadium energy",
    sunoExclude: "slow sad acoustic ballad, lo-fi chill, gentle whisper, country, jazz lounge, mumble rap",
    dnaTags: ["🎸 Talk-Box 哇音電吉他 Riff", "🏟️ 120 BPM 體育館硬式搖滾", "🔥 \"It's My Life, Now or Never!\"", "⚡ 硬核 Rap-Rock 交易員戰歌"]
  },
  "prodigal-return": {
    nameZh: "茄子蛋《浪子回頭》風：催淚藍調電吉他 × 沙啞菸酒嗓大合唱 × 台式浪子走心饒舌",
    defaultBpm: 78,
    sunoStyleZh:
      "Taiwanese Hokkien and Mandarin indie blues rock ballad fused with heartfelt street storytelling rap, {BPM} BPM, soulful weeping vintage electric guitar intro and warm Hammond B3 organ chords, slow heavy live acoustic drums and bass, deeply raspy weathered emotional male rock vocalist screaming with raw heartbreak, gritty Taiwanese street-poet male rapper delivering remorseful yet defiant late-night trader confession verses, anthemic tavern gang-vocal sing-along chorus, epic crying twin-guitar solo finale",
    sunoStyleEn:
      "Heartland blues-rock ballad fused with gritty conscious storytelling hip-hop, {BPM} BPM, weeping vintage Stratocaster guitar lead and warm Hammond organ over slow heavy live drums, deeply raspy whisky-soaked male rock vocalist belting an emotional tavern sing-along chorus, raw street-poet male rapper confessing late-night trading scars and redemption in the verses, soaring crying guitar solo finale",
    sunoExclude: "EDM, techno, bubblegum pop, cute female vocal, fast trap cowbell, robotic autotune",
    dnaTags: ["🎸 催淚藍調電吉他×復古風琴", "🚬 「單一張一張地敲」沙啞菸酒嗓", "🍺 台式浪子國台語交錯走心 Rap", "😭 結尾雙吉他 Solo 萬人大合唱"]
  },
  "you-too-rapper": {
    nameZh: "派克特&寶石Gem《你也是個Rapper》風：辛辣群嘲假股神 × 洗腦大合唱 × 硬核 Beat Switch 快嘴",
    defaultBpm: 98,
    sunoStyleZh:
      "Mandarin satirical comedy boom-bap hip-hop duo switching into aggressive hardcore trap-bap, {BPM} BPM, quirky bouncy brass horn loop and funky upright bass with turntable scratches in part one, witty theatrical northern male rapper delivering hilarious sarcastic roast punchlines and a catchy crowd sing-along chant hook, sudden dramatic beat switch in part two into dark heavy 808 hardcore drums with an explosive rapid-fire technical fast-flow male rapper spitting real talk, live cypher riot energy",
    sunoStyleEn:
      "Satirical comedy boom-bap hip-hop duo with dramatic mid-song beat switch into hardcore technical rap, {BPM} BPM, quirky brass horns, slap bass and DJ scratches in first half with charismatic witty male rapper roasting fake gurus over a crowd chant hook, sudden dark heavy 808 beat switch in second half with breathless double-time multi-syllable technical male rapper spitting raw truth, Eminem meets 90s cypher energy",
    sunoExclude: "slow sad ballad, romantic R&B, country, gentle acoustic folk, EDM trance",
    dnaTags: ["🤡 戲謔銅管×老學校 Boom-Bap", "🗣️ 「你也是個股神」群嘲大合唱", "🔥 寶石Gem幽默嘴替辛辣點名", "⚡ 派克特 Beat Switch 硬核快嘴"]
  },
  "moon-notcome": {
    nameZh: "《若月亮沒來》楊宗緯&寶石Gem風：治癒旋律副歌 × 催淚哭腔 × 深夜走心敘事說唱",
    defaultBpm: 84,
    sunoStyleZh:
      "Mandarin emotional healing melodic hip-hop R&B ballad trio, {BPM} BPM, warm acoustic guitar and gentle grand piano intro with soft boom-bap R&B drums and lush strings, breathy tearful soulful male balladeer with signature emotional sobbing vibrato, warm clear youthful chorus vocal singing a comforting poetic melody, deep resonant narrative male rapper delivering heartfelt late-night working-class storytelling verses, tear-jerking live stage empathy",
    sunoStyleEn:
      "Emotional healing melodic hip-hop R&B ballad duet, {BPM} BPM, warm acoustic guitar and grand piano with gentle boom-bap R&B drums and sweeping strings, soulful tearful male vocalist singing a comforting poetic chorus with emotional vibrato, deep heartfelt storytelling male rapper delivering late-night struggle and resilience verses, raw live stage emotion",
    sunoExclude: "aggressive screaming metal, fast techno, EDM, dark drill, trap cowbell, harsh distortion",
    dnaTags: ["🌙 溫暖鋼琴×木吉他 R&B", "😭 楊宗緯式深情催淚哭腔", "🎙️ 寶石老舅深夜走心敘事 Rap", "🏮 「若是月亮還沒來」治癒大合唱"]
  },
  "gem-misssimilar": {
    nameZh: "鄧紫棋《差不多姑娘》風：經典鋼琴 Loop ×「差不多的」排比快嘴 × 鐵肺女高音覺醒",
    defaultBpm: 94,
    sunoStyleZh:
      "Mandarin female hip-hop R&B pop-rap anthem, {BPM} BPM, melancholic classical piano loop sampled over punchy modern trap boom-bap 808 drums, charismatic powerhouse female vocalist switching seamlessly between sharp rhythmic satirical rap verses, explosive double-time fast flow, and soaring diva belt high-note chorus, fierce empowering real-talk vibe",
    sunoStyleEn:
      "Female conscious pop-rap and R&B hip-hop anthem, {BPM} BPM, classical piano loop over hard-hitting modern trap boom-bap 808 bass, powerhouse female artist delivering sharp satirical anaphora rap verses, breathless double-time fast flow breakdown, and soaring soulful diva high notes on the hook, empowering awakening energy",
    sunoExclude: "male vocal only, heavy metal screaming, country, EDM, techno, lo-fi mumble",
    dnaTags: ["🎹 經典鋼琴 Loop×Trap 808", "👑 鄧紫棋式女聲快嘴+鐵肺高音", "🔁 「差不多的…」排比反諷 Flow", "🔥 撕掉韭菜標籤覺醒高潮"]
  },
  "gai-ascetic": {
    nameZh: "GAI《苦行僧》風：搖滾電吉他×國風古琴 Trap × 霸氣江湖草莽說唱 × 蒼涼大合唱",
    defaultBpm: 90,
    sunoStyleZh:
      "Chinese Jianghu wuxia trap rock hip-hop, {BPM} BPM, classic gritty distorted rock electric guitar riff fused with traditional guqin, suona horn and bamboo flute, booming heavy 808 sub-bass and war drums, raspy powerful aggressive southwestern Chinese dialect-inflected male rapper with raw outlaw swagger, weathered soulful rock sing-along chorus, epic live arena energy",
    sunoStyleEn:
      "East-meets-West outlaw blues-rock trap hip-hop, {BPM} BPM, gritty vintage distorted electric guitar riff fused with traditional Chinese guqin and bamboo flute, booming 808 bass and heavy live stomp drums, raspy aggressive male rapper with bold street-warrior swagger, weathered anthemic rock chant chorus, stadium live power",
    sunoExclude: "bubblegum pop, cute female vocal, EDM, techno, gentle whisper, disco",
    dnaTags: ["🎸 搖滾失真吉他×國風古琴", "🐉 GAI式霸氣江湖草莽腔", "🥁 沉重 Trap 808 × 戰鼓", "🍶 「從南走到北」蒼涼大合唱"]
  },
  "drift-north": {
    nameZh: "那吾克熱&尤長靖《飄向北方》風：史詩鋼琴管弦 × 穿透高音副歌 × 炸裂機關槍快嘴",
    defaultBpm: 92,
    sunoStyleZh:
      "Mandarin cinematic orchestral hip-hop rock duet, {BPM} BPM, emotional grand piano intro building with dramatic strings and heavy live rock drums, soaring crystal-clear high-tenor male vocalist singing a heartbroken yet powerful anthemic chorus, explosive double-time machine-gun fast-flow male rapper with raw grit and multi-syllable rhymes, climactic final chorus with overlapping high-note vocals and rapid-fire rap counter-melody, stadium live emotion",
    sunoStyleEn:
      "Cinematic orchestral hip-hop rock duet, {BPM} BPM, melancholic grand piano and sweeping strings with heavy live boom-bap rock drums, soaring powerhouse high-tenor male vocalist on the emotional chorus, breathless double-time chop-flow male rapper delivering intense rapid-fire storytelling verses, Linkin Park meets Eminem & Skylar Grey stadium climax with overlapping high notes and fast rap",
    sunoExclude: "happy bubblegum pop, EDM, techno, trap cowbell, mumble rap, country, lo-fi whisper",
    dnaTags: ["🎹 史詩鋼琴×管弦搖滾", "🎤 尤長靖式穿透高音副歌", "⚡ 那吾克熱機關槍快嘴", "🔥 高音×快嘴雙軌交疊高潮"]
  },
  "fox-victorywine": {
    nameZh: "福克斯《慶功酒》風：京劇戲腔開場 × 古箏國風 Trap × 豪邁舉杯慶功副歌",
    defaultBpm: 95,
    sunoStyleZh:
      "Chinese traditional opera sample intro, guzheng and dizi flute fused with hard-hitting modern trap 808 drums, {BPM} BPM, heroic wuxia chivalrous mandarin hip-hop, theatrical and confident male rapper with crisp articulation, anthemic celebratory melodic vocal hook with English hype ad-libs (Turn it up, Drink up), triumphant banquet energy",
    sunoStyleEn:
      "East-meets-West cinematic wuxia trap hip-hop, {BPM} BPM, traditional Chinese opera vocal sample and guzheng plucks fused with heavy modern 808 trap drums, heroic charismatic male rapper, anthemic celebratory melodic chorus with hype ad-libs (Turn it up, Drink up), victorious banquet energy",
    sunoExclude: "sad acoustic ballad, western country, lo-fi whisper, heavy metal screaming",
    dnaTags: ["🎭 京劇老生戲腔開場", "🪕 古箏/竹笛 × Trap 808", "⚔️ 武俠豪傑江湖敘事 Flow", "🍶 豪邁舉杯副歌 (Turn it up!)"]
  },
  "pharaoh-ghostface": {
    nameZh: "法老《Ghost Face》風：憂鬱鋼琴 Boom-Bap × 底層逆襲敘事 × 窒息技術流快嘴",
    defaultBpm: 93,
    sunoStyleZh:
      "Mandarin conscious storytelling boom-bap hip-hop, {BPM} BPM, melancholic classical piano loop, heavy gritty boom bap drums, deep upright bass, raw emotional male rapper building from calm narrative into explosive rapid-fire technical fast flow, intense dramatic delivery, underground hardcore rap masterpiece",
    sunoStyleEn:
      "Conscious storytelling hardcore boom-bap hip-hop, {BPM} BPM, melancholic classical piano loop, heavy dusty boom bap drums, raw emotional male rapper building from gritty narrative into breathless double-time technical fast flow, Eminem Stan meets 90s East Coast underground intensity",
    sunoExclude: "happy dance pop, EDM, autotune mumble rap, country, trap cowbell",
    dnaTags: ["🎹 憂鬱古典鋼琴 Boom-Bap", "⚡ 窒息感技術流雙倍速快嘴", "🎭 No way 直到戴上 Ghost Face", "🔥 小散戶以紀律對抗巨鱷資本"]
  },
  "cypher-fourkings": {
    nameZh: "《在Cypher裏》四人接力風：歐陽靖雙語 × 小春江湖 × 李佳隆旋律 × 瘦子壓軸",
    defaultBpm: 98,
    sunoStyleZh:
      "Mandarin hardcore hip-hop cypher, {BPM} BPM, heavy West Coast boom-bap meets modern trap 808s, brass horn stabs, four distinct male rappers trading bars: bilingual OG rapper, gritty Taiwanese street gangster rapper, autotune melodic fast-flow rapper, and deep-voice charismatic final boss rapper, stadium cipher energy",
    sunoStyleEn:
      "Hardcore hip-hop posse cut cypher, {BPM} BPM, heavy West Coast boom-bap meets modern trap 808 bass, brass stabs, four distinct male rappers trading verses: witty East Coast OG, gritty street brawler, melodic autotune fast-flow artist, and deep baritone final boss rapper, stadium energy",
    sunoExclude: "soft ballad, country, EDM, techno, gentle acoustic folk",
    dnaTags: ["🎤 四人四色接力 Cypher", "🌐 歐陽靖式雙語切換開場", "⚡ 李佳隆式 T0 旋律快嘴", "👑 瘦子 E.SO 式低音壓軸山難 Punchline"]
  },
  "leave-raprock": {
    nameZh: "張震嶽&熱狗《離開》風：滄桑搖滾吶喊副歌 × 盯盤成癮寫實饒舌",
    defaultBpm: 88,
    sunoStyleZh:
      "Mandarin rap rock and alternative hip-hop duet, {BPM} BPM, melancholic acoustic guitar intro building into heavy distorted rock electric guitar and live acoustic drums, gritty realistic storytelling male rapper in verses, raspy emotional rock male vocalist belting the anthemic chorus, raw live stadium emotion",
    sunoStyleEn:
      "Alternative rap rock duet, {BPM} BPM, melancholic acoustic guitar intro building into heavy distorted rock electric guitar and live drums, gritty conscious storytelling male rapper in verses, raspy soulful rock male vocalist belting the emotional chorus, Linkin Park meets 90s indie rock energy",
    sunoExclude: "happy bubblegum pop, EDM, dance, cute female vocal, fast trap",
    dnaTags: ["🎸 木吉他轉破音搖滾電吉他", "🎤 張震嶽式滄桑搖滾副歌", "📱 盯盤成癮寫實批判饒舌", "🤖 開盤/收盤/待機/當機 Outro"]
  },
  "hotdog-oldschool": {
    nameZh: "熱狗《除了說唱我什麼都不會》風：Old School 爵士 Boom Bap × 自嘲狂妄 OG 說唱",
    defaultBpm: 94,
    sunoStyleZh:
      "90s golden era old school jazz hip-hop, classic boom bap drums, {BPM} BPM, warm jazzy Rhodes piano sample, soulful brass and saxophone horn stabs, turntable DJ scratches, witty charismatic OG male rapper with laid-back conversational yet punchy delivery, catchy sing-along gang vocal hook, live concert cypher vibe",
    sunoStyleEn:
      "90s golden era East Coast jazz hip-hop, classic boom bap drums, {BPM} BPM, warm Rhodes piano loop, soulful saxophone and brass horn stabs, turntable DJ scratches, witty charismatic OG male rapper with conversational punchlines, catchy crowd sing-along hook",
    sunoExclude: "autotune trap, EDM, heavy metal, sad slow ballad, dubstep",
    dnaTags: ["🎷 90s 爵士銅管 & 鋼琴採樣", "💿 經典 DJ 刷碟 (Turntable)", "🐕 熱狗式幽默自嘲 Punchline", "🗣️ 洗腦大合唱 Hook"]
  },
  "climb-anthem": {
    nameZh: "《攀登》史詩聖歌風：高亢女聲 Diva 副歌 × 熱血多押勵志說唱",
    defaultBpm: 90,
    sunoStyleZh:
      "Mandarin stadium anthem hip-hop pop rock, {BPM} BPM, grand piano and orchestral brass intro, soaring powerhouse female vocal chorus with angelic high notes, passionate melodic and hard-hitting male rap verses, epic live concert energy, uplifting and triumphant vibe",
    sunoStyleEn:
      "Stadium anthem hip-hop pop rock, {BPM} BPM, grand piano and gospel choir intro, soaring powerhouse female diva chorus, passionate multi-syllable male rap verses, Coldplay Hymn for the Weekend inspired live band production, triumphant and uplifting energy",
    sunoExclude: "mumble rap, lo-fi whisper, monotone, heavy metal screaming, country",
    dnaTags: ["🎹 史詩鋼琴 & 管弦樂", "👩‍🎤 高音穿透力女聲 Diva Hook", "🔥 高密度雙押/三押勵志 Flow", "🏟️ 萬人體育館大合唱氛圍"]
  },
  "gunfire-hk": {
    nameZh: "寶石Gem《槍火》風：90年代港片江湖 Boom Bap × 密集連押 × 熱血港風副歌",
    defaultBpm: 92,
    sunoStyleZh:
      "90s Hong Kong action movie soundtrack hip-hop, cinematic gangster boom bap rap, {BPM} BPM, gritty brass stabs, melancholic vintage electric guitar, heavy punchy drums, aggressive rapid-fire rhyming male rapper in verse, dramatic anthemic retro HK pop-rock vocal chorus, intense street battle energy",
    sunoStyleEn:
      "90s cinematic crime thriller hip-hop, gritty East Coast boom bap meets Hong Kong action movie score, {BPM} BPM, dramatic brass hits, vintage tremolo guitar, hard-hitting drums, aggressive rapid-fire internal rhyme male rapper, anthemic heroic rock-soul chorus",
    sunoExclude: "bubblegum pop, EDM, techno, cute female vocal, acoustic country",
    dnaTags: ["🔫 港片江湖銅管 & 電吉他", "🥁 硬派 Boom Bap 重鼓點", "🔥 八連押韻機關槍 Flow", "🎬 熱血港風旋律副歌"]
  },
  "ace-rivals": {
    nameZh: "王牌冤家風：慵懶都會 R&B × 強勢 Melodic Rap 對唱",
    defaultBpm: 96,
    sunoStyleZh:
      "Mandarin hip-hop duet, R&B pop rock fusion, {BPM} BPM, groovy live drums, slap bass, funky electric guitar riff, sharp melodic trap rap verse by confident male rapper, lazy soulful R&B vocal chorus by male singer, intense call and response bridge, live concert stadium energy",
    sunoStyleEn:
      "English hip-hop duet, R&B pop rock fusion, {BPM} BPM, groovy live drums, slap bass, funky electric guitar riff, sharp melodic trap rap verse by confident male rapper, lazy soulful R&B vocal chorus by male singer, intense call and response bridge, live concert stadium energy",
    sunoExclude: "female vocal, EDM, techno, country, acoustic ballad, screaming heavy metal, low fidelity",
    dnaTags: ["🎸 Funky 電吉他 Riff", "🥁 現場真鼓 + Slap Bass", "🎤 強勢 Rap × 慵懶 R&B", "⚡ 結尾一搭一唱交錯對唱"]
  },
  "wallstreet-drill": {
    nameZh: "華爾街狼性 Drill：重低音滑音 808 × 疾速三連音硬核饒舌",
    defaultBpm: 142,
    sunoStyleZh:
      "Mandarin UK drill hip-hop, aggressive sliding 808 bass, {BPM} BPM, dark cinematic strings, crisp hi-hat rolls, hard-hitting triplet flow male rapper, anthemic gang vocal hook, high energy trading floor vibe",
    sunoStyleEn:
      "NY & UK drill hip-hop, aggressive sliding 808 bass, {BPM} BPM, dark orchestral strings, rapid hi-hat rolls, hard-hitting triplet flow male rapper, stadium chant hook",
    sunoExclude: "soft acoustic, country, slow ballad, jazz, bubble-gum pop",
    dnaTags: ["🔊 Sliding 808 重低音", "🥁 密集 Drill Hi-Hats", "🐺 狼性進攻三連音 Flow", "🔥 交易室高壓炸場感"]
  },
  "cyber-phonk": {
    nameZh: "矽谷 AI 狂潮 Phonk：賽博合成器 × 狂暴 Cowbell 軋空節奏",
    defaultBpm: 130,
    sunoStyleZh:
      "Mandarin drift phonk rap, distorted 808 cowbell melody, {BPM} BPM, cyberpunk synth bass, fast aggressive rap delivery, vocoder hook, adrenaline rush",
    sunoStyleEn:
      "Drift phonk hip-hop, distorted 808 cowbell lead, {BPM} BPM, dark synthwave bass, fast aggressive rap delivery, high octane electronic production",
    sunoExclude: "acoustic guitar, folk, slow R&B, classical piano",
    dnaTags: ["🔔 808 Cowbell 主旋律", "🤖 賽博合成器低音", "⚡ 極速軋空衝刺節奏", "🚀 AI 算力狂飆氛圍"]
  },
  "lofi-chill-rap": {
    nameZh: "凌晨夜盤 Lo-Fi Rap：微醺爵士鋼琴 × 敘事靈魂說唱",
    defaultBpm: 85,
    sunoStyleZh:
      "Mandarin jazz hip-hop, lofi boom bap drums, {BPM} BPM, warm Rhodes electric piano, upright bass, vinyl crackle, laid-back storytelling male rapper, soulful neo-soul R&B chorus",
    sunoStyleEn:
      "Jazz hop lofi boom bap, {BPM} BPM, warm Rhodes piano chords, mellow saxophone sample, laid-back storytelling rap verse, smooth neo-soul vocal hook",
    sunoExclude: "heavy distortion, metal, screaming, fast techno, EDM drop",
    dnaTags: ["🎹 微醺 Rhodes 爵士電鋼琴", "🥁 Boom Bap 經典鼓點", "🌙 凌晨夜盤盯盤敘事感", "☕ 慵懶 Neo-Soul 副歌"]
  }
};

let currentState = {
  lang: "zh", // 'zh' | 'en' | 'bilingual'
  preset: "darin-bewhatyouwanna",
  bpm: 105,
  topics: new Set([
    "taiexBlackMon",
    "tslaSpacexSplit",
    "nvda10qStorm",
    "soxRoutSoftWin",
    "warshFedHike",
    "nvda",
    "tsmc",
    "tariff",
    "squeeze",
    "daytrade",
    "margincall",
    "wick",
    "options"
  ]),
  customHook: "",
  customKeywords: "",
  randomSeed: Date.now(),
  variantMap: {},
  autoRandomStocks: []
};

const ALL_TOPIC_KEYS = [
  "taiexBlackMon",
  "tslaSpacexSplit",
  "nvda10qStorm",
  "soxRoutSoftWin",
  "warshFedHike",
  "us23hTrading",
  "gold3800BtcQuantum",
  "taiex2027Five0k",
  "nvda",
  "tsmc",
  "tariff",
  "BBU",
  "robot",
  "cpi",
  "aiAgent",
  "cryptoBtc",
  "goldRush",
  "quantum",
  "droneDefense",
  "nuclearAI",
  "evPriceWar",
  "semiconWar",
  "squeeze",
  "daytrade",
  "margincall",
  "settlement",
  "limitlock",
  "pledge",
  "jail",
  "levETF",
  "dcaDip",
  "chaseTop",
  "stopHunt",
  "dividendTrap",
  "oddLot",
  "afterNight",
  "convertibleBond",
  "shortCoverRally",
  "wick",
  "ma",
  "macd",
  "fibonacci",
  "orderbook",
  "vwap",
  "gap",
  "bollinger",
  "deadCat",
  "headShoulders",
  "graveDoji",
  "boxBreak",
  "rsiDivergence",
  "cupHandle",
  "goldenPocket",
  "options",
  "ZeroDTE",
  "inst",
  "broker",
  "fomo",
  "pcr",
  "retail",
  "afterhours",
  "witching",
  "earningsCall",
  "nationalFund",
  "insiderDump",
  "gammaSqueeze",
  "darkPool",
  "etfSwap",
  "taiwanDollar",
  "wendys",
  "inverse",
  "oneLot",
  "ancestors",
  "noodles",
  "appDelete",
  "shipping",
  "diamond",
  "buffett",
  "guru",
  "marryStock",
  "toiletTrade",
  "greenScreen",
  "allInRetry",
  "parkBench",
  "scamGroup",
  "wifeHide",
  "crystalBall"
];

const RANDOM_STOCK_POOL = [
  { zh: "台積電 (2330) ADR 崩近 5% 拖累台股狂瀉 2,077 點與 11 月營收關鍵防守", en: "TSMC 2330 ADR plunging near 5% amid TAIEX 2,077-pt Black Monday rout", tag: "#台積電2330" },
  { zh: "輝達 (NVDA) 延交 10-Q 內控缺失續挫與黃仁勳 12/10 眾院閉門聽證", en: "NVIDIA NVDA 10-Q delay selloff, Taiwan shipment audit & Dec 10 House hearing", tag: "#輝達NVDA" },
  { zh: "特斯拉 (TSLA) 終止與 SpaceX 合併談判破局單日血崩逾 10%", en: "Tesla TSLA plunging over 10% after calling off SpaceX merger talks", tag: "#特斯拉TSLA" },
  { zh: "Meta (META) 逆勢大漲逾 4% 領軍科技資金從硬體轉進軟體避風港", en: "Meta Platforms META surging over 4% leading software rotation from chips", tag: "#Meta軟體輪動" },
  { zh: "英業達 (2356) AI 伺服器出貨爆衝 11 月營收年增 63.2% 逆風亮眼", en: "Inventec 2356 AI server shipments driving 63.2% YoY Nov revenue surge", tag: "#英業達2356" },
  { zh: "超微 (AMD) 費半重挫 3.96% 領跌晶片族群與估值劇烈修正", en: "AMD sliding near 5% as Philadelphia Semiconductor Index tumbles 3.96%", tag: "#超微AMD" },
  { zh: "美光 (MU) 記憶體晶片單日急殺近 7% 反映半導體高檔調節", en: "Micron MU plunging 6.8% amid broad semiconductor profit-taking", tag: "#美光MU" },
  { zh: "蘋果 (AAPL) 逆勢收紅穩居全球市值王寶座與科技避險首選", en: "Apple AAPL closing green as global #1 market-cap safe haven", tag: "#蘋果AAPL" },
  { zh: "那斯達克 (NDAQ) 23 小時全天候交易上路與台灣白天美股夜盤開戰", en: "Nasdaq NDAQ 23-hour near-round-the-clock trading & Taiwan daytime US session", tag: "#美股23小時交易" },
  { zh: "黃金現貨 (GLD) 避險熱錢狂湧突破 3,800 美元歷史大關", en: "Spot Gold GLD surging past $3,800/oz on safe-haven inflows", tag: "#黃金3800美元" },
  { zh: "比特幣 (BTC) 遭遇量子加密恐慌拋售與 ETF 資金外流洗盤", en: "Bitcoin BTC sharp pullback amid quantum encryption fears & ETF outflows", tag: "#比特幣量子恐慌" },
  { zh: "聯發科 (2454) 邊緣 AI 旗艦與台股三萬八千點防線權值指標", en: "MediaTek 2454 edge-AI flagship defending TAIEX post-rout support", tag: "#聯發科2454" },
  { zh: "鴻海 (2317) AI 伺服器機櫃重挫測底與 2027 獲利收割主力", en: "Foxconn 2317 AI server racks testing support for 2027 harvest", tag: "#鴻海2317" },
  { zh: "台達電 (2308) 黑色星期一重挫測撐與 AI 電源液冷長線核心", en: "Delta Electronics 2308 limit-down flush & AI liquid-cooling core", tag: "#台達電2308" },
  { zh: "廣達 (2382) 雲端資料中心 AI 伺服器大廠", en: "Quanta 2382 cloud data-center AI server powerhouse", tag: "#廣達2382" },
  { zh: "奇鋐 (3017) 雙相水冷散熱模組劇烈洗盤", en: "AVC liquid-cooling thermal modules sharp shakeout", tag: "#水冷散熱" },
  { zh: "光聖 (6442) 光通訊矽光子飆股", en: "Ezconn optical silicon photonics leader", tag: "#光通訊CPO" },
  { zh: "世芯-KY (3661) AI 與 ASIC 客製化晶片", en: "Alchip custom AI ASIC silicon", tag: "#千金股ASIC" },
  { zh: "博通 (AVGO) 客製化 AI 晶片 ASIC 與高估值修正焦點", en: "Broadcom AVGO custom AI ASIC powerhouse facing valuation turbulence", tag: "#博通AVGO" },
  { zh: "AES-KY (6781) BBU 伺服器備援電池", en: "AES-KY BBU server battery backup unit", tag: "#BBU概念股" },
  { zh: "微軟 (MSFT) 逆勢收紅抗跌並呼籲國會立法監管 AI 安全", en: "Microsoft MSFT resilient green close & push for 2027 AI safety bill", tag: "#微軟MSFT" },
  { zh: "元大台灣50正2 (00631L) 槓桿教主遭遇 2,077 點大洗禮", en: "Yuanta Taiwan 50 Daily 2X Leverage ETF battling 2,077-pt drop", tag: "#正2教派" },
  { zh: "緯穎 (6669) AI 液冷伺服器千金股", en: "Wiwynn AI liquid-cooled server leader", tag: "#緯穎6669" },
  { zh: "台光電 (2383) AI 伺服器高階銅箔基板", en: "Elite Material high-speed AI server CCL", tag: "#台光電2383" },
  { zh: "川湖 (2059) AI 伺服器滑軌千金王者", en: "King Slide AI server rail-kit champion", tag: "#川湖2059" },
  { zh: "健策 (3653) 均熱片水冷散熱大廠", en: "Jentech heat-spreader liquid-cooling leader", tag: "#健策3653" },
  { zh: "富邦金 (2881) 金融存股護盤主力", en: "Fubon Financial dividend fortress", tag: "#金融存股" },
  { zh: "帕蘭泰爾 (PLTR) 國防 AI 軟體大數據神股", en: "Palantir defense AI ontology engine", tag: "#PLTR" },
  { zh: "IonQ (IONQ) 量子運算妖股雲霄飛車", en: "IonQ quantum computing rollercoaster rocket", tag: "#量子運算" },
  { zh: "Vistra (VST) AI 資料中心核電電力霸主", en: "Vistra AI data-center nuclear power surge", tag: "#核電概念股" }
];

const TRADING_KEYWORD_ENGINE = {
  taiexBlackMon: {
    zh: [
      "黑色星期一台股狂瀉兩千零七十七點驚天震盪，失守四萬大關跌破年線創下史上第四大跌點恐慌",
      "台積電重挫逾五趴連台達電南亞都亮起跌停綠光，AI散熱機殼與千金股血流成河多殺多無處躲藏",
      "收在三萬八千八百點把追高槓桿全部洗出戰場，空手現金為王穩住心態才能在恐慌深淵撿回寶藏"
    ],
    en: [
      "Black Monday hits Taipei as the index plunges over two-K down, breaking below forty thousand in a panic selloff across the town",
      "Fourth-largest point drop in Taiwan history shaking every trading floor, TSMC drops over five percent while AI servers hit the limit-down door",
      "Closing near thirty-eight-eight-hundred as margin bulls run out of breath, disciplined cash waits calmly while forced liquidations fight to the death"
    ],
    tagZh: "#台股暴跌2077點 #失守四萬大關 #黑色星期一",
    tagEn: "#TAIEXBlackMonday #TaiwanStockCrash #TAIEX38886"
  },
  tslaSpacexSplit: {
    zh: [
      "特斯拉官宣終止與SpaceX合併談判震撼引爆，單日股價血崩超過十趴把追高多頭全數打倒",
      "特別委員會宣告解散估值與條件始終喬不攏告吹，太空夢與自駕帝國分道揚鑣讓華爾街看得心碎",
      "馬斯克宇宙合體美夢碎裂在盤後籌碼瘋狂亂逃，過度樂觀的題材溢價一旦破滅股價瞬間跌回半腰"
    ],
    en: [
      "Tesla officially calls off the SpaceX merger deal tonight, valuation gaps dissolve the board and send the stock into free-fall flight",
      "Shares crash more than ten percent in a single brutal session drop, Elon's twin-empire dream breaks apart right near the cycle top",
      "Special committees shut it down as terms refuse to align, reminding every hype-chaser to read the valuation fine line"
    ],
    tagZh: "#特斯拉SpaceX破局 #TSLA崩逾10趴 #馬斯克合併告吹",
    tagEn: "#TeslaSpaceXSplit #TSLACrash #ElonMergerOff"
  },
  nvda10qStorm: {
    zh: [
      "輝達延交十Q季報坦承內控重大缺失拉響警報，股價續跌近六趴連帶重審台灣出貨讓晶片鏈尖叫",
      "黃仁勳十二月十號再赴眾院閉門聽證正面過招，華府緊咬出口管制把算力帝國推上地緣政治風暴",
      "董事會調查加上監管烏雲盤旋不散空頭趁勢圍剿，再強的AI信仰碰上財報黑箱都得先繫緊安全帶自保"
    ],
    en: [
      "Nvidia delays its ten-Q report exposing internal control flaws, stock slides near six percent while Taiwan shipment reviews give bulls pause",
      "Jensen faces a closed-door House hearing on December tenth ahead, export-control heat from Washington turns chip sentiment deep red",
      "Governance clouds and Capitol Hill probes collide with stretched AI hype, even the silicon king feels pain when audit fears start to wipe"
    ],
    tagZh: "#輝達延交10Q #黃仁勳1210聽證 #重審台灣出貨",
    tagEn: "#Nvidia10QDelay #JensenHouseHearing #NVDASelloff"
  },
  soxRoutSoftWin: {
    zh: [
      "費城半導體單日重挫近四趴把硬體多頭全殺翻，台積電ADR崩跌近五趴超微與美光集體跳水難堪",
      "華爾街聰明錢火速撤離高估值晶片鏈轉進避風港，Meta大漲逾四趴微軟蘋果逆勢翻紅笑看風浪",
      "從算力軍備轉向軟體變現這波資金輪動訊號夠亮，抱錯族群在硬體裡挨打不如順勢切換強勢板塊稱王"
    ],
    en: [
      "Philadelphia semis plunge near four percent as chipmakers take the heat, TSMC ADR drops almost five while AMD and Micron face defeat",
      "Smart money bolts from stretched hardware into software safe ground, Meta surges over four percent while Apple and Microsoft rebound",
      "The great rotation from silicon capex to platform cash is clear, chase the wrong side of the trade and watch your profits disappear"
    ],
    tagZh: "#費半重挫近4趴 #硬體撤退軟體翻紅 #台積電ADR大跌",
    tagEn: "#SOXRout #TechRotation #SoftwareOverChips"
  },
  warshFedHike: {
    zh: [
      "聯準會新主席華許十二月升息一碼幾乎箭在弦上攤牌，核心通膨三點三趴頑固不退讓鷹派重拳直接砸下來",
      "十一月非農就業意外倒退六千人就業降溫警訊襲來，一邊川普高喊關稅施壓降息一邊利率衝破四點一趴難猜",
      "高利率高原期遇上貿易關稅戰科技估值被迫重算翻牌，每次聯準會開會前夕市場總是上下雙巴把散戶洗出局外"
    ],
    en: [
      "Fed Chair Kevin Warsh lines up a quarter-point December hike, stubborn three-point-three core inflation keeps the hawkish tone alike",
      "November payrolls drop six thousand yet rates march past four-point-one, Trump demands cuts and tariffs while Wall Street braces for the gun",
      "Higher-for-longer collides with fresh China tariff threats in sight, squeezing rich tech multiples before every FOMC night"
    ],
    tagZh: "#華許Fed升息一碼 #核心通膨僵固 #川普關稅施壓",
    tagEn: "#KevinWarshFed #FedRateHike #TariffVolatility"
  },
  us23hTrading: {
    zh: [
      "美股二十三小時全天候交易正式上路震撼登場，台灣白天配著早餐就能直接開沖那斯達克不熬到天亮",
      "台北早盤與美股夜盤正面重疊報價雙邊同步碰撞，台積電兩地聯動跳動讓全天候盯盤的熱血更加狂妄",
      "複委託搶先開跑但夜盤限價單藏著流動性的暗巷，價差放大一不留神市價追單就會被滑價狠狠重創"
    ],
    en: [
      "Nasdaq and NYSE launch twenty-three-hour trading tonight, Taiwan traders hitting US markets right in broad daylight",
      "Ten AM to five PM overlapping with the Taipei bell, TSMC trading side by side as global bids swell",
      "Local brokers join the rush while limit orders guard the spread, thin liquidity in overnight sessions keeps sharp traders ahead"
    ],
    tagZh: "#美股23小時交易 #美股夜盤上路 #白天買美股",
    tagEn: "#US23HourTrading #NasdaqOvernight #TaiwanTraders"
  },
  gold3800BtcQuantum: {
    zh: [
      "地緣戰火加上央行變數把避險熱錢全往貴金屬推高，國際金價勢如破竹衝破三千八百美元大關寫下榮耀",
      "國家安全局推動量子加密引發幣圈恐慌性拋售狂潮，比特幣從高點劇烈回檔ETF資金撤出讓多頭哀嚎",
      "當數位黃金遭遇量子威脅實體黃金重新站上避險王道，資產配置懂得股債金分散才不會在黑天鵝裡翻船傾倒"
    ],
    en: [
      "Safe-haven cash floods into bullion pushing gold past thirty-eight hundred high, macro storms and central bank jitters send the yellow metal to the sky",
      "Quantum encryption fears spark a sudden crypto panic selloff wave, Bitcoin pulls back hard from peaks as ETF outflows rattle the brave",
      "When digital gold shakes under quantum headlines physical gold takes the crown, balanced portfolios survive the shock when single-bet trades go down"
    ],
    tagZh: "#黃金突破3800美元 #比特幣量子恐慌 #避險資金潮",
    tagEn: "#Gold3800 #BitcoinQuantumFear #SafeHavenRush"
  },
  taiex2027Five0k: {
    zh: [
      "大盤才剛失守四萬國泰展望卻喊明年衝五萬點狂想，短線恐慌與長線展望劇烈拉扯考驗誰的信仰最硬朗",
      "英業達十一月營收年增六十三趴靠AI伺服器強勢領航，證明晶片股價雖有震盪但真實出貨訂單依舊滾燙",
      "危機入市還是接刀深淵全看財報獲利能不能真的跟上，大洗盤後淘汰虛胖題材留下真業績龍頭照樣稱王"
    ],
    en: [
      "Right as Taipei breaks forty-K, Cathay calls fifty thousand next year, fear and euphoria collide while long-term bulls refuse to steer clear",
      "Inventec November revenue rockets sixty-three percent on AI server flow, proving real hardware shipments still beat the panic headlines below",
      "Brutal shakeouts wash out hollow hype and test who holds real earning power, true fundamentals rise again once the storm clouds clear the tower"
    ],
    tagZh: "#2027台股看五萬點 #英業達營收飆63趴 #AI真業績",
    tagEn: "#TAIEX50KOutlook #InventecAIServers #EarningsMatter"
  },
  nvda: {
    zh: [
      "皮衣男黃仁勳再次登台點火，輝達 Blackwell 算力把空頭防線徹底踏破",
      "看輝達 GPU 訂單排到明年，AI 算力就是這場牛市最硬的底氣與尊嚴",
      "那斯達克夜盤全看輝達臉色翻騰，皮衣刀客一揮手就是千億市值的震盪狂奔"
    ],
    en: [
      "Leather-jacket Jensen steps back on stage, Nvidia Blackwell compute burning through the short-sellers' cage",
      "Nvidia GPU backlog stretched across the year, AI compute power is the hardest conviction here",
      "Nasdaq night session moves on Nvidia's breath, one keynote swing sends bears to margin death"
    ],
    tagZh: "#輝達 #黃仁勳 #AI算力",
    tagEn: "#NVIDIA #JensenHuang #AICompute"
  },
  tsmc: {
    zh: [
      "台積電 CoWoS 先進封裝產能全開，護國神山的晶圓護城河誰也跨不過來",
      "二三三零先進製程稱霸全球無人能擋，台積電 ADR 在美股夜盤先把多頭號角吹響",
      "外資認錯回補台積電幾萬張，兩奈米製程的信仰在Ｋ線圖上閃閃發亮"
    ],
    en: [
      "TSMC CoWoS packaging running at full speed, the Silicon Shield moat is everything the bulls need",
      "2330 dominating leading-edge silicon without a peer, TSMC ADR lighting up the Wall Street cheer",
      "Foreign funds panic-buying TSMC shares back, 2nm wafer dominance leading the attack"
    ],
    tagZh: "#台積電 #2330 #CoWoS",
    tagEn: "#TSMC #SiliconShield #CoWoS"
  },
  whipsaw: {
    zh: [
      "昨天單日暴漲千點創下奇蹟，今天又翻臉重挫把浮額洗到脫皮",
      "大盤像坐上失速雲霄飛車急轉直下，早盤開高五百點尾盤翻黑把追高族全部痛打",
      "史詩級的千點振幅天天輪番上演，多空雙巴的盤面只有鐵心臟敢留下冒險"
    ],
    en: [
      "Massive thousand-point rally lighting up yesterday, brutal flush today shaking every weak hand away",
      "Market riding a runaway rollercoaster track, opening up five hundred before a brutal afternoon smack",
      "Thousand-point daily swings becoming the norm, only iron stomachs survive this whipsaw storm"
    ],
    tagZh: "#暴漲暴跌 #極致洗盤",
    tagEn: "#MarketWhipsaw #Volatility"
  },
  tariff: {
    zh: [
      "半夜一則關稅推文突襲夜盤，聯準會的利率鷹派劇本還在反覆試探",
      "關稅壁壘與通膨數據連環開槍，華爾街在利率博弈的夜裡緊張到天亮",
      "白宮關稅風暴吹亂全球供應鏈，我們在非農數據與利率點陣圖裡找買點"
    ],
    en: [
      "Midnight tariff tweets ambushing the futures screen, while the Fed plays out its hawkish rate routine",
      "Tariff walls and CPI numbers firing back to back, Wall Street losing sleep on the interest-rate track",
      "Trade-war headlines shaking up the supply chain, hunting entries through the Fed dot-plot rain"
    ],
    tagZh: "#關稅戰 #聯準會利率",
    tagEn: "#TariffWar #FedRatePolicy"
  },
  squeeze: {
    zh: [
      "限空令下借券賣出踢到鐵板，股東會前融券強制回補把空軍軋上天花板",
      "券資比飆高就是軋空的燃料，空頭不死多頭不止的戰歌在盤中咆哮",
      "看那些放空妖股的空單被鎖在漲停板外，排隊回補的市價單像雪片般飛來"
    ],
    en: [
      "Short-selling restrictions locking bears in a trap, forced buy-ins sending the chart off the map",
      "Sky-high short interest is pure rocket fuel, squeezing greedy bears by the old-school rule",
      "Short sellers locked out above the limit-up line, market-buy cover orders begging for a sign"
    ],
    tagZh: "#限空令 #融券軋空",
    tagEn: "#ShortSqueeze #ForcedBuyIn"
  },
  etf: {
    zh: [
      "高股息 ETF 溢價回落跌破淨值關，追高套牢的自救會在股版排隊取暖",
      "千億規模 ETF 換股潮引爆土洋對作，吃豆腐的散戶反被投信結帳洗落",
      "月月配息的口號喊得震天響，左手配右手還不如抓緊主升段的成長浪"
    ],
    en: [
      "High-dividend ETFs sliding under NAV low, retail bagholders praying for a bounce to show",
      "Billion-dollar ETF rebalancing sparks a turf war, front-running retail left bleeding on the floor",
      "Monthly dividend hype echoing everywhere, while growth-stock breakouts leave bagholders there"
    ],
    tagZh: "#高股息ETF #換股潮",
    tagEn: "#DividendETF #RetailBagholder"
  },
  daytrade: {
    zh: [
      "無本當沖搶那幾個 tick 的價差，撮合排隊在九點零一分生死交叉",
      "當沖客盯著江波圖瘋狂秒進秒出，手續費和證交稅算完才知都在幫券商造富",
      "早盤急拉追進去想搶帽子翻番，結果翻黑留倉不起尾盤只能含淚砍單"
    ],
    en: [
      "Zero-capital day-trading scalping every tick, nine-oh-one order queues moving lightning quick",
      "Scalpers glued to one-minute charts in and out, paying commissions while drowning in doubt",
      "Chased the morning spike for a quick hat-grab, trapped at the close taking a brutal loss stab"
    ],
    tagZh: "#無本當沖 #搶帽子",
    tagEn: "#DayTrading #TickScalping"
  },
  margincall: {
    zh: [
      "融資維持率跌破一百三的追繳令，清晨的簡訊比鬧鐘還要無情",
      "連續兩根跌停讓融資斷頭萬箭穿心，散戶大軍減肥成功才是底部浮現的證明",
      "維持率保衛戰在下午兩點開打，不想被券商砍在阿呆谷就只能忍痛補錢加碼"
    ],
    en: [
      "Margin maintenance crashing under one-thirty again, liquidation SMS colder than the winter rain",
      "Back-to-back limit-downs triggering forced liquidation, retail margin washout marks the bottom formation",
      "Margin-call defense line at 2 PM sharp, wire more collateral or get dumped in the dark"
    ],
    tagZh: "#融資維持率 #斷頭追繳",
    tagEn: "#MarginCall #Liquidation"
  },
  settlement: {
    zh: [
      "T加2 交割款還差幾十萬，營業員的奪命連環叩讓人手心流汗",
      "上午十點銀行扣款倒數計時逼近眼簾，差點違約交割的驚魂記在交易室真實上演",
      "當沖沖過頭忘了算交割水位，四處調頭寸才懂得敬畏市場不能只靠一張嘴"
    ],
    en: [
      "T-plus-2 settlement clock ticking by the book, broker's phone calls ringing loud right off the hook",
      "10 AM wire deadline counting down fast, dodging a settlement default by a razor-thin cast",
      "Over-leveraged day trades forgot the cash floor, scrambling for liquidity before they lock the door"
    ],
    tagZh: "#違約交割 #營業員",
    tagEn: "#SettlementDefault #BrokerCall"
  },
  limitlock: {
    zh: [
      "開盤一字線漲停鎖死買不到，隔天跌停關門直接請你吃碗大滷麵",
      "亮燈漲停十萬張市價委買排到天邊，隔日開高走低天地板讓你懷疑人生",
      "主力拉抬時一字鎖死不給上車，出貨時一字跌停連逃命的縫隙都不留"
    ],
    en: [
      "Limit-up locked tight at the open bell, limit-down trap door slamming straight to hell",
      "Hundred-thousand lots queued at the limit-up light, next day ceiling-to-floor wipeout in plain sight",
      "Locked limit-up when you want to buy in, locked limit-down when the dumping begins"
    ],
    tagZh: "#漲停鎖死 #跌停吃麵",
    tagEn: "#LimitUp #LimitDownTrap"
  },
  wick: {
    zh: [
      "那根天地針長下影線剛掃掉我的停損關，馬上假跌破真穿頭直接拉上雲端",
      "主力刻意畫出破底長下影線洗出帶血籌碼陣，收盤卻拉回五日線上笑看風雲翻身",
      "避雷針長上影線騙大家以為行情已經見頂，隔天跳空開高直接把仙人指路拉成飆漲行情"
    ],
    en: [
      "That nasty stop-hunt lower wick swept my exit clean, fake breakdown into a vertical green machine",
      "Whales painted a deep lower shadow to shake out bloody shares, closing back above the 5-MA like nobody cares",
      "Long upper wick looked like a blow-off top, next morning gap-up made the short sellers drop"
    ],
    tagZh: "#長下影線 #假跌破",
    tagEn: "#StopHuntWick #FakeBreakdown"
  },
  ma: {
    zh: [
      "五線合一均線糾結了一整季，帶量突破年線黃金交叉直接噴出天際",
      "沿著五日線強勢上攻不回頭，季線翻揚就是多軍最堅固的移動堡壘",
      "跌破月線假摔後三天內強勢站回，均線多頭排列的列車根本停不下來"
    ],
    en: [
      "Five moving averages coiled tight for a quarter, golden cross breakout ripping through the border",
      "Riding the 5-day moving average without looking back, rising quarterly line shielding the bull attack",
      "Reclaimed the monthly average after a three-day shake, full bullish alignment with no time to brake"
    ],
    tagZh: "#均線糾結 #黃金交叉",
    tagEn: "#GoldenCross #Breakout"
  },
  macd: {
    zh: [
      "高檔 KD 鈍化不要隨便猜頂，MACD 柱狀體底背離才是反轉的訊號",
      "RSI 超賣區亮起黃金買訊，MACD 綠翻紅第一根柱子就是我們扣扳機的瞬間",
      "指標在八十以上高檔鈍化軋空，看指標放空的技術派全被主升段軋到外太空"
    ],
    en: [
      "Stochastic staying overbought while bears get burned, MACD bullish divergence shows the tide has turned",
      "RSI oversold flashing the golden entry sign, MACD histogram flipping green on the front line",
      "Oscillators pinned above eighty in a runaway trend, shorting overbought signals brings a painful end"
    ],
    tagZh: "#KD鈍化 #MACD背離",
    tagEn: "#MACDDivergence #TechnicalAnalysis"
  },
  fibonacci: {
    zh: [
      "費波南希零點六一八的黃金回撤位，艾略特波浪推升到主升段第三波",
      "精算波浪理論的滿足點位，回測零點三八二支撐不破就是加碼滿倉的號角",
      "完成了邪惡第五波的末升段噴出，在黃金分割率的天際線上優雅停利轉身"
    ],
    en: [
      "Fibonacci 0.618 golden pocket retracement held, Elliott Wave Three impulse ringing the bell",
      "Calculated the wave-extension target with precision, 0.382 support bounce confirmed the all-in decision",
      "Riding the parabolic Wave Five blow-off high, taking profit right on the Fibonacci sky"
    ],
    tagZh: "#費波南希 #主升段",
    tagEn: "#Fibonacci #ElliottWave"
  },
  orderbook: {
    zh: [
      "五檔委買掛著幾千張假單瞬間抽走，內外盤搓合全是演算法的障眼法",
      "集合競價最後一秒試搓漲停瞬間變跌停，高頻交易機器人在毫秒之間獵殺散戶",
      "看到大單敲進外盤連拉五檔，識別出主力真突破還是假拉抬才是盤中真功夫"
    ],
    en: [
      "Level-2 order book spoofing thousand-lot bids then pulling the rug, HFT algos playing tug-of-war",
      "Pre-open auction flashing limit-up then yanked at the last second, millisecond bots hunting where retail beckoned",
      "Block orders sweeping five levels on the ask, separating real breakouts from spoofing is the trader's task"
    ],
    tagZh: "#五檔報價 #主力抽單",
    tagEn: "#Level2OrderBook #AlgoSpoofing"
  },
  options: {
    zh: [
      "台指夜盤多空雙巴把心態洗到見底，選擇權莊家精算最大痛點笑著收割權利金利益",
      "外資期貨空單三萬口只是避險偽裝，看懂選擇權未平倉量支撐牆才知真正方向",
      "隱含波動率飆升讓權利金貴得離譜難猜，莊家雙賣收租卻在突破大行情裡直接翻車重摔"
    ],
    en: [
      "Night session futures chopping both sides raw, options market makers pinning Max Pain by law",
      "Thirty thousand foreign futures shorts are just a hedge disguise, open-interest walls reveal where the real move lies",
      "Implied volatility spiking premiums through the roof, straddle sellers crushed when the breakout gives proof"
    ],
    tagZh: "#台指夜盤 #選擇權最大痛點",
    tagEn: "#IndexFutures #MaxPainOptions"
  },
  ZeroDTE: {
    zh: [
      "週三結算日買方樂透翻了十倍倒莊，賣方吃完歸零膏卻在一根長紅裡破產",
      "午後一點半結算價拉鋸戰，末日選擇權 Gamma Squeeze 讓點數在十分鐘內狂飆三百點",
      "幾十點的權利金買進末日翻倍樂透，以小博大的心臟在週三下午跳到最高速"
    ],
    en: [
      "Wednesday 0DTE lotto calls going ten-bagger gamma squeeze, option sellers blown out on their knees",
      "Final thirty-minute settlement tug-of-war, 0DTE gamma explosion ripping three hundred points more",
      "Cheap out-of-the-money lotto tickets turning into gold, Wednesday afternoon is only for the bold"
    ],
    tagZh: "#週選結算 #倒莊歸零膏",
    tagEn: "#0DTEOptions #GammaSqueeze"
  },
  inst: {
    zh: [
      "外資借券賣出幾萬張壓著盤面，投信季底作帳結帳在尾盤神仙打架",
      "自營商避險買盤點火、投信連買二十天鎖碼，土洋對作的籌碼戰我們跟著贏家走",
      "看懂三大法人買賣超背後的真假外資，隔著汪洋的熱錢匯入直接把權值股推上巔峰"
    ],
    en: [
      "Foreign funds short-lending millions of shares while local trusts window-dress the quarter-end close",
      "Proprietary desks hedging while domestic funds buy twenty days straight, riding institutional flow before it's too late",
      "Seeing through fake offshore accounts in the daily flow report, hot money flooding in to lift the flagship fort"
    ],
    tagZh: "#三大法人 #投信作帳",
    tagEn: "#InstitutionalFlow #QuarterEnd"
  },
  broker: {
    zh: [
      "盤後分點看到凱基台北跟隔日沖大軍鎖漲停，明天早盤開高九點半準備倒貨",
      "神秘地緣券商分點默默在低檔吃貨三個月，籌碼集中度飆高就是主力即將發動的暗號",
      "虎尾幫與嘉義幫在漲停板前大匯合，看穿隔日沖假突破才不會在早盤成為接盤俠"
    ],
    en: [
      "Broker-branch data shows overnight-flip whales locking the limit-up, ready to dump at 9:30 AM sharp",
      "A mysterious local broker branch quietly accumulated for three months straight, chip concentration signaling the breakout gate",
      "Overnight momentum syndicates crowding the limit-up board, dodging their morning dump is its own reward"
    ],
    tagZh: "#隔日沖 #主力分點",
    tagEn: "#BrokerFlow #OvernightFlip"
  },
  fomo: {
    zh: [
      "每次賣飛就是主升段起漲點，砍在阿呆谷底只能去公園搶最後一個紙箱",
      "看別人貼對帳單賺到財富自由，自己一追高就套在山頂、一停損就馬上V轉",
      "戒掉散戶追高殺低的 FOMO 心魔，守住交易紀律才不會在牛市裡還去睡公園"
    ],
    en: [
      "Every time I sell the stock goes parabolic, panic-sold the exact bottom now I'm shopping for a cardboard box",
      "Watching everyone post ten-bagger screenshots online, the second I FOMO in at the top the chart starts to decline",
      "Conquering retail FOMO and emotional panic trades, discipline is the only shield that never fades"
    ],
    tagZh: "#賣飛 #砍在阿呆谷 #睡公園",
    tagEn: "#PaperHands #SoldTheBottom"
  },
  BBU: {
    zh: [
      "BBU 備援電池跟矽光子 CPO 輪流點火，題材股只要有夢本益比就沒有天花板",
      "伺服器從氣冷換水冷再炒到光通訊，資金輪動快到散戶連公司做什麼都還來不及查",
      "CoWoS 設備股搭上矽光子高速列車，主力畫出的未來藍圖在漲停板上直接兌現"
    ],
    en: [
      "BBU battery backup and CPO silicon photonics catching fire, dream-stock multiples climbing higher and higher",
      "From liquid cooling to optical interconnects in a flash, sector rotation moving faster than retail cash",
      "CoWoS toolmakers riding the photonics express, limit-up boards pricing in tomorrow's success"
    ],
    tagZh: "#BBU #矽光子CPO #水冷散熱",
    tagEn: "#SiliconPhotonics #BBU #AIServers"
  },
  robot: {
    zh: [
      "黃仁勳夜市逛一圈背板概念股全體漲停，人形機器人還沒量產股價先飛上外太空",
      "仁來瘋的妖股清單每天在群組瘋傳，不管基本面只要沾到機器人視覺就是連拉五根",
      "從工業手臂炒到 AI 視覺感測器，背板點名誰誰就是這個月的主力印鈔機"
    ],
    en: [
      "Jensen tours the night market and his backdrop stocks all lock limit-up, humanoid robot tickers overflowing the cup",
      "AI robotics concept lists going viral in every chat, five straight green candles before a single robot ships out flat",
      "From robotic arms to 3D machine-vision eyes, whoever makes the keynote backdrop touches the skies"
    ],
    tagZh: "#人形機器人 #仁來瘋 #背板概念股",
    tagEn: "#HumanoidRobots #JensenMania #AIStocks"
  },
  cpi: {
    zh: [
      "八點半 CPI 通膨數據開獎前全場屏息，鮑爾一句話讓那斯達克瞬間上下洗盤五百點",
      "非農就業太強怕不降息、太弱又怕衰退，華爾街喪事喜辦的劇本永遠猜不透",
      "點陣圖跟降息預期天天在坐蹺蹺板，一覺醒來美股費半又幫台股決定了開盤的命運"
    ],
    en: [
      "8:30 AM CPI print drops and the whole floor holds its breath, one Powell syllable whipsaws Nasdaq to death",
      "Hot payrolls fear no cuts, cold payrolls fear recession, Wall Street spins bad news into a bull obsession",
      "Fed dot-plots and rate-cut odds swinging on a seesaw, Philly Semiconductor decides Taiwan's opening law"
    ],
    tagZh: "#CPI通膨 #非農數據 #鮑爾講話",
    tagEn: "#CPIPrint #FedPowell #MacroWhipsaw"
  },
  pledge: {
    zh: [
      "信貸借出來買股票再質押借出第二層，牛市裡人人都是槓桿大師直到暴跌那一天",
      "房屋增貸加股票質押把槓桿開到極限，利息還沒賺到先收到券商補擔保品的催命符",
      "負債滾出千萬部位號稱生命周期投資法，黑天鵝飛過來的時候連呼吸都要算維持率"
    ],
    en: [
      "Personal loan into stocks then pledged again for layer two, everyone's a leverage genius till the crash comes through",
      "Home-equity loan stacked on share-pledge margin to the max, one flash crash and the collateral call attacks",
      "Calling triple-layered debt a lifecycle strategy, praying maintenance ratios hold through the tragedy"
    ],
    tagZh: "#股票質押 #信貸開槓桿 #生命周期投資",
    tagEn: "#SharePledge #MaxLeverage #MarginDebt"
  },
  jail: {
    zh: [
      "注意股警告沒在怕，進了處置五分盤二十分盤反而越關越大尾鎖死漲停",
      "妖股關禁閉預收款券照樣排隊搶進，出關那天是龍袍加身還是直接關門放狗",
      "二十分鐘撮合一次的心跳加速局，處置股的流動性牢籠裡只有真賭徒敢留倉"
    ],
    en: [
      "Warning flags couldn't slow it down, locked in 5-minute and 20-minute disposition jail yet it still rips the crown",
      "Pre-funded cash-upfront restriction rules in the penalty box, monster stocks breaking out of regulatory locks",
      "One match every twenty minutes making heartbeats race, disposition-jail day is a high-stakes place"
    ],
    tagZh: "#處置股 #越關越大尾 #五分盤",
    tagEn: "#PenaltyBoxStock #DispositionJail #MonsterStock"
  },
  levETF: {
    zh: [
      "正2 邪教天天喊著無腦多頭複利奇蹟，遇到箱型盤整雙巴耗損卻在角落默默流淚",
      "美股 TQQQ 跟 SOXL 三倍槓桿直接拉滿，一夜暴富或一夜回到解放前只差一根長黑",
      "00631L 順風時把大盤狠狠甩在後頭，逆風連跌五天時才發現兩倍波動不是開玩笑"
    ],
    en: [
      "2X leveraged ETF cult preaching compounding miracles every day, until sideways chop decay eats the gains away",
      "TQQQ and SOXL triple-leveraged chips pushed to the center, one semiconductor drawdown and it's a brutal winter",
      "00631L outrunning the index when the bull wind blows, double-speed drawdown when the margin door closes"
    ],
    tagZh: "#正2教派 #00631L #TQQQ #SOXL",
    tagEn: "#LeveragedETF #TQQQ #SOXL #VolatilityDecay"
  },
  vwap: {
    zh: [
      "指數牢牢站穩 VWAP 當日均價成本線之上，帶量長紅直接把昨天的黑K整根吞噬",
      "綠線 VWAP 就是盤中多空唯一的生死分界，線上偏多加碼、線下偏空一秒都不戀戰",
      "開低走高強勢突破均價成本線，爆量陽線吞噬了所有空軍最後一絲僥倖"
    ],
    en: [
      "Price holding firm above the intraday VWAP line, high-volume bullish engulfing candle flashing the sign",
      "VWAP is the only bull-bear dividing line on the screen, long above the curve and short when it flips red from green",
      "Opened low then ripped straight through the volume-weighted cost, engulfing every short position that got lost"
    ],
    tagZh: "#VWAP均價線 #長紅吞噬",
    tagEn: "#VWAPLine #BullishEngulfing"
  },
  gap: {
    zh: [
      "島狀反轉跳空缺口三天不補就是真突破，回測頸線支撐不破直接扣下滿倉扳機",
      "底部竭盡缺口洗出最後一批恐慌散戶，隔天向上跳空直接把左邊套牢區變成孤島",
      "突破缺口伴隨三倍天量強勢表態，技術派的教科書買點在K線圖上完美成形"
    ],
    en: [
      "Island-reversal gap unclosed for three straight days, neckline retest held firm so the breakout pays",
      "Exhaustion gap washed out the final panic sellers at the low, gap-up island reversal stealing the whole show",
      "Breakaway gap on triple volume making its stand, textbook technical entry playing out as planned"
    ],
    tagZh: "#島狀反轉 #跳空缺口 #回測頸線",
    tagEn: "#IslandReversal #BreakawayGap #NecklineRetest"
  },
  bollinger: {
    zh: [
      "布林通道極度壓縮到快要窒息，一舉衝破上軌開口放大就是波段狂飆的起點",
      "K線貼著布林上軌一路軋空不回頭，碰到中軌二十日線就是老手眼中的黃金買點",
      "布林喇叭口正式張開伴隨法人大買，壓抑了一整季的能量在一根長紅裡徹底引爆"
    ],
    en: [
      "Bollinger Bands squeezed tight to the suffocation point, upper-band breakout blowing the roof off the joint",
      "Candles walking the upper Bollinger band without a pause, middle-band 20-MA pullback obeying trend laws",
      "Bollinger jaws opening wide with institutional buying flow, a whole quarter of coiled energy ready to blow"
    ],
    tagZh: "#布林通道 #通道壓縮 #沿上軌噴出",
    tagEn: "#BollingerSqueeze #UpperBandWalk"
  },
  pcr: {
    zh: [
      "上檔 Call Wall 最大未平倉築起鐵壁，下檔 Put Wall 莊家重兵防守連跌都跌不下去",
      "Put Call Ratio 站上一百二偏多支撐超硬，跟著莊家籌碼牆走才不會在盤中迷路",
      "一旦帶量衝破買權最大未平倉壓力天花板，莊家被迫停損對鎖就是倒莊軋空的開始"
    ],
    en: [
      "Overhead Call Wall stacked high with open interest, downside Put Wall defended where market makers invest",
      "Put-Call Ratio climbing past 120 showing iron support below, reading the OI walls is how the pros go",
      "Once price smashes through the Call Wall ceiling with force, dealers delta-hedging fuels a runaway course"
    ],
    tagZh: "#CallWall壓力 #PutWall支撐 #PCRatio",
    tagEn: "#CallWall #PutWall #PutCallRatio"
  },
  retail: {
    zh: [
      "散戶小台跟微台多空比又飆到極端正值，擦鞋童全體看多的時候我們早就反手落袋",
      "看散戶微台一路死扛攤平加碼做多，主力大鱷最愛獵殺的就是這種不設停損的對手盤",
      "小台散戶多空比就是全市場最準的反指標，當散戶終於認賠砍倉翻空就是底部反彈的號角"
    ],
    en: [
      "Retail mini and micro futures long-short ratio hitting extreme highs, when the shoeshine boy goes all-in the smart money says goodbye",
      "Retail micro-contracts averaging down into a falling knife, whale algos feasting on stubborn positions for life",
      "The retail small-lot ratio is the sharpest contrarian gauge in town, the exact minute retail capitulates short the market turns around"
    ],
    tagZh: "#散戶多空比 #微台反指標 #擦鞋童理論",
    tagEn: "#RetailContrarian #MicroFutures #SmartMoney"
  },
  afterhours: {
    zh: [
      "下午一點二十五分最後五分鐘撮合，神秘黑手一筆五萬張大單直接偷拉尾盤翻紅",
      "MSCI 季度調整尾盤爆出千億天量，最後一盤集合競價上演神仙打架的驚天逆轉",
      "盤中裝死一整天卻在尾盤一點半急拉五十點，黑手護盤的劇本永遠寫在最後一秒鐘"
    ],
    en: [
      "1:25 PM final five-minute closing auction bell, a mysterious whale drops fifty-thousand lots to flip the close swell",
      "MSCI rebalancing day exploding with billion-dollar closing print, last-second auction plot twist leaving bears in a splint",
      "Playing dead all session then ripping fifty points at 1:30 sharp, invisible hand painting the closing chart like a harp"
    ],
    tagZh: "#尾盤黑手 #最後一盤 #MSCI甩尾",
    tagEn: "#ClosingAuction #InvisibleHand #MSCIClose"
  },
  wendys: {
    zh: [
      "看對帳單從賓士縮水成國產車再到腳踏車排隊，麥當勞跟溫蒂漢堡的大夜班已經替我留好職位",
      "大安森林公園的第一排紙箱位已經被預約滿，今晚跌停鎖死只好去跟街友借半塊厚紙板",
      "昨天還在群組看豪宅型錄挑車位，今天歐印翻車直接上網投履歷問薯條要怎麼炸才脆"
    ],
    en: [
      "Watched my portfolio shrink from a Porsche to a bicycle in a week, filling out the Wendy's night-shift application looking bleak",
      "VIP cardboard-box spots at the city park are already booked out, one more limit-down and I'm camping out without a doubt",
      "Yesterday browsing penthouse brochures in the group chat, today asking the drive-thru manager where the fryer station's at"
    ],
    tagZh: "#睡公園 #搶紙箱 #麥當勞排班",
    tagEn: "#SirThisIsAWendys #CardboardBox #BrokeTrader"
  },
  inverse: {
    zh: [
      "股版冥燈一出手連護國神山都要抖三抖，全體起立致敬東方神秘反指標的精準摸頭",
      "看到名嘴網紅高喊滿倉抄底就知還沒見底開擺，跟著冥燈反著操作別墅直接靠大海",
      "不管是丸子還是折折只要在山頂高調喊多，那根反指標避雷針比所有技術線型都更準確閃爍"
    ],
    en: [
      "When the famous forum jinx calls the bottom even blue-chips shake, inverse the guru is the easiest money you'll ever make",
      "TV pundits screaming all-in at the top is my cue to exit fast, betting against the inverse indicator builds wealth that lasts",
      "More accurate than any quantitative model on Wall Street, when the jinx turns bullish it's time for a tactical retreat"
    ],
    tagZh: "#股版冥燈 #反指標 #別墅靠大海",
    tagEn: "#InverseCramer #ContrarianMeme #MarketJinx"
  },
  oneLot: {
    zh: [
      "口中唸著一張不賣奇蹟自來的散戶聖經，結果短線當沖做成了長線存股最後變成傳家寶",
      "本來只想搶個兩百塊便當錢就跑，一不小心套在山頂被迫領股息當起公司永久股東",
      "套牢時安慰自己這叫價值投資長線佈局，對帳單上的負五十趴已經準備寫進遺囑傳給孫子"
    ],
    en: [
      "Chanting 'never sell a single share and miracles will appear', turning a five-minute scalp into a family heirloom for a souvenir",
      "Only wanted to grab lunch money on a morning bounce, now I'm a lifelong involuntary shareholder counting every ounce",
      "Calling a fifty-percent baghold 'long-term value investing' with pride, passing these underwater shares to my grandkids on the other side"
    ],
    tagZh: "#一張不賣奇蹟自來 #短線變股東 #傳家寶",
    tagEn: "#BagholderForLife #InvoluntaryInvestor #FamilyHeirloom"
  },
  ancestors: {
    zh: [
      "這波下殺狠到連阿公都從族譜裡跳出來問我到底買了什麼，別人恐懼我直接嚇到發抖",
      "群組老哥永遠只有一句問就是歐印加碼，抄底抄在半山腰結果山頂還有地下十八層",
      "以為地板已經到了結果下面還有地下室，攤平攤到連清明節去掃墓都不敢看祖先牌位"
    ],
    en: [
      "This crash hit so hard my grandpa jumped out of the family tree, asking what kind of garbage ticker I bought on a spree",
      "Group chat bros always yelling 'ask no questions just go all-in', catching falling knives halfway down where the basement begins",
      "Thought I bought the floor until the trapdoor opened to level B18, averaging down so deep it's the wildest loss ever seen"
    ],
    tagZh: "#問就是歐印 #抄底半山腰 #地板下有地下室",
    tagEn: "#CatchingFallingKnives #AllInYOLO #BasementBelowTheFloor"
  },
  noodles: {
    zh: [
      "漲停那天看的是信義區豪宅跟藍寶堅尼，跌停這晚關起燈默默吃著泡麵連茶葉蛋都不敢加",
      "開盤前幻想今天財富自由提早退休，收盤後默默打開外送平台看今晚要跑幾單才夠補交割",
      "左手牛排紅酒右手關燈吃麵只差一根K線，股市裡的貧富切換比川劇變臉還要快上百倍"
    ],
    en: [
      "Limit-up day I'm configurating a Lamborghini in gold, limit-down night eating instant noodles in the dark and cold",
      "9 AM dreaming of financial freedom and handing in my resignation, 1:30 PM turning on my food-delivery app in desperation",
      "One candle separates wagyu steak from ramen in the dark, the stock market flips your lifestyle with a single spark"
    ],
    tagZh: "#關燈吃麵 #財富自由 #藍寶堅尼",
    tagEn: "#RamenOrLambo #FinancialFreedom #RetailLife"
  },
  appDelete: {
    zh: [
      "只要我不打開看盤 APP 就沒有賠錢，直接把券商軟體刪掉就是散戶最強的停損結界",
      "把紅綠顏色調成黑白模式假裝心如止水，蓋牌不看損益表的鴕鳥心態在崩盤日特別好睡",
      "跌破季線那天我選擇直接登出帳號，薛丁格的對帳單只要不點開就永遠處於沒輸的狀態"
    ],
    en: [
      "As long as I don't open the trading app I haven't lost a dime, deleting the broker icon is the ultimate hedge of all time",
      "Switched my screen to grayscale pretending I achieved Zen peace, ostrich-mode portfolio hiding till the margin calls cease",
      "Schrödinger's brokerage account stays break-even if you never log in, ignorance is bliss when the red candles spin"
    ],
    tagZh: "#刪APP就不算賠 #蓋牌自欺 #薛丁格的對帳單",
    tagEn: "#DeleteTheApp #SchrodingersPortfolio #OstrichMode"
  },
  shipping: {
    zh: [
      "當年兩百塊山頂上的水手還在咕嚕咕嚕喝海水，一聽到紅海危機運價大漲馬上滿血復活",
      "航海王的大船開進加勒比海乘風破浪，水手們在甲板上高喊重返榮耀把前高通通解套",
      "SCFI 運價指數一跳動全村水手集合報到，這艘貨櫃巨輪載滿了散戶不肯下船的青春與驕傲"
    ],
    en: [
      "Bagholding sailors drowning at the peak go 'glug-glug' under the wave, one Red-Sea freight spike brings the pirate crew back from the grave",
      "Pirate King container ships sailing through the storm with pride, sailors on deck chanting 'Return to Glory' on the bull tide",
      "Every Friday SCFI freight index print rallies the whole crew, riding the shipping rollercoaster through the ocean blue"
    ],
    tagZh: "#咕嚕咕嚕 #航海王水手 #重返榮耀",
    tagEn: "#ShippingStocks #PirateKing #ContainerFreight"
  },
  diamond: {
    zh: [
      "鑽石手 Diamond Hands 死抱不放喊著 To The Moon，紙手散戶被洗出去一秒鐘股價馬上原地起飛",
      "主力洗盤震倉三百點也休想騙走我手上的籌碼，真正的信仰是在暴風雨裡依然握緊方向盤",
      "笑看那些追高殺低的紙手天天幫券商打工，我們用鑽石般的定力把主升段從魚頭吃到魚尾"
    ],
    en: [
      "Diamond Hands holding through the dip screaming To The Moon, Paper Hands shaken out right before the parabolic boom",
      "A three-hundred-point shakeout won't pry a single share from my grip, real conviction holds the wheel on a stormy ship",
      "Laughing at paper-handed tourists paying commissions in fear, Diamond Hands riding the entire super-cycle year"
    ],
    tagZh: "#鑽石手 #DiamondHands #ToTheMoon #紙手賣飛",
    tagEn: "#DiamondHands #ToTheMoon #HODL #PaperHands"
  },
  buffett: {
    zh: [
      "巴菲特說別人恐懼我貪婪，結果我一貪婪就抄在半山腰變成別人小賠我直接破產",
      "把股神語錄貼在螢幕前當護身符，卻忘了人家有無限現金流而我只有月底要繳的卡費",
      "雪球滾下山坡前要先確定自己不是那顆被輾過去的石頭，看清自己的籌碼底線才是真智慧"
    ],
    en: [
      "Buffett said be greedy when others are fearful in the street, I got greedy at the halfway dip and took a total defeat",
      "Taped Omaha quotes all over my monitor like a sacred charm, forgetting he has billions in cash while my margin sounds the alarm",
      "Everyone wants to roll a compounding snowball down the hill, just make sure you're not the rock getting crushed by the thrill"
    ],
    tagZh: "#別人恐懼我破產 #巴菲特語錄 #雪球理論",
    tagEn: "#GreedyWhenFearful #BuffettMeme #RetailReality"
  },
  guru: {
    zh: [
      "投顧老師電視上拿著雷射筆狂喊恭喜會員亮燈漲停，卻絕口不提另外四張蓋牌套牢在跌停",
      "每天收盤後馬後砲畫線說我早就在上禮拜預告在前，去問會員對帳單才發現全在山頂洗碗",
      "關掉電視裡天花亂墜的投顧明牌，相信自己的交易系統與停損紀律才不會再被當韭菜割"
    ],
    en: [
      "TV stock guru waving his laser pointer bragging about one limit-up pick, while hiding four bagholding losers under the desk trick",
      "Drawing hindsight trendlines after the close claiming he called it last week, while his paying members are washing dishes at the peak",
      "Turn off the late-night infomercial stock tips and the noise, only your own risk system and discipline keep your poise"
    ],
    tagZh: "#投顧老師 #蓋牌四張吹一張 #恭喜會員",
    tagEn: "#FakeStockGuru #HindsightTrader #LaserPointer"
  },
  aiAgent: {
    zh: [
      "矽谷巨頭瘋狂燒錢砸資本支出，AI Agent 軟體接棒硬體算力把天花板再度掀翻",
      "從生成式聊天進化到自主代理人，雲端資料中心軍備競賽把多頭火力全面點燃",
      "開源模型與算力霸權輪番交鋒，誰掌握 AI Agent 生態圈誰就是下一代股王"
    ],
    en: [
      "Big Tech burning billions in cloud CapEx race, AI Agents taking the baton at a blistering pace",
      "From chatbots to autonomous digital crews, software monetization lighting up the Nasdaq fuse",
      "Open-source shocks colliding with GPU kings, whoever owns the Agent layer owns everything"
    ],
    tagZh: "#AIAgent #算力軍備賽 #資本支出",
    tagEn: "#AIAgents #CloudCapEx #AIRally"
  },
  usDebt: {
    zh: [
      "當初說好降息美債是穩賺送分題，結果殖利率越飆越高把滿手債蛙套在沼澤裡",
      "零零六七九Ｂ越買越低喊著領息護體，看股票天天噴出只有美債還在原地嘆氣",
      "債券價格跟著通膨數據上沖下洗，債蛙蹲在池塘裡苦等降息循環救命的奇蹟"
    ],
    en: [
      "They promised 20-year Treasuries were a free-money trade, instead yields spiked higher and the bond frogs got played",
      "Holding TLT collecting coupons while tech stocks moon, watching bond charts sink every single afternoon",
      "Treasury yields whipping on every inflation print, bondholders praying for a rate-cut sprint"
    ],
    tagZh: "#美債ETF #債蛙 #送分題變送命題",
    tagEn: "#BondFrogs #TLT #TreasuryYields"
  },
  yenCarry: {
    zh: [
      "日本央行突然升息引爆日圓套利平倉潮，Carry Trade 連鎖踩踏把全球股市血洗一遭",
      "借便宜日圓歐印美股的槓桿瞬間反噬，東京開盤熔斷警報把華爾街嚇得魂飛魄散",
      "匯率一夕反轉引發跨市場無差別砍倉，流動性危機裡唯有保留現金才能撿到黃金"
    ],
    en: [
      "Bank of Japan hikes and triggers the Yen carry unwind, leveraged funds dumping everything they can find",
      "Cheap Yen loans snapping back in a global margin storm, Tokyo circuit breakers shaking every trading dorm",
      "Currency shockwaves forcing cross-asset liquidation, cash-rich snipers waiting for the capitulation"
    ],
    tagZh: "#日圓套利 #CarryTrade #全球股災",
    tagEn: "#YenCarryTrade #BOJ #GlobalSelloff"
  },
  cryptoBtc: {
    zh: [
      "比特幣衝破十萬美元大關點燃幣股聯動，微策略跟著槓桿狂飆把空頭直接送進太空",
      "二十四小時不休市的加密戰場比台指夜盤還狂，一根插針上下五千點專殺高倍合約黨",
      "華爾街現貨 ETF 瘋狂掃貨數位黃金，幣圈一天人間十年心臟不夠強別輕易進場"
    ],
    en: [
      "Bitcoin smashing past a hundred grand ignites the proxy run, MicroStrategy blasting shorts into the sun",
      "Twenty-four-seven crypto volatility makes futures look tame, one wick liquidating fifty-x leverage in the game",
      "Spot ETFs vacuuming digital gold off the floor, one day in crypto feels like a ten-year war"
    ],
    tagZh: "#比特幣破十萬 #幣股聯動 #微策略",
    tagEn: "#Bitcoin100K #MSTR #CryptoStocks"
  },
  dcaDip: {
    zh: [
      "跌五趴攤平、跌十趴再加碼，結果左側接刀接到滿手鮮血越攤越平直接變大股東",
      "嘴上說要微笑曲線分批佈局低接，還沒等到右半邊上揚子彈已經在半山腰全部打光",
      "攤平最怕攤到基本面反轉的景氣循環股，紀律停損跟無腦加碼只在一念之間"
    ],
    en: [
      "Averaging down at minus five, doubling down at minus ten, catching falling knives till I own the board again",
      "Preaching the smiling-curve DCA plan every day, ran out of dry powder halfway down the cliff anyway",
      "Averaging down a broken trend is a silent account killer, know when to cut before the bag gets bigger"
    ],
    tagZh: "#越攤越平 #左側接刀 #微笑曲線",
    tagEn: "#AveragingDown #CatchingFallingKnives #DCA"
  },
  chaseTop: {
    zh: [
      "看到大長紅忍不住手癢市價追高，買完瞬間反轉收黑，嚇到砍在最低點它又拉漲停",
      "追高殺低像被主力兩面甩巴掌，漲的時候不敢買、跌的時候不敢抱，完美避開所有獲利",
      "情緒化下單永遠慢市場半拍，戒掉看到紅Ｋ就衝動的壞習慣才能跳出韭菜輪迴"
    ],
    en: [
      "Chasing the giant green candle right at the peak, panic-selling the bottom five minutes later feeling weak",
      "Buy high sell low getting slapped from left and right, dodging every profit while taking every bite",
      "Emotional entries always arrive one candle late, break the FOMO habit to change your trading fate"
    ],
    tagZh: "#追高殺低 #兩面巴 #買最高砍最低",
    tagEn: "#BuyHighSellLow #FOMOTrading #Whipsawed"
  },
  stopHunt: {
    zh: [
      "才剛精準打到我的停損價一毛不差就立刻Ｖ轉噴出，主力是不是在我螢幕裝了監視器",
      "每筆停損單都像幫市場點火的燃料，掃完我這口單立刻直奔漲停板氣到想砸鍵盤",
      "別把停損設在大家都看得到的整數關卡，閃過主力的獵殺掃單區才能抱住主升段"
    ],
    en: [
      "Tapped my stop-loss to the exact penny then V-shaped to the moon, swear the market maker's spying in my room",
      "My stop order acted like rocket fuel for the rally, swept me out then blasted straight across the valley",
      "Stop placing stops right on obvious round-number lines, dodge the liquidity sweep to catch the climb"
    ],
    tagZh: "#掃停損就V轉 #主力裝監視器 #獵殺停損",
    tagEn: "#StopHunt #LiquiditySweep #VShapedReversal"
  },
  dividendTrap: {
    zh: [
      "興高采烈參加除息以為領到被動收入，結果一路貼息賠了價差才發現只是左手換右手",
      "賺了五趴股息卻賠了二十趴本金，高殖利率陷阱把存股族變成了動彈不得的套牢族",
      "填息才是真的賺、沒填息只是拿自己的錢配給自己，看懂總報酬才不會掉進配息迷思"
    ],
    en: [
      "Celebrated the juicy dividend payout with a smile, then watched the stock sink twenty percent in exile",
      "Made five percent in yield while losing twenty on the share, left-hand-to-right-hand trap caught me unaware",
      "Only a filled ex-dividend gap puts real profit in your hand, total return beats a high-yield trap in any land"
    ],
    tagZh: "#賺股息賠價差 #貼息 #左手換右手",
    tagEn: "#DividendTrap #YieldTrap #TotalReturn"
  },
  deadCat: {
    zh: [
      "急跌後的反彈別急著喊多頭回歸，小心只是死貓跳逃命波讓你接下主力最後一棒",
      "早盤假突破誘多吸引散戶進場追價，午盤直接翻黑倒貨把追高買盤全數埋在山頂",
      "量縮反彈不過前高就是標準逃命訊號，看清死貓跳陷阱才不會在反彈裡再度重傷"
    ],
    en: [
      "Don't scream bull market on a dead-cat bounce rip, that weak-volume rally is a classic exit-liquidity trap",
      "Morning fakeout breakout luring retail to buy the top, afternoon distribution turning every hope into a drop",
      "When bounces stall below resistance on fading volume flow, recognize the trap before the second leg down blows"
    ],
    tagZh: "#死貓跳 #逃命波 #假突破真出貨",
    tagEn: "#DeadCatBounce #Fakeout #BullTrap"
  },
  headShoulders: {
    zh: [
      "高檔Ｍ頭雙頂成形一舉跌破頸線支撐，套牢賣壓像雪崩般傾瀉而下誰擋誰重傷",
      "底部打完紮實Ｗ底帶量突破頸線大關，等幅測距目標直接打開新一波多頭主升段",
      "頸線是多空兵家必爭的生死分水嶺，Ｍ頭破位果斷減碼、Ｗ底站穩全力出擊"
    ],
    en: [
      "Double-top M pattern cracking through the neckline floor, overhead supply crashing like an avalanche roar",
      "Clean W-bottom base breaking out with surging volume might, measured-move targets launching straight into flight",
      "The neckline separates the breakdown from the breakout run, respect the structure before the crowd gets undone"
    ],
    tagZh: "#M頭雙頂 #W底突破 #頸線攻防",
    tagEn: "#DoubleTop #WBottom #NecklineBreak"
  },
  graveDoji: {
    zh: [
      "高檔爆出歷史天量卻收了一根長上影墓碑線，主力拉高倒貨的訊號已經寫在Ｋ棒上",
      "天量見天價不是傳說而是血淋淋的鐵律，爆量不漲隔天開低就是籌碼鬆動的警鐘",
      "看到高檔避雷針與長黑吞噬還硬要凹單，往往就是從大賺變大賠的轉折起點"
    ],
    en: [
      "Record climax volume printing a towering gravestone doji top, smart money unloading while retail refuses to stop",
      "Climax volume with zero follow-through rings the warning bell, gap-down next morning turns euphoria to hell",
      "Ignoring a giant shooting star at the peak of the trend is how a winning trade meets a brutal end"
    ],
    tagZh: "#墓碑線 #高檔爆天量 #天量見天價",
    tagEn: "#GravestoneDoji #ClimaxVolume #Distribution"
  },
  boxBreak: {
    zh: [
      "盤整三個月的箱型區間終於帶量長紅突破，橫有多長豎有多高直接點燃波段噴出行情",
      "突破箱頂後量縮回測前高支撐不破，教科書等級的籌碼換手買點就在眼前浮現",
      "箱型整理最考驗耐心，別在震盪裡被洗掉，等那根關鍵帶量突破Ｋ棒再一舉進場"
    ],
    en: [
      "Three months coiled inside a tight consolidation box, one high-volume breakout candle blows off the locks",
      "Low-volume pullback kissing former resistance turned support, textbook retest entry right at the breakout port",
      "The wider the base the higher the space when it rips, stay patient through the chop then ride the breakout flips"
    ],
    tagZh: "#箱型突破 #橫有多長豎有多高 #量縮回測",
    tagEn: "#BoxBreakout #BaseBreakout #VolumeRetest"
  },
  witching: {
    zh: [
      "美股四巫日四重衍生品同時結算，尾盤爆出天量甩尾震盪把多空神經拉到最緊繃",
      "MSCI 季度權重調整最後一盤搓合瞬間爆出幾百億，指數急拉急殺全靠被動資金調倉",
      "結算日與權重調整日的最後五分鐘風雲變色，沒看懂爆量甩尾邏輯別亂追最後一盤"
    ],
    en: [
      "Quadruple Witching Friday as four derivatives expire as one, closing-bell volume spiking like a loaded gun",
      "MSCI quarterly rebalance slamming billions into the final print, index whipping violently on passive fund sprint",
      "Final five minutes on rebalance day rewrite the daily bar, don't chase the closing auction blind from afar"
    ],
    tagZh: "#四巫日 #MSCI調整 #尾盤爆量甩尾",
    tagEn: "#QuadWitching #MSCIRebalance #ClosingAuction"
  },
  earningsCall: {
    zh: [
      "財報數字明明創歷史新高，結果法說會一開完變成法會，隔天利多出盡直接開高走低",
      "市場早就把好消息提前 Price In 漲完一段，展望少講半句樂觀外資就無情倒貨出場",
      "賭財報跟法說會就像擲硬幣開盲盒，等法會開完看懂市場真實反應再進場最穩當"
    ],
    en: [
      "Record earnings beat on paper yet the guidance missed the hype, earnings call turned into a funeral overnight",
      "Good news already priced in three weeks ahead of the date, sell-the-news dump sealed every late buyer's fate",
      "Gambling into earnings is a pure coin-flip blind box, wait for the post-call trend instead of taking shocks"
    ],
    tagZh: "#法說會變法會 #利多出盡 #開高走低",
    tagEn: "#SellTheNews #EarningsCall #PricedIn"
  },
  nationalFund: {
    zh: [
      "大盤血流成河時國安基金端出救市糖漿進場護盤，官股行庫聯手買超替市場注入強心針",
      "聽見國安基金宣布授權進場空軍立刻腳軟，歷史勝率擺在眼前誰敢跟國家隊正面對作",
      "恐慌極致往往伴隨官股護盤長下影線，跟著政策底慢慢撿便宜勝過在半山腰盲目殺低"
    ],
    en: [
      "When panic floods the floor the stabilization fund steps in, state-bank buying igniting the reversal spin",
      "Short sellers tremble the moment the rescue committee meets, fighting the national plunge-protection team brings defeat",
      "Peak fear meets policy-floor support with a giant lower wick, accumulate calmly while the crowd is panic-sick"
    ],
    tagZh: "#國安基金 #糖漿護盤 #國家隊進場",
    tagEn: "#StabilizationFund #PlungeProtection #PolicyFloor"
  },
  insiderDump: {
    zh: [
      "股價剛創波段新高就公告董監申報轉讓大賣股，大股東自己都在跑散戶還傻傻幫忙抬轎",
      "一邊是公司高層逢高申報賣股獲利了結，另一邊是低檔實施庫藏股護盤宣示信心底線",
      "永遠盯緊內部人持股變化與轉讓公告，大股東真金白銀的動作比任何新聞都還誠實"
    ],
    en: [
      "Stock hits a fresh peak and insiders file to dump millions of shares, while retail keeps buying completely unawares",
      "Top brass cashing out at highs versus buybacks defending the floor, insider filings tell the truth behind every door",
      "Follow what executives do with their own stock not what they say, real money footprints always light the way"
    ],
    tagZh: "#董監轉讓 #內部人倒貨 #庫藏股護盤",
    tagEn: "#InsiderSelling #StockBuyback #SmartMoney"
  },
  marryStock: {
    zh: [
      "原本說好賺三趴就跑的短線價差，套牢二十趴後突然覺醒改口說我是長期價值投資人",
      "千萬別跟股票談戀愛，越跌越幫它找利多理由安慰自己，最後硬生生把虧損抱成信仰",
      "從投機變投資只需要一根跌停板，承認看錯果斷停損比把套牢股當傳家寶勇敢得多"
    ],
    en: [
      "Planned a quick three-percent scalp before the morning bell, down twenty percent now I'm a long-term value investor as well",
      "Never marry your stock or invent excuses for a bleeding chart, falling in love with a bag tears your portfolio apart",
      "One limit-down candle turns a day-trader into Warren Buffett overnight, admitting you're wrong early keeps your future bright"
    ],
    tagZh: "#套牢變價值投資 #跟股票談戀愛 #自我安慰",
    tagEn: "#AccidentalInvestor #MarriedToTheBag #StockMeme"
  },
  toiletTrade: {
    zh: [
      "上班時間假裝拉肚子躲在公司廁所偷看盤，蹲了二十分鐘當沖直接賠掉半年年終獎金",
      "老闆以為我腸胃不好每天九點準時報到隔間，其實我正盯著五檔跳動心跳飆到一百八",
      "領著固定月薪在馬桶上當沖幫券商打工，走出廁所雙腳發麻還得裝作若無其事繼續開會"
    ],
    en: [
      "Hiding in the office bathroom stall at nine-thirty sharp, twenty minutes of scalping just wiped my bonus off the chart",
      "Boss thinks I got stomach trouble running to the restroom daily, really I'm watching five-minute candles wrecking me silently",
      "Legs numb on the toilet paying broker fees with my paycheck grind, walking back to the meeting pretending everything is fine"
    ],
    tagZh: "#廁所看盤 #薪水小偷當沖 #賠掉年終",
    tagEn: "#BathroomTrader #OfficeScalping #TradingMeme"
  },
  greenScreen: {
    zh: [
      "打開自選股清單映入眼簾一整片青青草原，台股滿江綠油油護眼模式直接幫我開到最滿",
      "別人過清明節掃墓我天天在螢幕前看滿山遍野的綠，買進瞬間就像對這支股票下了詛咒",
      "綠到發光綠到心發慌，把看盤軟體紅綠配色偷偷對調就能暫時獲得短暫的心靈慰藉"
    ],
    en: [
      "Opened my watchlist to a glowing emerald sea of red, every ticker I touch drops instantly like lead",
      "Taiwan market painted lush green like an endless mountain pasture, my buy button triggers an immediate disaster",
      "Swapping the red-and-green candle colors just to feel some peace, praying for this drawdown streak to finally cease"
    ],
    tagZh: "#青青草原 #滿江綠 #買進即套牢",
    tagEn: "#SeaOfRed #PortfolioBleed #TradingHumor"
  },
  allInRetry: {
    zh: [
      "拍著胸脯發誓這次真的不一樣，翻開紀錄才發現上次爆倉前我也講過一模一樣的台詞",
      "贏了會所嫩模、輸了下海幹活，每次說好最後一把拚回本結果又把剛領的薪水全塞進去",
      "戒掉梭哈翻本的賭徒心態，把每一口單當成紀律生意來做才是真正走得長遠的贏家"
    ],
    en: [
      "Swearing on my honor that this time is truly different, checked my journal and saw the exact same quote before I went bankrupt",
      "Saying one last all-in revenge trade to make it all back, depositing the fresh paycheck straight into the same trap",
      "Ditch the casino mindset of doubling down to break even, treat risk like a business and watch your equity climb to heaven"
    ],
    tagZh: "#這次真的不一樣 #贏了嫩模輸了下海 #最後一把",
    tagEn: "#ThisTimeIsDifferent #RevengeTrading #CasinoMeme"
  },
  deepseek: {
    zh: [
      "DeepSeek 開源震撼彈半夜炸翻矽谷，算力降本重估讓輝達一晚蒸發幾千億",
      "低成本推理模型改寫 AI 軍備劇本，硬體狂殺之際軟體應用股正悄悄接棒起飛",
      "市場先恐慌砍殺再冷靜讀懂傑文斯悖論，算力越便宜全球 AI 需求只會越炸裂",
      "開源大模型把護城河重新洗牌，看懂邊緣推論與雲端分工才不會在震盪裡迷航"
    ],
    en: [
      "DeepSeek open-source shockwave rocking Silicon Valley overnight, repricing AI compute in a flash of fright",
      "Lean reasoning models rewriting the hardware spend script, while software names quietly catch the rotational lift",
      "Panic sell first then read the Jevons paradox right, cheaper compute only makes global AI demand burn twice as bright",
      "Open-weight breakthroughs reshuffling every tech moat, spotting edge inference winners keeps your equity afloat"
    ],
    tagZh: "#DeepSeek #開源AI #算力重估",
    tagEn: "#DeepSeek #OpenSourceAI #AIComputeReset"
  },
  goldRush: {
    zh: [
      "地緣衝突與央行狂囤推升黃金屢創歷史天價，亂世避險資金全往閃亮金屬裡鑽",
      "黃金現貨衝破三千大關不回頭，股市殺聲震天時只有金條在保險箱裡偷笑",
      "降息預期疊加去美元化浪潮，黃金 ETF 與金礦股成了資金最硬的防空洞",
      "法幣印鈔機停不下來讓黃金越飆越高，配置一點避險部位才睡得著每晚夜盤"
    ],
    en: [
      "Geopolitical tension and central-bank buying pushing spot gold to fresh all-time highs",
      "Gold smashing past historic ceilings without looking back, shining steady while equities crack",
      "Rate-cut bets and de-dollarization fueling the safe-haven bid, gold ETFs sheltering portfolios when storms hit",
      "Fiat printers humming nonstop sending bullion to the sky, a little golden hedge keeps night-session stress dry"
    ],
    tagZh: "#黃金天價 #避險資金 #央行買金",
    tagEn: "#GoldAllTimeHigh #SafeHaven #BullionRally"
  },
  trumpTrade: {
    zh: [
      "川普交易二點零席捲華爾街，關稅大棒、減稅紅利與去監管讓類股天天大風吹",
      "白宮社群貼文一發就是千點行情，操盤手現在比讀財報還勤快刷新推文動態",
      "製造業回流與能源鬆綁喊得震天響，美元強勢與美債殖利率同步拉扯全球熱錢",
      "政策風向轉得比Ｋ線還快，押對受惠板塊吃香喝辣、押錯關稅重災區直接躺平"
    ],
    en: [
      "Trump Trade 2.0 sweeping across Wall Street, tariffs, tax cuts, and deregulation flipping sectors on repeat",
      "One midnight policy post triggering a thousand-point swing, traders refreshing social feeds before the opening ring",
      "Reshoring rhetoric and energy deregulation roaring loud, strong dollar and rising yields testing the crowd",
      "Policy headlines turning faster than a one-minute bar, riding the favored sector keeps your PnL above par"
    ],
    tagZh: "#川普交易 #美國優先 #政策行情",
    tagEn: "#TrumpTrade #PolicyVolatility #WallStreetMacro"
  },
  quantum: {
    zh: [
      "量子運算概念股一週翻倍飆翻天，結果黃仁勳一句還要等二十年直接全體腰斬",
      "前一天還在幻想量子霸權改變世界，隔天一句冷水潑下來把追高散戶凍成冰棒",
      "題材炒作像煙火一樣燦爛又短暫，量子股暴跌完沒兩週又拉出暴力Ｖ轉讓人看傻眼",
      "超前時代的夢幻科技最容易變成雲霄飛車，設好移動停利才不會把帳面獲利全吐回去"
    ],
    en: [
      "Quantum computing tickers doubling in a single week, till one keynote timeline comment wiped out the peak",
      "Dreaming of quantum supremacy changing the world by noon, frozen at the top before the next afternoon",
      "Hype-driven rockets burn bright and crash fast, then whip back in a violent V-reversal to shock the cast",
      "Futuristic moonshots ride the wildest volatility track, trail your stops tight or give every paper gain back"
    ],
    tagZh: "#量子運算 #題材雲霄飛車 #概念股",
    tagEn: "#QuantumStocks #TechHype #VolatilityRide"
  },
  droneDefense: {
    zh: [
      "全球軍費預算節節攀升，軍工無人機與國防自主題材一有風吹草動就點火鎖漲停",
      "地緣政治升溫讓大盤瑟瑟發抖，只有軍工航太與無人機供應鏈逆勢紅通通一片",
      "不對稱作戰把無人機變成新時代剛需，國家隊標案與外銷大單撐起中長線想像空間",
      "每次國際局勢拉緊警報資金就秒切換軍工股，題材來的快去得也快切記盯緊量能續航"
    ],
    en: [
      "Global defense budgets climbing higher every year, UAV drones and aerospace stocks igniting whenever tensions appear",
      "While geopolitical headlines rattle the broader tape, defense and drone suppliers rally straight out of the gate",
      "Autonomous drones turning into modern defense essentials, government contracts fueling multi-quarter breakout potentials",
      "War-risk alerts rotate capital into defense names in seconds flat, watch the volume follow-through before chasing at that"
    ],
    tagZh: "#軍工無人機 #國防自主 #避險題材",
    tagEn: "#DefenseStocks #UAVDrones #GeopoliticalPlay"
  },
  nuclearAI: {
    zh: [
      "AI 資料中心吃電像無底洞，科技巨頭搶簽核電重啟協議引爆重電與電力股大行情",
      "算力的盡頭其實是電力與變壓器，SMR 小型模組化核能成了矽谷最新的黃金密碼",
      "缺電焦慮讓台美重電股聯手狂飆，從電網升級到儲能設備訂單排到好幾年以後",
      "GPU 越塞越滿機房熱到發燙，核電加液冷散熱聯手扛起這場 AI 基建超級週期"
    ],
    en: [
      "AI data centers gulping gigawatts around the clock, tech giants reviving nuclear plants and sending power stocks to rock",
      "At the end of every compute boom stands electricity and grid steel, small modular reactors becoming Silicon Valley's hottest deal",
      "Grid bottlenecks launching transformer and utility leaders high, multi-year power backlogs stretching into the sky",
      "Racks packed with GPUs running hotter than the sun, nuclear baseload plus liquid cooling powering the AI run"
    ],
    tagZh: "#AI核電 #重電缺電 #SMR核能",
    tagEn: "#NuclearAI #PowerGrid #DataCenterEnergy"
  },
  appleEdge: {
    zh: [
      "Apple Intelligence 正式引爆邊緣 AI 換機潮，沉寂已久的蘋概股供應鏈終於等到春風",
      "庫克一出手就把端側推論塞進每支手機，鏡頭、聲學與機殼大廠營收跟著水漲船高",
      "每逢秋季發表會前夕蘋概股先演預期行情，發表會當晚利多出盡還是再噴全看預購數字",
      "從雲端算力走向人手一台 AI 終端裝置，蘋果生態系的換機週期才正要拉開序幕"
    ],
    en: [
      "Apple Intelligence sparking the edge-AI upgrade wave, waking up the supply chain from a long quiet cave",
      "On-device inference sliding into every pocket screen, lifting optics, acoustics, and casing suppliers clean",
      "Pre-keynote rally building up before the autumn stage, preorder numbers deciding if we break out or disengage",
      "Moving from cloud clusters into everyday handheld AI gear, the Cupertino ecosystem refresh cycle is shifting into gear"
    ],
    tagZh: "#AppleIntelligence #蘋概股 #邊緣AI",
    tagEn: "#AppleIntelligence #EdgeAI #SupplyChain"
  },
  evPriceWar: {
    zh: [
      "電動車殺價搶市殺到見骨，毛利率保衛戰裡只有握有自駕軟體的贏家能笑到最後",
      "特斯拉 Robotaxi 無人計程車願景點燃想像，馬斯克一句話就能讓股價單日暴衝十幾趴",
      "傳統車廠轉型陣痛疊加關稅壁壘，電動車供應鏈大洗牌正淘汰沒競爭力的二線廠商",
      "從硬體拚規格打到 FSD 全自動駕駛訂閱費，這場移動革命才剛進入最精彩的下半場"
    ],
    en: [
      "EV price wars slashing margins down to the bone, only autonomous-software leaders survive on the throne",
      "Tesla Robotaxi vision igniting another parabolic spark, one Elon demo shifting billions in the dark",
      "Legacy automakers squeezed by tariffs and transition pain, shaking out weak links across the battery chain",
      "From hardware spec sheets to recurring FSD subscriptions at scale, the mobility revolution is rewriting every tale"
    ],
    tagZh: "#電動車價格戰 #Robotaxi #FSD自駕",
    tagEn: "#EVPriceWar #Robotaxi #AutonomousDriving"
  },
  chinaStimulus: {
    zh: [
      "政策組合拳暴力救市點燃陸港股狂飆，中概 ETF 單週暴漲讓踏空的人集體心癢難耐",
      "昨天還在喊沒救了今天直接溢價搶籌碼，陸股雲霄飛車考驗誰跑得比政策利多還快",
      "降準降息加消費補貼輪番端上桌，外資熱錢急著回補中概股把恆生指數拉出旱地拔蔥",
      "追高溢價 ETF 最怕隔天折價回吐，政策市行情講求快狠準別把短線反彈抱成信仰"
    ],
    en: [
      "Surprise stimulus bazookas launching China and Hong Kong equities sky-high, leaving underweighted funds scrambling to buy",
      "Doom-and-gloom yesterday turning into wild ETF premiums today, policy-driven rockets punish anyone who chases late",
      "Rate cuts and fiscal boosts firing off in rapid succession, fast money rushing back in a furious short-cover session",
      "Never overpay for bloated ETF premiums on a vertical spike, ride policy momentum sharp and exit while the bids are ripe"
    ],
    tagZh: "#陸港股救市 #中概ETF #政策市",
    tagEn: "#ChinaStimulus #HKStocks #PolicyRally"
  },
  semiconWar: {
    zh: [
      "先進製程晶片禁令一紙公文再度升級，設備與材料供應鏈在一夕之間重新劃分版圖",
      "出口管制清單越列越長，成熟製程搶單轉單效應讓晶圓代工族群走出截然不同的命運",
      "從光刻機到高頻寬記憶體 HBM 全面卡脖子，半導體早已不只是科技而是國力博弈",
      "每次禁令風聲傳出晶片股先嚇跌一波，等市場算清轉單受惠股反而又拉出絕地反攻"
    ],
    en: [
      "Fresh export-control rules tightening on leading-edge silicon, redrawing equipment and materials maps overnight",
      "Restrictions expanding from lithography down to HBM stacks, splitting foundry winners from tariff-hit tracks",
      "Semiconductors turned from pure tech into geopolitical chess, supply-chain localization creating a whole new test",
      "Chip stocks knee-jerk drop on every restriction headline, then rebound hard once order-transfer beneficiaries shine"
    ],
    tagZh: "#晶片禁令 #半導體博弈 #轉單效應",
    tagEn: "#ChipBan #SemiconWar #SupplyChainShift"
  },
  oddLot: {
    zh: [
      "薪水有限沒關係我靠盤中零股慢慢攢，每個月定期定額把護國神山一片片搬回家",
      "別看不起小資族十股二十股的螞蟻雄兵，大跌時散戶零股買盤常把權值股撐出銅牆鐵壁",
      "盤中零股撮合越來越快，省下每天一杯手搖飲換成複利滾雪球十年後差出一個階級",
      "不用借錢開槓桿也能參與牛市盛宴，紀律零股存股讓小資金一樣擁有時間的魔法"
    ],
    en: [
      "Small paycheck no problem, stacking odd-lot shares brick by brick every single month without fail",
      "Never underestimate the retail odd-lot army buying dips, turning ten-share orders into iron support on the strips",
      "Skipping daily overpriced lattes to feed compounding growth, steady fractional accumulation wins the long-term oath",
      "Zero margin stress and zero overnight panic attacks, disciplined odd-lot investing puts time squarely at your back"
    ],
    tagZh: "#盤中零股 #小資存股 #定期定額",
    tagEn: "#OddLotInvesting #DCA #Compounding"
  },
  afterNight: {
    zh: [
      "美股盤後財報一公布就像搭自由落體電梯，十秒鐘內跳空正負十五趴心跳直接停半拍",
      "白天在台股看還風平浪靜，半夜美股盤前盤後一開獎直接決定明天九點的生死命運",
      "盤後流動性薄如蟬翼，一筆大單就能把價差拉到天邊，沒事別在黑夜裡亂掛市價單",
      "熬夜盯著美股盤後數字跳動像在開彩券，等隔天正規盤量能出來再看清真正方向"
    ],
    en: [
      "After-hours earnings hitting the tape like a broken elevator, gapping fifteen percent in ten seconds flat",
      "Calm waters during Taipei daylight, then midnight US extended-hours prints decide tomorrow's entire fate",
      "Thin extended-hours liquidity stretches spreads razor wide, throwing market orders in the dark is a rookie slide",
      "Watching after-hours candles flash like a midnight lottery draw, wait for the regular-session volume to reveal the law"
    ],
    tagZh: "#美股盤後 #財報電梯 #跳空驚魂",
    tagEn: "#AfterHours #EarningsGap #ExtendedSession"
  },
  convertibleBond: {
    zh: [
      "可轉債 CB 掛牌轉換價藏著公司派的真心話，拉抬現股過轉換價才是籌碼大戲的高潮",
      "懂行的高手盯緊可轉債拆解與競拍溢價，把下檔保護跟上檔爆發力一起握在手心",
      "現股還在低檔盤整但 CB 已經悄悄創高，聰明資金早就在債市裡提前洩漏拉抬訊號",
      "轉換期間一到套利融券與現股拉鋸戰開打，看懂可轉債籌碼就能提早卡位主力劇本"
    ],
    en: [
      "Convertible bond conversion prices whisper the insiders' true target, lifting the common above strike sparks the real market",
      "Sharp players track CB auction premiums and arbitrage flows, pairing downside cushions with upside explosive shows",
      "Common shares still sleepy while the convertible quietly breaks high, smart credit money always tips its hand on the sly",
      "When conversion windows open and arb shorts collide with bulls, reading the CB tape puts you ahead of the rules"
    ],
    tagZh: "#可轉債CB #轉換價玄機 #籌碼套利",
    tagEn: "#ConvertibleBonds #CBArbitrage #SmartMoneyTape"
  },
  shortCoverRally: {
    zh: [
      "套牢至少還有股票作伴，最崩潰的是清倉避險結果大盤一路狂噴被嘎空手嘎到心碎",
      "滿手現金苦等回檔上車，結果指數天天創高不回頭，看著別人數鈔票比自己虧錢還痛",
      "怕追高所以一路空手觀望，最後忍無可忍在最高點追進去剛好幫大家接最後一棒",
      "分批建倉永遠比全進全出優雅，留著基本部位在場內才不會淪為看戲的空手觀眾"
    ],
    en: [
      "Holding a drawdown stings, yet sitting all-cash while the index rips vertical hurts ten times worse",
      "Waiting patiently for a pullback that never arrives, watching everyone else print gains while your cash just dies",
      "Too scared to buy the breakout till FOMO snaps at the absolute top, stepping in just as the rally decides to stop",
      "Scaling in beats all-or-nothing timing every single day, keeping core exposure lets you ride instead of watch away"
    ],
    tagZh: "#嘎空手 #滿手現金痛 #踏空FOMO",
    tagEn: "#CashDrag #MissedRally #FOMOPain"
  },
  rsiDivergence: {
    zh: [
      "股價連創新高但 RSI 卻悄悄走出頂背離，動能衰竭的紅燈已經在副圖上瘋狂閃爍",
      "以為 RSI 破八十超買就可以無腦放空，結果強勢股直接高檔鈍化把空軍嘎到懷疑人生",
      "低檔 RSI 底背離搭配量縮止跌，往往就是恐慌盤洗乾淨後最甜美的反轉起手式",
      "震盪盤看 RSI 高賣低買很爽，碰到單邊主升段記得順勢而為別跟指標鈍化硬碰硬"
    ],
    en: [
      "Price printing higher highs while RSI prints lower peaks, hidden momentum exhaustion flashing warning streaks",
      "Shorting blindly just because RSI crossed eighty into overbought, only to get steamrolled by a momentum juggernaut",
      "Bullish RSI divergence on drying sell volume near the floor, the sweetest reversal cue when panic runs out the door",
      "Oscillators shine in choppy ranges, yet in a roaring trend never fight an overbought indicator straight into the wind"
    ],
    tagZh: "#RSI背離 #高檔鈍化 #動能警訊",
    tagEn: "#RSIDivergence #OverboughtSqueeze #Momentum"
  },
  cupHandle: {
    zh: [
      "走了半年的圓弧底再收斂出漂亮杯柄，教科書等級的 Cup and Handle 準備帶量點火噴出",
      "杯柄量縮洗盤把最後一批沒耐心的浮額震出場，突破杯緣那刻就是波段主升段起跑線",
      "威廉歐尼爾最愛的咖啡杯帶柄形態在日線圖上成形，耐心等到帶量長紅過前高再扣扳機",
      "圓底築得越紮實、杯柄回撤越淺越有力，好形態配上好業績就是飆股起飛的雙引擎"
    ],
    en: [
      "Months of smooth rounded accumulation carving a tight handle right below resistance, ready to detonate",
      "Dry volume inside the handle shaking out the last impatient hands, breaking the rim kicks off the breakout dance",
      "Classic O'Neil cup-and-handle setup glowing clean on the daily chart, pull the trigger when heavy volume blasts it apart",
      "Deep steady base with a shallow crisp handle, pair strong earnings with this pattern and watch the rocket scramble"
    ],
    tagZh: "#咖啡杯帶柄 #CupAndHandle #突破形態",
    tagEn: "#CupAndHandle #ChartPattern #BreakoutSetup"
  },
  goldenPocket: {
    zh: [
      "季線生命線保衛戰一觸即發，只要均線扣抵位置往下移，翻揚助漲的順風馬上就要來臨",
      "懂技術面的人不只看股價位置更算均線扣抵，扣低值助漲、扣高值助跌才是均線背後的秘密",
      "回測六十日季線留下一根帶量長下影線，機構防線守得像鐵板一樣宣告多頭趨勢沒結束",
      "跌破生命線三天站不回就要提高警覺，尊重趨勢斜率勝過在均線下方苦苦祈禱奇蹟"
    ],
    en: [
      "Defending the sixty-day quarterly moving average like a fortress wall, turning slope upward as old highs roll off",
      "Pros don't just stare at the moving average, they track the roll-off date to know when tailwinds kick in on cue",
      "Testing the quarterly lifeline and snapping back with a strong volume wick, proving institutional bids are still thick",
      "If it breaks the lifeline and fails to reclaim in three days flat, respect the trend shift instead of praying on the mat"
    ],
    tagZh: "#季線保衛戰 #均線扣抵 #生命線",
    tagEn: "#QuarterlyMA #TrendLifeline #MovingAverage"
  },
  gammaSqueeze: {
    zh: [
      "買權未平倉暴增引爆 Gamma Squeeze，造市商為了避險被迫一路追買現股助漲衝上雲霄",
      "選擇權買方把履約價一層層打穿，Delta 避險買盤像滾雪球一樣把空頭碾壓成粉塵",
      "Gamma 擠壓來的時候基本面暫時靠邊站，純粹的衍生品結構就把股價推上外太空",
      "追進 Gamma 狂潮記得盯緊結算日到期時間，避險買盤一退潮股價回落速度同樣驚人"
    ],
    en: [
      "Call open interest exploding into a full Gamma Squeeze, market makers forced to chase spot shares just to hedge",
      "Strike after strike getting steamrolled by call buyers, delta-hedging flows snowballing bears right off the ledge",
      "When gamma takes the wheel fundamentals step aside, pure options mechanics launching tickers on a vertical ride",
      "Track expiration day closely when riding a gamma wave, once dealer hedges unwind the gravity drop can misbehave"
    ],
    tagZh: "#GammaSqueeze #造市商避險 #選擇權軋空",
    tagEn: "#GammaSqueeze #DealerHedging #OptionsFlow"
  },
  darkPool: {
    zh: [
      "盤中看起來風平浪靜沒動靜，收盤一查盤後鉅額交易才發現神秘大戶早就在暗池換手幾十億",
      "暗池大單不驚動五檔報價悄悄吸籌，等散戶從新聞裡反應過來股價早就拉開第一段成本區",
      "盤後鉅額配對交易溢價成交藏著玄機，外資與壽險大戶的真實布局都寫在申報數據裡",
      "別只盯著盤中跳動的散單喧囂，多看一眼大額暗池異動就能讀懂巨鯨真正游向哪片海域"
    ],
    en: [
      "Tape looked sleepy all afternoon, then post-close block prints revealed billions swapping hands in the dark pool",
      "Quiet institutional accumulation hidden off the lit order book, lifting off long before retail even takes a look",
      "Premium block trades crossing after the bell leave clues behind, showing where pension funds and whales are aligned",
      "Ignore the noisy retail ripples on the minute chart, follow the dark-pool whale prints to read the market's heart"
    ],
    tagZh: "#暗池交易 #盤後鉅額 #大戶換手",
    tagEn: "#DarkPool #BlockTrades #WhaleFlow"
  },
  etfSwap: {
    zh: [
      "千億高股息 ETF 換股名單提前曝光，市場先卡位吃豆腐結果公告當天反手被主力倒貨洗臉",
      "納入成分股被動買盤連買五天拉出狂潮，剔除名單則面臨無情調節賣壓一路壓著打",
      "ETF 換股潮成了台股專屬的季度大戲，想吃投信豆腐記得提早進場更要懂得比被動資金早一步落袋",
      "成分股權重調整最後幾天爆出巨量換手，別在被動買盤買完最後一張那天傻傻去接最後一棒"
    ],
    en: [
      "Billion-dollar ETF rebalance lists leaking early, front-runners trying to eat institutional flow only to get reversed",
      "New additions riding five straight days of passive inflows, while deleted tickers face relentless forced selling blows",
      "Quarterly ETF reshuffles turning into a signature market game, front-run smart and take profits before the final print",
      "Massive closing-bell volume sealing the rebalance window, never be the one buying right after passive demand runs dry"
    ],
    tagZh: "#ETF換股 #吃豆腐行情 #被動買盤",
    tagEn: "#ETFRebalance #PassiveFlow #FrontRunning"
  },
  taiwanDollar: {
    zh: [
      "新台幣匯率急貶外資熱錢連夜匯出，權值股淪為提款機讓大盤一路承壓喘不過氣",
      "台幣強勢急升熱錢大舉湧入台北匯市，股匯雙漲的資金派對直接把指數推上歷史新頁",
      "看台股不能不看美元指數跟台幣走勢，匯率轉折往往比大盤Ｋ線提早兩天發出預警",
      "外資一邊賣現股一邊匯出賺匯差，看懂匯率水位才不會在熱錢退潮時逆流硬扛"
    ],
    en: [
      "Taiwan dollar sliding fast as foreign hot money heads for the exit, turning blue chips into ATMs across the board",
      "Sharp TWD appreciation pulling global liquidity right back into Taipei, stock-and-currency twin rallies breaking records",
      "Never trade emerging markets blind to the FX screen, currency pivots often flash two days before equities lean",
      "Foreign funds juggling equity gains with FX spreads, reading the currency tide keeps you out of liquidity traps"
    ],
    tagZh: "#台幣匯率 #外資熱錢 #股匯雙漲",
    tagEn: "#FXFlow #HotMoney #CurrencyMacro"
  },
  parkBench: {
    zh: [
      "今天收盤前已經先去大安森林公園場勘，景觀第一排搖滾區 VIP 紙箱位我先幫大家卡好了",
      "大盤跳水五百點公園長椅瞬間一位難求，晚來的人連防風厚紙板都要排隊用搶的",
      "從信義區豪宅看到大安森林公園露營區，原來財富自由跟風餐露宿之間只差三根跌停板",
      "股版留言區集體相約公園野餐團建，帶上泡麵跟報紙笑中帶淚明天開盤繼續拚回來"
    ],
    en: [
      "Scouted the prime park bench row before the closing bell, already reserved VIP cardboard boxes for the whole squad",
      "Five-hundred-point flush made every park bench sell out fast, latecomers fighting over windproof corrugated scraps",
      "From penthouse dreams to park-bench camping in three limit-down days, humbling lessons delivered in the coldest ways",
      "Forum regulars organizing a midnight park picnic meetup, laughing through the pain before tomorrow's opening bell"
    ],
    tagZh: "#大安森林公園 #VIP紙箱 #公園搖滾區",
    tagEn: "#ParkBenchVIP #CardboardBox #TradingHumor"
  },
  scamGroup: {
    zh: [
      "手機天天跳出免費飆股簡訊跟美女助教邀進群，免費的最貴一進去直接帶你直飛天台",
      "群組裡一百個帳號九十九個都是暗樁在喊謝謝老師帶賺，唯一一個真散戶就是你自己",
      "聽信陌生群組去下載奇怪的假下單軟體，賺錢時領不出來才發現整場獲利全是後台改數字",
      "真正會賺錢的高手忙著複盤哪有空私訊求你發財，守住本金第一步就是封鎖所有飆股詐騙群"
    ],
    en: [
      "Spam texts promising free ten-baggers and friendly group assistants, the 'free' signal ends straight on the rooftop",
      "Ninety-nine bots cheering 'thank you master' inside the chat, and you're the only real wallet funding the trap",
      "Downloading shady fake trading apps from random links, realizing those paper profits were just rigged pixels on screen",
      "Real winners are busy managing risk not DMing strangers to get rich, blocking scam groups is your first alpha pitch"
    ],
    tagZh: "#飆股簡訊 #詐騙群組 #免費的最貴",
    tagEn: "#StockScam #FakeGuruGroup #ProtectYourCapital"
  },
  wifeHide: {
    zh: [
      "偷藏的私房錢全壓進股市結果被套在半山腰，現在手機解鎖密碼比銀行金庫還機密",
      "另一半問今天股票賺多少我只能笑著說小賺便當錢，其實未實現損益已經少了一台國產車",
      "每晚趁家人睡著才敢偷偷打開對帳單算帳，這種刺激感比玩當沖還讓人背脊發涼",
      "早知道當初把獎金乖乖上繳太座安太歲，至少還能換來家庭和樂而不是滿螢幕的綠光"
    ],
    en: [
      "Secret stash quietly wired into the brokerage account, now my phone passcode is guarded tighter than Fort Knox",
      "Partner asks how the market went and I say 'made lunch money,' while unrealized losses quietly ate a brand-new sedan",
      "Waiting till the house is asleep just to peek at the PnL screen, heart pounding louder than any intraday squeeze",
      "Should've handed the bonus straight to the boss at home, would've bought peace of mind instead of this red zone"
    ],
    tagZh: "#偷藏私房錢 #對帳單機密 #家庭危機",
    tagEn: "#SecretPortfolio #HideThePnL #TraderLife"
  },
  crystalBall: {
    zh: [
      "盤後檢討線圖每個人都是料事如神的巴菲特，一到九點開盤下單每個人都變成慈善提款機",
      "看右邊空白的Ｋ線圖手心冒汗不敢買，等收盤走完才拍大腿說這支明明教科書標準買點",
      "馬後砲分析頭頭是道、進場紀律零零落落，寫好交易計畫再下單才不會天天活在後悔裡",
      "把盤後的神準預測變成盤中的冷靜執行，少一點事後諸葛多一點紀律才是真正的進階之路"
    ],
    en: [
      "After the close everyone's Warren Buffett reading the chart, at the opening bell everyone turns into an ATM machine",
      "Sweating palms staring at the blank right edge of the screen, then slapping my forehead once the candle finishes clean",
      "Hindsight analysis sounds like a Wall Street genius, live execution falls apart unless you trade a written plan",
      "Turn post-market hindsight into calm real-time discipline, less captain-hindsight talk and more systematic execution"
    ],
    tagZh: "#盤後巴菲特 #盤中提款機 #馬後砲",
    tagEn: "#HindsightTrader #TradingDiscipline #LiveExecution"
  }
};

// 初始化
document.addEventListener("DOMContentLoaded", () => {
  const presetEl = document.getElementById("style-preset");
  if (presetEl && STYLE_PRESETS[presetEl.value]) {
    currentState.preset = presetEl.value;
    currentState.bpm = STYLE_PRESETS[presetEl.value].defaultBpm;
  }
  randomizeSongKeywords(false);
  bindEvents();
  renderAll();
  drawIdleVisualizer();
});

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const VARIANT_QUEUE_STORAGE_KEY = "songMakerVariantQueues_v2";
let persistedVariantQueues = null;

function loadVariantQueues() {
  if (persistedVariantQueues) return persistedVariantQueues;
  try {
    const raw = window.localStorage.getItem(VARIANT_QUEUE_STORAGE_KEY);
    persistedVariantQueues = raw ? JSON.parse(raw) : {};
  } catch (e) {
    persistedVariantQueues = {};
  }
  return persistedVariantQueues;
}

function saveVariantQueues() {
  try {
    if (persistedVariantQueues) {
      window.localStorage.setItem(VARIANT_QUEUE_STORAGE_KEY, JSON.stringify(persistedVariantQueues));
    }
  } catch (e) {
    // 忽略隱私模式或儲存空間限制
  }
}

// 嚴格無重複輪播佇列：確保每個關鍵字的 3~4 組押韻句型都會輪流出現完一輪才會重新洗牌，且新一輪首句不與上一輪末句重複
function consumeNextVariantIndex(key, maxLen) {
  if (!maxLen || maxLen <= 1) return 0;
  const store = loadVariantQueues();
  let rec = store[key];
  if (!rec || !Array.isArray(rec.queue) || rec.len !== maxLen) {
    rec = { queue: [], last: -1, len: maxLen };
  }
  if (rec.queue.length === 0) {
    const fresh = shuffleArray(Array.from({ length: maxLen }, (_, idx) => idx));
    if (fresh.length > 1 && fresh[0] === rec.last) {
      const swapIdx = 1 + Math.floor(Math.random() * (fresh.length - 1));
      [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
    }
    rec.queue = fresh;
  }
  const next = rec.queue.shift();
  rec.last = next;
  store[key] = rec;
  saveVariantQueues();
  return next;
}

function pickNonRepeatingIndex(maxLen, prevIdx) {
  if (!maxLen || maxLen <= 1) return 0;
  let next = Math.floor(Math.random() * maxLen);
  if (typeof prevIdx === "number" && next === prevIdx) {
    next = (next + 1 + Math.floor(Math.random() * (maxLen - 1))) % maxLen;
  }
  return next;
}

function randomizeSongKeywords(notify = true) {
  // 每個分類（含最新即時時事與股市迷因）至少隨機挑 1~2 個，總共隨機挑 7~11 個不同關鍵字
  const groups = [
    [
      "taiexBlackMon", "tslaSpacexSplit", "nvda10qStorm", "soxRoutSoftWin",
      "warshFedHike", "us23hTrading", "gold3800BtcQuantum", "taiex2027Five0k"
    ],
    [
      "nvda", "tsmc", "tariff", "BBU", "robot", "cpi", "aiAgent",
      "cryptoBtc", "goldRush", "quantum", "droneDefense", "nuclearAI", "evPriceWar", "semiconWar"
    ],
    [
      "squeeze", "daytrade", "margincall", "settlement", "limitlock", "pledge",
      "jail", "levETF", "dcaDip", "chaseTop", "stopHunt", "dividendTrap",
      "oddLot", "afterNight", "convertibleBond", "shortCoverRally"
    ],
    [
      "wick", "ma", "macd", "fibonacci", "orderbook", "vwap", "gap",
      "bollinger", "deadCat", "headShoulders", "graveDoji", "boxBreak",
      "rsiDivergence", "cupHandle", "goldenPocket"
    ],
    [
      "options", "ZeroDTE", "inst", "broker", "fomo", "pcr", "retail",
      "afterhours", "witching", "earningsCall", "nationalFund", "insiderDump",
      "gammaSqueeze", "darkPool", "etfSwap", "taiwanDollar"
    ],
    [
      "wendys", "inverse", "oneLot", "ancestors", "noodles", "appDelete",
      "shipping", "diamond", "buffett", "guru", "marryStock", "toiletTrade",
      "greenScreen", "allInRetry", "parkBench", "scamGroup", "wifeHide", "crystalBall"
    ]
  ];
  const picked = new Set();
  groups.forEach((g) => {
    const shuffled = shuffleArray(g);
    const count = Math.floor(Math.random() * 2) + 1; // 每組抽 1~2 個
    for (let i = 0; i < count; i++) {
      picked.add(shuffled[i]);
    }
  });

  // 再從全池隨機補滿 7~11 個
  const remaining = shuffleArray(ALL_TOPIC_KEYS.filter((k) => !picked.has(k)));
  const targetSize = Math.floor(Math.random() * 5) + 7; // 7 ~ 11 個
  while (picked.size < targetSize && remaining.length > 0) {
    picked.add(remaining.pop());
  }

  currentState.topics = picked;
  currentState.topicOrder = shuffleArray([...picked]);
  currentState.randomSeed = Date.now() + Math.floor(Math.random() * 100000);

  // 僅針對本次實際抽中的關鍵字推進跨首歌無重複輪播佇列，確保每個關鍵字的 3~4 套押韻歌詞輪流登場不重複
  const prevVMap = currentState.variantMap || {};
  const prevMicro = currentState.microVariantMap || {};
  const vMap = { ...prevVMap };
  const microMap = { ...prevMicro };
  picked.forEach((k) => {
    const entry = TRADING_KEYWORD_ENGINE[k];
    const len = entry && Array.isArray(entry.zh) ? entry.zh.length : 3;
    vMap[k] = consumeNextVariantIndex(k, len);
    microMap[k] = pickNonRepeatingIndex(12, prevMicro[k]);
  });
  currentState.variantMap = vMap;
  currentState.microVariantMap = microMap;

  // 隨機抽 2~3 個當次專屬熱門標的寫入歌詞
  currentState.autoRandomStocks = shuffleArray(RANDOM_STOCK_POOL).slice(0, 3);

  // 同步更新頁面上 Chip 的 active 狀態
  document.querySelectorAll(".topic-chips .chip").forEach((chip) => {
    if (currentState.topics.has(chip.dataset.topic)) {
      chip.classList.add("active");
    } else {
      chip.classList.remove("active");
    }
  });

  if (notify) {
    const stockNames = currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、");
    showToast(`🎲 已隨機更換 ${picked.size} 組操作關鍵字與標的 (${stockNames})！`);
  }
}

function bindEvents() {
  // 語言切換
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentState.lang = btn.dataset.lang;
      renderAll();
    });
  });

  // 解析 YouTube URL (每次解析自動隨機換一組新關鍵字進行歌詞創作)
  document.getElementById("btn-analyze-url").addEventListener("click", analyzeYoutubeUrl);

  // 曲風模板切換 (每次切換曲風自動隨機換一組新關鍵字)
  const presetEl = document.getElementById("style-preset");
  presetEl.addEventListener("change", () => {
    currentState.preset = presetEl.value;
    const p = STYLE_PRESETS[currentState.preset];
    currentState.bpm = p.defaultBpm;
    document.getElementById("custom-bpm").value = p.defaultBpm;
    document.getElementById("bpm-val").textContent = p.defaultBpm;
    document.getElementById("ref-bpm-display").textContent = `${p.defaultBpm} BPM`;
    randomizeSongKeywords(false);
    renderAll();
    showToast("🎲 已切換曲風並隨機抽取全新關鍵字組合創作歌詞！");
  });

  const randomBtn = document.getElementById("btn-random-tags");
  if (randomBtn) {
    randomBtn.addEventListener("click", () => {
      randomizeSongKeywords(true);
      renderAll();
    });
  }

  // 話題 Chip 切換 (支援所有分類區塊)
  document.querySelectorAll(".topic-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const topic = chip.dataset.topic;
      if (currentState.topics.has(topic)) {
        if (currentState.topics.size > 1) {
          currentState.topics.delete(topic);
          chip.classList.remove("active");
        }
      } else {
        currentState.topics.add(topic);
        chip.classList.add("active");
        // 手動勾選新關鍵字時，自動配發與上次不同的句型與微調變體，避免生硬重複
        const entry = TRADING_KEYWORD_ENGINE[topic];
        const len = entry && Array.isArray(entry.zh) ? entry.zh.length : 3;
        if (!currentState.variantMap) currentState.variantMap = {};
        if (!currentState.microVariantMap) currentState.microVariantMap = {};
        currentState.variantMap[topic] = consumeNextVariantIndex(topic, len);
        currentState.microVariantMap[topic] = pickNonRepeatingIndex(12, currentState.microVariantMap[topic]);
        if (!currentState.topicOrder) currentState.topicOrder = [];
        if (!currentState.topicOrder.includes(topic)) {
          currentState.topicOrder.push(topic);
        }
      }
      renderAll();
    });
  });

  document.getElementById("btn-select-all-tags").addEventListener("click", () => {
    document.querySelectorAll(".topic-chips .chip").forEach((chip) => {
      currentState.topics.add(chip.dataset.topic);
      chip.classList.add("active");
    });
    renderAll();
    showToast(`🔥 已全選 ${ALL_TOPIC_KEYS.length} 項台美股實戰關鍵字與股市迷因！`);
  });

  const clearBtn = document.getElementById("btn-clear-tags");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const defaults = new Set([
        "taiexBlackMon", "tslaSpacexSplit", "nvda10qStorm", "soxRoutSoftWin", "warshFedHike",
        "nvda", "tsmc", "tariff", "squeeze", "daytrade", "margincall", "wick", "options", "wendys", "inverse"
      ]);
      currentState.topics = new Set(defaults);
      document.querySelectorAll(".topic-chips .chip").forEach((chip) => {
        if (defaults.has(chip.dataset.topic)) {
          chip.classList.add("active");
        } else {
          chip.classList.remove("active");
        }
      });
      currentState.customKeywords = "";
      const kwInput = document.getElementById("custom-keywords");
      if (kwInput) kwInput.value = "";
      renderAll();
      showToast("🔄 已重置為核心實戰預設關鍵字！");
    });
  }

  const customKwInput = document.getElementById("custom-keywords");
  if (customKwInput) {
    customKwInput.addEventListener("input", (e) => {
      currentState.customKeywords = e.target.value.trim();
      renderAll();
    });
  }

  // BPM & 自訂副歌
  const bpmSlider = document.getElementById("custom-bpm");
  bpmSlider.addEventListener("input", () => {
    currentState.bpm = parseInt(bpmSlider.value, 10);
    document.getElementById("bpm-val").textContent = currentState.bpm;
    document.getElementById("ref-bpm-display").textContent = `${currentState.bpm} BPM`;
    renderAll();
  });

  document.getElementById("custom-hook").addEventListener("input", (e) => {
    currentState.customHook = e.target.value.trim();
    renderAll();
  });

  document.getElementById("btn-generate").addEventListener("click", () => {
    randomizeSongKeywords(false);
    renderAll();
    const stockNames = currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、");
    showToast(`🎲 已隨機抽取 ${currentState.topics.size} 組新關鍵字 (${stockNames}) 生成全新歌詞！`);
  });

  // 複製按鈕
  document.querySelectorAll("[data-copy-el]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-copy-el");
      const text = document.getElementById(targetId).innerText;
      copyToClipboard(text, "已複製該欄位內容！");
    });
  });

  document.getElementById("btn-copy-clean-lyrics").addEventListener("click", () => {
    const raw = document.getElementById("out-lyrics").innerText;
    const clean = raw
      .split("\n")
      .filter((line) => !line.trim().startsWith("["))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    copyToClipboard(clean, "📄 已複製無標籤純字幕版歌詞！");
  });

  document.querySelector('[data-copy-target="all-suno"]').addEventListener("click", () => {
    const songData = injectExtraTradingBars(buildSongPackage());
    const activeData = currentState.lang === "en" ? songData.en : songData.zh;
    const bundle = [
      `【Song Title】\n${activeData.title}`,
      `【Style of Music】\n${activeData.sunoStyle}`,
      `【Exclude Styles】\n${activeData.sunoExclude}`,
      `【Custom Lyrics】\n${activeData.lyrics}`
    ].join("\n\n");
    copyToClipboard(bundle, "📋 已複製完整 Suno AI 設定包！");
  });

  document.querySelector('[data-copy-target="all-yt"]').addEventListener("click", () => {
    const songData = injectExtraTradingBars(buildSongPackage());
    const activeData = currentState.lang === "en" ? songData.en : songData.zh;
    const bundle = `【YouTube 建議標題】\n${activeData.ytTitles.join("\n")}\n\n【YouTube 影片描述】\n${activeData.ytDesc}`;
    copyToClipboard(bundle, "📋 已複製 YouTube 標題與完整描述！");
  });

  document.getElementById("btn-export-json").addEventListener("click", exportFullMarkdown);

  // 節奏預覽器
  document.getElementById("btn-play-beat").addEventListener("click", startBeatPreview);
  document.getElementById("btn-stop-beat").addEventListener("click", stopBeatPreview);

  // Suno 免費音檔提取器
  const extractBtn = document.getElementById("btn-extract-suno");
  if (extractBtn) {
    extractBtn.addEventListener("click", extractSunoFreeDownload);
  }
}

const SUNO_REC_STATE = {
  isRecording: false,
  stream: null,
  audioCtx: null,
  sourceNode: null,
  processorNode: null,
  analyserNode: null,
  mediaDestNode: null,
  silentGain: null,
  mediaRecorder: null,
  videoChunks: [],
  videoMime: null,
  videoCanvas: null,
  videoDrawTimer: null,
  leftChunks: [],
  rightChunks: [],
  sampleRate: 48000,
  startEpoch: 0,
  timerId: null,
  currentUuid: "",
  lastBlobUrl: "",
  lastVideoBlobUrl: "",
  hasDetectedAudio: false,
  firstSoundEpoch: 0,
  lastSoundEpoch: 0,
  autoStopOnSilence: true,
  maxDurationSec: 0,
  exportMp4: true,
  mvImages: [],
  mvLyrics: [],
  sunoCoverImg: null,
  sunoCoverUrl: "",
  coverHoldSec: 3,
  previewMode: "cover"
};

function getPrimaryCoverImage() {
  if (SUNO_REC_STATE.mvImages && SUNO_REC_STATE.mvImages.length > 0) {
    return SUNO_REC_STATE.mvImages[0];
  }
  return SUNO_REC_STATE.sunoCoverImg || null;
}

function loadCorsImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = url;
  });
}

async function loadSunoOriginalCover(uuid) {
  SUNO_REC_STATE.sunoCoverImg = null;
  SUNO_REC_STATE.sunoCoverUrl = "";
  const statusEl = document.getElementById("suno-cover-status");
  if (!uuid) {
    if (statusEl) statusEl.textContent = "未偵測到 Suno 歌曲 ID（可手動上傳圖片作為封面，或使用自動主題封面）";
    refreshMvPreviewCanvas();
    return;
  }
  if (statusEl) statusEl.innerHTML = `<span style="color:#38bdf8">⏳ 正在擷取 Suno 原始封面圖（保留作為 YouTube 封面與影片開場）...</span>`;
  const candidates = [
    `https://cdn2.suno.ai/image_large_${uuid}.jpeg`,
    `https://wsrv.nl/?url=cdn2.suno.ai/image_large_${uuid}.jpeg&w=1280&output=jpg`,
    `https://wsrv.nl/?url=cdn2.suno.ai/image_${uuid}.jpeg&w=1280&output=jpg`,
    `https://wsrv.nl/?url=cdn1.suno.ai/image_large_${uuid}.jpeg&w=1280&output=jpg`
  ];
  for (const url of candidates) {
    try {
      const img = await loadCorsImage(url);
      if (SUNO_REC_STATE.currentUuid !== uuid) return;
      SUNO_REC_STATE.sunoCoverImg = img;
      SUNO_REC_STATE.sunoCoverUrl = `https://cdn2.suno.ai/image_large_${uuid}.jpeg`;
      if (statusEl) {
        statusEl.innerHTML = `<span style="color:#34d399;font-weight:700">✅ 已保留 Suno 原始封面圖（開場前 ${SUNO_REC_STATE.coverHoldSec} 秒靜態保留作 YouTube 封面，之後自動轉為動態動畫）</span>`;
      }
      refreshMvPreviewCanvas();
      return;
    } catch (e) {}
  }
  if (statusEl) {
    statusEl.innerHTML = `<span style="color:#fbbf24">⚠️ 無法自動讀取此首 Suno 原始封面（可能為私人歌曲），你可點上方按鈕手動上傳封面圖，或使用系統自動封面。</span>`;
  }
  refreshMvPreviewCanvas();
}

function setMvPreviewMode(mode) {
  SUNO_REC_STATE.previewMode = mode === "anim" ? "anim" : "cover";
  const btnCover = document.getElementById("btn-preview-cover");
  const btnAnim = document.getElementById("btn-preview-anim");
  if (btnCover) {
    btnCover.style.background = SUNO_REC_STATE.previewMode === "cover" ? "#0284c7" : "#1e293b";
    btnCover.style.color = SUNO_REC_STATE.previewMode === "cover" ? "#fff" : "#cbd5e1";
  }
  if (btnAnim) {
    btnAnim.style.background = SUNO_REC_STATE.previewMode === "anim" ? "#7c3aed" : "#1e293b";
    btnAnim.style.color = SUNO_REC_STATE.previewMode === "anim" ? "#fff" : "#cbd5e1";
  }
  refreshMvPreviewCanvas();
}

function updateCoverHoldSec(val) {
  const sec = Math.max(0, Math.min(10, Number(val) || 0));
  SUNO_REC_STATE.coverHoldSec = sec;
  const statusEl = document.getElementById("suno-cover-status");
  if (statusEl && getPrimaryCoverImage()) {
    statusEl.innerHTML = sec > 0
      ? `<span style="color:#34d399;font-weight:700">✅ 已保留原始封面圖（開場前 ${sec} 秒靜態保留作 YouTube 封面，之後平滑轉為動態動畫）</span>`
      : `<span style="color:#38bdf8;font-weight:700">🎬 已設為 0 秒：影片從第 0 秒直接播放動態動畫（仍可按上方按鈕單獨下載原封面 PNG）</span>`;
  }
  refreshMvPreviewCanvas();
}

function extractCleanLyricsForMv() {
  const lyricsEl = document.getElementById("out-lyrics");
  if (!lyricsEl) return [];
  const raw = lyricsEl.innerText || lyricsEl.textContent || "";
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^\[.*\]$/.test(l) && !/^🇹🇼|^🇺🇸/.test(l))
    .map((l) => l.replace(/\[[^\]]+\]/g, "").trim())
    .filter((l) => l.length >= 3);
}

function detectLyricScene(line, titleText) {
  const txt = `${line || ""} ${titleText || ""}`.toLowerCase();
  if (/跌停|崩盤|斷頭|追繳|綠油油|青青草原|泡麵|公園|紙箱|溫蒂|麥當勞|套牢|墓碑|死貓|crash|margin|liquidat|noodle|wendy|bleed|red/.test(txt)) {
    return { id: "crash", label: "🩸 崩盤洗盤警戒", c1: "#071a12", c2: "#1a0a10", accent: "#4ade80", accent2: "#ef4444", icon: "📉" };
  }
  if (/ai|算力|輝達|nvda|晶片|晶圓|台積電|tsmc|cowos|矽光子|機器人|比特幣|bitcoin|btc|agent|silicon|gpu/.test(txt)) {
    return { id: "ai", label: "🤖 AI 算力新紀元", c1: "#081226", c2: "#1b1038", accent: "#38bdf8", accent2: "#a855f7", icon: "⚡" };
  }
  if (/軋空|漲停|破頂|主升段|多頭|鑽石手|噴出|黃金交叉|新高|squeeze|moon|diamond|bull|breakout|rocket/.test(txt)) {
    return { id: "bull", label: "🚀 多頭軋空主升段", c1: "#1f0a12", c2: "#241409", accent: "#f87171", accent2: "#fde047", icon: "🚀" };
  }
  if (/選擇權|夜盤|莊家|關稅|聯準會|美債|外資|四巫日|法說會|options|tariff|fed|powell|bond|futures|wall street/.test(txt)) {
    return { id: "battle", label: "🎯 多空籌碼對決", c1: "#0a1428", c2: "#210e1c", accent: "#60a5fa", accent2: "#fb7185", icon: "🎯" };
  }
  return { id: "stage", label: "🎤 原創音樂現場", c1: "#0b1120", c2: "#1e1b4b", accent: "#34d399", accent2: "#fde047", icon: "🎵" };
}

function handleSunoMvImagesUpload(inputEl) {
  const files = Array.from((inputEl && inputEl.files) || []).slice(0, 12);
  if (!files.length) return;
  SUNO_REC_STATE.mvImages = [];
  let loaded = 0;
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        SUNO_REC_STATE.mvImages.push(img);
        loaded++;
        if (loaded === files.length) {
          updateMvImagePreviewBar();
          refreshMvPreviewCanvas();
          showToast(`🖼️ 已載入 ${SUNO_REC_STATE.mvImages.length} 張圖片，將自動串接成動態轉場 MV！`);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function clearSunoMvImages() {
  SUNO_REC_STATE.mvImages = [];
  const inp = document.getElementById("input-suno-mv-images");
  if (inp) inp.value = "";
  updateMvImagePreviewBar();
  refreshMvPreviewCanvas();
  showToast("🧹 已清除自訂圖片，改用歌詞自動主題動畫 MV！");
}

function updateMvImagePreviewBar() {
  const bar = document.getElementById("suno-mv-thumbs");
  if (!bar) return;
  if (!SUNO_REC_STATE.mvImages.length) {
    bar.innerHTML = `<span style="font-size:0.72rem;color:#94a3b8">未上傳圖片：錄製時將依歌名與歌詞關鍵字自動繪製多場景動態小 MV + 封面</span>`;
    return;
  }
  const thumbsHtml = SUNO_REC_STATE.mvImages
    .map((img, i) => `<img src="${img.src}" alt="MV-${i + 1}" style="width:52px;height:30px;object-fit:cover;border-radius:4px;border:1px solid #38bdf8" />`)
    .join("");
  bar.innerHTML = `
    <span style="font-size:0.72rem;color:#34d399;font-weight:700">✅ 已載入 ${SUNO_REC_STATE.mvImages.length} 張串接圖（每 10 秒平滑縮放轉場）：</span>
    <div style="display:inline-flex;gap:4px;align-items:center">${thumbsHtml}</div>
    <button type="button" onclick="clearSunoMvImages()" style="padding:2px 8px;font-size:0.7rem;border-radius:4px;border:1px solid #475569;background:#1e293b;color:#f87171;cursor:pointer">✕ 清除圖片</button>
  `;
}

function refreshMvPreviewCanvas() {
  const preview = document.getElementById("suno-mv-preview-canvas");
  if (!preview) return;
  const titleText = (document.getElementById("out-song-title")?.textContent || "AI Stock Market Rap").trim();
  const presetObj = STYLE_PRESETS[currentState.preset];
  const subText = `${presetObj ? presetObj.nameZh : "AI Music"}  •  ${currentState.bpm} BPM  •  台美股饒舌`;
  const lyrics = extractCleanLyricsForMv();
  const mode = SUNO_REC_STATE.previewMode || "cover";
  const previewTime = mode === "cover" ? 0 : Math.max(8, (SUNO_REC_STATE.coverHoldSec || 3) + 5);
  drawYouTubeVisualizerFrame(preview, null, null, titleText, subText, previewTime, lyrics, 240, mode);
}

function downloadYouTubeCoverPng() {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 720;
  const titleText = (document.getElementById("out-song-title")?.textContent || "AI Stock Market Rap").trim();
  const presetObj = STYLE_PRESETS[currentState.preset];
  const subText = `${presetObj ? presetObj.nameZh : "AI Music"}  •  ${currentState.bpm} BPM  •  台美股饒舌`;
  const lyrics = extractCleanLyricsForMv();
  drawYouTubeVisualizerFrame(c, null, null, titleText, subText, 0, lyrics, 240, "cover");
  c.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().replace(/[:.T-]/g, "").slice(0, 14);
    a.download = `youtube-cover-${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    showToast("🖼️ 已下載 1280×720 原始封面 YouTube 縮圖 (.PNG)！");
  }, "image/png");
}

function pickYouTubeVideoMime() {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4;codecs=avc1,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" }
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.mime)) return c;
    } catch (e) {}
  }
  return null;
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
  const str = String(text || "").trim();
  if (!str) return [""];
  const lines = [];
  let current = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      if (lines.length >= maxLines) {
        let last = lines[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
          last = last.slice(0, -1);
        }
        lines[maxLines - 1] = last + "…";
        return lines;
      }
      current = ch === " " ? "" : ch;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function truncateCanvasText(ctx, text, maxWidth) {
  let str = String(text || "").trim();
  if (ctx.measureText(str).width <= maxWidth) return str;
  while (str.length > 1 && ctx.measureText(str + "…").width > maxWidth) {
    str = str.slice(0, -1);
  }
  return str + "…";
}

function drawImageCoverKenBurns(ctx, img, W, H, progress, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const scale = 1.04 + progress * 0.1;
  const imgRatio = img.width / Math.max(1, img.height);
  const canvasRatio = W / H;
  let drawW, drawH;
  if (imgRatio > canvasRatio) {
    drawH = H * scale;
    drawW = drawH * imgRatio;
  } else {
    drawW = W * scale;
    drawH = drawW / imgRatio;
  }
  const panX = (progress - 0.5) * 40;
  const panY = (0.5 - progress) * 20;
  ctx.drawImage(img, (W - drawW) / 2 + panX, (H - drawH) / 2 + panY, drawW, drawH);
  ctx.restore();
}

function drawOriginalCoverStage(ctx, coverImg, W, H, titleText, subText, scene, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;

  if (coverImg) {
    const imgRatio = coverImg.width / Math.max(1, coverImg.height);
    const canvasRatio = W / H;
    if (imgRatio >= 1.45) {
      // 橫向原圖：直接滿版無損保留作為 YouTube 封面圖
      drawImageCoverKenBurns(ctx, coverImg, W, H, 0, 1);
    } else {
      // 方形或直式原圖（如 Suno 原生封面）：柔焦放大背景延伸 + 中央完整保留原始封面圖不裁切
      ctx.save();
      ctx.filter = "blur(18px) brightness(0.45)";
      drawImageCoverKenBurns(ctx, coverImg, W, H, 0, 1);
      ctx.restore();

      const ov = ctx.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, W * 0.65);
      ov.addColorStop(0, "rgba(15,23,42,0.12)");
      ov.addColorStop(1, "rgba(5,8,18,0.72)");
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, W, H);

      const maxH = H - 72;
      const maxW = W - 120;
      let drawH = maxH;
      let drawW = drawH * imgRatio;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / imgRatio;
      }
      const x = Math.round((W - drawW) / 2);
      const y = Math.round((H - drawH) / 2);

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 36;
      ctx.drawImage(coverImg, x, y, drawW, drawH);
      ctx.restore();

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, drawW, drawH);
    }
  } else {
    // 若無原封面圖，繪製乾淨高質感靜態 YouTube 封面（不含頻譜雜訊）
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, scene.c1);
    bg.addColorStop(1, scene.c2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, 520);
    glow.addColorStop(0, scene.accent + "44");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.font = "112px 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(scene.icon, W / 2, H * 0.34);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 54px 'Microsoft JhengHei', 'Segoe UI', sans-serif";
    const lines = wrapCanvasText(ctx, titleText || "AI Stock Market Rap", W - 180, 2);
    ctx.fillText(lines[0] || "", W / 2, H * 0.56);
    if (lines[1]) ctx.fillText(lines[1], W / 2, H * 0.66);

    ctx.fillStyle = scene.accent;
    ctx.font = "bold 24px 'Microsoft JhengHei', 'Segoe UI', sans-serif";
    ctx.fillText(truncateCanvasText(ctx, subText, W - 200), W / 2, H * 0.78);
  }

  ctx.restore();
}

function drawYouTubeVisualizerFrame(canvas, analyser, freqData, titleText, subText, elapsedSec, lyricsArr = [], totalDurSec = 240, forceMode = null) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const t = elapsedSec;

  // 取得目前對應歌詞行與下一行
  const lines = Array.isArray(lyricsArr) && lyricsArr.length ? lyricsArr : [];
  let curLine = "";
  let nextLine = "";
  if (lines.length) {
    const dur = Math.max(60, totalDurSec || 240);
    const idx = Math.min(lines.length - 1, Math.floor((t / dur) * lines.length));
    curLine = lines[idx] || "";
    nextLine = lines[idx + 1] || "";
  }
  const scene = detectLyricScene(curLine, titleText);
  const primaryCover = getPrimaryCoverImage();
  const holdSec = Math.max(0, Number(SUNO_REC_STATE.coverHoldSec ?? 3));
  const fadeSec = 1.0;

  // 強制預覽／下載 YouTube 靜態原封面圖
  if (forceMode === "cover") {
    drawOriginalCoverStage(ctx, primaryCover, W, H, titleText, subText, scene, 1);
    return;
  }

  // 錄製開場前 holdSec 秒：完整靜態保留原封面圖作為 YouTube 影片封面，之後平滑轉為動畫
  if (forceMode !== "anim" && holdSec > 0 && t < holdSec) {
    drawOriginalCoverStage(ctx, primaryCover, W, H, titleText, subText, scene, 1);
    return;
  }

  // 1. 背景層：若有上傳圖片，進行平滑 Ken Burns 串接轉場；否則若有 Suno 原封面則以微動背景搭配歌詞動態特效，或繪製歌詞主題動態背景
  const imgs = SUNO_REC_STATE.mvImages || [];
  const animT = Math.max(0, t - (forceMode === "anim" ? 0 : holdSec));
  if (imgs.length > 0) {
    const slideSec = 10;
    const rawIdx = Math.floor(animT / slideSec);
    const curImg = imgs[rawIdx % imgs.length];
    const nextImg = imgs[(rawIdx + 1) % imgs.length];
    const localP = (animT % slideSec) / slideSec;
    drawImageCoverKenBurns(ctx, curImg, W, H, localP, 1);
    if (imgs.length > 1 && localP > 0.85) {
      const fade = (localP - 0.85) / 0.15;
      drawImageCoverKenBurns(ctx, nextImg, W, H, 0, fade);
    }
    // 電影感暗角遮罩，確保字幕與封面字清晰
    const ov = ctx.createLinearGradient(0, 0, 0, H);
    ov.addColorStop(0, "rgba(7,11,22,0.72)");
    ov.addColorStop(0.45, "rgba(7,11,22,0.38)");
    ov.addColorStop(1, "rgba(7,11,22,0.88)");
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, W, H);
  } else {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, scene.c1);
    bg.addColorStop(1, scene.c2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 若有 Suno 原封面，作為柔和動態 Ken Burns 氛圍底圖疊加
    if (primaryCover) {
      const loopP = (animT % 14) / 14;
      drawImageCoverKenBurns(ctx, primaryCover, W, H, loopP, 0.24);
    }

    // 細微網格
    ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // 依歌詞場景繪製動態視覺元素（K線 / 算力節點 / 雷達光暈）
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.42, 460);
    glow.addColorStop(0, scene.accent + "33");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 動態背景 K 線蠟燭圖
    const candleCount = 22;
    for (let i = 0; i < candleCount; i++) {
      const cx = 60 + i * 56;
      const wave = Math.sin(i * 0.55 + t * 0.8) * 65 + Math.cos(i * 0.3 - t * 0.4) * 35;
      const trend = scene.id === "bull" ? -i * 6 : (scene.id === "crash" ? i * 5.5 : 0);
      const cy = 360 + wave + trend;
      const ch = 26 + ((i * 19) % 48);
      const isUp = scene.id === "crash" ? (i % 4 === 0) : (i % 3 !== 0);
      ctx.strokeStyle = isUp ? "rgba(248,113,113,0.32)" : "rgba(74,222,128,0.32)";
      ctx.fillStyle = isUp ? "rgba(239,68,68,0.22)" : "rgba(34,197,94,0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ch * 0.9);
      ctx.lineTo(cx, cy + ch * 0.9);
      ctx.stroke();
      ctx.fillRect(cx - 10, cy - ch / 2, 20, ch);
    }
  }

  // 2. 左側自動生成專輯封面卡片 (Cover Art)
  const cardX = 72, cardY = 64, cardS = 220;
  ctx.save();
  ctx.shadowColor = scene.accent;
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(cardX, cardY, cardS, cardS);
  ctx.restore();
  if (primaryCover) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX, cardY, cardS, cardS);
    ctx.clip();
    const imgRatio = primaryCover.width / Math.max(1, primaryCover.height);
    let dw = cardS, dh = cardS;
    if (imgRatio > 1) { dh = cardS; dw = cardS * imgRatio; }
    else { dw = cardS; dh = cardS / imgRatio; }
    ctx.drawImage(primaryCover, cardX + (cardS - dw) / 2, cardY + (cardS - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    const cg = ctx.createLinearGradient(cardX, cardY, cardX + cardS, cardY + cardS);
    cg.addColorStop(0, scene.accent);
    cg.addColorStop(1, scene.accent2);
    ctx.fillStyle = cg;
    ctx.fillRect(cardX, cardY, cardS, cardS);
    ctx.fillStyle = "rgba(9,13,26,0.58)";
    ctx.fillRect(cardX + 12, cardY + 12, cardS - 24, cardS - 24);
    ctx.font = "76px 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(scene.icon, cardX + cardS / 2, cardY + cardS / 2 - 14);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px 'Microsoft JhengHei', sans-serif";
    ctx.fillText(scene.label.replace(/^[^\s]+\s/, ""), cardX + cardS / 2, cardY + cardS - 34);
  }
  ctx.strokeStyle = scene.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX, cardY, cardS, cardS);

  // 3. 右上方歌名、場景標籤與曲風資訊（動態計算框線寬度與精準換行，絕不超出邊界）
  const infoX = cardX + cardS + 38;
  const maxTitleW = W - infoX - 64;
  const badgeText = `SONG MAKER PRO • ${scene.label}`;
  ctx.font = "bold 16px 'Microsoft JhengHei', sans-serif";
  const badgeW = Math.min(maxTitleW, Math.ceil(ctx.measureText(badgeText).width) + 28);
  ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
  ctx.fillRect(infoX, cardY, badgeW, 34);
  ctx.strokeStyle = scene.accent;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(infoX, cardY, badgeW, 34);
  ctx.fillStyle = scene.accent;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(truncateCanvasText(ctx, badgeText, badgeW - 20), infoX + 14, cardY + 17);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 40px 'Microsoft JhengHei', 'Segoe UI', sans-serif";
  const titleLines = wrapCanvasText(ctx, titleText || "AI Stock Market Rap", maxTitleW, 2);
  ctx.fillText(titleLines[0] || "", infoX, cardY + 84);
  if (titleLines[1]) ctx.fillText(titleLines[1], infoX, cardY + 136);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "20px 'Microsoft JhengHei', 'Segoe UI', sans-serif";
  ctx.fillText(truncateCanvasText(ctx, subText, maxTitleW), infoX, cardY + (titleLines[1] ? 188 : 146));

  // 4. 中央至下方 48 柱大型即時音訊頻譜視覺化（不顯示無法精準對拍的歌詞字幕，畫面更俐落專業）
  if (analyser && freqData) {
    analyser.getByteFrequencyData(freqData);
  }
  const barCount = 48;
  const specW = W - 144;
  const startX = 72;
  const baseY = 636;
  const maxBarH = 265;
  const gap = 6;
  const barW = (specW - gap * (barCount - 1)) / barCount;

  for (let i = 0; i < barCount; i++) {
    const idx = Math.floor((i / barCount) * (freqData ? freqData.length * 0.65 : 1));
    const val = freqData ? freqData[idx] / 255 : (0.2 + Math.abs(Math.sin(i * 0.4 + t * 2)) * 0.45);
    const h = Math.max(10, Math.round(val * maxBarH));
    const x = startX + i * (barW + gap);
    const y = baseY - h;
    const grad = ctx.createLinearGradient(0, y, 0, baseY);
    grad.addColorStop(0, scene.accent2);
    grad.addColorStop(1, scene.accent);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, barW, h);
  }

  // 5. 底部進度條與時間
  const mm = String(Math.floor(t / 60)).padStart(2, "0");
  const ss = String(Math.floor(t % 60)).padStart(2, "0");
  const pct = Math.min(1, t / Math.max(60, totalDurSec || 240));
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(72, 676, W - 232, 8);
  ctx.fillStyle = scene.accent;
  ctx.fillRect(72, 676, Math.round((W - 232) * pct), 8);
  ctx.textAlign = "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 18px Consolas, monospace";
  ctx.fillText(`HD 720P  ${mm}:${ss}`, W - 72, 682);

  // 6. 封面轉動畫的 1 秒平滑淡出過渡（保留原封面圖 N 秒後絲滑變成動態動畫）
  if (forceMode !== "anim" && holdSec > 0 && t >= holdSec && t < holdSec + fadeSec) {
    const coverAlpha = Math.max(0, 1 - (t - holdSec) / fadeSec);
    drawOriginalCoverStage(ctx, primaryCover, W, H, titleText, subText, scene, coverAlpha);
  }
}

async function extractSunoFreeDownload() {
  const inputEl = document.getElementById("suno-share-url");
  const resultEl = document.getElementById("suno-extract-result");
  if (!inputEl || !resultEl) return;

  const raw = inputEl.value.trim();
  resultEl.style.display = "block";
  const uuidRegex = /([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;
  let match = raw.match(uuidRegex);

  // 若貼上短網址 suno.com/s/xxx，嘗試展開 36 碼 UUID
  if (!match && /suno\.com\/s\/([a-zA-Z0-9_-]+)/.test(raw)) {
    resultEl.innerHTML = `<span style="color:#38bdf8">⏳ 偵測到 Suno 短網址，正在解析歌曲 ID...</span>`;
    try {
      const resp = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(raw)}`);
      if (resp.ok) {
        const data = await resp.json();
        const htmlStr = (data && data.contents) || "";
        const statusUrl = (data && data.status && data.status.url) || "";
        match = statusUrl.match(uuidRegex) || htmlStr.match(uuidRegex);
      }
    } catch (e) {}
  }

  const uuid = match ? match[1].toLowerCase() : "";
  SUNO_REC_STATE.currentUuid = uuid;
  const embedUrl = uuid ? `https://suno.com/embed/${uuid}` : "";
  const songPageUrl = uuid ? `https://suno.com/song/${uuid}` : (raw && /^https?:\/\//i.test(raw) ? raw : "https://suno.com");

  resultEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:10px">
      ${uuid ? `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <span style="color:#34d399;font-weight:700">🎧 已載入 Suno 官方播放器（歌曲 ID：<code>${uuid}</code>）</span>
          <a href="${songPageUrl}" target="_blank" rel="noopener" class="btn-secondary-sm" style="text-decoration:none;padding:4px 10px;font-size:0.76rem">🔗 在新分頁開啟 Suno 原頁面</a>
        </div>
        <iframe
          src="${embedUrl}"
          width="100%"
          height="152"
          frameborder="0"
          allow="autoplay; encrypted-media"
          style="border-radius:10px;border:1px solid #1e293b;background:#0f172a"
        ></iframe>
      ` : `
        <div style="color:#fbbf24;font-size:0.82rem;line-height:1.5">
          ℹ️ 未輸入完整 Suno 36 碼歌曲網址（或為短網址）—— 你仍可直接按下方按鈕，選擇「已開啟 Suno 的瀏覽器分頁」進行無損內錄！
          ${raw && /^https?:\/\//i.test(raw) ? `<a href="${songPageUrl}" target="_blank" rel="noopener" style="color:#38bdf8;margin-left:6px">🔗 先在新分頁開啟此連結</a>` : ""}
        </div>
      `}

      <div style="padding:10px 12px;background:#0f172a;border:1px solid rgba(16,185,129,0.4);border-radius:8px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;font-size:0.78rem;color:#cbd5e1">
          <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;color:#38bdf8;font-weight:700">
            <input type="checkbox" id="chk-suno-export-mp4" checked />
            <span>🎬 直接下載 YouTube 專用 .MP4 影片（含 720p 動態頻譜封面，可直接上傳 YouTube）</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
            <input type="checkbox" id="chk-suno-silent-bg" checked />
            <span>🔇 背景靜音錄製（不放出聲音，可切去別的分頁看影片）</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
            <input type="checkbox" id="chk-suno-auto-stop" checked />
            <span>⏱️ 結尾靜音 2.5 秒自動停</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;color:#fde047;font-weight:700">
            <span>🎯 防循環歌長上限 (分:秒)：</span>
            <input type="text" id="input-suno-duration" value="" placeholder="例如 4:57" style="width:76px;padding:3px 6px;border-radius:5px;border:1px solid #475569;background:#1e293b;color:#fde047;font-family:Consolas,monospace;font-size:0.8rem;text-align:center" />
            <span style="font-weight:400;color:#94a3b8;font-size:0.72rem">（看上方播放器右側總長度填入，防 Suno 自動重播）</span>
          </label>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;background:rgba(30,41,59,0.55);border-radius:6px;border:1px dashed #334155">
          <label class="btn-secondary-sm" style="cursor:pointer;padding:5px 10px;font-size:0.76rem;color:#38bdf8;border-color:#38bdf8">
            🖼️ 上傳 1~12 張圖片串接小 MV（選填）
            <input type="file" id="input-suno-mv-images" accept="image/*" multiple style="display:none" onchange="handleSunoMvImagesUpload(this)" />
          </label>
          <button type="button" onclick="downloadYouTubeCoverPng()" class="btn-secondary-sm" style="cursor:pointer;padding:5px 10px;font-size:0.76rem;color:#fde047;border-color:#fde047">🎨 下載原封面 YouTube 縮圖 (.PNG)</button>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.76rem;color:#34d399;font-weight:700">
            <span>🎞️ 開場保留原封面：</span>
            <select id="sel-suno-cover-hold" onchange="updateCoverHoldSec(this.value)" style="padding:3px 6px;border-radius:5px;border:1px solid #34d399;background:#0f172a;color:#34d399;font-size:0.76rem;cursor:pointer">
              <option value="0" ${SUNO_REC_STATE.coverHoldSec === 0 ? "selected" : ""}>0 秒（直接播動畫）</option>
              <option value="2" ${SUNO_REC_STATE.coverHoldSec === 2 ? "selected" : ""}>2 秒後變動畫</option>
              <option value="3" ${SUNO_REC_STATE.coverHoldSec === 3 ? "selected" : ""}>3 秒後變動畫（推薦）</option>
              <option value="5" ${SUNO_REC_STATE.coverHoldSec === 5 ? "selected" : ""}>5 秒後變動畫</option>
            </select>
          </label>
          <div id="suno-cover-status" style="font-size:0.74rem;color:#94a3b8;width:100%">
            正在準備封面圖（開場靜態保留作 YouTube 封面，之後平滑轉為動態動畫）...
          </div>
          <div id="suno-mv-thumbs" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%">
            <span style="font-size:0.72rem;color:#94a3b8">未上傳圖片：將優先保留 Suno 原始封面圖，之後依歌名與歌詞自動切換動態小 MV 動畫</span>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <button type="button" id="btn-preview-cover" onclick="setMvPreviewMode('cover')" style="padding:4px 10px;font-size:0.74rem;border-radius:5px;border:1px solid #38bdf8;background:#0284c7;color:#fff;cursor:pointer;font-weight:700">🖼️ 預覽 YouTube 封面圖（開場）</button>
            <button type="button" id="btn-preview-anim" onclick="setMvPreviewMode('anim')" style="padding:4px 10px;font-size:0.74rem;border-radius:5px;border:1px solid #64748b;background:#1e293b;color:#cbd5e1;cursor:pointer;font-weight:700">🎬 預覽後續動態動畫</button>
            <span style="font-size:0.72rem;color:#94a3b8">下載前可先預覽封面圖與動畫，錄製時前 ${SUNO_REC_STATE.coverHoldSec} 秒為原封面、之後自動淡入動畫</span>
          </div>
          <canvas id="suno-mv-preview-canvas" width="1280" height="720" style="width:100%;max-width:480px;aspect-ratio:16/9;border-radius:8px;border:1px solid #334155;background:#090d1a"></canvas>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          <button type="button" id="btn-suno-rec-start" onclick="startSunoTabRecorder()" class="btn-accent" style="padding:8px 14px;border-radius:6px;font-size:0.84rem;background:#ef4444;color:#fff;font-weight:700;border:none;cursor:pointer">🔴 開始背景靜音錄製 (.MP4 小MV / .WAV)</button>
          <button type="button" id="btn-suno-rec-stop" onclick="stopSunoTabRecorder()" disabled class="btn-secondary-sm" style="padding:8px 14px;border-radius:6px;font-size:0.84rem;cursor:pointer;color:#fde047;border-color:#fde047;opacity:0.5">⏹ 停止並下載 YouTube .MP4</button>
          <span id="suno-rec-timer" style="font-family:Consolas,monospace;font-size:0.86rem;color:#94a3b8;font-weight:700">00:00</span>
        </div>

        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:0.74rem;color:#94a3b8;white-space:nowrap">即時音訊電平：</span>
          <div style="flex:1;height:8px;background:#1e293b;border-radius:99px;overflow:hidden">
            <div id="suno-rec-meter" style="width:0%;height:100%;background:linear-gradient(90deg,#10b981,#fde047,#ef4444);transition:width 0.08s"></div>
          </div>
          <span id="suno-rec-status" style="font-size:0.74rem;color:#cbd5e1">待命（按紅色按鈕後請勾選「分享分頁音訊」）</span>
        </div>

        <div id="suno-rec-output" style="display:none;padding-top:8px;border-top:1px dashed #334155"></div>
      </div>
    </div>
  `;
  SUNO_REC_STATE.previewMode = "cover";
  showToast(uuid ? "🎧 Suno 播放器已載入，正在擷取原始封面圖..." : "🎙️ 已開啟分頁無損內錄工具！");
  setTimeout(() => {
    refreshMvPreviewCanvas();
    loadSunoOriginalCover(uuid);
  }, 30);
}

async function startSunoTabRecorder() {
  if (SUNO_REC_STATE.isRecording) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    showToast("❌ 此瀏覽器不支援分頁音訊擷取，請使用桌面版 Chrome 或 Edge！");
    return;
  }

  const startBtn = document.getElementById("btn-suno-rec-start");
  const stopBtn = document.getElementById("btn-suno-rec-stop");
  const statusEl = document.getElementById("suno-rec-status");
  const timerEl = document.getElementById("suno-rec-timer");
  const outputEl = document.getElementById("suno-rec-output");

  const exportMp4 = document.getElementById("chk-suno-export-mp4")?.checked ?? true;
  const silentBg = document.getElementById("chk-suno-silent-bg")?.checked ?? true;
  const autoStop = document.getElementById("chk-suno-auto-stop")?.checked ?? true;
  const durRaw = (document.getElementById("input-suno-duration")?.value || "").trim();
  let maxDurSec = 0;
  if (durRaw) {
    const mmss = durRaw.match(/^(\d{1,2})\s*[:：]\s*(\d{1,2})$/);
    if (mmss) maxDurSec = Number(mmss[1]) * 60 + Number(mmss[2]);
    else if (/^\d+$/.test(durRaw)) maxDurSec = Number(durRaw);
  }
  SUNO_REC_STATE.exportMp4 = exportMp4;
  SUNO_REC_STATE.autoStopOnSilence = autoStop;
  SUNO_REC_STATE.maxDurationSec = maxDurSec;
  SUNO_REC_STATE.hasDetectedAudio = false;
  SUNO_REC_STATE.firstSoundEpoch = 0;
  SUNO_REC_STATE.lastSoundEpoch = 0;

  try {
    if (statusEl) statusEl.textContent = "⏳ 請在瀏覽器視窗選擇「分頁」(勿選整個畫面)，並勾選「分享分頁音訊」...";
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        suppressLocalAudioPlayback: silentBg
      },
      preferCurrentTab: Boolean(SUNO_REC_STATE.currentUuid),
      selfBrowserSurface: "include",
      surfaceSwitching: "exclude"
    });

    const audioTracks = stream.getAudioTracks();
    if (!audioTracks || audioTracks.length === 0) {
      stream.getTracks().forEach((t) => t.stop());
      if (statusEl) {
        statusEl.innerHTML = `<span style="color:#f87171">⚠️ 未偵測到音訊！請重新點擊並務必勾選「一併分享分頁音訊 (Share tab audio)」</span>`;
      }
      showToast("⚠️ 忘記勾選「分享分頁音訊」了，請再試一次！");
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") await audioCtx.resume();

    const sourceNode = audioCtx.createMediaStreamSource(stream);
    const processorNode = audioCtx.createScriptProcessor(4096, 2, 2);
    const analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 256;
    const mediaDestNode = audioCtx.createMediaStreamDestination();
    const silentGain = audioCtx.createGain();
    silentGain.gain.value = 0;

    SUNO_REC_STATE.leftChunks = [];
    SUNO_REC_STATE.rightChunks = [];
    SUNO_REC_STATE.videoChunks = [];
    SUNO_REC_STATE.sampleRate = audioCtx.sampleRate || 48000;
    SUNO_REC_STATE.stream = stream;
    SUNO_REC_STATE.audioCtx = audioCtx;
    SUNO_REC_STATE.sourceNode = sourceNode;
    SUNO_REC_STATE.processorNode = processorNode;
    SUNO_REC_STATE.analyserNode = analyserNode;
    SUNO_REC_STATE.mediaDestNode = mediaDestNode;
    SUNO_REC_STATE.silentGain = silentGain;
    SUNO_REC_STATE.isRecording = true;
    SUNO_REC_STATE.startEpoch = Date.now();

    sourceNode.connect(analyserNode);
    sourceNode.connect(mediaDestNode);

    // 同步錄製 1280×720 HD YouTube 專用 MP4 (含視訊軌 + AAC 音軌，可直接上傳 YouTube)
    const mimePick = exportMp4 ? pickYouTubeVideoMime() : null;
    SUNO_REC_STATE.videoMime = mimePick;
    SUNO_REC_STATE.mediaRecorder = null;
    clearInterval(SUNO_REC_STATE.videoDrawTimer);
    if (mimePick) {
      const vCanvas = document.getElementById("suno-mv-preview-canvas") || document.createElement("canvas");
      vCanvas.width = 1280;
      vCanvas.height = 720;
      SUNO_REC_STATE.videoCanvas = vCanvas;
      const freqData = new Uint8Array(analyserNode.frequencyBinCount);
      const titleText = (document.getElementById("out-song-title")?.textContent || "AI Stock Market Rap").trim();
      const presetObj = STYLE_PRESETS[currentState.preset];
      const subText = `${presetObj ? presetObj.nameZh : "AI Music"}  •  ${currentState.bpm} BPM  •  台美股饒舌`;
      SUNO_REC_STATE.mvLyrics = extractCleanLyricsForMv();
      const totalDurEst = maxDurSec > 0 ? maxDurSec : 240;

      drawYouTubeVisualizerFrame(vCanvas, analyserNode, freqData, titleText, subText, 0, SUNO_REC_STATE.mvLyrics, totalDurEst);
      SUNO_REC_STATE.videoDrawTimer = setInterval(() => {
        if (!SUNO_REC_STATE.isRecording) return;
        const baseEpoch = SUNO_REC_STATE.firstSoundEpoch || SUNO_REC_STATE.startEpoch;
        const sec = Math.max(0, (Date.now() - baseEpoch) / 1000);
        drawYouTubeVisualizerFrame(vCanvas, analyserNode, freqData, titleText, subText, sec, SUNO_REC_STATE.mvLyrics, totalDurEst);
      }, 100);

      const canvasStream = vCanvas.captureStream(15);
      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...mediaDestNode.stream.getAudioTracks()
      ]);
      const mr = new MediaRecorder(combinedStream, {
        mimeType: mimePick.mime,
        videoBitsPerSecond: 1500000,
        audioBitsPerSecond: 192000
      });
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) SUNO_REC_STATE.videoChunks.push(e.data);
      };
      mr.start(1000);
      SUNO_REC_STATE.mediaRecorder = mr;
    }

    processorNode.onaudioprocess = (ev) => {
      if (!SUNO_REC_STATE.isRecording) return;
      const inL = ev.inputBuffer.getChannelData(0);
      const inR = ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : inL;
      SUNO_REC_STATE.leftChunks.push(new Float32Array(inL));
      SUNO_REC_STATE.rightChunks.push(new Float32Array(inR));

      // 即時計算 RMS 電平顯示在進度條上
      let sumSq = 0;
      for (let i = 0; i < inL.length; i += 8) {
        sumSq += inL[i] * inL[i];
      }
      const rms = Math.sqrt(sumSq / (inL.length / 8));
      const pct = Math.min(100, Math.round(rms * 280));
      const meterEl = document.getElementById("suno-rec-meter");
      if (meterEl) meterEl.style.width = `${pct}%`;

      // 偵測音訊開始、歌長上限自動停（防 Suno 循環重播）與結尾靜音 2.5 秒自動停
      const nowMs = Date.now();
      if (rms > 0.002) {
        if (!SUNO_REC_STATE.hasDetectedAudio) {
          SUNO_REC_STATE.hasDetectedAudio = true;
          SUNO_REC_STATE.firstSoundEpoch = nowMs;
        }
        SUNO_REC_STATE.lastSoundEpoch = nowMs;
      }
      if (
        SUNO_REC_STATE.maxDurationSec > 0 &&
        SUNO_REC_STATE.hasDetectedAudio &&
        (nowMs - SUNO_REC_STATE.firstSoundEpoch) >= (SUNO_REC_STATE.maxDurationSec + 1.5) * 1000
      ) {
        stopSunoTabRecorder();
        return;
      }
      if (
        SUNO_REC_STATE.autoStopOnSilence &&
        SUNO_REC_STATE.hasDetectedAudio &&
        SUNO_REC_STATE.lastSoundEpoch > 0 &&
        (nowMs - SUNO_REC_STATE.lastSoundEpoch) >= 2500
      ) {
        stopSunoTabRecorder();
      }
    };

    sourceNode.connect(processorNode);
    processorNode.connect(silentGain);
    silentGain.connect(audioCtx.destination);

    // 若使用者直接點擊瀏覽器頂部「停止共用」按鈕，自動完成封裝並下載
    audioTracks[0].onended = () => {
      if (SUNO_REC_STATE.isRecording) stopSunoTabRecorder();
    };
    const videoTracks = stream.getVideoTracks();
    if (videoTracks && videoTracks[0]) {
      videoTracks[0].onended = () => {
        if (SUNO_REC_STATE.isRecording) stopSunoTabRecorder();
      };
    }

    if (startBtn) {
      startBtn.disabled = true;
      startBtn.style.opacity = "0.5";
    }
    if (stopBtn) {
      stopBtn.disabled = false;
      stopBtn.style.opacity = "1";
    }
    if (outputEl) outputEl.style.display = "none";
    if (statusEl) {
      const modeTag = silentBg ? "🔇 背景靜音錄製中（喇叭不會出聲）" : "🔴 錄音中";
      const limitTag = maxDurSec > 0 ? `・達 ${durRaw} 自動停止` : (autoStop ? "・靜音 2.5 秒自動停" : "");
      statusEl.innerHTML = `<span style="color:#34d399;font-weight:700">${modeTag} (${SUNO_REC_STATE.sampleRate} Hz 無損 PCM${limitTag}) — 按下 Suno 播放鍵即可切走視窗！</span>`;
    }

    clearInterval(SUNO_REC_STATE.timerId);
    SUNO_REC_STATE.timerId = setInterval(() => {
      const sec = Math.floor((Date.now() - SUNO_REC_STATE.startEpoch) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      if (timerEl) {
        timerEl.textContent = `${mm}:${ss}`;
        timerEl.style.color = "#f87171";
      }
    }, 300);

    showToast("🔴 開始錄製！請在播放器按下播放，播完後按「停止並下載 .WAV」");
  } catch (err) {
    if (statusEl) statusEl.textContent = `已取消錄製 (${err.message || "使用者取消"})`;
  }
}

function stopSunoTabRecorder() {
  if (!SUNO_REC_STATE.isRecording) return;
  SUNO_REC_STATE.isRecording = false;
  clearInterval(SUNO_REC_STATE.timerId);
  clearInterval(SUNO_REC_STATE.videoDrawTimer);

  const mr = SUNO_REC_STATE.mediaRecorder;
  const mimePick = SUNO_REC_STATE.videoMime;
  const hasActiveMr = mr && mr.state !== "inactive";

  const finalizeExport = () => {
    try { if (SUNO_REC_STATE.processorNode) SUNO_REC_STATE.processorNode.disconnect(); } catch (e) {}
    try { if (SUNO_REC_STATE.analyserNode) SUNO_REC_STATE.analyserNode.disconnect(); } catch (e) {}
    try { if (SUNO_REC_STATE.sourceNode) SUNO_REC_STATE.sourceNode.disconnect(); } catch (e) {}
    try { if (SUNO_REC_STATE.silentGain) SUNO_REC_STATE.silentGain.disconnect(); } catch (e) {}
    try { if (SUNO_REC_STATE.stream) SUNO_REC_STATE.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    try { if (SUNO_REC_STATE.audioCtx && SUNO_REC_STATE.audioCtx.close) SUNO_REC_STATE.audioCtx.close(); } catch (e) {}

    const startBtn = document.getElementById("btn-suno-rec-start");
    const stopBtn = document.getElementById("btn-suno-rec-stop");
    const statusEl = document.getElementById("suno-rec-status");
    const timerEl = document.getElementById("suno-rec-timer");
    const meterEl = document.getElementById("suno-rec-meter");
    const outputEl = document.getElementById("suno-rec-output");

    if (startBtn) { startBtn.disabled = false; startBtn.style.opacity = "1"; }
    if (stopBtn) { stopBtn.disabled = true; stopBtn.style.opacity = "0.5"; }
    if (timerEl) timerEl.style.color = "#94a3b8";
    if (meterEl) meterEl.style.width = "0%";

    const left = mergeFloat32Chunks(SUNO_REC_STATE.leftChunks);
    const right = mergeFloat32Chunks(SUNO_REC_STATE.rightChunks);
    const videoChunks = SUNO_REC_STATE.videoChunks.slice();
    SUNO_REC_STATE.leftChunks = [];
    SUNO_REC_STATE.rightChunks = [];
    SUNO_REC_STATE.videoChunks = [];

    if (left.length === 0) {
      if (statusEl) statusEl.textContent = "⚠️ 沒有錄到任何音訊資料。";
      return;
    }

    // 自動裁切頭尾純靜音（方便先按錄音再去按播放，不留過長空白）
    const { trimmedL, trimmedR, hasSound } = trimStereoSilence(left, right, SUNO_REC_STATE.sampleRate);
    if (!hasSound) {
      if (statusEl) {
        statusEl.innerHTML = `<span style="color:#f87171">⚠️ 錄到的音訊全為靜音！請確認 Suno 播放器有正常播放且未被靜音。</span>`;
      }
      showToast("⚠️ 錄到全靜音，請確認有按下播放鍵！");
      return;
    }

    const wavBlob = encodeStereoPcmToWavBlob(trimmedL, trimmedR, SUNO_REC_STATE.sampleRate);
    if (SUNO_REC_STATE.lastBlobUrl) URL.revokeObjectURL(SUNO_REC_STATE.lastBlobUrl);
    const wavUrl = URL.createObjectURL(wavBlob);
    SUNO_REC_STATE.lastBlobUrl = wavUrl;

    const stamp = new Date().toISOString().replace(/[:.T-]/g, "").slice(0, 14);
    const baseName = SUNO_REC_STATE.currentUuid
      ? `suno-${SUNO_REC_STATE.currentUuid.slice(0, 8)}-${stamp}`
      : `suno-recording-${stamp}`;
    const wavFilename = `${baseName}.wav`;
    const durationSec = (trimmedL.length / SUNO_REC_STATE.sampleRate).toFixed(1);
    const wavSizeMb = (wavBlob.size / (1024 * 1024)).toFixed(2);

    let videoUrl = "";
    let videoFilename = "";
    let videoSizeMb = "";
    let videoExt = "";
    if (videoChunks.length > 0 && mimePick) {
      const videoBlob = new Blob(videoChunks, { type: mimePick.mime });
      if (SUNO_REC_STATE.lastVideoBlobUrl) URL.revokeObjectURL(SUNO_REC_STATE.lastVideoBlobUrl);
      videoUrl = URL.createObjectURL(videoBlob);
      SUNO_REC_STATE.lastVideoBlobUrl = videoUrl;
      videoExt = mimePick.ext;
      videoFilename = `${baseName}-youtube.${videoExt}`;
      videoSizeMb = (videoBlob.size / (1024 * 1024)).toFixed(2);
    }

    // 自動觸發下載：優先下載 YouTube 專用 .MP4 影片，否則下載 .WAV
    const a = document.createElement("a");
    if (videoUrl) {
      a.href = videoUrl;
      a.download = videoFilename;
    } else {
      a.href = wavUrl;
      a.download = wavFilename;
    }
    document.body.appendChild(a);
    a.click();
    a.remove();

    if (statusEl) {
      statusEl.innerHTML = videoUrl
        ? `<span style="color:#34d399;font-weight:700">✅ 錄製完成！已自動下載 YouTube 專用 .${videoExt.toUpperCase()} 影片（${durationSec} 秒 / ${videoSizeMb} MB，可直接上傳 YouTube）</span>`
        : `<span style="color:#34d399;font-weight:700">✅ 錄製完成！已自動下載無損 .WAV（${durationSec} 秒 / ${wavSizeMb} MB）</span>`;
    }
    if (outputEl) {
      outputEl.style.display = "block";
      outputEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${videoUrl ? `
            <div style="font-size:0.78rem;color:#38bdf8;font-weight:700">🎬 YouTube 專用 720p 影片預覽（含標準視訊軌 + 音軌，可直接上傳 YouTube Studio）：</div>
            <video controls src="${videoUrl}" style="width:100%;max-height:220px;border-radius:8px;background:#000"></video>
          ` : `
            <div style="font-size:0.78rem;color:#34d399;font-weight:700">🎵 錄製完成預覽（標準 16-bit PCM WAV）：</div>
            <audio controls src="${wavUrl}" style="width:100%;height:36px"></audio>
          `}
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${videoUrl ? `<a href="${videoUrl}" download="${videoFilename}" class="btn-accent" style="display:inline-block;text-decoration:none;padding:6px 14px;border-radius:6px;font-size:0.8rem;background:#2563eb;color:#fff;font-weight:700">🎬 下載 YouTube 專用 .${videoExt.toUpperCase()} (${videoSizeMb} MB)</a>` : ""}
            <a href="${wavUrl}" download="${wavFilename}" class="btn-accent" style="display:inline-block;text-decoration:none;padding:6px 14px;border-radius:6px;font-size:0.8rem;background:#10b981;color:#fff;font-weight:700">🎵 下載無損 .WAV 音檔 (${wavSizeMb} MB)</a>
          </div>
        </div>
      `;
    }
    showToast(videoUrl ? `🎬 已匯出 YouTube 專用 .${videoExt.toUpperCase()} 影片！` : `🎵 已成功匯出無損 WAV (${durationSec}秒)！`);
  };

  if (hasActiveMr) {
    mr.onstop = finalizeExport;
    try { mr.stop(); } catch (e) { finalizeExport(); }
  } else {
    finalizeExport();
  }
}

function mergeFloat32Chunks(chunks) {
  let totalLen = 0;
  for (let i = 0; i < chunks.length; i++) totalLen += chunks[i].length;
  const result = new Float32Array(totalLen);
  let offset = 0;
  for (let i = 0; i < chunks.length; i++) {
    result.set(chunks[i], offset);
    offset += chunks[i].length;
  }
  return result;
}

function trimStereoSilence(left, right, sampleRate) {
  const threshold = 0.0008;
  let start = -1;
  let end = -1;
  for (let i = 0; i < left.length; i++) {
    if (Math.abs(left[i]) > threshold || Math.abs(right[i]) > threshold) {
      start = i;
      break;
    }
  }
  if (start === -1) return { trimmedL: left, trimmedR: right, hasSound: false };
  for (let i = left.length - 1; i >= start; i--) {
    if (Math.abs(left[i]) > threshold || Math.abs(right[i]) > threshold) {
      end = i;
      break;
    }
  }
  const pad = Math.floor(sampleRate * 0.15);
  const s = Math.max(0, start - pad);
  const e = Math.min(left.length, end + pad);
  return { trimmedL: left.subarray(s, e), trimmedR: right.subarray(s, e), hasSound: true };
}

function encodeStereoPcmToWavBlob(left, right, sampleRate) {
  const numOfChan = 2;
  const numFrames = left.length;
  const length = numFrames * numOfChan * 2 + 44;
  const out = new ArrayBuffer(length);
  const view = new DataView(out);
  let pos = 0;

  const setUint16 = (data) => { view.setUint16(pos, data, true); pos += 2; };
  const setUint32 = (data) => { view.setUint32(pos, data, true); pos += 4; };

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1); // PCM
  setUint16(numOfChan);
  setUint32(sampleRate);
  setUint32(sampleRate * numOfChan * 2);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  for (let i = 0; i < numFrames; i++) {
    let sL = Math.max(-1, Math.min(1, left[i]));
    view.setInt16(pos, (sL < 0 ? sL * 32768 : sL * 32767) | 0, true);
    pos += 2;
    let sR = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(pos, (sR < 0 ? sR * 32768 : sR * 32767) | 0, true);
    pos += 2;
  }
  return new Blob([out], { type: "audio/wav" });
}

function analyzeYoutubeUrl() {
  const urlInput = document.getElementById("yt-url").value.trim();
  const match = urlInput.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  const videoId = match ? match[1] : "lEKuorDbaCQ";

  const thumbImg = document.getElementById("ref-thumb-img");
  thumbImg.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  if (KNOWN_YT_REFS[videoId]) {
    const ref = KNOWN_YT_REFS[videoId];
    document.getElementById("ref-title").textContent = ref.title;
    document.getElementById("ref-vibe").textContent = ref.vibe;
    document.getElementById("url-status").textContent = `已精準匹配 ${ref.title.split(" ")[0]} 曲風基因`;
    currentState.preset = ref.preset;
    currentState.bpm = ref.bpm;
    document.getElementById("style-preset").value = ref.preset;
    document.getElementById("custom-bpm").value = ref.bpm;
    document.getElementById("bpm-val").textContent = ref.bpm;
    document.getElementById("ref-bpm-display").textContent = `${ref.bpm} BPM`;
  } else {
    const p = STYLE_PRESETS[currentState.preset];
    document.getElementById("ref-title").textContent = `YouTube 參考曲目 (ID: ${videoId})`;
    document.getElementById("ref-vibe").textContent = `已提取律動架構並套用【${p.nameZh}】進行台美股主題曲風整改`;
    document.getElementById("url-status").textContent = `已載入 ID: ${videoId}`;
  }

  randomizeSongKeywords(false);
  renderAll();
  showToast("🔍 已完成曲風解析並隨機抽取全新關鍵字創作歌詞！");
}

function buildDarinBeWhatYouWannaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "當沖客、波段手、存股族或夢想家！(Day trader, swing trader, holder or a dreamer!) 為什麼不能當下一個財富自由贏家！你想成為哪種股神都行！(You can be just the trader you wanna be!)";
  const hookLineEn =
    currentState.customHook ||
    "Day trader, swing trader, holder or a dreamer! Why not aim for freedom—be a true believer! You can be just the trader you wanna be! (Yeah, be what you wanna be!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Bouncy 105 BPM D Minor Crisp Acoustic Guitar & Swedish Europop Synth Strings (${bpm} BPM)]
[Bright Energetic Male Pop Vocals]
(Doctor, actor, lawyer or a singer... 當沖、波段、存股還是價值投資者！)
(105 BPM 歐陸彈跳舞曲響起，You can be just the trader you wanna be!)

[Verse 1: Punchy Europop Beat & Catchy Rhythmic Male Vocals]
[Male Vocalist - Darin Style]
有人愛做當沖搶帽看五檔跳動心跳狂飆
有人抱緊高股息存股領錢笑看大盤喧囂
有人研究財報本益比學巴菲特穩紮穩打慢慢熬
別管別人嘴裡哪招最神適合自己的路才是王道！

[Pre-Chorus: Rising Synth Strings & Upbeat Dance-Pop Build]
[Male Vocalist]
不用羨慕別人的對帳單，也不用硬抄名嘴的劇本重來
只要紀律跟風控都到位，這座資本市場就是你的大舞台！

[Chorus: Iconic 105 BPM Motivational Europop Chant Hook!]
[Male Vocalist + Uplifting Backing Gang Vocals]
${hookLineZh}
就算操作 ${stockList} 各有各的節奏，贏到最後的人就配擁有掌聲與自由！

[Verse 2: Slick 105 BPM Europop Dance-Pop 8-Bar Rap Feature!]
[Vocalist - Crisp Confident 105 BPM 8-Bar Tight Rhyme]
(Be what you wanna be!) 技術派看均線開口跟布林通道抓轉折方向
籌碼派緊盯外資投信主力分點哪裡在偷偷建倉
基本面派死守 ${stockList} 的毛利營收與護城河城牆
定期定額派關掉軟體每個月固定扣款睡得最安詳
市場從來沒有單一標準答案只有適不適合你的打法主張
追著不屬於自己的節奏亂衝只會左右挨巴掌
把虧損當成學費把系統打磨成你最硬的武裝
成為你想成為的交易者站在複利山頂俯瞰萬丈光芒！

[Chorus: Full Bouncy Europop Strings & Anthem Sing-Along!]
[Male Vocalist + Layered Pop Harmonies]
${hookLineZh}
就算操作 ${stockList} 各有各的節奏，贏到最後的人就配擁有掌聲與自由！

[Bridge: Stripped-Back Rhythmic Claps & Inspiring Build]
[Male Vocalist]
Policeman, firefighter, postman or a trader chasing dreams in the night
不管你從多少本金出發，堅持紀律就能翻轉明天！

[Final Chorus: Maximum 105 BPM Swedish Europop Sing-Along Finale!]
[Male Vocalist + Full Crowd Choir]
${hookLineZh}
在 ${stockList} 的浪潮裡走出自己的路—You can be just the one you wanna be!

[Outro: Bouncy Synth Strings & Acoustic Guitar Fade]
(Be what you wanna be... 找到屬於你的獲利節奏！)
[End]`;

  const lyricsEn = `[Intro: Bouncy 105 BPM D Minor Crisp Acoustic Guitar & Swedish Europop Synth Strings (${bpm} BPM)]
[Bright Energetic Male Pop Vocals]
(Day trader, swing trader, holder or a dreamer...)
(Find your own edge—you can be just the trader you wanna be!)

[Verse 1: Punchy Europop Beat & Catchy Rhythmic Male Vocals]
[Male Vocalist - Darin Style]
Listen up now, day trader, swing trader, dividend believer
Why not build your own edge and become a true achiever
Some folks read the charts while others dig into the core
Find the style that fits your soul and open up the door!

[Pre-Chorus: Rising Synth Strings & Upbeat Dance-Pop Build]
[Male Vocalist]
Never mind the noisy crowd telling you the only way to play
Stick to risk control and discipline and you'll shine every single day!

[Chorus: Iconic 105 BPM Motivational Europop Chant Hook!]
[Male Vocalist + Uplifting Backing Gang Vocals]
${hookLineEn}
Playing ${stockListEn} in your own lane tonight
Trust your tested edge and watch your future burn bright!

[Verse 2: Slick 105 BPM Europop Dance-Pop 8-Bar Rap Feature!]
[Vocalist - Crisp Confident 105 BPM 8-Bar Tight Rhyme]
(Be what you wanna be!) Technical wizards riding breakouts when the moving lines align
Value hunters buying bargains when the panic hits the sign
Long-term compounders stacking ${stockListEn} year after year
Options pros hedging volatility without a drop of fear
There's a thousand ways to win once your steady edge is found
Keep your sizing smart so every storm leaves you safe on solid ground
Turn your losses into lessons and refine your daily play
Be the trader that you wanna be and own the market way!

[Chorus: Full Bouncy Europop Strings & Anthem Sing-Along!]
[Male Vocalist + Layered Pop Harmonies]
${hookLineEn}
Playing ${stockListEn} in your own lane tonight
Trust your tested edge and watch your future burn bright!

[Bridge: Stripped-Back Rhythmic Claps & Inspiring Build]
[Male Vocalist]
Small account or whale, rookie or a veteran chasing dreams tonight
Discipline and patience turn a humble start into a shining light!

[Final Chorus: Maximum 105 BPM Swedish Europop Sing-Along Finale!]
[Male Vocalist + Full Crowd Choir]
${hookLineEn}
Riding ${stockListEn} your own way—You can be just the one you wanna be!

[Outro: Bouncy Synth Strings & Acoustic Guitar Fade]
(Be what you wanna be... own your edge, own your future!)
[End]`;

  return {
    zh: {
      title: "你想當哪種股神都行！Be What You Wanna Be (Darin 105 BPM 歐陸舞曲流行勵志神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI歐陸舞曲神曲】《你想當哪種股神都行！Be What You Wanna Be》｜致敬 Darin 105 BPM 當沖存股勵志神曲`,
        `《你想當哪種股神都行！》｜「當沖客、波段手、存股族或夢想家！You can be just the trader you wanna be!」`,
        `市場沒有單一標準答案！🌟📈 致敬〈Be What You Wanna Be〉超洗腦台美股交易派別勵志神曲！`
      ],
      ytDesc: `🌟📈「當沖客、波段手、存股族或夢想家！(Day trader, swing trader, holder or a dreamer!) 你想成為哪種股神都行！(You can be just the trader you wanna be!)」
致敬瑞典流行歌手 Darin 經典洗腦勵志神曲〈Be What You Wanna Be〉，這首《你想當哪種股神都行！》獻給每一位在 ${stockList} 裡摸索出專屬交易系統、不盲從別人的清醒投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM D 小調清脆拉丁風木吉他 × 彈跳歐陸 Europop 合成器弦樂與舞曲鼓點
• 超洗腦排比副歌：「${hookLineZh}」
• Darin 風格清亮熱血男聲 × 105 BPM 各大交易派別八連押勵志說唱！

💬 你是「當沖派」、「波段派」、「基本面價值派」還是「定期定額存股派」？留言區報上你的派別 🌟📈！

#台股 #美股 #BeWhatYouWannaBe #Darin #交易系統 #當沖 #存股 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "你想當哪種股神都行！Be What You Wanna Be (Find Your Trading Edge / 105 BPM Europop Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Be The Trader You Wanna Be (Darin 'Be What You Wanna Be' Stock Parody) | 105 BPM Europop`,
        `"Day Trader, Swing Trader, Holder or a Dreamer!" 🌟📈 Inspiring Dance-Pop Investor Anthem`,
        `Find Your Own Edge in the Market! 🔥🎶 Catchy 105 BPM Swedish Europop Rap`
      ],
      ytDesc: `🌟📈 "Day trader, swing trader, holder or a dreamer—you can be just the trader you wanna be!"
Inspired by Darin's iconic Europop anthem "Be What You Wanna Be", this uplifting 105 BPM dance-pop track celebrates finding your own trading style and mastering discipline on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM D minor crisp rhythmic acoustic guitar accents & bouncy Swedish Europop synth strings
• Catchy Inspiring Hook: "${hookLineEn}"
• Bright energetic male pop vocals paired with a motivational 105 BPM pop-rap verse!

💬 What's your trading style—day trading, swing, value, or long-term DCA? Drop it below 🌟📈!

#BeWhatYouWannaBe #Darin #StockMarketParody #TradingStyle #Europop #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildTimbalandApologizePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "現在想道歉已經太遲了！(It's too late to apologize! It's too late!) 管你假利多還是空頭嘴硬，現在認錯已經太遲了！(I said it's too late to apologize, it's too late! Eh, eh!)";
  const hookLineEn =
    currentState.customHook ||
    "It's too late to apologize! It's too late! Whether you're a busted hype stock or a squeezed-out bear—I said it's too late to apologize, it's too late! Eh, eh!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Melancholic 118 BPM (59 Half-Time) C Minor Piano, Sweeping Cello & Timbaland 'Eh, Eh' Percussion (${bpm} BPM)]
[Rhythmic Vocal Percussion + Soaring Soulful Male Falsetto]
(Eh, eh, eh... 118 BPM C小調淒美鋼琴與大提琴響起...)
(現在才想認錯道歉，對不起，已經太遲了！It's too late to apologize!)

[Verse 1: Dramatic Piano, Strings & Soulful Male Vocals]
[Male Vocalist - Ryan Tedder Style]
你曾畫著翻倍大餅說這波一定直衝雲霄
害我滿倉信了你的鬼話結果瞬間被套牢
融資追繳簡訊響起時你在盤後悄悄溜掉
如今跌到腳踝才發重訊說聲抱歉誰還需要！

[Pre-Chorus: Swelling Symphonic Strings & Rising Falsetto]
[Male Vocalist]
我抓著最後一絲理智，終於把這段孽緣徹底放開
就算你明天突然拉出反彈，我也絕不再為你回頭等待！

[Chorus: Iconic 118 BPM Cinematic Orchestral R&B Hook!]
[Male Vocalist - Soaring Soulful Falsetto + Timbaland 'Eh, Eh' Beat]
${hookLineZh}
我已把資金轉進 ${stockList} 穩穩領航，再也不聽畫大餅的謊！

[Verse 2: Sharp 118 BPM Timbaland R&B Groove 8-Bar Rap Feature!]
[Vocalist - Crisp Emotional 8-Bar Tight Rhyme]
(Eh, eh, eh!) 財報延交內控缺失法說會變成法會現場
昨天還在吹噓本夢比今天直接跌破年線全線崩塌走樣
空軍當初嘴硬放空 ${stockList} 結果被多頭一腳軋上雲端天堂
兩種人最後都想喊聲抱歉但市場從來不講情面原諒
停損砍掉爛股的那一刻心頭反而變得無比寬敞
不再跟妖股談戀愛也不替名嘴的錯誤預測買單背帳
聽著弦樂與重鼓我把紀律重新刻在交易桌中央
對過去的盲目追高說再見從今以後只走自己的方向！

[Chorus: Full Cinematic Strings & Soaring Soulful Peak!]
[Male Vocalist + Orchestral Choir & 'Eh, Eh' Groove]
${hookLineZh}
我已把資金轉進 ${stockList} 穩穩領航，再也不聽畫大餅的謊！

[Bridge: Stripped-Back Cello, Piano & Tearful Falsetto]
[Male Vocalist]
Oh, I loved that dream with a fire red, now it's turning blue and cold in my hand
砍斷執念擁抱紀律，錯過的風景就留在昨天！

[Final Chorus: Maximum 118 BPM Orchestral R&B Finale!]
[Male Vocalist + Full Strings & Timbaland Beat]
${hookLineZh}
轉進 ${stockList} 走自己的路—It's too late to apologize, it's too late!

[Outro: Resonant Piano, Cello & 'Eh, Eh' Beat Fade]
(Eh, eh, eh... 市場不相信眼淚，只相信紀律。)
[End]`;

  const lyricsEn = `[Intro: Melancholic 118 BPM (59 Half-Time) C Minor Piano, Sweeping Cello & Timbaland 'Eh, Eh' Percussion (${bpm} BPM)]
[Rhythmic Vocal Percussion + Soaring Soulful Male Falsetto]
(Eh, eh, eh... C minor piano and cinematic cello rolling in...)
(Too late to cover, too late to say sorry—it's too late to apologize!)

[Verse 1: Dramatic Piano, Strings & Soulful Male Vocals]
[Male Vocalist - Ryan Tedder Style]
I'm holding on your chart, got me ten feet off the ground
And I'm hearing what your guidance says, but the numbers drag me down
You tell me that this dip's a gift, then you vanish in the night
Now the margin call is ringing and nothing feels alright!

[Pre-Chorus: Swelling Symphonic Strings & Rising Falsetto]
[Male Vocalist]
I cut the dead weight loose and cleared the red off my screen
No more believing empty hype or the fakest pump I've ever seen!

[Chorus: Iconic 118 BPM Cinematic Orchestral R&B Hook!]
[Male Vocalist - Soaring Soulful Falsetto + Timbaland 'Eh, Eh' Beat]
${hookLineEn}
Moving all my capital to ${stockListEn} standing strong
Learned my lesson on the tape—now I'm moving right along!

[Verse 2: Sharp 118 BPM Timbaland R&B Groove 8-Bar Rap Feature!]
[Vocalist - Crisp Emotional 8-Bar Tight Rhyme]
(Eh, eh, eh!) Delayed filings, broken promises, earnings turning into pain
Yesterday's hot momentum play washing down the drain
And stubborn shorts who mocked ${stockListEn} caught inside a brutal squeeze
Begging for a pullback while the breakout brings them to their knees
The market never cares about excuses or a sorry note
Only risk control and cash keep a real trader afloat
Delete the bad tickers, keep the discipline locked tight
When the strings hit hard tonight I'm stepping back into the light!

[Chorus: Full Cinematic Strings & Soaring Soulful Peak!]
[Male Vocalist + Orchestral Choir & 'Eh, Eh' Groove]
${hookLineEn}
Moving all my capital to ${stockListEn} standing strong
Learned my lesson on the tape—now I'm moving right along!

[Bridge: Stripped-Back Cello, Piano & Tearful Falsetto]
[Male Vocalist]
I loved that hype with a fire red, now it's turning cold and gray
Cut the losers, ride the leaders—I'm walking my own way!

[Final Chorus: Maximum 118 BPM Orchestral R&B Finale!]
[Male Vocalist + Full Strings & Timbaland Beat]
${hookLineEn}
Backing ${stockListEn} with discipline—It's too late to apologize, it's too late!

[Outro: Resonant Piano, Cello & 'Eh, Eh' Beat Fade]
(Eh, eh, eh... no excuses on the tape, just clean execution.)
[End]`;

  return {
    zh: {
      title: "現在道歉已經太遲了！Apologize (Timbaland & OneRepublic 118 BPM 史詩弦樂 R&B 神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩弦樂R&B】《現在道歉已經太遲了！Apologize》｜致敬 Timbaland & OneRepublic 118 BPM 覺醒停損神曲`,
        `《現在道歉已經太遲了！》｜「假利多暴雷才認錯？空頭軋爆才回補？It's too late to apologize!」靈魂假音神曲`,
        `砍掉妖股再也不回頭！🎻🔥 致敬〈Apologize〉最史詩催淚又帥氣的台美股覺醒神曲！`
      ],
      ytDesc: `🎻🔥「現在想道歉已經太遲了！(It's too late to apologize! It's too late!) 管你假利多還是空頭嘴硬，現在認錯已經太遲了！」
致敬 Timbaland ft. OneRepublic 跨世代史詩神曲〈Apologize〉，這首《現在道歉已經太遲了！》獻給所有果斷砍掉畫大餅妖股、把資金轉進 ${stockList} 穩健領航的覺醒交易者！

🎧 曲風與編曲亮點：
• ${bpm} BPM（59 Half-Time）C 小調淒美鋼琴 × 史詩大提琴交響弦樂 × Timbaland 招牌「Eh, eh!」R&B 碎拍重鼓
• 經典穿透副歌：「${hookLineZh}」
• Ryan Tedder 風格穿透靈魂假音 × 118 BPM 覺醒停損八連押 R&B 說唱！

💬 你最想對哪一檔「畫大餅套牢你」的股票說一聲「It's too late to apologize」？留言區吐苦水 🎻📈！

#台股 #美股 #Apologize #Timbaland #OneRepublic #停損覺醒 #砍掉妖股 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "現在道歉已經太遲了！Apologize (Too Late to Apologize / 118 BPM Cinematic Orchestral R&B)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Too Late to Apologize (Timbaland & OneRepublic Stock Market Parody) | 118 BPM Orchestral R&B`,
        `"Busted Hype & Squeezed-Out Bears!" 🎻🔥 Cinematic Soulful Trader Anthem`,
        `Cutting Dead-Weight Tickers Forever! 📈💔 Timbaland-Style 118 BPM R&B Banger`
      ],
      ytDesc: `🎻🔥 "It's too late to apologize! Whether you're a busted hype stock or a squeezed-out bear—it's too late!"
Inspired by Timbaland & OneRepublic's iconic anthem "Apologize", this cinematic 118 BPM orchestral R&B track celebrates cutting dead-weight hype and rotating into real leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM (59 half-time) C minor resonant piano, sweeping cello & signature Timbaland 'eh, eh' R&B beat
• Soaring Falsetto Hook: "${hookLineEn}"
• Emotive soulful vocals paired with a sharp 118 BPM half-time R&B rap verse!

💬 Which busted hype ticker are you finally telling "It's too late to apologize"? Drop it below 🎻📈!

#Apologize #Timbaland #OneRepublic #StockMarketParody #TradingDiscipline #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildMaroon5SugarPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Sugar! Yes, please! 給我一口紅K甜頭跟國安糖漿！(Won't you come and put it down on me?) 我就在這等著多頭大反彈，給我一點甜蜜漲停板！(Need a little sweetness in my portfolio tonight!)";
  const hookLineEn =
    currentState.customHook ||
    "Sugar! Yes, please! Won't you come and put a green candle on me? I'm right here, 'cause I need a little bull-run love and a little dividend sweetness! Sugar! Yes, please!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Glossy 120 BPM C# Major Bouncy Funk Guitar Strums & Disco Four-on-the-Floor Groove (${bpm} BPM)]
[Silky High Male Falsetto]
(Sugar! Yes, please! 給我一口紅K甜頭！)
(120 BPM 迪斯可放克吉他響起，國安糖漿進場護盤！)

[Verse 1: Funky Muted Guitar & Smooth Male Pop Vocals]
[Male Vocalist - Adam Levine Style]
我剛被昨天那根長黑K砸得渾身快垮掉
帳戶一片青青草原讓我急需一點多頭擁抱
不管大盤怎麼洗盤我都盼著反彈訊號來到
快給我一點甜蜜紅K把所有恐慌全部融化掉！

[Pre-Chorus: Rising Disco Strings & Silky Falsetto Climb]
[Male Vocalist]
我不想再吃綠K苦瓜，也不想熬夜盯盤發呆
只要外資回頭買超，這波甜蜜行情馬上就能嗨起來！

[Chorus: Irresistible 120 BPM Disco-Funk Hook & Soaring Falsetto!]
[Male Vocalist + Layered Pop-Funk Harmonies]
${hookLineZh}
看著 ${stockList} 帶頭翻紅點火，這口甜蜜反彈把空頭全融化過！

[Verse 2: Slick 120 BPM Retro Disco-Funk 8-Bar Rap Feature!]
[Vocalist - Groovy Rhythmic 120 BPM 8-Bar Tight Rhyme]
(Sugar, yes please!) 經歷完黑色星期一的震撼教育全場都缺糖
營業員電話還沒掛斷我就盼著官股出來護盤幫忙
融資清洗乾淨浮額甩光籌碼變得無比輕盈清爽
看 ${stockList} 領軍反攻紅K一根比一根更亮
加上季配息月月領現金股利直接匯進我的銀行
誰說股市只有眼淚與恐慌我們也能跳著迪斯可歡唱
跌深撿便宜甜頭放口袋這波節奏美得像婚禮現場
雙手舉高跟著放克節拍迎接最甜蜜的多頭主升浪！

[Chorus: Full Shimmering Disco Strings & High Falsetto Peak!]
[Male Vocalist + Party Backing Choir]
${hookLineZh}
看著 ${stockList} 帶頭翻紅點火，這口甜蜜反彈把空頭全融化過！

[Bridge: Funky Electric Guitar Groove & Sweet Falsetto Breakdown]
[Male Vocalist]
I want that red velvet candle, I want that sweet green rebound tonight!
苦盡甘來守過震盪，最甜的複利果實就在眼前綻放！

[Final Chorus: Maximum 120 BPM Disco-Funk Wedding-Crasher Party Finale!]
[Male Vocalist + Full Falsetto Choir]
${hookLineZh}
抱緊 ${stockList} 享受甜頭—Sugar! Yes, please! Put that green rally down on me!

[Outro: Groovy Slap Bass & Funk Guitar Fade]
(Sugar! Yes, please... 紅K甜頭配股息，今晚繼續開派對！)
[End]`;

  const lyricsEn = `[Intro: Glossy 120 BPM C# Major Bouncy Funk Guitar Strums & Disco Four-on-the-Floor Groove (${bpm} BPM)]
[Silky High Male Falsetto]
(Sugar! Yes, please! Pour a little green rally on me!)
(Funky guitar strums kicking in—time to turn the red tape sweet!)

[Verse 1: Funky Muted Guitar & Smooth Male Pop Vocals]
[Male Vocalist - Adam Levine Style]
I'm hurting, baby, I'm broken down from yesterday's brutal red
I need your green-candle loving to clear the panic out my head
When the selloff hits my portfolio I'm craving a sweet rebound
Turn this shaky bear trap back into the sweetest bull run around!

[Pre-Chorus: Rising Disco Strings & Silky Falsetto Climb]
[Male Vocalist]
I don't wanna be needing a margin call, I just wanna stay in the green
Bring back that sweet liquidity—the sweetest rally I've ever seen!

[Chorus: Irresistible 120 BPM Disco-Funk Hook & Soaring Falsetto!]
[Male Vocalist + Layered Pop-Funk Harmonies]
${hookLineEn}
Watching ${stockListEn} bounce right off the floor
Pour that sweet breakout rally—give us even more!

[Verse 2: Slick 120 BPM Retro Disco-Funk 8-Bar Rap Feature!]
[Vocalist - Groovy Rhythmic 120 BPM 8-Bar Tight Rhyme]
(Sugar, yes please!) After a bitter red-day flush every trader needs a taste
Smart money stepping off the sidelines moving in with zero waste
Margin leverage washed away, the chart is looking light and clean
Watching ${stockListEn} paint the board in glowing neon green
Quarterly dividends hitting my account like icing on the cake
Turning every heavy pullback into the sweetest move I make
Funky bassline bouncing as the shorts run for the door
Crash the wedding on the bears—we're dancing on the trading floor!

[Chorus: Full Shimmering Disco Strings & High Falsetto Peak!]
[Male Vocalist + Party Backing Choir]
${hookLineEn}
Watching ${stockListEn} bounce right off the floor
Pour that sweet breakout rally—give us even more!

[Bridge: Funky Electric Guitar Groove & Sweet Falsetto Breakdown]
[Male Vocalist]
I want that sweet green breakout, I want that dividend flow tonight
One taste of a strong rebound makes the whole portfolio alright!

[Final Chorus: Maximum 120 BPM Disco-Funk Wedding-Crasher Party Finale!]
[Male Vocalist + Full Falsetto Choir]
${hookLineEn}
Riding ${stockListEn} into the green—Sugar! Yes, please! Put it down on me!

[Outro: Groovy Slap Bass & Funk Guitar Fade]
(Sugar! Yes, please... sweet dividends and green candles all night!)
[End]`;

  return {
    zh: {
      title: "國安糖漿！紅K來點甜頭 Sugar (Maroon 5 120 BPM 復古迪斯可放克神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI迪斯可放克神曲】《國安糖漿！紅K來點甜頭 Sugar》｜致敬 Maroon 5〈Sugar〉120 BPM 跌深反彈神曲`,
        `《國安糖漿！紅K來點甜頭》｜「Sugar! Yes, please! 給我一口甜蜜紅K與高股息！」絲滑假音放克派對`,
        `大盤暴跌後全場急需補糖！🍬📈 致敬〈Sugar〉最甜蜜洗腦的台美股反彈慶功神曲！`
      ],
      ytDesc: `🍬📈「Sugar! Yes, please! 給我一口紅K甜頭跟國安糖漿！(Won't you come and put it down on me?)」
致敬 Maroon 5 全球破四十億播放超甜經典神曲〈Sugar〉，這首《國安糖漿！紅K來點甜頭》獻給所有剛經歷急殺洗盤、盼著 ${stockList} 帶頭翻紅與配息甜頭入袋的樂觀多頭！

🎧 曲風與編曲亮點：
• ${bpm} BPM C♯ 大調復古迪斯可弦樂 × 彈跳放克電吉他刷弦與 Slap Bass 四拍舞曲
• 超洗腦假音副歌：「${hookLineZh}」
• Adam Levine 風格絲滑高亢假音 × 120 BPM 跌深反彈慶功八連押放克說唱！

💬 你今天最需要哪一檔股票給你一口「Sugar 紅K甜頭」？留言區許願 🍬📈！

#台股 #美股 #Sugar #Maroon5 #國安糖漿 #紅K反彈 #高股息 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "國安糖漿！紅K來點甜頭 Sugar (Sweet Green Rebound / 120 BPM Retro Disco-Funk Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Sweet Green Rebound (Maroon 5 'Sugar' Stock Market Parody) | 120 BPM Disco-Funk Anthem`,
        `"Sugar! Yes, Please! Put a Green Candle on Me!" 🍬📈 Groovy Falsetto Trader Party Song`,
        `When Dividends & Rebounds Hit Just Right! 🔥🕺 120 BPM Funk-Pop Bull Run Banger`
      ],
      ytDesc: `🍬📈 "Sugar! Yes, please! Won't you come and put a green candle on me?"
Inspired by Maroon 5's 4-billion-view funk-pop classic "Sugar", this glossy 120 BPM disco-funk anthem celebrates sweet market rebounds and dividend payouts on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM C# major bouncy funk guitar strums, groovy slap bass & shimmering disco strings
• Irresistible Falsetto Hook: "${hookLineEn}"
• Silky soaring male falsetto paired with a slick 120 BPM disco-funk rap verse!

💬 Which ticker do you need to pour some green-candle Sugar on your account today? Drop it below 🍬📈!

#Sugar #Maroon5 #StockMarketParody #DiscoFunk #GreenRebound #Dividends #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildOwlCityGoodTimePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Whoa-oh-oh-oh! 紀律進場永遠是好時機！(It's always a good time!) Whoa-oh-oh-oh! 根本不用猜高低點，複利滾雪球永遠是好時機！(We don't even have to try, it's always a good time!)";
  const hookLineEn =
    currentState.customHook ||
    "Whoa-oh-oh-oh! It's always a good time! Whoa-oh-oh-oh! We don't even have to time the low—with discipline, it's always a good time!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Sparkling 126 BPM Eb Major Sunny Synth Lead & Upbeat 'Whoa-oh-oh-oh' Chants (${bpm} BPM)]
[Bright Male & Sweet Female Duet]
(Whoa-oh-oh-oh-oh, whoa-oh-oh-oh! It's always a good time!)
(別再猜低點跟高點，紀律佈局永遠是好時機！)

[Verse 1: Bouncy Synth-Pop Beat & Clear Bright Male Vocals]
[Male Vocalist - Owl City Style]
早上九點醒來配著冰美式心情正好
昨晚美股震盪也沒打亂我定期定額的步調
不用熬夜死盯五檔跳動也不用對著K線狂叫
買進績優龍頭拉長週期每天開盤都能輕鬆微笑！

[Pre-Chorus: Upbeat Handclaps & Rising Synth Swell]
[Male] 好久沒感覺操盤這麼輕鬆又自在
[Female] 管他大盤漲跌洗盤，只要紀律在手就精彩！

[Chorus: Euphoric 126 BPM Feel-Good Dance-Pop Duet Hook!]
[Male & Female Duet + Gang 'Whoa-oh-oh-oh' Vocals]
${hookLineZh}
定期佈局 ${stockList} 跟著趨勢走，紅K綠K都是撿便宜的節奏！

[Verse 2: Bubbly Sweet Female Verse & Crisp Dance-Pop Groove]
[Female Vocalist - Carly Rae Jepsen Style]
週末約朋友喝咖啡聊聊旅行不再為帳面心煩
以前追高殺低每天焦慮得像在走鋼索一樣難堪
現在把閒錢分批投入好公司讓時間幫我承擔
醒來領完股息再看淨值創高人生原來可以這麼簡單！

[Chorus: Full Sparkling Synth-Pop Duet Sing-Along!]
[Male & Female Duet]
${hookLineZh}
定期佈局 ${stockList} 跟著趨勢走，紅K綠K都是撿便宜的節奏！

[Verse 3: Upbeat 126 BPM Sunny Synth-Pop 8-Bar Rap Feature!]
[Vocalist - Energetic Bouncy 126 BPM 8-Bar Tight Rhyme]
(It's always a good time!) 有人天天想抄在最低點結果等到天荒地老還在觀望
有人追高開滿槓桿一遇震盪就被洗出市場
我把投資變成像呼吸一樣自然不緊張不慌張
分批卡位 ${stockList} 跟著產業龍頭一路向上成長
跌下來是週年慶特價讓我用更少錢撿進貨倉
漲上去就配著音樂舉杯慶祝獲利綻放光芒
不猜明天的漲跌只管把複利雪球穩穩滾大滾壯
睡得安穩賺得長久這才是真正財富自由的好時光！

[Bridge: Handclap Breakdown & Joyful Duet Call-and-Response]
[Male] Doesn't matter if it's a dip or a breakout climbing high
[Female] 只要紀律站在身邊，每天開盤都是最棒的舞台！

[Final Chorus: Maximum 126 BPM Festival Sing-Along Finale!]
[Male & Female Duet + Full Crowd 'Whoa-oh-oh-oh' Choir]
${hookLineZh}
長抱 ${stockList} 享受複利—Whoa-oh-oh-oh! It's always a good time!

[Outro: Sparkling Synth Lead & Upbeat Handclap Fade]
(Whoa-oh-oh-oh! 紀律佈局，永遠都是好時機！)
[End]`;

  const lyricsEn = `[Intro: Sparkling 126 BPM Eb Major Sunny Synth Lead & Upbeat 'Whoa-oh-oh-oh' Chants (${bpm} BPM)]
[Bright Male & Sweet Female Duet]
(Whoa-oh-oh-oh-oh, whoa-oh-oh-oh! It's always a good time!)
(Stop guessing the exact bottom—with discipline, it's always a good time!)

[Verse 1: Bouncy Synth-Pop Beat & Clear Bright Male Vocals]
[Male Vocalist - Owl City Style]
Woke up on the right side of the market with my coffee warm
Slept right through the overnight futures and the macro storm
No more stressing every tick or chasing red-and-green alarms
Auto-investing in the leaders keeps me living with open arms!

[Pre-Chorus: Upbeat Handclaps & Rising Synth Swell]
[Male] It's been a long time since trading felt this light and free
[Female] Whether bulls or bears show up, compounding works for me!

[Chorus: Euphoric 126 BPM Feel-Good Dance-Pop Duet Hook!]
[Male & Female Duet + Gang 'Whoa-oh-oh-oh' Vocals]
${hookLineEn}
Stacking shares of ${stockListEn} on every steady climb
Green days celebrate, red days discount—it's always a good time!

[Verse 2: Bubbly Sweet Female Verse & Crisp Dance-Pop Groove]
[Female Vocalist - Carly Rae Jepsen Style]
Dropped my phone into my pocket, left the panic feeds behind
Used to sweat on every headline losing peace of mind
Now my steady DCA plan does the heavy lift all day
While I'm laughing with my friends as dividends roll my way!

[Chorus: Full Sparkling Synth-Pop Duet Sing-Along!]
[Male & Female Duet]
${hookLineEn}
Stacking shares of ${stockListEn} on every steady climb
Green days celebrate, red days discount—it's always a good time!

[Verse 3: Upbeat 126 BPM Sunny Synth-Pop 8-Bar Rap Feature!]
[Vocalist - Energetic Bouncy 126 BPM 8-Bar Tight Rhyme]
(It's always a good time!) Everybody waiting for the exact bottom misses out the ride
While the levered gamblers get wiped out on the sudden tide
Keep your sizing smart and let your steady weekly buys flow
Backing ${stockListEn} where the real long-term profits grow
When the market dips it's a holiday sale on quality names
When the breakout roars we raise a glass and dodge the panic games
Time in the market beats timing the top every single year
Turn the synth up loud—the bull-run party's always right here!

[Bridge: Handclap Breakdown & Joyful Duet Call-and-Response]
[Male] Doesn't matter if we're buying the dip or riding the high
[Female] With a calm long-term plan, we don't even have to try!

[Final Chorus: Maximum 126 BPM Festival Sing-Along Finale!]
[Male & Female Duet + Full Crowd 'Whoa-oh-oh-oh' Choir]
${hookLineEn}
Compounding ${stockListEn} all year—Whoa-oh-oh-oh! It's always a good time!

[Outro: Sparkling Synth Lead & Upbeat Handclap Fade]
(Whoa-oh-oh-oh! Stay steady, it's always a good time!)
[End]`;

  return {
    zh: {
      title: "進場永遠是好時機！Good Time (126 BPM 陽光電音流行男女對唱神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI陽光電音對唱】《進場永遠是好時機！Good Time》｜致敬 Owl City & Carly Rae Jepsen 126 BPM 定期定額神曲`,
        `《進場永遠是好時機！》｜「紅K慶祝綠K撿便宜！Whoa-oh-oh-oh! It's always a good time!」佛系複利對唱神曲`,
        `別再猜最低點了！☀️🎉 致敬〈Good Time〉最陽光正能量的台美股定期定額神曲！`
      ],
      ytDesc: `☀️🎉「Whoa-oh-oh-oh! 紀律進場永遠是好時機！(It's always a good time!) 根本不用猜高低點，複利滾雪球永遠是好時機！」
致敬 Owl City & Carly Rae Jepsen 經典陽光對唱神曲〈Good Time〉，這首《進場永遠是好時機！》獻給所有告別盯盤焦慮、用定期定額穩穩佈局 ${stockList} 享受時間複利的快樂投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM E♭ 大調陽光亮晶晶合成器 Riff × 四拍活力 Dance-Pop 拍手鼓點
• 超洗腦大合唱：「${hookLineZh}」
• Owl City 清亮男聲 × Carly Rae Jepsen 甜美活力女聲 × 126 BPM 陽光複利八連押說唱！

💬 你是「猜底派」還是「定期定額 Good Time 派」？留言區分享你的存股清單 ☀️📈！

#台股 #美股 #GoodTime #OwlCity #CarlyRaeJepsen #定期定額 #佛系存股 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "進場永遠是好時機！Good Time (Always a Good Time to DCA / 126 BPM Sunny Synth-Pop Duet)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Always a Good Time to DCA (Owl City & Carly Rae Jepsen 'Good Time' Stock Parody) | 126 BPM Synth-Pop`,
        `"We Don't Even Have to Time the Low!" ☀️🎉 Feel-Good Compounding Duet Anthem`,
        `Green Days Celebrate, Red Days Discount! 🔥📈 Upbeat 126 BPM Investor Party Song`
      ],
      ytDesc: `☀️🎉 "Whoa-oh-oh-oh! We don't even have to time the low—with discipline, it's always a good time!"
Inspired by Owl City & Carly Rae Jepsen's feel-good classic "Good Time", this sparkling 126 BPM synth-pop duet celebrates stress-free dollar-cost averaging into quality leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Eb major bright synth leads, upbeat handclaps & infectious 'Whoa-oh-oh-oh' chants
• Joyful Duet Hook: "${hookLineEn}"
• Clear male & bubbly female vocals paired with an energetic 126 BPM compounding rap verse!

💬 What's your favorite ticker to DCA rain or shine? Drop it below ☀️📈!

#GoodTime #OwlCity #CarlyRaeJepsen #DCA #LongTermInvesting #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAlecLetMeDownPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "能不能找個方式，要跌也請你慢慢跌！(Could you find a way to let me down slowly?) 給散戶一點憐憫，別直接跳空跌停鎖死好不好！(A little sympathy, I hope you can show me!) 如果行情真要走，拜託溫柔一點 Let me down slowly!";
  const hookLineEn =
    currentState.customHook ||
    "Could you find a way to let me down slowly? A little sympathy, I hope you can show me! If this rally's gotta go, don't gap down on the open—baby, let me down slowly!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、特斯拉";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Tesla";

  const lyricsZh = `[Intro: Iconic 150 BPM (75 Half-Time) C# Minor Moody Guitar Arpeggio & Crisp Snaps (${bpm} BPM)]
[Clear Youthful Male High-Register Vocals]
(Could you find a way to let me down slowly...)
(主力要倒貨也請手下留情，要跌就慢慢跌，別直接一字跌停！)

[Verse 1: Minimalist Moody Guitar & Vulnerable Boyish Male Vocals]
[Male Vocalist - Alec Benjamin Style]
今晚美股夜盤冷得讓人心跳幾乎停掉
我把手機螢幕緊握著怕一眨眼就全盤崩掉
滑落我臉頰的冷汗配著融資維持率的警報
拜託主力高抬貴手別讓我連按停損的機會都看不到！

[Pre-Chorus: Crisp Half-Time Snaps & Rising Melancholy]
[Male Vocalist]
我知道多頭總有休息的一天，籌碼鬆動我也早已明白
只求你別跳空直接關門鎖死，留一扇逃生門讓我體面離開！

[Chorus: Iconic 150 BPM Half-Time Pleading Indie-Pop Hook!]
[Male Vocalist - Clear Boyish High Register]
${hookLineZh}
就算 ${stockList} 要回測支撐整理，也請慢慢來別把我嚇到斷氣！

[Verse 2: Crisp 150 BPM Half-Time Storytelling 8-Bar Rap Feature!]
[Vocalist - Clean Rhythmic 8-Bar Tight Rhyme]
(Let me down slowly!) 最怕不是慢慢陰跌而是開盤直接跳空無量
委賣五檔掛滿十萬張排隊想逃根本擠不進現場
昨天還好端端在創高今天利空一砸直接跌破頸線防線牆
看著 ${stockList} 劇烈震盪融資追繳簡訊響個沒完沒了真慌張
其實散戶要求真的不多只求趨勢轉弱能給個訊號方向
跌破五日線我就乖乖停損絕不跟主力硬碰硬對嗆
怕就怕你半夜突襲延交財報或黑天鵝從天而降
下次倉位先控好別開滿槓桿就算急殺我也能穩穩扛！

[Chorus: Full Bouncy Half-Time Sub-Bass & Iconic Hook!]
[Male Vocalist + Layered Delicate Harmonies]
${hookLineZh}
就算 ${stockList} 要回測支撐整理，也請慢慢來別把我嚇到斷氣！

[Bridge: Stripped-Back Guitar Plucks & Emotional Realization]
[Male Vocalist]
And I can't stop myself from falling down when the bid disappears in my hand
學會分批減碼保留現金，才不用再求市場溫柔一點！

[Final Chorus: Cathartic Clean Guitar & Half-Time Bounce Finale!]
[Male Vocalist + Echoing Falsetto Ad-libs]
${hookLineZh}
盯緊 ${stockList} 控好倉位—If you're leaving, baby, let me down slowly!

[Outro: Iconic C# Minor Moody Guitar Arpeggio Fade]
(Let me down slowly... 控好風險，就能體面離場。)
[End]`;

  const lyricsEn = `[Intro: Iconic 150 BPM (75 Half-Time) C# Minor Moody Guitar Arpeggio & Crisp Snaps (${bpm} BPM)]
[Clear Youthful Male High-Register Vocals]
(Could you find a way to let me down slowly...)
(If the market's gotta drop, just don't gap down on the open!)

[Verse 1: Minimalist Moody Guitar & Vulnerable Boyish Male Vocals]
[Male Vocalist - Alec Benjamin Style]
This night is cold in the trading room, red futures lighting up my phone
Watching every support level crack while I'm sitting here alone
Cold sweat sliding down my face as the margin warnings start to chime
Begging the market makers just to give my stop-loss a little time!

[Pre-Chorus: Crisp Half-Time Snaps & Rising Melancholy]
[Male Vocalist]
I know no bull run lasts forever, I can handle a healthy dip
Just don't gap down twenty percent before I even lose my grip!

[Chorus: Iconic 150 BPM Half-Time Pleading Indie-Pop Hook!]
[Male Vocalist - Clear Boyish High Register]
${hookLineEn}
Even if ${stockListEn} pull back from the high
Give a trader room to exit—don't drop straight out the sky!

[Verse 2: Crisp 150 BPM Half-Time Storytelling 8-Bar Rap Feature!]
[Vocalist - Clean Rhythmic 8-Bar Tight Rhyme]
(Let me down slowly!) I can take a gentle pullback, I can read a broken trend
It's the overnight gap-down bombs that push a trader past the bend
Ten thousand bids vanish when the opening bell rings loud
Leaving levered retail trapped inside a panic-selling crowd
Watching ${stockListEn} whipsaw hard through every headline test
Learning why smaller position sizing always lets me get some rest
Keep cash on the side and never bet the whole account on grace
Then even when the chart falls fast I still stay calm in my place!

[Chorus: Full Bouncy Half-Time Sub-Bass & Iconic Hook!]
[Male Vocalist + Layered Delicate Harmonies]
${hookLineEn}
Even if ${stockListEn} pull back from the high
Give a trader room to exit—don't drop straight out the sky!

[Bridge: Stripped-Back Guitar Plucks & Emotional Realization]
[Male Vocalist]
And I can't stop myself from falling down when liquidity runs dry
Trim the risk before the storm and you won't have to wonder why!

[Final Chorus: Cathartic Clean Guitar & Half-Time Bounce Finale!]
[Male Vocalist + Echoing Falsetto Ad-libs]
${hookLineEn}
Managing risk on ${stockListEn}—If you're leaving, baby, let me down slowly!

[Outro: Iconic C# Minor Moody Guitar Arpeggio Fade]
(Let me down slowly... size it right and breathe easy.)
[End]`;

  return {
    zh: {
      title: "要跌也請你慢慢跌！Let Me Down Slowly (150 BPM 憂鬱吉他流行散戶求饒神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI憂鬱吉他神曲】《要跌也請你慢慢跌！Let Me Down Slowly》｜致敬 Alec Benjamin 150 BPM 拒絕跳空跌停神曲`,
        `《要跌也請你慢慢跌！》｜「給散戶一點憐憫，別直接一字跌停鎖死！」少年感清澈高音散戶心聲`,
        `主力要倒貨拜託溫柔一點！📉🙏 致敬〈Let Me Down Slowly〉最催淚又好笑的停損神曲！`
      ],
      ytDesc: `📉🙏「能不能找個方式，要跌也請你慢慢跌！(Could you find a way to let me down slowly?) 給散戶一點憐憫，別直接跳空跌停鎖死好不好！」
致敬 Alec Benjamin 全球破二十億播放經典神曲〈Let Me Down Slowly〉，這首《要跌也請你慢慢跌！》唱出所有面對 ${stockList} 突襲急殺、只求市場給條生路體面停損的散戶心聲！

🎧 曲風與編曲亮點：
• ${bpm} BPM（75 Half-Time）C♯ 小調極簡憂鬱吉他分解和弦 × 清脆拍手與輕快冷冽節拍
• 超洗腦副歌：「${hookLineZh}」
• Alec Benjamin 風格清澈脆弱少年高音 × 控管倉位八連押敘事說唱！

💬 你最崩潰的一次「開盤直接跳空跌停鎖死逃不掉」是哪一檔？留言區抱團取暖 📉🙏！

#台股 #美股 #LetMeDownSlowly #AlecBenjamin #跳空跌停 #停損紀律 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "要跌也請你慢慢跌！Let Me Down Slowly (No Gap-Downs / 150 BPM Melancholic Indie Pop)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Let Me Down Slowly (Alec Benjamin Stock Market Parody) | 150 BPM No-Gap-Down Indie Pop`,
        `"Don't Gap Down on the Open!" 📉🙏 Trader Pleading Anthem in Alec Benjamin Style`,
        `When Overnight Futures Crash Before Your Stop-Loss! 😭📉 Catchy Indie Pop Rap`
      ],
      ytDesc: `📉🙏 "Could you find a way to let me down slowly? If this rally's gotta go, don't gap down on the open!"
Inspired by Alec Benjamin's multi-billion-stream classic "Let Me Down Slowly", this sleek 150 BPM half-time indie-pop parody captures every trader's plea for orderly pullbacks—and smarter risk sizing on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM (75 half-time) C# minor iconic moody arpeggiated guitar riff & crisp snapped groove
• Catchy Hook: "${hookLineEn}"
• Clear youthful boyish high-register vocals paired with a crisp half-time storytelling rap verse!

💬 What's the worst overnight gap-down you've ever woken up to? Drop it below 📉🙏!

#LetMeDownSlowly #AlecBenjamin #StockMarketParody #RiskManagement #StopLoss #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildSashaDancingGhostPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我整夜沒睡，告訴自己一切都會好起來！(I stay up all night, tell myself I'm alright!) 翻出昔日翻倍的對帳單截圖，每晚我都與那抹未實現獲利的幽靈共舞！(Every night I'm dancing with your ghost!)";
  const hookLineEn =
    currentState.customHook ||
    "I stay up all night, tell myself I'm alright! Scrolling through my old green screenshots—every night I'm dancing with your ghost! (Paper gains I never took, dancing with your ghost!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、特斯拉";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Tesla";

  const lyricsZh = `[Intro: Intimate 75 BPM B Major Late-Night Solo Piano & Soft Echoing Cello (${bpm} BPM)]
[Delicate Breathy Female Vocals]
(Every night I'm dancing with your ghost...)
(深夜打開相簿翻著昔日翻倍的截圖，與那抹未實現獲利的幽靈共舞...)

[Verse 1: Minimalist Piano & Vulnerable Breathy Female Vocals]
[Female Vocalist - Sasha Alex Sloan Style]
記得高點那天帳面紅到發燙心臟狂跳
我以為財富自由就在眼前沒按下賣出鍵落袋為妙
誰知隔天大盤翻臉暴跌兩千點把美夢全撕掉
如今只剩相簿裡那張截圖提醒我曾經離天堂有多靠近過一秒！

[Pre-Chorus: Swelling Cello & Echoing Slow Percussion]
[Female Vocalist]
你說這只是回檔洗盤，叫我閉上眼睛不要亂賣
可螢幕越跌越深，那抹曾經屬於我的獲利再也回不來！

[Chorus: Heartbreaking 75 BPM Indie Pop Ballad Hook & Sweeping Strings!]
[Female Vocalist - Soaring Tearful Falsetto]
${hookLineZh}
就算 ${stockList} 如今還在風暴裡起伏，我也會學會不再為紙上富貴哭！

[Verse 2: Late-Night 75 BPM Introspective 8-Bar Emotional Rap Feature!]
[Male Vocalist - Raw Heartfelt 75 BPM 8-Bar Tight Rhyme]
(Dancing with your ghost!) 凌晨三點螢幕微光照在空蕩蕩的書房
我反覆回放當初沒按停利鍵的那個早上
帳面最高曾經多出一台跑車卻嫌賺得不夠狂妄
總想賣在最高點結果一路抱回成本區甚至跌進套房
看著 ${stockList} 在新聞利空裡劇烈震盪搖晃
才懂未實現損益只是借你欣賞的一場短暫星光
紙上富貴再美沒放進口袋都只是海市蜃樓的幻象
與其每晚抱著舊高點遺憾不如重新建立停利紀律的城牆！

[Chorus: Full Cinematic Strings & Tearful Female Vocal Peak!]
[Female Vocalist + Layered Ethereal Harmonies]
${hookLineZh}
就算 ${stockList} 如今還在風暴裡起伏，我也會學會不再為紙上富貴哭！

[Bridge: Stripped-Back Solo Piano & Whispered Healing Realization]
[Female Vocalist]
How do I let go of a high I never cashed in my hand?
終於明白放過那個沒賣在最高點的自己，才能迎向新的明天！

[Final Chorus: Cathartic Emotional Piano & Strings Finale!]
[Female Vocalist + Soft Male Harmony]
${hookLineZh}
告別昔日 ${stockList} 的紙上幽靈—Every night I'm dancing with your ghost...

[Outro: Fading Solo Piano & Distant Cello]
(Dancing with your ghost... 下一次高點，我一定記得先落袋為安。)
[End]`;

  const lyricsEn = `[Intro: Intimate 75 BPM B Major Late-Night Solo Piano & Soft Echoing Cello (${bpm} BPM)]
[Delicate Breathy Female Vocals]
(Every night I'm dancing with your ghost...)
(Staring at the old green screenshots of a high I never sold...)

[Verse 1: Minimalist Piano & Vulnerable Breathy Female Vocals]
[Female Vocalist - Sasha Alex Sloan Style]
Yelling at the sky, staring at the crimson candle screen
Scrolling through a screenshot of the greatest gain I've ever seen
Paper profits doubled up, thought the green wave had no end
Now I'm waking in the dark with a broken chart I can't mend!

[Pre-Chorus: Swelling Cello & Echoing Slow Percussion]
[Female Vocalist]
Told myself it's just a dip, swore I'd hold until the peak
Now that unrealized fortune is a shadow way too faint to speak!

[Chorus: Heartbreaking 75 BPM Indie Pop Ballad Hook & Sweeping Strings!]
[Female Vocalist - Soaring Tearful Falsetto]
${hookLineEn}
Watching ${stockListEn} swing beneath the midnight glow
Learning how to take my profits before the red winds blow!

[Verse 2: Late-Night 75 BPM Introspective 8-Bar Emotional Rap Feature!]
[Male Vocalist - Raw Heartfelt 75 BPM 8-Bar Tight Rhyme]
(Dancing with your ghost!) Three AM in silence with the brokerage app still bright
Replaying every candle where I could've locked the height
Paper profits felt like gold until the sudden selloff came
Watching six-figure numbers vanish in a single red-day flame
Tracking ${stockListEn} through the panic and the macro storm
Realizing unbooked gains can never keep a portfolio warm
Stop chasing the exact top, learn to scale out on the rise
Leave the phantom highs behind and trade with clearer eyes!

[Chorus: Full Cinematic Strings & Tearful Female Vocal Peak!]
[Female Vocalist + Layered Ethereal Harmonies]
${hookLineEn}
Watching ${stockListEn} swing beneath the midnight glow
Learning how to take my profits before the red winds blow!

[Bridge: Stripped-Back Solo Piano & Whispered Healing Realization]
[Female Vocalist]
How do I move on from a peak I never locked in cash?
Letting go of yesterday's ghost is how I rise above the crash!

[Final Chorus: Cathartic Emotional Piano & Strings Finale!]
[Female Vocalist + Soft Male Harmony]
${hookLineEn}
Letting go of ${stockListEn} phantom highs—Every night I'm dancing with your ghost...

[Outro: Fading Solo Piano & Distant Cello]
(Dancing with your ghost... next time we scale out and lock the gain.)
[End]`;

  return {
    zh: {
      title: "與未實現獲利的幽靈共舞！Dancing With Your Ghost (75 BPM 深夜鋼琴催淚抒情神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI深夜催淚鋼琴】《與未實現獲利的幽靈共舞》｜致敬 Sasha Alex Sloan〈Dancing With Your Ghost〉75 BPM 破防神曲`,
        `《與未實現獲利的幽靈共舞》｜「翻著昔日翻倍的截圖，每晚我都與那抹獲利幽靈共舞…」紙上富貴催淚神曲`,
        `曾經賺過卻沒賣，比沒買到更痛！👻💔 致敬〈Dancing With Your Ghost〉深夜盯盤破防神曲！`
      ],
      ytDesc: `👻💔「我整夜沒睡，告訴自己一切都會好起來！(I stay up all night, tell myself I'm alright!) 每晚我都與那抹未實現獲利的幽靈共舞！(Every night I'm dancing with your ghost!)」
致敬 Sasha Alex Sloan 全球極致催淚神曲〈Dancing With Your Ghost〉，這首《與未實現獲利的幽靈共舞》獻給所有曾經看著帳面翻倍沒按下賣出、深夜翻著舊高點截圖暗自神傷，最終學會建立停利紀律的投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM B 大調深夜孤獨純鋼琴 × 溫暖大提琴交響弦樂與緩慢心跳鼓點
• 催淚副歌：「${hookLineZh}」
• Sasha Alex Sloan 風格空靈脆弱氣音 × 75 BPM 深夜復盤 ${stockList} 八連押走心說唱！

💬 你相簿裡也還留著一張「當時沒賣的最高點獲利截圖」嗎？留言區抱團取暖 👻📈！

#台股 #美股 #DancingWithYourGhost #SashaAlexSloan #未實現獲利 #紙上富貴 #停利紀律 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "與未實現獲利的幽靈共舞！Dancing With Your Ghost (Unrealized Gains / 75 BPM Emotional Piano Ballad)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Dancing With Your Ghost (Sasha Alex Sloan Stock Parody) | 75 BPM Unrealized Gains Piano Ballad`,
        `"Paper Gains I Never Took!" 👻💔 Late-Night Emotional Indie Pop Ballad for Traders`,
        `Scrolling Through Old Green Screenshots at 3 AM! 😭📉 Heartbreaking Trader Ballad`
      ],
      ytDesc: `👻💔 "I stay up all night, tell myself I'm alright—every night I'm dancing with your ghost!"
Inspired by Sasha Alex Sloan's heartbreaking classic "Dancing With Your Ghost", this intimate 75 BPM piano ballad captures the quiet ache of watching unrealized profits vanish—and finding the discipline to take gains on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM B major intimate solo piano, melancholic cello & sweeping cinematic strings
• Tearful Hook: "${hookLineEn}"
• Delicate breathy female vocals paired with a raw late-night 75 BPM introspective male rap verse!

💬 Do you still have an old screenshot of unrealized gains you wish you had locked in? Share below 👻📈!

#DancingWithYourGhost #SashaAlexSloan #UnrealizedGains #TakeProfits #TradingPsychology #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildCharlieWeDontTalkPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我們不再聊股票了！(We don't talk anymore!) 像從前那樣每天互相報明牌！(Like we used to do!) 以前說好一起發大財，如今群組安靜只剩風聲在徘徊！";
  const hookLineEn =
    currentState.customHook ||
    "We don't talk anymore! Like we used to do—no more group-chat stock tips! What was all of it for? Oh, we don't talk anymore, like we used to do!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、特斯拉";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Tesla";

  const lyricsZh = `[Intro: Iconic 100 BPM C# Minor Crisp Muted Tropical Guitar Pluck Riff & Soft Pop-R&B Pulse (${bpm} BPM)]
[Silky Male Falsetto + Breathy Female Harmony]
(We don't talk anymore, we don't talk anymore...)
(以前群組天天聊股票，現在安靜得像沒認識過！)

[Verse 1: Smooth Tropical Pop Groove & Silky Male Vocals]
[Male Vocalist - Charlie Puth Style]
記得從前我們每天開盤前都在群組狂聊
你喊著這檔一定噴出叫我跟著閉眼全敲
說好一起財富自由飛去海島喝著香檳慶祝榮耀
怎麼才過一個禮拜對帳單就綠到連訊息都不敢發一條！

[Pre-Chorus: Rising Falsetto & Warm Synth Bass Swell]
[Male Vocalist]
我只想問你最近解套了沒，是不是還躲在螢幕後面發呆
明明昨天還在互相報明牌，怎麼突然已讀不回把群組退開！

[Chorus: Catchy 100 BPM Tropical Dance-Pop Hook & Male Falsetto!]
[Male Vocalist + Layered Pop Harmonies]
${hookLineZh}
就算 ${stockList} 又掀起新波瀾，我們也不再互相報明牌！

[Verse 2: Breathy Emotive Female Verse & Muted Guitar Groove]
[Female Vocalist - Selena Gomez Style]
我聽朋友說你最近換了新群組又在喊買單
還記得上次聽你歐印結果直接被套在高山
你說這波絕對反彈叫我千萬別怕勇敢加碼承擔
害我每天關燈吃麵對著綠K懷疑人生有多難堪！

[Chorus: Male & Female Duet Harmony Hook!]
[Male & Female Duet]
${hookLineZh}
就算 ${stockList} 又掀起新波瀾，我們也不再互相報明牌！

[Verse 3: Crisp 100 BPM Tropical Pop-R&B 8-Bar Rap Feature!]
[Vocalist - Smooth Bouncy 100 BPM 8-Bar Tight Rhyme]
(We don't talk anymore!) 以前群組熱鬧得像菜市場從早吵到晚上
漲停板一鎖死大家截圖炫耀誰比誰更狂妄
結果黑色星期一大盤狂殺全部人瞬間集體神隱逃亡
有人刪了看盤軟體有人把頭貼換成公園紙箱
誰報的明牌套最深誰就默默把群組通知靜音關上
現在我只研究 ${stockList} 的營收獲利與真實方向
靠山山會倒靠明牌會套唯有紀律風控才最硬朗
不再瞎跟風不再聽八卦自己看懂K線才是真正稱王！

[Bridge: Stripped-Back Guitar Plucks & Emotional Duet Call-and-Response]
[Male] 不要再問我明天到底會不會開高反彈回來
[Female] 你的明牌就像一場甜蜜的災難我已徹底看開
[Duet] 各自安好守住紀律，祝我們都能在多頭裡贏回精彩！

[Final Chorus: Full 100 BPM Tropical Pop-R&B Duet Finale!]
[Male & Female Duet + Soaring Falsetto Ad-libs]
${hookLineZh}
守住 ${stockList} 自己的劇本—We don't talk anymore, like we used to do!

[Outro: Iconic Muted Tropical Guitar Riff Fade]
(Oh, we don't talk anymore... 戒掉明牌，各自發財！)
[End]`;

  const lyricsEn = `[Intro: Iconic 100 BPM C# Minor Crisp Muted Tropical Guitar Pluck Riff & Soft Pop-R&B Pulse (${bpm} BPM)]
[Silky Male Falsetto + Breathy Female Harmony]
(We don't talk anymore, we don't talk anymore...)
(Used to trade tips every morning, now the group chat's quiet!)

[Verse 1: Smooth Tropical Pop Groove & Silky Male Vocals]
[Male Vocalist - Charlie Puth Style]
We used to text before the bell every single morning light
Calling out the next hot ticker swearing it would rocket tonight
Said we'd buy a yacht together once our call options hit the sky
Now the group chat's dead silent and nobody's saying hi!

[Pre-Chorus: Rising Falsetto & Warm Synth Bass Swell]
[Male Vocalist]
I just hope you're not still bag-holding all the dips I told you to buy
Left my messages on read ever since that red candle made us cry!

[Chorus: Catchy 100 BPM Tropical Dance-Pop Hook & Male Falsetto!]
[Male Vocalist + Layered Pop Harmonies]
${hookLineEn}
Even when ${stockListEn} move the tape and start to roar
We trade our own plan now—we don't talk anymore!

[Verse 2: Breathy Emotive Female Verse & Muted Guitar Groove]
[Female Vocalist - Selena Gomez Style]
I heard you found another Discord chasing every shiny play
Still remember when your "sure thing" blew half my gains away
You swore the dip was over, told me diamond-hand the pain
While I stared at crimson candles praying for a green-day rain!

[Chorus: Male & Female Duet Harmony Hook!]
[Male & Female Duet]
${hookLineEn}
Even when ${stockListEn} move the tape and start to roar
We trade our own plan now—we don't talk anymore!

[Verse 3: Crisp 100 BPM Tropical Pop-R&B 8-Bar Rap Feature!]
[Vocalist - Smooth Bouncy 100 BPM 8-Bar Tight Rhyme]
(We don't talk anymore!) Group chat used to pop off twenty-four-seven loud
Posting green screenshots flexing heavy to the crowd
Then Black Monday hit the tape and everybody ghosted fast
Turned off notifications trying to forget the past
No more blind alerts, no more chasing hype on cue
Reading real earnings on ${stockListEn} with a calmer view
Risk control and discipline are all I ever need
Trading quiet on my own is how I finally succeed!

[Bridge: Stripped-Back Guitar Plucks & Emotional Duet Call-and-Response]
[Male] Oh, it's such a shame how bad tips broke our trading crew
[Female] I'm better off alone sticking to the charts I actually knew
[Duet] Wish you green days ahead, even if we don't talk like we used to do!

[Final Chorus: Full 100 BPM Tropical Pop-R&B Duet Finale!]
[Male & Female Duet + Soaring Falsetto Ad-libs]
${hookLineEn}
Trading ${stockListEn} on our own—We don't talk anymore, like we used to do!

[Outro: Iconic Muted Tropical Guitar Riff Fade]
(Oh, we don't talk anymore... no more bad tips, just green flips!)
[End]`;

  return {
    zh: {
      title: "我們不再報明牌了！We Don't Talk Anymore (100 BPM 熱帶流行 R&B 男女對唱神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI熱帶流行對唱】《我們不再報明牌了！We Don't Talk Anymore》｜致敬 Charlie Puth & Selena Gomez 100 BPM 群組靜音神曲`,
        `《我們不再報明牌了！》｜「以前說好一起發大財，如今群組安靜像沒認識過！」男女假音對唱 R&B 神曲`,
        `自從互相報明牌套牢後，群組再也沒人講話了！💔📉 致敬〈We Don't Talk Anymore〉最真實散戶神曲！`
      ],
      ytDesc: `💔📉「我們不再聊股票了！(We don't talk anymore!) 像從前那樣每天互相報明牌！(Like we used to do!)」
致敬 Charlie Puth ft. Selena Gomez 全球破三十億播放經典男女對唱神曲〈We Don't Talk Anymore〉，這首《我們不再報明牌了！》獻給所有經歷過群組互害套牢、決定戒掉明牌改靠自己研究 ${stockList} 穩健獲利的清醒交易者！

🎧 曲風與編曲亮點：
• ${bpm} BPM C♯ 小調標誌性清爽熱帶風悶音電吉他撥弦 × 輕快 Tropical Dance-Pop R&B 律動
• 超洗腦副歌：「${hookLineZh}」
• Charlie Puth 絲滑假音 × Selena Gomez 溫柔毒舌反擊 × 100 BPM 戒明牌八連押清爽說唱！

💬 你也曾因為跟朋友互相報明牌套牢，結果群組從此安靜嗎？留言區分享 💔📈！

#台股 #美股 #WeDontTalkAnymore #CharliePuth #SelenaGomez #報明牌 #散戶共鳴 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "我們不再報明牌了！We Don't Talk Anymore (No More Stock Tips / 100 BPM Tropical Pop-R&B Duet)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `We Don't Talk Anymore (Charlie Puth & Selena Gomez Stock Parody) | 100 BPM Tropical Pop-R&B Duet`,
        `"No More Group-Chat Stock Tips!" 💔📉 Silky Male & Female Duet for Recovering Tip-Chasers`,
        `When Bad Stock Tips Kill the Group Chat! 🔥📈 100 BPM Tropical Pop Trader Anthem`
      ],
      ytDesc: `💔📉 "We don't talk anymore, like we used to do—no more group-chat stock tips!"
Inspired by Charlie Puth & Selena Gomez's multi-billion-view classic "We Don't Talk Anymore", this sleek Tropical Pop-R&B duet tells the all-too-real story of trading group chats going dead silent after bad tips—and choosing quiet discipline on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM C# minor iconic crisp muted tropical guitar pluck riff & bouncy dance-pop R&B groove
• Catchy Duet Hook: "${hookLineEn}"
• Silky male falsetto & breathy female counter-verse paired with a crisp 100 BPM tropical pop-rap verse!

💬 Did a bad stock tip ever turn your trading group chat completely silent? Drop your story below 💔📈!

#WeDontTalkAnymore #CharliePuth #SelenaGomez #StockMarketParody #TradingGroupChat #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildNaughtyBoyLaLaLaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我像小孩一樣捂起耳朵不聽胡扯！(I'm covering my ears like a kid!) 當空頭雜音毫無意義，我就唱著 La la la! (La la, la la la la la na na na na na!)";
  const hookLineEn =
    currentState.customHook ||
    "I'm covering my ears like a kid! When the bear noise means nothing, I go la la la! (La la, la la la la la na na na na na!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Iconic 125 BPM F# Minor Chopped 'La La La' Vocal Loop & Bouncy UK Garage 2-Step Drums (${bpm} BPM)]
[Chopped Vocal Sample + Silky Soulful Male Falsetto]
(La la, la la la la la na na na na na!)
(空頭雜音別再吵，我捂起耳朵只唱 La la la!)

[Verse 1: Syncopated UK Garage Groove & Smooth Soulful Male Vocals]
[Male Vocalist - Sam Smith Style]
市場空軍每天編著崩盤鬼故事四處咆哮
假利空和恐慌標題在新聞版面不停燃燒
他們想嚇得我把籌碼砍在地板廉價賣掉
我笑著戴上耳機把所有的雜訊全部屏蔽掉！

[Pre-Chorus: Deep Sub-Bass Drop & Rising Soulful Falsetto]
[Male Vocalist]
當他們的話毫無意義，我乾脆把音量開到極致
只要基本面沒變，我就把雜音全鎖在耳機外面的世界裡！

[Chorus: Hypnotic 125 BPM UK Garage Hook & Soaring Soul Falsetto!]
[Male Vocalist + Iconic 'La La La' Vocal Chant]
${hookLineZh}
抱緊 ${stockList} 把雜音全都甩開，靜靜迎接下波主升段到來！

[Verse 2: Slick 125 BPM UK Garage 2-Step 8-Bar Rap Feature!]
[Vocalist - Crisp Syncopated 125 BPM 8-Bar Tight Rhyme]
(La la, la la la!) 財經名嘴今天喊崩盤明天又改口喊漲
社群論壇天天製造焦慮讓人心神慌張
二十三小時美股夜盤訊息轟炸從早到晚不打烊
我只看 ${stockList} 的營收獲利與真正基本面方向
當你開口又在散播恐慌我就把耳機音量往上放
誰愛追著新聞標題殺進殺出就隨他們去忙
我的籌碼穩穩鎖在長線護城河的中央
一邊唱著 La la la 一邊看紅K慢慢把我送上天堂！

[Chorus: Full Bouncy 2-Step Sub-Bass & Addictive 'La La La' Hook!]
[Male Vocalist + Layered UK-Soul Harmonies]
${hookLineZh}
抱緊 ${stockList} 把雜音全都甩開，靜靜迎接下波主升段到來！

[Bridge: Stripped-Back Deep Sub-Bass & Ethereal Falsetto Climb]
[Male Vocalist]
他們越想嚇跑我們，我越把雙眼鎖死在長線雲端
把雜音全部靜音，只聽見帳戶複利翻倍的吶喊！

[Final Chorus: Maximum 125 BPM Hypnotic Club Sing-Along Finale!]
[Male Vocalist + Full 'La La La' Choir]
${hookLineZh}
手握 ${stockList} 屏蔽噪音—La la, la la la la la na na na na na!

[Outro: Chopped 'La La La' Loop & UK Garage Fade]
(La la, la la la... 空頭雜音聽不見，我們繼續數錢！)
[End]`;

  const lyricsEn = `[Intro: Iconic 125 BPM F# Minor Chopped 'La La La' Vocal Loop & Bouncy UK Garage 2-Step Drums (${bpm} BPM)]
[Chopped Vocal Sample + Silky Soulful Male Falsetto]
(La la, la la la la la na na na na na!)
(Turn up the music, block out the FUD—I go la la la!)

[Verse 1: Syncopated UK Garage Groove & Smooth Soulful Male Vocals]
[Male Vocalist - Sam Smith Style]
Shh, yeah, the bears keep talking loud trying to steal my peace
Dropping doom-and-gloom headlines that never seem to cease
They want me dumping golden shares right at the panic floor
So I put my headphones on and lock the studio door!

[Pre-Chorus: Deep Sub-Bass Drop & Rising Soulful Falsetto]
[Male Vocalist]
I'm turning up the volume every time the FUD hits peak
Blocking out the noise whenever panic starts to speak!

[Chorus: Hypnotic 125 BPM UK Garage Hook & Soaring Soul Falsetto!]
[Male Vocalist + Iconic 'La La La' Vocal Chant]
${hookLineEn}
Holding ${stockListEn} calm while the headlines lose control
Tuning out the panic just to keep my thesis whole!

[Verse 2: Slick 125 BPM UK Garage 2-Step 8-Bar Rap Feature!]
[Vocalist - Crisp Syncopated 125 BPM 8-Bar Tight Rhyme]
(La la, la la la!) Talking heads screaming crash every single day
Changing up their narrative before the candles fade away
Twenty-three-hour news feeds buzzing nonstop on the phone
While I keep ${stockListEn} locked inside my comfort zone
Don't need the rumors, don't need the fear inside my head
Reading real earnings while the crowd chases red
Skipping past the drama on this two-step UK beat
Singing la la la as the bull run hits the street!

[Chorus: Full Bouncy 2-Step Sub-Bass & Addictive 'La La La' Hook!]
[Male Vocalist + Layered UK-Soul Harmonies]
${hookLineEn}
Holding ${stockListEn} calm while the headlines lose control!

[Bridge: Stripped-Back Deep Sub-Bass & Ethereal Falsetto Climb]
[Male Vocalist]
If the fear can't break my plan, I find a way to block it tight
Singing la la la until the green run hits the light!

[Final Chorus: Maximum 125 BPM Hypnotic Club Sing-Along Finale!]
[Male Vocalist + Full 'La La La' Choir]
${hookLineEn}
Riding ${stockListEn} through the noise—La la, la la la la la na na na na na!

[Outro: Chopped 'La La La' Loop & UK Garage Fade]
(La la, la la la... tuning out the FUD all night!)
[End]`;

  return {
    zh: {
      title: "捂起耳朵聽不見！空頭雜音 La La La (La La La / 125 BPM 英倫 UK Garage 洗腦神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI英倫洗腦電音】《捂起耳朵聽不見！空頭雜音 La La La》｜致敬 Naughty Boy & Sam Smith〈La La La〉125 BPM 屏蔽噪音神曲`,
        `《捂起耳朵聽不見！空頭雜音 La La La》｜「當空頭雜音毫無意義，我就唱著 La la la！」UK Garage 靈魂假音神曲`,
        `名嘴喊崩盤我就唱 La La La！🙉🎧 致敬〈La La La〉最魔性台美股死抱好股神曲！`
      ],
      ytDesc: `🙉🎧「我像小孩一樣捂起耳朵不聽胡扯！(I'm covering my ears like a kid!) 當空頭雜音毫無意義，我就唱著 La la la!」
致敬 Naughty Boy ft. Sam Smith 全球破十億播放洗腦神曲〈La La La〉，這首《捂起耳朵聽不見！空頭雜音 La La La》獻給所有拒絕被新聞恐慌洗出場、抱緊 ${stockList} 屏蔽雜音的淡定贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM F♯ 小調魔性人聲切片「La la, la la la」× 英倫 UK Garage 2-Step 碎拍與深沉 Sub-Bass
• 超洗腦副歌：「${hookLineZh}」
• Sam Smith 風格絲滑靈魂假音 × 125 BPM 屏蔽噪音八連押碎拍說唱！

💬 你在盤中聽到哪種空頭雜音會直接「捂起耳朵唱 La La La」？留言區分享 🙉📈！

#台股 #美股 #LaLaLa #NaughtyBoy #SamSmith #UKGarage #屏蔽雜音 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "捂起耳朵聽不見！空頭雜音 La La La (La La La / Block The FUD 125 BPM UK Garage Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Block The FUD (Naughty Boy & Sam Smith 'La La La' Stock Parody) | 125 BPM UK Garage Anthem`,
        `"Covering My Ears Like a Kid!" 🙉🎧 Tuning Out Bear Noise with 125 BPM 2-Step Soul`,
        `When Headlines Scream Crash, I Go La La La! 🔥📈 Hypnotic UK Garage Trader Banger`
      ],
      ytDesc: `🙉🎧 "I'm covering my ears like a kid! When the bear noise means nothing, I go la la la!"
Inspired by Naughty Boy & Sam Smith's billion-view UK Garage classic "La La La", this hypnotic 2-step anthem celebrates tuning out market FUD while holding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM F# minor iconic chopped 'La la la' vocal loop, bouncy UK 2-step drums & warm sub-bass
• Addictive Hook: "${hookLineEn}"
• Silky soulful falsetto paired with a slick 125 BPM UK-garage rap verse!

💬 What market FUD makes you cover your ears and sing La La La? Drop it below 🙉📈!

#LaLaLa #NaughtyBoy #SamSmith #UKGarage #BlockTheFUD #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAsherHereWithYouPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我就守在你身旁，絕不輕易放手離場！(I'm right here with you!) 穿過洗盤與風浪，這波複利主升段我陪你一起飛翔！(Right here with you!)";
  const hookLineEn =
    currentState.customHook ||
    "I'm right here with you—diamond hands through every storm and flame! Riding the bull run side by side, compounding all the way! (Right here with you!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Sparkling 130 BPM A Major Starlight Synth Plucks & Lush Dance-Pop Pulse (${bpm} BPM)]
[Male Pop Vocalist - Bright Soaring Asher Monroe Style]
(Right here with you... 無論洗盤多大，我都陪你走到最後！)

[Verse 1: Shimmering Electropop Groove & Bright Romantic Vocals]
[Male Vocalist]
市場每天充滿雜音像流星般閃過眼眶
多少人追逐熱門妖股最後卻在山頂迷航
只有我看懂你財報裡最純粹的成長光芒
就算偶爾回測月線，我依然守在你身旁！

[Pre-Chorus: Rising Starlight Synths & Rapid Snare Build]
[Male Vocalist]
燈光閃耀節奏加快，把所有雜念全拋開
跟著 ${bpm} 拍電音心跳，這波主升段正在綻開！

[Chorus: Euphoric 130 BPM Melodic Dance-Pop Drop & Radiant High Vocals!]
[Male Vocalist + Shimmering Synth Choir]
${hookLineZh}
抱緊 ${stockList} 閃耀全場，每一根紅K都是最浪漫的獎賞！

[Verse 2: Uplifting 130 BPM Diamond-Hand 8-Bar Electro-Rap Feature!]
[Vocalist - Smooth Energetic 130 BPM 8-Bar Tight Rhyme]
(Right here with you! Let's go!) ${bpm} 拍星光合成器在螢幕前點燃
二十三小時美股夜盤不眠不休照亮整片天邊
別人見跌就跑把好股票便宜送給主力接盤
我抱緊 ${stockList} 像鑽石手般穩穩守在關鍵防線
不羨慕短線當沖的煙火只求長線獲利翻番
每次低檔加碼都是寫給未來最溫柔的浪漫
等到量能湧現突破前高拉出長紅燦爛
這份陪你走過低谷的堅持，就是最耀眼的財富皇冠！

[Chorus: Full Sparkling Dance-Pop Drop & Soaring Harmonies!]
[Male Vocalist + Layered Pop-EDM Choir]
${hookLineZh}
抱緊 ${stockList} 閃耀全場，每一根紅K都是最浪漫的獎賞！

[Bridge: Stripped-Back Dreamy Synth Pads & Emotional Vocal Lift]
[Male Vocalist]
就算風暴再大，我也從未動搖心底的默契
因為最好的獲利，就藏在陪你走過低谷的奇蹟！

[Final Chorus: Maximum 130 BPM Starlight EDM Climax!]
[Male Vocalist + Full Radiant Choir]
${hookLineZh}
手握 ${stockList} 迎向星光—I'm right here with you!

[Outro: Sparkling Synth Plucks & Four-on-the-Floor Fade]
(Right here with you... 鑽石手不離不棄，死抱飆股陪到底！)
[End]`;

  const lyricsEn = `[Intro: Sparkling 130 BPM A Major Starlight Synth Plucks & Lush Dance-Pop Pulse (${bpm} BPM)]
[Male Pop Vocalist - Bright Soaring Asher Monroe Style]
(Right here with you... diamond hands through every swing!)

[Verse 1: Shimmering Electropop Groove & Bright Romantic Vocals]
[Male Vocalist]
Noisy headlines flashing fast like neon through the night
Chasing hype on every spike can blind a trader's sight
Yet when I read your balance sheet, the vision stays so clear
Through every pullback on the tape, my diamond hands stay near!

[Pre-Chorus: Rising Starlight Synths & Rapid Snare Build]
[Male Vocalist]
Feel the glowing synth lead rising up so high
${bpm} heartbeat lifting portfolios to the sky!

[Chorus: Euphoric 130 BPM Melodic Dance-Pop Drop & Radiant High Vocals!]
[Male Vocalist + Shimmering Synth Choir]
${hookLineEn}
Holding ${stockListEn} bright as the breakout lights unfold
Every green candle turning patience into gold!

[Verse 2: Uplifting 130 BPM Diamond-Hand 8-Bar Electro-Rap Feature!]
[Vocalist - Smooth Energetic 130 BPM 8-Bar Tight Rhyme]
(Right here with you! Let's go!) ${bpm} synth waves glowing across the midnight floor
Twenty-three-hour markets opening every golden door
Locked into ${stockListEn} while the paper hands retreat
Keeping calm and steady on this shining electro beat
No panic when the candles shake, no chasing empty hype
Waiting for the clean breakout when the setup's ripe
From quiet dips to soaring peaks we never lost the view
Hands up to the starlight—I'm right here with you!

[Chorus: Full Sparkling Dance-Pop Drop & Soaring Harmonies!]
[Male Vocalist + Layered Pop-EDM Choir]
${hookLineEn}
Holding ${stockListEn} bright as the breakout lights unfold!

[Bridge: Stripped-Back Dreamy Synth Pads & Emotional Vocal Lift]
[Male Vocalist]
When the macro clouds roll in, I never walk away
Right here with the leaders till the breakout owns the day!

[Final Chorus: Maximum 130 BPM Starlight EDM Climax!]
[Male Vocalist + Full Radiant Choir]
${hookLineEn}
Riding ${stockListEn} into the stars—I'm right here with you!

[Outro: Sparkling Synth Plucks & Four-on-the-Floor Fade]
(Right here with you... diamond hands forever!)
[End]`;

  return {
    zh: {
      title: "死抱飆股陪到底 (Here With You / 130 BPM 閃耀夢幻電音鑽石手神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI閃耀夢幻電音】《死抱飆股陪到底》｜致敬 Asher Monroe〈Here With You〉！130 BPM 鑽石手不離不棄神曲`,
        `《死抱飆股陪到底》Here With You｜「我就守在你身旁，絕不輕易放手離場！」130 BPM 星光電音情歌`,
        `最浪漫的鑽石手情歌！✨💎 致敬〈Here With You〉超洗腦台美股夢幻電音神曲！`
      ],
      ytDesc: `✨💎「我就守在你身旁，絕不輕易放手離場！(I'm right here with you!) 穿過洗盤與風浪，這波複利主升段我陪你一起飛翔！」
致敬社群爆紅 130 BPM 夢幻電音神曲 Asher Monroe〈Here With You〉，這首《死抱飆股陪到底》獻給所有看懂基本面、抱緊 ${stockList} 不離不棄的長線鑽石手！

🎧 曲風與編曲亮點：
• ${bpm} BPM A 大調星光閃耀夢幻合成器 × 輕快四拍 Dance-Pop 電音 Drop
• 超浪漫洗腦副歌：「${hookLineZh}」
• 清澈明亮高音男聲 × 130 BPM 鑽石手八連押電音快嘴！

💬 哪一檔核心愛股你願意一路「Right here with you」抱到財富自由？留言區告白 ✨📈！

#台股 #美股 #HereWithYou #AsherMonroe #夢幻電音 #鑽石手 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "死抱飆股陪到底 (Here With You / Diamond Hands 130 BPM Dreamy EDM Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Right Here With You (Asher Monroe 'Here With You' Stock Parody) | 130 BPM Dreamy Dance-Pop Anthem`,
        `"Diamond Hands Through Every Storm!" ✨💎 130 BPM Melodic EDM for Long-Term Bulls`,
        `Starlight Compounding Anthem! 🪩📈 Uplifting Dance-Pop Song for Faithful Traders`
      ],
      ytDesc: `✨💎 "I'm right here with you—diamond hands through every storm and flame! Riding the bull run side by side, compounding all the way!"
Inspired by Asher Monroe's viral 130 BPM dance-pop gem "Here With You", this shimmering melodic EDM anthem celebrates loyal diamond hands holding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM A major sparkling starlight synth plucks, four-on-the-floor dance kick & radiant drop
• Euphoric Hook: "${hookLineEn}"
• Bright soaring vocals paired with an uplifting 130 BPM diamond-hand electro-rap verse!

💬 Which core stock are you staying "Right Here With You" for the long haul? Drop it below ✨📈!

#HereWithYou #AsherMonroe #DancePop #DiamondHands #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAviciiWaitingForLovePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "只要心中有信仰，就能迎來多頭的光！(Where there's a will, there's a way!) 走過週一到週五的瘋狂洗盤，我們終將等到紅K主升段綻放！(Waiting for the bull run!)";
  const hookLineEn =
    currentState.customHook ||
    "Where there's a will, there's a way—we're waiting for the bull run! From Monday's crash to Friday's rally, green candles lighting up the sun! (Waiting for the bull!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Iconic 128 BPM F# Minor Bouncy Staccato Piano Chords & Warm Synth Pad (${bpm} BPM)]
[Male Vocalist - Clear Uplifting Avicii Anthem Style]
(Where there's a will, there's a way... 只要心中有信仰，多頭終將到來！)

[Verse 1: Crisp Rhythmic Piano Chords & Building Progressive House Pulse]
[Male Vocalist]
只要有紀律的地方，就一定藏著翻身的方向
穿過空頭迷霧與長黑風暴，我們依然緊握希望
就算帳面還在谷底沉潛，心底的信念從未投降
靜靜等待那根帶量長紅K，把整片多頭天空點亮！

[Pre-Chorus: Iconic Monday-to-Friday Build & Rapid Snare Riser!]
[Male Vocalist - Soaring Emotional Climb]
星期一開盤跳空重挫把心摔開
星期二量縮盤整幾乎快放棄等待
星期三結算日我張開雙臂迎接轉折到來
星期四暗流湧動等待多頭愛火重燃盛開
感謝老天終於等到星期五，紅K直衝雲霄把陰霾全部甩開！

[Chorus: Euphoric 128 BPM Avicii Supersaw Progressive House Drop!]
[Male Vocalist + Festival Crowd Choir]
${hookLineZh}
抱緊 ${stockList} 跟著 ${bpm} 拍電音起飛翱翔，讓這場多頭狂歡點燃全場！

[Verse 2: Exhilarating 128 BPM Melodic EDM 8-Bar Rap Feature!]
[Vocalist - Crisp Uplifting 128 BPM 8-Bar Tight Rhyme]
(Oh-oh! Waiting for the bull!) ${bpm} 拍鋼琴和弦響起震撼全場耳畔
美股二十三小時夜盤不眠不休接力開戰
看著 ${stockList} 回測均線支撐把浮額全部洗散
多少人倒在黎明前的黑暗裡提前把籌碼交斷
真正的贏家懂得熬過盤整的孤獨與平淡
把資金分批佈局在價值低估的黃金地段
等到星期五尾盤量能爆發拉出長紅燦爛
雙手舉高迎接這波史詩級的電音多頭狂歡！

[Chorus: Full Soaring Progressive House Synth Drop & Uplifting Harmonies!]
[Male Vocalist + Layered Festival Choir]
${hookLineZh}
抱緊 ${stockList} 跟著 ${bpm} 拍電音起飛翱翔，讓這場多頭狂歡點燃全場！

[Bridge: Stripped-Back Bouncy Piano & Euphoric Vocal Build]
[Male Vocalist]
如果這就是對長線信仰的終極考驗與洗禮
我會帶著微笑迎戰風雨，直到看見紅K奇蹟！

[Final Chorus: Maximum 128 BPM Mainstage Festival Climax!]
[Male Vocalist + Full Mainstage EDM Choir]
${hookLineZh}
手握 ${stockList} 迎向破曉—Thank the stars it's Friday, waiting for the bull run!

[Outro: Iconic Bouncy Piano Riff & Warm Synth Fade]
(Where there's a will, there's a way... 等待多頭的奇蹟！)
[End]`;

  const lyricsEn = `[Intro: Iconic 128 BPM F# Minor Bouncy Staccato Piano Chords & Warm Synth Pad (${bpm} BPM)]
[Male Vocalist - Clear Uplifting Avicii Anthem Style]
(Where there's a will, there's a way... waiting for the bull run!)

[Verse 1: Crisp Rhythmic Piano Chords & Building Progressive House Pulse]
[Male Vocalist]
Where there's a will, there's a way, kind of beautiful to see
Every night has its day, so the green run sets us free
And if there's patience in this chart, we're unstoppable tonight
Holding steady through the dip until the breakout hits the light!

[Pre-Chorus: Iconic Monday-to-Friday Build & Rapid Snare Riser!]
[Male Vocalist - Soaring Emotional Climb]
Monday left me broken on a brutal gap-down dive
Tuesday I was through with hoping just to stay alive
Wednesday my diamond hands stayed open for the turn
Thursday waiting for the bull run, waiting for the burn
Thank the stars it's Friday—I'm burning like a fire gone wild on the closing bell!

[Chorus: Euphoric 128 BPM Avicii Supersaw Progressive House Drop!]
[Male Vocalist + Festival Crowd Choir]
${hookLineEn}
Holding ${stockListEn} high as the progressive synths ignite
Riding ${bpm} BPM straight into the golden light!

[Verse 2: Exhilarating 128 BPM Melodic EDM 8-Bar Rap Feature!]
[Vocalist - Crisp Uplifting 128 BPM 8-Bar Tight Rhyme]
(Oh-oh! Waiting for the bull!) ${bpm} piano chords lifting up the floor
Twenty-three-hour markets knocking loud on every door
Locked into ${stockListEn} while the shaky hands fold
Turning every midweek panic into long-term gold
Quiet accumulation when the headlines scream dread
Knowing every deep consolidation sets the run ahead
Friday afternoon volume exploding to the sky
Hands up for the Avicii drop—the bulls are flying high!

[Chorus: Full Soaring Progressive House Synth Drop & Uplifting Harmonies!]
[Male Vocalist + Layered Festival Choir]
${hookLineEn}
Holding ${stockListEn} high as the progressive synths ignite!

[Bridge: Stripped-Back Bouncy Piano & Euphoric Vocal Build]
[Male Vocalist]
If there's love in this game, we won't crumble in the rain
One euphoric breakout washes out the weekly pain!

[Final Chorus: Maximum 128 BPM Mainstage Festival Climax!]
[Male Vocalist + Full Mainstage EDM Choir]
${hookLineEn}
Riding ${stockListEn} to the sun—thank the stars it's Friday!

[Outro: Iconic Bouncy Piano Riff & Warm Synth Fade]
(Where there's a will, there's a way... waiting for the bull run!)
[End]`;

  return {
    zh: {
      title: "等待多頭的奇蹟 (Waiting For Love / 128 BPM Avicii 史詩電音週一到週五神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩歐陸電音】《等待多頭的奇蹟》｜致敬 Avicii〈Waiting For Love〉！128 BPM 週一到週五交易日神改編`,
        `《等待多頭的奇蹟》Waiting For Love｜「星期一跳空摔開，感謝老天終於等到星期五！」128 BPM 璀璨電音聖歌`,
        `Monday left me broken! 🎹⚡ 致敬〈Waiting For Love〉最燃台美股多頭電音神曲！`
      ],
      ytDesc: `🎹⚡「只要心中有信仰，就能迎來多頭的光！(Where there's a will, there's a way!) 走過週一到週五的瘋狂洗盤，我們終將等到紅K主升段綻放！」
致敬電音傳奇 Avicii 經典 128 BPM 神曲〈Waiting For Love〉，將最洗腦的「Monday to Friday」完整改編成台美股一週洗盤與週五爆發的熱血故事，獻給抱緊 ${stockList} 靜待主升段的每一位贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM F♯ 小調清亮跳動電鋼琴和弦 × Avicii 璀璨 Progressive House 史詩 Drop
• 神還原「週一到週五交易日倒數」Pre-Chorus × 萬人舉手合唱副歌：「${hookLineZh}」
• 溫柔高亢男聲 × 128 BPM 等待主升段八連押電音說唱！

💬 你覺得一週五個交易日裡，星期幾最容易出現神奇的大反轉？留言區分享 🎹📈！

#台股 #美股 #WaitingForLove #Avicii #歐陸電音 #ProgressiveHouse #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "等待多頭的奇蹟 (Waiting For Love / Waiting For The Bull 128 BPM EDM Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Waiting For The Bull (Avicii 'Waiting For Love' Stock Parody) | 128 BPM Progressive House Anthem`,
        `"Monday Left Me Broken, Thank the Stars It's Friday!" 🎹⚡ 128 BPM Trader EDM Banger`,
        `Where There's a Will, There's a Breakout! 🔥📈 Avicii-Style Mainstage Festival Anthem`
      ],
      ytDesc: `🎹⚡ "Where there's a will, there's a way—we're waiting for the bull run! From Monday's crash to Friday's rally, green candles lighting up the sun!"
Inspired by Avicii's timeless 128 BPM progressive house masterpiece "Waiting For Love", this festival anthem turns the iconic Monday-to-Friday countdown into a trader's journey holding ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM F# minor bouncy staccato piano chords, rapid snare risers & soaring festival supersaw drop
• Iconic Monday-to-Friday trading week build & Hook: "${hookLineEn}"
• Uplifting mainstage vocals paired with an exhilarating 128 BPM melodic EDM rap verse!

💬 Which day of the trading week treats your portfolio the best? Drop it below 🎹📈!

#WaitingForLove #Avicii #ProgressiveHouse #EDM #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildDragonsBelieverPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "痛！(PAIN!) 每次暴跌洗盤都把我練成鋼鐵信徒！(You made me a believer, believer!) 痛！(PAIN!) 把我打碎再重塑，讓我站上主升段巔峰起舞！(Believer! Believer!)";
  const hookLineEn =
    currentState.customHook ||
    "PAIN! Every brutal selloff made me a believer, believer! PAIN! You break me down and build me up into a bull-run achiever! (Believer! Believer!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Thunderous 125 BPM Bb Minor Stomping War Drums & Gritty Synth Pulse (${bpm} BPM)]
[Male Rock Vocalist - Gritty Raw Dan Reynolds Style]
(Boom! Boom! Clap! 咚！咚！啪！)
(每一次暴跌的劇痛，都在鑄造最強的多頭信徒！)

[Verse 1: Staccato Rapid-Fire Rhythmic Delivery & Stomping Drums]
[Male Vocalist]
第一件事，先跟過去那個盲目追高的自己說聲別再慌張
我受夠了聽信明牌被主力當提款機反覆收割重傷
第二件事，別告訴我市場多殘酷我早把傷疤刻在胸膛
掌舵這艘帳戶戰艦的人是我，絕不向空頭低頭投降！

[Pre-Chorus: Rising Drum Tension & Gritty Vocal Growl]
[Male Vocalist]
我曾在跌停谷底痛哭咆哮，在暴跌風暴裡學會冷靜思考
看清籌碼真相那一秒，所有劇痛都化作逆襲的火藥！

[Chorus: Explosive 125 BPM Arena Rock Drop & Roaring Belt!]
[Male Vocalist + Thunderous Stadium Choir]
${hookLineZh}
讓子彈飛吧，讓紅K飛吧！抱緊 ${stockList} 迎戰狂風暴雨—You made me a believer!

[Verse 2: Fierce 125 BPM War-Drum Rapid-Fire 8-Bar Rap Feature!]
[Vocalist - Aggressive 125 BPM 8-Bar Tight Rhyme]
第三件事，把這份對帳單獻給曾經看衰我的每一張冷眼
每一根長黑K與斷頭洗盤都是淬鍊心臟的極限考驗
二十三小時美股夜盤狂潮加上千點震盪不斷重演
我抱緊 ${stockList} 守住支撐防線絕不輕易被洗出局邊
停損的痛教會我敬畏市場，不再靠幻想與運氣去賭盤面
當別人恐慌逃竄互相踩踏，我看見價值低估的黃金起漲點
戰鼓 ${bpm} 拍震碎所有懷疑，從谷底翻身把榮耀奪回眼前
感謝這場市場風暴給我的痛，讓我成為無人能敵的多頭信徒典範！

[Chorus: Full Distorted Guitars, Stomping War Drums & Roaring Choir!]
[Male Vocalist + Arena Backing Vocals]
${hookLineZh}
抱緊 ${stockList} 迎戰狂風暴雨—You made me a believer, believer!

[Bridge: Stripped-Back Heavy Drum Stomp & Piercing Emotional Roar]
[Male Vocalist]
最後一件事，感謝每一次跌倒給我的勇氣與底氣
因為沒有痛過，就永遠站不上財富自由的最高天際！

[Final Chorus: Maximum 125 BPM Stadium War-Drum Climax!]
[Male Vocalist + Full Thunderous Choir]
${hookLineZh}
手握 ${stockList} 逆風起舞—PAIN! You made me a believer!

[Outro: Heavy Stomping War Drums & Gritty Echo Fade]
(Boom! Boom! Clap! Believer... 痛過才懂信仰！)
[End]`;

  const lyricsEn = `[Intro: Thunderous 125 BPM Bb Minor Stomping War Drums & Gritty Synth Pulse (${bpm} BPM)]
[Male Rock Vocalist - Gritty Raw Dan Reynolds Style]
(Boom! Boom! Clap!)
(Every brutal dip only forged a stronger believer!)

[Verse 1: Staccato Rapid-Fire Rhythmic Delivery & Stomping Drums]
[Male Vocalist]
First things first, I'ma say all the lessons sitting inside my head
I'm fired up and tired of chasing green and getting caught in red
Second things second, don't you tell me what this chart can be
I'm the captain at the helm and I command my destiny!

[Pre-Chorus: Rising Drum Tension & Gritty Vocal Growl]
[Male Vocalist]
Broken by the crashes, forged inside the flame
Turning every margin scar into a winning game!

[Chorus: Explosive 125 BPM Arena Rock Drop & Roaring Belt!]
[Male Vocalist + Thunderous Stadium Choir]
${hookLineEn}
Let the bullets fly, let the green candles rain—riding ${stockListEn} through the pain, you made me a believer!

[Verse 2: Fierce 125 BPM War-Drum Rapid-Fire 8-Bar Rap Feature!]
[Vocalist - Aggressive 125 BPM 8-Bar Tight Rhyme]
Third things third, send a prayer to the bears who tried to fade my name
Every stop-hunt candle only sharpened up my aim
Holding ${stockListEn} steady while the headlines shake the floor
Twenty-three-hour trading storms can't rattle me no more
Every bitter loss became the fuel inside my veins
Discipline and patience breaking through the heavy chains
${bpm} war drums pounding loud across the street
Thank you for the pain—it made my victory complete!

[Chorus: Full Distorted Guitars, Stomping War Drums & Roaring Choir!]
[Male Vocalist + Arena Backing Vocals]
${hookLineEn}
Riding ${stockListEn} through the pain—you made me a believer, believer!

[Bridge: Stripped-Back Heavy Drum Stomp & Piercing Emotional Roar]
[Male Vocalist]
Last things last, by the grace of the fire and the fight
You're the face of the future, turning red into the light!

[Final Chorus: Maximum 125 BPM Stadium War-Drum Climax!]
[Male Vocalist + Full Thunderous Choir]
${hookLineEn}
Holding ${stockListEn} to the top—PAIN! You made me a believer!

[Outro: Heavy Stomping War Drums & Gritty Echo Fade]
(Boom! Boom! Clap! Believer... forged in the fire!)
[End]`;

  return {
    zh: {
      title: "痛過才懂信仰！多頭信徒 (Believer / 125 BPM 震天戰鼓核爆搖滾重生神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI震天戰鼓搖滾】《痛過才懂信仰！多頭信徒》｜致敬 Imagine Dragons〈Believer〉！125 BPM 爆倉淬鍊重生戰歌`,
        `《痛過才懂信仰！多頭信徒》Believer｜「PAIN! 每次暴跌洗盤都把我練成鋼鐵信徒！」核爆嘶吼神曲`,
        `咚！咚！啪！🥁⚡ 致敬〈Believer〉最炸場台美股暴跌重生戰鼓神曲！`
      ],
      ytDesc: `🥁⚡「痛！(PAIN!) 每次暴跌洗盤都把我練成鋼鐵信徒！(You made me a believer, believer!) 把我打碎再重塑，讓我站上主升段巔峰起舞！」
致敬 Imagine Dragons 全球破二十億播放神曲〈Believer〉，這首《痛過才懂信仰！多頭信徒》獻給每一位熬過爆倉洗盤、抱緊 ${stockList} 把傷疤淬鍊成最強紀律的逆襲贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM B♭ 小調「咚、咚、啪」震天跺腳戰鼓 × 工業迷幻重低音合成器
• 核爆撕裂副歌：「${hookLineZh}」
• First/Second/Third Things 經典連發結構 × 125 BPM 爆倉重生八連押戰鼓快嘴！

💬 哪一次慘痛的停損或大跌，真正把你淬鍊成更強的操盤手？留言區分享 🥁📈！

#台股 #美股 #Believer #ImagineDragons #戰鼓搖滾 #痛過才懂信仰 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "痛過才懂信仰！多頭信徒 (Believer / Bull-Run Believer 125 BPM War-Drum Rock Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Bull-Run Believer (Imagine Dragons 'Believer' Stock Parody) | 125 BPM Stomping War-Drum Rock`,
        `"PAIN! Every Selloff Made Me a Believer!" 🥁⚡ Arena Rock Anthem for Battle-Tested Traders`,
        `Forged in the Crash! 🔥📈 High-Octane 125 BPM Alternative Rock Trader Anthem`
      ],
      ytDesc: `🥁⚡ "PAIN! Every brutal selloff made me a believer, believer! You break me down and build me up into a bull-run achiever!"
Inspired by Imagine Dragons' iconic 125 BPM stomping smash "Believer", this arena anthem celebrates turning trading scars into iron discipline while riding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Bb minor thunderous 'boom-boom-clap' war drums & gritty pulsing synth bass
• Roaring Hook: "${hookLineEn}"
• Classic First/Second/Third Things rapid-fire cadence paired with a fierce 125 BPM rap verse!

💬 Which painful market crash forged you into a stronger trader? Drop it below 🥁📈!

#Believer #ImagineDragons #ArenaRock #TradingMindset #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildHawkNelsonSoldOutPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我全心投入絕不退後！(I'm sold out! All in on my conviction!) 甩開雜音與恐懼的牢籠，這條多頭信仰之路我全力以赴絕不回頭！(I'm sold out!)";
  const hookLineEn =
    currentState.customHook ||
    "I'm sold out—all in on my discipline, never turning back! Shaking off the noise and fear, staying locked upon the track! (Whoa-oh-oh, I'm sold out!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Driving 120 BPM E Minor Electric Guitar Riff & Stadium 'Whoa-oh-oh' Chants (${bpm} BPM)]
[Male Pop-Rock Vocalist + Arena Gang Vocals]
(Whoa-oh-oh! Whoa-oh-oh!)
(不是被洗盤賣光，而是對自己的紀律徹底 Sold Out!)

[Verse 1: Punchy Pop-Rock Drums & Bright Electric Guitar Groove]
[Male Vocalist]
曾經我也被盤面漲跌左右得心慌意亂迷茫
聽著滿街雜音追高殺低把本金越磨越傷
直到我把交易系統刻進心底建立自己的城牆
從今天起徹底覺醒，不再隨波逐流搖晃！

[Pre-Chorus: Rising Guitar Power Chords & Energetic Claps]
[Male Vocalist]
把所有藉口和猶豫全部拋開
聽見電吉他轟鳴響起，屬於贏家的時刻已經到來！

[Chorus: Explosive 120 BPM Arena Pop-Rock Hook & Stadium Choir!]
[Male Vocalist + Gang Vocals]
${hookLineZh}
抱緊 ${stockList} 迎風向前衝，就算千點洗盤也打不倒我的初衷！

[Verse 2: Fiery 120 BPM Pop-Rock 8-Bar Discipline Rap Feature!]
[Vocalist - Crisp Energetic 120 BPM 8-Bar Tight Rhyme]
(Whoa-oh-oh! Sold out!) ${bpm} 拍電吉他點燃全場熱血開戰
別人還在猜明天大盤漲跌猶豫不決打轉
我把 ${stockList} 的基本面研究透徹寫進作戰名單
進場有依據停損有底線，絕不把命運交給運氣去賭盤
二十三小時美股夜盤狂潮襲來照樣從容迎戰
籌碼洗得越兇狠，越能看出誰是真正站在山頂的強悍
為了財富自由的終極目標全力以赴不留遺憾
舉起雙手跟著搖滾鼓點吶喊，這場人生主升段由我親手點燃！

[Chorus: Full Driving Electric Guitars & Soaring Arena Sing-Along!]
[Male Vocalist + Layered Pop-Rock Harmonies]
${hookLineZh}
抱緊 ${stockList} 迎風向前衝，就算千點洗盤也打不倒我的初衷！

[Bridge: Stripped-Back Stadium Claps & Building Guitar Anthemic Climb]
[Male Vocalist + Crowd Claps]
不再半途而廢，不再被市場情緒輕易代替
我對自己的紀律徹底 Sold Out，直到把夢想握在手裡！

[Final Chorus: Maximum 120 BPM Pop-Rock Festival Climax!]
[Male Vocalist + Full Stadium Gang Choir]
${hookLineZh}
手握 ${stockList} 迎向破曉—Whoa-oh-oh, I'm sold out!

[Outro: Driving Guitar Riff & 'Whoa-oh-oh' Crowd Chant Fade]
(Whoa-oh-oh! 全力以赴，絕不回頭—I'm sold out!)
[End]`;

  const lyricsEn = `[Intro: Driving 120 BPM E Minor Electric Guitar Riff & Stadium 'Whoa-oh-oh' Chants (${bpm} BPM)]
[Male Pop-Rock Vocalist + Arena Gang Vocals]
(Whoa-oh-oh! Whoa-oh-oh!)
(Not sold out by the bears—sold out to the vision!)

[Verse 1: Punchy Pop-Rock Drums & Bright Electric Guitar Groove]
[Male Vocalist]
Used to chase every headline spinning blind inside the noise
Letting fear and panic steal away my calm and poise
Then I built my trading rules and drew a fearless line
No more second-guessing—this conviction's finally mine!

[Pre-Chorus: Rising Guitar Power Chords & Energetic Claps]
[Male Vocalist]
Burn the doubts and let the arena guitars roar
Stepping up with everything I'm fighting for!

[Chorus: Explosive 120 BPM Arena Pop-Rock Hook & Stadium Choir!]
[Male Vocalist + Gang Vocals]
${hookLineEn}
Holding ${stockListEn} strong with fire in my eyes
Giving every single trade my heart until the breakout flies!

[Verse 2: Fiery 120 BPM Pop-Rock 8-Bar Discipline Rap Feature!]
[Vocalist - Crisp Energetic 120 BPM 8-Bar Tight Rhyme]
(Whoa-oh-oh! Sold out!) ${bpm} guitars kicking down the doubt today
While the crowd panics loud, I stick to my own way
Studied ${stockListEn} deep before I placed a single bid
Every risk mapped clean—nothing reckless, nothing hid
Twenty-three-hour markets rolling fast around the clock
Iron discipline standing solid as a rock
Not sold out by the bears—I'm sold out to the dream
Hands up to the stadium lights as we rule the green!

[Chorus: Full Driving Electric Guitars & Soaring Arena Sing-Along!]
[Male Vocalist + Layered Pop-Rock Harmonies]
${hookLineEn}
Holding ${stockListEn} strong with fire in my eyes!

[Bridge: Stripped-Back Stadium Claps & Building Guitar Anthemic Climb]
[Male Vocalist + Crowd Claps]
No more halfway trading, no more running from the fight
I'm sold out to my purpose burning fearless in the light!

[Final Chorus: Maximum 120 BPM Pop-Rock Festival Climax!]
[Male Vocalist + Full Stadium Gang Choir]
${hookLineEn}
Riding ${stockListEn} all the way—Whoa-oh-oh, I'm sold out!

[Outro: Driving Guitar Riff & 'Whoa-oh-oh' Crowd Chant Fade]
(Whoa-oh-oh! All in on the discipline—I'm sold out!)
[End]`;

  return {
    zh: {
      title: "全部歐印！絕不回頭 (Sold Out / 120 BPM 熱血流行搖滾信念戰歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI熱血流行搖滾】《全部歐印！絕不回頭》｜致敬 Hawk Nelson〈Sold Out〉！120 BPM 紀律操盤信念戰歌`,
        `《全部歐印！絕不回頭》Sold Out｜「不是被洗盤賣光，而是對信念全力以赴！」120 BPM 體育館搖滾神曲`,
        `Whoa-oh-oh! 🎸🔥 致敬〈Sold Out〉最熱血台美股多頭信念搖滾戰歌！`
      ],
      ytDesc: `🎸🔥「我全心投入絕不退後！(I'm sold out! All in on my conviction!) 甩開雜音與恐懼的牢籠，這條多頭信仰之路我全力以赴絕不回頭！」
致敬 Hawk Nelson 超燃 120 BPM 流行搖滾聖歌〈Sold Out〉，這首《全部歐印！絕不回頭》獻給所有建立交易紀律、抱緊 ${stockList} 全力以赴追求財富自由的行動派戰士！

🎧 曲風與編曲亮點：
• ${bpm} BPM E 小調疾馳清亮電吉他 Riff × 震撼體育館鼓點 × 萬人 Whoa-oh-oh 大合唱
• 超燃熱血副歌：「${hookLineZh}」
• 陽光爆發流行搖滾男主唱 × 120 BPM 紀律操盤八連押搖滾快嘴！

💬 在你的交易紀律裡，哪一條是你絕對「Sold Out」絕不妥協的鐵律？留言區分享 🎸📈！

#台股 #美股 #SoldOut #HawkNelson #流行搖滾 #交易紀律 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "全部歐印！絕不回頭 (Sold Out / All-In Discipline 120 BPM Pop-Rock Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Sold Out To Discipline (Hawk Nelson 'Sold Out' Stock Parody) | 120 BPM Arena Pop-Rock Anthem`,
        `"Not Sold Out by Bears—Sold Out to the Dream!" 🎸🔥 120 BPM Trader Power-Pop Rock`,
        `Whoa-oh-oh! 🙌📈 High-Energy Pop-Rock Conviction Anthem for Disciplined Bulls`
      ],
      ytDesc: `🎸🔥 "I'm sold out—all in on my discipline, never turning back! Shaking off the noise and fear, staying locked upon the track!"
Inspired by Hawk Nelson's electrifying 120 BPM pop-rock anthem "Sold Out", this stadium banger celebrates unwavering conviction and holding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM E minor driving electric guitar riffs, stadium rock drums & 'Whoa-oh-oh' gang chants
• Triumphant Hook: "${hookLineEn}"
• Powerful pop-rock vocals paired with a fiery 120 BPM discipline rap verse!

💬 What's the #1 trading rule you're 100% sold out to? Drop it below 🎸📈!

#SoldOut #HawkNelson #PopRock #TradingDiscipline #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBrunoTalkingMoonPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "深夜星光照亮我的房間，我獨自對著月亮祈禱！(Talking to the moon, trying to get to you!) 盼著這檔愛股何時能 To The Moon 帶我解套，還是我只是個傻瓜對著月光空等紅K破曉！(Talking to the moon!)";
  const hookLineEn =
    currentState.customHook ||
    "Talking to the moon, praying my portfolio flies to the moon! Hoping you're on the other side ready to break out soon—or am I a fool who sits alone talking to the moon?";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Intimate 76 BPM C# Minor Solitary Grand Piano (${bpm} BPM)]
[Male R&B-Soul Vocalist - Tender Emotional Bruno Mars Style]
(凌晨三點的月光灑在螢幕上...)
(看著還沒解套的愛股，我又開始對著月亮說話...)

[Verse 1: Soft Solitary Piano & Aching Soulful Vocals]
[Male Vocalist]
我知道你就在某個均線的彼端等待翻轉
就算這波急殺洗盤讓我的帳面滿身傷痕斑斑
鄰居都笑我瘋了，半夜不睡盯著螢幕獨自感嘆
他們不懂你的基本面，總有一天會帶我衝上雲端！

[Pre-Chorus: Swelling Strings & Deep Soul Drum Entrance]
[Male Vocalist - Rising Emotional Tenor]
每當夜深人靜星光照進螢幕裡
我一個人坐在電腦前，靜靜等著紅K的奇蹟！

[Chorus: Soaring Emotional Belt, Echoing Drums & Sweeping Strings!]
[Male Vocalist - Raw Soulful Belting]
${hookLineZh}
守著 ${stockList} 等到天明也不逃，只求主升段有天聽見我的心跳！

[Verse 2: Heartfelt 76 BPM Midnight Piano Confession Rap!]
[Rapper - Emotional 76 BPM 8-Bar Tight Rhyme over Piano & Strings]
(Oh-oh-oh...) 凌晨三點的房間只剩螢幕散發微光
美股二十三小時夜盤跳動著我的希望與迷茫
翻開 ${stockList} 的線圖一遍又一遍仔細端詳
那些在低點嘲笑我傻的人，永遠不懂長線信仰的分量
多少次想按下停損鍵卻又想起當初進場的夢想
帳面浮虧像烏雲籠罩，卻遮不住財報裡真正的光芒
就算此刻被洗在谷底，我依然對著夜空許下願望
等到主力回頭點火那一天，我要帶著微笑衝上月亮之上！

[Chorus: Full Heart-Wrenching Orchestral Strings & Soulful Falsetto!]
[Male Vocalist + Layered Emotional Harmonies]
${hookLineZh}
守著 ${stockList} 等到天明也不逃，只求主升段有天聽見我的心跳！

[Bridge: Stripped-Back Piano Turning into Piercing High-Note Climax]
[Male Vocalist - Raw Aching High Notes]
Oh, 你是不是也正在地球另一端等著東山再起歸來？
別讓我獨自在夜色裡等待，明天開盤就讓紅K把天空打開！

[Final Chorus: Maximum Emotional Powerhouse Ballad Finale!]
[Male Vocalist + Full Orchestral Swell]
${hookLineZh}
抱緊 ${stockList} 熬過長夜—I'm talking to the moon!

[Outro: Solitary C# Minor Piano Chords & Quiet Whisper]
(Talking to the moon... 總有一天，我們會一起 To The Moon...)
[End]`;

  const lyricsEn = `[Intro: Intimate 76 BPM C# Minor Solitary Grand Piano (${bpm} BPM)]
[Male R&B-Soul Vocalist - Tender Emotional Bruno Mars Style]
(Three AM moonlight glowing across the trading screen...)
(Sitting by myself again, talking to the moon...)

[Verse 1: Soft Solitary Piano & Aching Soulful Vocals]
[Male Vocalist]
I know you're somewhere out there above the moving-average line
Waiting for a breakout spark to make this green run shine
My friends all think I'm crazy watching overnight charts glow
Holding through the heavy dip on conviction they don't know!

[Pre-Chorus: Swelling Strings & Deep Soul Drum Entrance]
[Male Vocalist - Rising Emotional Tenor]
At night when the stars light up my screen so blue
I sit here by myself praying this trend comes true!

[Chorus: Soaring Emotional Belt, Echoing Drums & Sweeping Strings!]
[Male Vocalist - Raw Soulful Belting]
${hookLineEn}
Holding ${stockListEn} through the darkest midnight rain
Waiting for one green candle to wash away the pain!

[Verse 2: Heartfelt 76 BPM Midnight Piano Confession Rap!]
[Rapper - Emotional 76 BPM 8-Bar Tight Rhyme over Piano & Strings]
(Oh-oh-oh...) Three AM glowing in a quiet bedroom space
Twenty-three-hour markets running at a relentless pace
Checking ${stockListEn} on the tape while the city sleeps
Counting every support level that a diamond-hand keeps
Paper losses sting deep when the macro headlines roar
Yet strong fundamentals always settle up the score
Call me a dreamer staring at the lunar light
One big breakout morning turns the whole red chart to bright!

[Chorus: Full Heart-Wrenching Orchestral Strings & Soulful Falsetto!]
[Male Vocalist + Layered Emotional Harmonies]
${hookLineEn}
Holding ${stockListEn} through the darkest midnight rain!

[Bridge: Stripped-Back Piano Turning into Piercing High-Note Climax]
[Male Vocalist - Raw Aching High Notes]
Do you ever hear me calling through the midnight air?
Waiting for that To-The-Moon rally everywhere!

[Final Chorus: Maximum Emotional Powerhouse Ballad Finale!]
[Male Vocalist + Full Orchestral Swell]
${hookLineEn}
Holding ${stockListEn} till the dawn—I'm talking to the moon!

[Outro: Solitary C# Minor Piano Chords & Quiet Whisper]
(Talking to the moon... one day we'll fly to the moon...)
[End]`;

  return {
    zh: {
      title: "對著月亮喊解套 (Talking to the Moon / 76 BPM 深夜鋼琴 R&B 盯盤催淚神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI深夜催淚R&B】《對著月亮喊解套》｜致敬 Bruno Mars〈Talking to the Moon〉！76 BPM 熬夜盯盤 To The Moon 神曲`,
        `《對著月亮喊解套》Talking to the Moon｜「還是我只是個傻瓜對著月光空等紅K破曉？」深夜鋼琴靈魂神曲`,
        `凌晨三點還在盯夜盤？🌙💔 致敬〈Talking to the Moon〉最走心台美股催淚抒情神曲！`
      ],
      ytDesc: `🌙💔「深夜星光照亮我的房間，我獨自對著月亮祈禱！(Talking to the moon, trying to get to you!) 盼著這檔愛股何時能 To The Moon 帶我解套！」
致敬 Bruno Mars 最催淚經典 76 BPM 鋼琴靈魂抒情〈Talking to the Moon〉，這首《對著月亮喊解套》獻給每一位在凌晨三點獨自守著螢幕、抱緊 ${stockList} 靜待黎明紅K破曉的長線信仰者！

🎧 曲風與編曲亮點：
• ${bpm} BPM C♯ 小調孤獨純鋼琴前奏 × 厚實深沉靈魂重鼓與澎湃交響弦樂
• 催淚撕裂副歌：「${hookLineZh}」
• Bruno Mars 風格靈魂男高音 × 76 BPM 深夜守倉八連押走心說唱！

💬 你手上有哪一檔讓你半夜看著月亮祈禱「快點 To The Moon」的愛股？留言區互相取暖 🌙📈！

#台股 #美股 #TalkingToTheMoon #BrunoMars #深夜盯盤 #對著月亮喊解套 #ToTheMoon #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "對著月亮喊解套 (Talking to the Moon / To The Moon 76 BPM Midnight Piano Ballad)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Talking To The Moon (Bruno Mars Stock Parody) | 76 BPM Midnight Trading Piano Soul Ballad`,
        `"Or Am I a Fool Waiting for Green?" 🌙💔 Emotional Piano R&B for Overnight Traders`,
        `3 AM Chart Watching Anthem 🎹🕯️ Heartfelt Soul Ballad for Diamond-Hand Believers`
      ],
      ytDesc: `🌙💔 "Talking to the moon, praying my portfolio flies to the moon! Hoping you're on the other side ready to break out soon..."
Inspired by Bruno Mars' timeless 76 BPM piano-soul ballad "Talking to the Moon", this late-night confession is dedicated to every trader holding ${stockListEn} through the quiet 3 AM sessions!

🎧 Track Highlights:
• ${bpm} BPM C# minor solitary grand piano, deep echoing soul drums & sweeping orchestral strings
• Heartbreaking Hook: "${hookLineEn}"
• Soaring R&B-soul tenor vocals paired with a heartfelt 76 BPM midnight rap confession!

💬 Which stock has you staring at the moon at 3 AM praying for a breakout? Drop it below 🌙📈!

#TalkingToTheMoon #BrunoMars #ToTheMoon #OvernightTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildColdplayHymnWeekendPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "週五收盤獲利全入袋，感覺飛得這麼高！(Feeling drunk and high, so high, so high!) 像天使降臨把紅K點亮整片星海，舉杯敬這場週末慶功派對！(So high, so high!)";
  const hookLineEn =
    currentState.customHook ||
    "Friday close and profits locked—we're feeling drunk and high, so high, so high! Like angels sent from up above, green candles lighting up the sky!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Ethereal Beyoncé-Style Female Diva Vocals & Bold 90 BPM C Minor Piano Chords (${bpm} BPM)]
[Female Gospel Diva]
(Oh, 週五收盤的鐘聲就像天使降臨...)
[Male Vocalist - Clear British Coldplay Style]
(看著滿江紅的帳戶，我們終於等到這場週末慶功！)

[Verse 1: Dramatic Piano Chords & Booming 90 BPM Stadium Groove]
[Male Vocalist]
經歷週一到週五的高低震盪與多空碰撞
熬過深夜財報與非農數據的緊張滾燙
就在我以為行情要熄火陷入迷茫的模樣
一根帶量長紅K像奇蹟般把整個週末點亮！

[Pre-Chorus: Rising Brass Horns & Ethereal Female Harmonies]
[Male Vocalist + Female Backing Vocals]
當紅K衝破雲端，所有的壓力瞬間釋放開來
我們把獲利鎖進口袋，準備迎接最燦爛的週末舞台！

[Chorus: Explosive 90 BPM Orchestral Brass Drop & Stadium Sing-Along!]
[Male Vocalist + Female Diva Choir]
${hookLineZh}
抱緊 ${stockList} 一起飛向雲端，這份榮耀屬於撐過洗盤的每個人！(So high, so high!)

[Verse 2: Uplifting 90 BPM Orchestral Arena Rap Feature!]
[Rapper - Confident 90 BPM 8-Bar Tight Rhyme over Piano & Strings]
(Oh-oh-oh! So high!) 禮拜一開盤洗盤洗得讓人心煩
禮拜三期權結算多空激烈對戰
看著 ${stockList} 幾度回測關鍵支撐線考驗膽量極限
多少人砍在阿呆谷卻錯過後面的主升段狂歡
我們守住紀律不追高不亂砍，把籌碼穩穩握在手腕
等到週五尾盤外資回頭大買拉出一片紅海燦爛
關掉看盤軟體把咖啡換成慶功香檳斟滿
${bpm} 拍史詩戰鼓敲響，這個週末我們就是最瀟灑的贏家典範！

[Chorus: Full Sweeping Strings, Brass & Euphoric Festival Choir!]
[Male Vocalist + Ethereal Female Diva Harmonies]
${hookLineZh}
抱緊 ${stockList} 一起飛向雲端，舉杯敬這場週末慶功派對！(So high, so high!)

[Bridge: Stripped-Back Piano & Soaring Male-Female Duet]
[Female Diva + Male Vocalist]
Oh, 讓繽紛的紅K像灑紅節的煙火灑滿天際
放下螢幕裡的起起落落，今夜我們只管盡情呼吸！

[Final Chorus: Maximum 90 BPM Stadium Anthem Climax!]
[Male Vocalist + Full Festival Gospel Choir]
${hookLineZh}
手握 ${stockList} 迎向陽光—Feeling drunk and high, so high, so high!

[Outro: Bold Piano Chords & Ethereal Vocal Fade]
(So high, so high... 週五收盤紅K滿載，週末慶功愉快！)
[End]`;

  const lyricsEn = `[Intro: Ethereal Beyoncé-Style Female Diva Vocals & Bold 90 BPM C Minor Piano Chords (${bpm} BPM)]
[Female Gospel Diva]
(Oh, angel sent from up above... Friday's closing bell is ringing...)
[Male Vocalist - Clear British Coldplay Style]
(Look at the green tape—we finally made it to the weekend!)

[Verse 1: Dramatic Piano Chords & Booming 90 BPM Stadium Groove]
[Male Vocalist]
Oh, Friday bell rings like an angel sent from up above
You know you make my whole portfolio light up with love
When I was bruised from Monday's dip and macro storms grew cold
You poured a breakout candle turning red charts into gold!

[Pre-Chorus: Rising Brass Horns & Ethereal Female Harmonies]
[Male Vocalist + Female Backing Vocals]
Now watch the green lights shooting across the sky
We made it through the week—now let the profits fly!

[Chorus: Explosive 90 BPM Orchestral Brass Drop & Stadium Sing-Along!]
[Male Vocalist + Female Diva Choir]
${hookLineEn}
Holding ${stockListEn} strong as the stadium choirs rise
Cheers to the weekend win beneath the golden skies!

[Verse 2: Uplifting 90 BPM Orchestral Arena Rap Feature!]
[Rapper - Confident 90 BPM 8-Bar Tight Rhyme over Piano & Strings]
(Oh-oh-oh! So high!) Monday started choppy trying to shake us off the track
Midweek headlines swinging wild, yet we never looked back
Held ${stockListEn} steady while the weak hands ran away
Kept our risk clean and waited for the breakout day
Twenty-three-hour markets tested every single nerve
Now Friday's closing bell delivers what the disciplined deserve
Close the trading app and raise a glass up to the night
${bpm} BPM of victory—the weekend's shining bright!

[Chorus: Full Sweeping Strings, Brass & Euphoric Festival Choir!]
[Male Vocalist + Ethereal Female Diva Harmonies]
${hookLineEn}
Holding ${stockListEn} strong as the stadium choirs rise!

[Bridge: Stripped-Back Piano & Soaring Male-Female Duet]
[Female Diva + Male Vocalist]
Paint the town in bright confetti as the violins soar
Leave the charts behind tonight—we won the weekly war!

[Final Chorus: Maximum 90 BPM Stadium Anthem Climax!]
[Male Vocalist + Full Festival Gospel Choir]
${hookLineEn}
Riding ${stockListEn} into the weekend—so high, so high!

[Outro: Bold Piano Chords & Ethereal Vocal Fade]
(So high, so high... green close, happy weekend!)
[End]`;

  return {
    zh: {
      title: "週末獲利慶功聖歌 (Hymn For The Weekend / 90 BPM 史詩鋼琴銅管慶功神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩慶功聖歌】《週末獲利慶功聖歌》｜致敬 Coldplay〈Hymn For The Weekend〉！90 BPM 週五收盤紅K狂歡神曲`,
        `《週末獲利慶功聖歌》Hymn For The Weekend｜「週五收盤獲利全入袋，感覺飛得這麼高！」鋼琴銅管萬人聖歌`,
        `撐過一週洗盤終於週末慶功！🥂📈 致敬〈Hymn For The Weekend〉最燃台美股慶功戰歌！`
      ],
      ytDesc: `🥂🎹「週五收盤獲利全入袋，感覺飛得這麼高！(Feeling drunk and high, so high, so high!) 像天使降臨把紅K點亮整片星海，舉杯敬這場週末慶功派對！」
致敬 Coldplay 經典 90 BPM 史詩流行聖歌〈Hymn For The Weekend〉，這首《週末獲利慶功聖歌》獻給每一位熬過一週激烈洗盤、抱緊 ${stockList} 迎來週五紅K收盤的贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM C 小調震撼鋼琴和弦 × Beyoncé 風格空靈女神和聲 × 史詩交響銅管弦樂
• 萬人齊唱副歌：「${hookLineZh}」
• Chris Martin 風格清澈嗓音 × 90 BPM 週末慶功八連押史詩說唱！

💬 這週哪一檔股票讓你週末可以安心舉杯慶功？留言區一起分享 🥂📈！

#台股 #美股 #HymnForTheWeekend #Coldplay #週末慶功 #週五收盤 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "週末獲利慶功聖歌 (Hymn For The Weekend / Friday Close 90 BPM Arena Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Hymn For The Green Weekend (Coldplay 'Hymn For The Weekend' Stock Parody) | 90 BPM Arena Anthem`,
        `"Friday Close & Profits Locked!" 🥂📈 90 BPM Orchestral Pop Trader Celebration`,
        `So High, So High! 🎹🔥 Epic Piano & Brass Weekend Victory Song for Bulls`
      ],
      ytDesc: `🥂🎹 "Friday close and profits locked—we're feeling drunk and high, so high, so high! Like angels sent from up above, green candles lighting up the sky!"
Inspired by Coldplay's iconic 90 BPM arena smash "Hymn For The Weekend", this orchestral celebration is dedicated to everyone holding ${stockListEn} into a victorious Friday close!

🎧 Track Highlights:
• ${bpm} BPM C minor bold piano chords, ethereal diva backing harmonies & soaring orchestral brass
• Euphoric Hook: "${hookLineEn}"
• Clear arena vocals paired with an uplifting 90 BPM orchestral rap verse!

💬 Which stock earned your weekend celebration this week? Drop it below 🥂📈!

#HymnForTheWeekend #Coldplay #FridayClose #TradingVictory #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildFloRidaWhistlePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "吹響多頭的哨音，Let me know! (Blow the bull-run whistle, baby, let me know!) 跟著陽光節奏慢慢佈局絕不急躁，紅K一路起飛我們吹著口哨數鈔票！";
  const hookLineEn =
    currentState.customHook ||
    "Can you blow the bull-run whistle, baby, whistle baby, let me know! We start real slow on the breakout floor and watch the green candles grow!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Bright 104 BPM Acoustic Guitar Strumming & Iconic Catchy Whistled Melody (${bpm} BPM)]
[Male Pop-Rapper - Smooth Breezy Flo Rida Style]
(Whistle melody plays... 輕快口哨響起！)
(別緊張，跟著陽光節奏慢慢來，We start real slow!)

[Chorus: Sunny Catchy Whistle Hook & Bouncy 104 BPM Pop-Rap Beat!]
[Male Vocalist + Layered Sunny Harmonies]
${hookLineZh}
抱緊 ${stockList} 心情超逍遙，不用追高殺低也能把獲利穩穩打包！

[Verse 1: Smooth Rhythmic Pop-Rap Groove & Crisp Acoustic Guitar]
[Male Pop-Rapper]
早上九點開盤喝口咖啡吹著口哨沒煩惱
看著五檔委買委賣跳動節奏剛剛好
別人追在最高點滿頭大汗心臟快跳掉
我照著紀律分批上車順勢躺贏最逍遙！

[Pre-Chorus: Catchy Whistle Riff & Rising Claps]
[Male Vocalist]
聽這口哨一響起，資金開始回流點燃
放輕鬆別緊張，跟著這股多頭暖風一起揚帆！

[Chorus: Full Breezy Whistle Melody & Feel-Good Pop Groove!]
[Male Vocalist + Sunny Choir]
${hookLineZh}
抱緊 ${stockList} 心情超逍遙，不用追高殺低也能把獲利穩穩打包！

[Verse 2: Laid-Back Confident Flo Rida Style 8-Bar Party Rap!]
[Male Pop-Rapper - Smooth 104 BPM 8-Bar Tight Rhyme]
(Whistle! Whistle! Let's go!) 從台北早盤一路吹到華爾街夜盤登場
二十三小時行情不斷電，我卻絲毫不見慌張
把 ${stockList} 放進口袋裡當作長線核心寶藏
盤中洗盤像海風吹過，根本吹不倒我的防線城牆
Start real slow，不開爆槓桿就能睡得安穩香甜到天亮
等到量能放大突破箱型，獲利曲線自然衝上雲霄之上
空頭還在論壇裡吵架，我們早已吹著口哨把勝果收進囊
${bpm} 拍陽光節奏響起，這場多頭派對我們笑得最敞亮！

[Bridge: Stripped-Back Acoustic Guitar & Iconic Whistle Solo]
[Male Vocalist]
只要把心態放平，就能聽懂市場最溫柔的呼吸
輕輕吹響這聲口哨，下一波主升段正準備帶來驚喜！

[Final Chorus: Maximum Sunny Whistle Anthem & Clap-Along Climax!]
[Male Vocalist + Full Sunny Backing Choir]
${hookLineZh}
手握 ${stockList} 吹著口哨一路向前跑—Blow the bull-run whistle, let me know!

[Outro: Iconic Whistled Melody & Acoustic Guitar Fade]
(Whistle melody fades out... 慢慢佈局，輕鬆數鈔票！)
[End]`;

  const lyricsEn = `[Intro: Bright 104 BPM Acoustic Guitar Strumming & Iconic Catchy Whistled Melody (${bpm} BPM)]
[Male Pop-Rapper - Smooth Breezy Flo Rida Style]
(Iconic sunny whistle melody plays...)
(Take it easy, feel the breeze—we start real slow!)

[Chorus: Sunny Catchy Whistle Hook & Bouncy 104 BPM Pop-Rap Beat!]
[Male Vocalist + Layered Sunny Harmonies]
${hookLineEn}
Holding ${stockListEn} cool under sunny skies so bright
Whistling all the way to profits from the morning to the night!

[Verse 1: Smooth Rhythmic Pop-Rap Groove & Crisp Acoustic Guitar]
[Male Pop-Rapper]
Morning bell rings bright, sipping coffee while I whistle on the beat
Watching volume build up steady from the coolest trading seat
Others chasing every spike while I keep my entry slow
When the breakout whistles loud, everybody's gonna know!

[Pre-Chorus: Catchy Whistle Riff & Rising Claps]
[Male Vocalist]
Just put your fear aside and feel that sunny groove
The chart is lining up—now watch the leaders move!

[Chorus: Full Breezy Whistle Melody & Feel-Good Pop Groove!]
[Male Vocalist + Sunny Choir]
${hookLineEn}
Holding ${stockListEn} cool under sunny skies so bright
Whistling all the way to profits from the morning to the night!

[Verse 2: Laid-Back Confident Flo Rida Style 8-Bar Party Rap!]
[Male Pop-Rapper - Smooth 104 BPM 8-Bar Tight Rhyme]
(Whistle! Whistle! Let's go!) From Taipei morning light to the New York overnight
Twenty-three-hour markets rolling smooth and feeling right
Got ${stockListEn} locked inside my bag with zero stress
Every noisy headline dip is just another chance to bless
We start real slow, scaling in without a reckless bet
No margin calls, no sleepless nights, no panic or regret
Hear that sunny whistle riding smooth across the tape
Breezing past the bears while the bull run takes shape!

[Bridge: Stripped-Back Acoustic Guitar & Iconic Whistle Solo]
[Male Vocalist]
Keep your cool, take it slow, let the acoustic rhythm play
One sweet whistle on the breakout and the bulls own the day!

[Final Chorus: Maximum Sunny Whistle Anthem & Clap-Along Climax!]
[Male Vocalist + Full Sunny Backing Choir]
${hookLineEn}
Riding ${stockListEn} cool and easy—whistle baby, let me know!

[Outro: Iconic Whistled Melody & Acoustic Guitar Fade]
(Sunny whistle melody fades out... start real slow and watch it grow!)
[End]`;

  return {
    zh: {
      title: "吹響多頭的哨音 (Whistle / 104 BPM 陽光木吉他口哨輕鬆數錢神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI陽光口哨神曲】《吹響多頭的哨音》｜致敬 Flo Rida〈Whistle〉！104 BPM 木吉他輕鬆數錢佛系贏家戰歌`,
        `《吹響多頭的哨音》Whistle｜「慢慢佈局絕不急躁，吹著口哨數鈔票！」104 BPM 超洗腦口哨 Pop-Rap`,
        `喝咖啡吹口哨就能躺贏？😙📈 致敬〈Whistle〉最Chill台美股多頭神曲！`
      ],
      ytDesc: `😙🎸「吹響多頭的哨音，Let me know! (Blow the bull-run whistle, baby!) 跟著陽光節奏慢慢佈局絕不急躁，紅K一路起飛我們吹著口哨數鈔票！」
致敬 Flo Rida 史上最洗腦 104 BPM 陽光口哨神曲〈Whistle〉，這首《吹響多頭的哨音》獻給所有拒絕焦慮追高、抱緊 ${stockList} 輕鬆喝咖啡順勢數錢的佛系贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM A 小調／C 大調清爽陽光木吉他掃弦 × 超洗腦口哨主旋律
• 輕鬆上癮副歌：「${hookLineZh}」
• Flo Rida 風格慵懶自信八連押流行說唱 × 零壓力多頭心態！

💬 你最喜歡哪一檔讓你買完就能安心喝咖啡吹口哨的愛股？留言區分享 😙📈！

#台股 #美股 #Whistle #FloRida #口哨神曲 #陽光電音 #佛系投資 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "吹響多頭的哨音 (Whistle / Bull-Run Whistle 104 BPM Sunny Pop-Rap Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Bull-Run Whistle (Flo Rida 'Whistle' Stock Parody) | 104 BPM Sunny Acoustic Pop-Rap Anthem`,
        `"We Start Real Slow!" 😙📈 104 BPM Catchy Whistle Banger for Stress-Free Traders`,
        `Sipping Coffee & Counting Gains! 🎸🌴 Feel-Good Whistle Pop-Rap Trader Anthem`
      ],
      ytDesc: `😙🎸 "Can you blow the bull-run whistle, baby, whistle baby, let me know! We start real slow on the breakout floor and watch the green candles grow!"
Inspired by Flo Rida's iconic 104 BPM sunny whistle smash "Whistle", this breezy pop-rap anthem celebrates stress-free scaling into leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM bright acoustic guitar strumming, iconic catchy whistle lead & bouncy pop-rap groove
• Breezy Hook: "${hookLineEn}"
• Smooth Flo Rida-style 8-bar rhythmic rap verse for calm, disciplined winners!

💬 Which stock lets you sip coffee and whistle through market swings? Drop it below 😙📈!

#Whistle #FloRida #PopRap #StressFreeTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildUsherDjGotUsFallinPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為今晚主力 DJ 讓我又愛上這波多頭！(The DJ got us fallin' in love again!) 雙手舉高跟著紅K節奏盡情搖擺，就像今晚是人生最瘋狂的派對！(Like it's the last night of our lives!)";
  const hookLineEn =
    currentState.customHook ||
    "'Cause baby tonight, the market DJ got us fallin' in love again! Hands up high on the green-candle floor—like it's the last night of our lives!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Gleaming 120 BPM G Minor Euro-Club Synth Lead & Pumping Four-on-the-Floor Kick (${bpm} BPM)]
[Male R&B Vocalist - Silky Usher Style + Hype Ad-libs]
(Yeah man! 多頭回來了！So we back in the market!)
(二十三小時美股夜盤不打烊，全場把手機舉高一起跳！)

[Verse 1: Smooth Rhythmic Club-Pop Groove & Silky Male R&B Vocals]
[Male Vocalist]
我們又回到這座不眠的看盤俱樂部現場搖擺
紅K從地板一根根拉升點亮全場的霓虹光彩
把昨天的震盪與猶豫全都鎖在舞池門外
主力點火節奏一響起多頭的派對重新盛開！

[Pre-Chorus: Rising Electro Synth Sweep & Snare Build]
[Male Vocalist - Building Falsetto]
別管空頭在旁邊怎麼喊叫，今晚量能已經全面引爆
雙手舉高跟著 ${bpm} 拍重鼓一起起跳，把帳戶的熱度徹底燃燒！

[Chorus: Explosive 120 BPM Euro-Club Drop & Soaring R&B Falsetto Hook!]
[Male Vocalist + Euphoric Club Harmonies]
${hookLineZh}
抱緊 ${stockList} 絕不鬆開，讓帳面獲利跟著電音一起嗨！
Yeah, baby tonight—主力 DJ 點火讓我再次愛上這片紅海！

[Verse 2: High-Energy Pitbull Style Party Rap Feature!]
[Rapper - Explosive 120 BPM Pitbull Party Flow, 8-Bar Tight Rhyme]
(Mr. Wall Street! Dale! Uno, dos, tres, cuatro!) 全場目光鎖定螢幕中央
美股二十三小時夜盤不打烊，台美雙邊行情接力開唱
抱緊 ${stockList} 站上最閃耀的主流聚光燈方向
空軍還在猜頂部在哪裡，我們的獲利早已衝破天花板之上
Hear no FUD, see no fear，雜音和恐慌全部關在門外遠方
別人追高殺低慌張失措，我們踩著 ${bpm} 拍節奏穩穩擴張
籌碼洗得越乾淨拉得越狂妄，主升段一啟動誰也別想阻擋
把香檳打開舉杯慶祝，今晚這場多頭派對由我們全場稱王！

[Chorus: Full Pumping 120 BPM Dance-Pop Club Climax!]
[Male Vocalist + Layered Stadium Choir]
${hookLineZh}
抱緊 ${stockList} 絕不鬆開，讓帳面獲利跟著電音一起嗨！

[Bridge: Stripped-Back Shimmering Synth Pads & Soulful Falsetto Climb]
[Male Vocalist]
把所有懷疑都丟在過去，只管跟著紅K的旋律呼吸
3、2、1—燈光全開重低音落下，今晚我們就是全場唯一！

[Final Chorus: Maximum 120 BPM Hands-Up Club Anthem Finale!]
[Male Vocalist + Pitbull Hype Ad-libs + Full Club Choir]
${hookLineZh}
手握 ${stockList} 跟著節奏搖擺—The DJ got us fallin' in love again! (Dale!)

[Outro: Gleaming Synth Riff & Four-on-the-Floor Kick Fade]
(Fallin' in love again... 主力 DJ 點火，今晚紅K舞池不打烊！)
[End]`;

  const lyricsEn = `[Intro: Gleaming 120 BPM G Minor Euro-Club Synth Lead & Pumping Four-on-the-Floor Kick (${bpm} BPM)]
[Male R&B Vocalist - Silky Usher Style + Hype Ad-libs]
(Yeah man! The bulls are back! So we back in the market!)
(Twenty-three-hour trading live—hands up high on the floor tonight!)

[Verse 1: Smooth Rhythmic Club-Pop Groove & Silky Male R&B Vocals]
[Male Vocalist]
So we back in the market, watch the green candles rock from side to side
Volume surging on the tape as the bulls come back to ride
Leave yesterday's red panic locked outside the trading floor
The rhythm drops at ${bpm} and we're ready for much more!

[Pre-Chorus: Rising Electro Synth Sweep & Snare Build]
[Male Vocalist - Building Falsetto]
Hands up high as the breakout starts to glow
Feel the four-on-the-floor kick stealing the whole show!

[Chorus: Explosive 120 BPM Euro-Club Drop & Soaring R&B Falsetto Hook!]
[Male Vocalist + Euphoric Club Harmonies]
${hookLineEn}
Holding ${stockListEn} tight as the neon lights ignite
Yeah, baby tonight—the bull-run DJ got us fallin' in love tonight!

[Verse 2: High-Energy Pitbull Style Party Rap Feature!]
[Rapper - Explosive 120 BPM Pitbull Party Flow, 8-Bar Tight Rhyme]
(Mr. Wall Street! Dale! Uno, dos, tres, cuatro!) Twenty-three hours and the club don't close
From Taipei morning to New York night watch how the money flows
Locked into ${stockListEn} while the bears start losing sleep
Every dip gets bought right back as the liquidity runs deep
Hear no FUD, see no fear, we only read the trend
Riding ${bpm} BPM with no intention to pretend
Pop the champagne on the breakout when the volume hits the sky
Hands up to the ceiling—this bull run's flying high!

[Chorus: Full Pumping 120 BPM Dance-Pop Club Climax!]
[Male Vocalist + Layered Stadium Choir]
${hookLineEn}
Holding ${stockListEn} tight as the neon lights ignite!

[Bridge: Stripped-Back Shimmering Synth Pads & Soulful Falsetto Climb]
[Male Vocalist]
Take the trend, nothing to fear, let the synth lead take control
Three, two, one—drop the bass and let the green run whole!

[Final Chorus: Maximum 120 BPM Hands-Up Club Anthem Finale!]
[Male Vocalist + Pitbull Hype Ad-libs + Full Club Choir]
${hookLineEn}
Riding ${stockListEn} all night—the DJ got us fallin' in love again! (Dale!)

[Outro: Gleaming Synth Riff & Four-on-the-Floor Kick Fade]
(Fallin' in love again... green candles lighting up the club!)
[End]`;

  return {
    zh: {
      title: "主力 DJ 讓我又愛上這波多頭 (DJ Got Us Fallin' In Love / 120 BPM 夜店電音狂歡神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI夜店電音】《主力 DJ 讓我又愛上這波多頭》｜致敬 Usher & Pitbull〈DJ Got Us Fallin' In Love〉120 BPM 紅K派對神曲`,
        `《主力 DJ 讓我又愛上這波多頭》｜美股 23 小時夜盤不打烊！120 BPM R&B 假音 × Pitbull 派對快嘴`,
        `So we back in the market! 🎧📈 致敬〈DJ Got Us Fallin' In Love〉最嗨台美股多頭電音戰歌！`
      ],
      ytDesc: `🎧💘「因為今晚主力 DJ 讓我又愛上這波多頭！(The DJ got us fallin' in love again!) 雙手舉高跟著紅K節奏盡情搖擺，就像今晚是人生最瘋狂的派對！」
致敬 Usher ft. Pitbull 經典 120 BPM 夜店派對神曲〈DJ Got Us Fallin' In Love〉，這首《主力 DJ 讓我又愛上這波多頭》獻給在 23 小時不打烊的美股與台股戰場上，抱緊 ${stockList} 跟著主流節奏盡情狂歡的多頭玩家！

🎧 曲風與編曲亮點：
• ${bpm} BPM G 小調 2010s 歐陸夜店電音合成器 Lead × 強勁四拍重鼓 Drop
• 超洗腦全場舉手副歌：「${hookLineZh}」
• Usher 風格絲滑 R&B 假音高音 × Pitbull 風格 Mr. Wall Street 八連押派對快嘴！

💬 哪一檔飆股的紅K突破讓你「重新愛上股市」？留言區一起喊出來 🎧📈！

#台股 #美股 #DJGotUsFallinInLove #Usher #Pitbull #夜店電音 #美股23小時交易 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "主力 DJ 讓我又愛上這波多頭 (DJ Got Us Fallin' In Love / 120 BPM Club Bull-Run Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Market DJ Got Us Fallin' In Love (Usher ft. Pitbull Stock Parody) | 120 BPM Euro-Club Bull-Run Anthem`,
        `"So We Back in the Market!" 🎧📈 120 BPM 23-Hour Trading Club Banger`,
        `Mr. Wall Street! Dale! 🔥🪩 High-Energy Dance-Pop & Pitbull-Style Trader Anthem`
      ],
      ytDesc: `🎧💘 "'Cause baby tonight, the market DJ got us fallin' in love again! Hands up high on the green-candle floor—like it's the last night of our lives!"
Inspired by Usher & Pitbull's iconic 120 BPM club smash "DJ Got Us Fallin' In Love", this euphoric dance-pop anthem celebrates 23-hour markets and riding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM G minor gleaming Euro-club synth lead, pumping four-on-the-floor kick & hands-up risers
• Euphoric Hook: "${hookLineEn}"
• Silky R&B falsetto vocals paired with an explosive Pitbull-style 8-bar party rap verse!

💬 Which stock breakout made you fall in love with the bull market all over again? Drop it below 🎧📈!

#DJGotUsFallinInLove #Usher #Pitbull #DancePop #23HourTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildSiaMoveYourBodyPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "讓資金動起來，讓資金動起來！(Move your money, move your body!) 甩開通膨的陰霾，今晚紅K舞池由我們全場主宰！";
  const hookLineEn =
    currentState.customHook ||
    "Move your money, move your body—get into the flow! Outrun inflation tonight on the bull-market floor below!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Hypnotic 128 BPM Bb Minor Exotic Synth Riff & Building Electronic Pulse (${bpm} BPM)]
[Female Vocalist - Raw Raspy Powerhouse Sia Style]
(Move your money, move your money! 別讓資金在銀行裡沉睡！)

[Verse 1: Punchy Dance-Pop Groove & Dramatic Raspy Vocals]
[Female Vocalist]
你的K線就像一首詩，跳動著多頭的呼吸
今晚就讓我成為你的節奏，跟上量能的軌跡
別把現金鎖在定存裡，眼睜睜看著通膨把它吃去
睜大雙眼看懂資金輪動，屬於強者的舞池正在開啟！

[Pre-Chorus: Rapid Snare Roll & Rising Electro Tension]
[Female Vocalist]
打開帳戶把警戒線全部點燃引爆！
跟著 ${bpm} 拍狂暴重低音，全場一起起跳！

[Chorus: Explosive 128 BPM Electro-House Drop & Soaring Raspy Belt!]
[Female Vocalist + Layered EDM Choir]
${hookLineZh}
別再原地發呆，抱緊 ${stockList} 跟著主流一起搖擺！
讓獲利動起來，讓帳戶動起來！(Move your body, move your body!)

[Verse 2: High-Octane 128 BPM Club Anthem Rap Feature!]
[Vocalist - Crisp 128 BPM 8-bar tight-rhyming club flow]
(Move it! Move it!) 活水資金四處奔騰，主流族群一棒接一棒
昨天還在恐慌殺盤，今天就見強勢股率先亮燈衝上
看著 ${stockList} 帶量突破，籌碼換手乾淨利落絕不慌張
定存利率追不上物價飛漲，只有優質資產能替你把財富撐亮
別怕市場偶爾震盪搖晃，順著趨勢律動就能穩穩站在多頭中央
每次資金輪動都是派對開場，節奏踩對了帳戶自然節節高漲
把猶豫跟恐懼全都甩在舞池外面的遠方
${bpm} 拍重低音轟炸全場，讓複利跟著節拍一路狂飆發光！

[Chorus: Full Thunderous EDM Bass Drop & Exotic Synth Lead!]
[Female Vocalist + Club Harmonies]
${hookLineZh}
抱緊 ${stockList} 甩開陰霾，今晚紅K舞池由我們主宰！

[Bridge: Stripped-Back Exotic Synth Riff & Raw Belting Build]
[Female Vocalist]
聽見多頭的心跳，正在螢幕裡瘋狂咆哮！
3、2、1—把你的部位跟節奏一起徹底引爆！

[Final Chorus: Maximum 128 BPM Electro-House Festival Climax!]
[Female Vocalist + Full Festival Choir]
${hookLineZh}
手握 ${stockList} 跟著趨勢搖擺—Move your money, move your body!

[Outro: Exotic Synth Riff & Heavy Kick Fade]
(Move your body... 讓資金動起來，全場多頭狂歡！)
[End]`;

  const lyricsEn = `[Intro: Hypnotic 128 BPM Bb Minor Exotic Synth Riff & Building Electronic Pulse (${bpm} BPM)]
[Female Vocalist - Raw Raspy Powerhouse Sia Style]
(Move your money, move your body! Don't let your cash sleep tonight!)

[Verse 1: Punchy Dance-Pop Groove & Dramatic Raspy Vocals]
[Female Vocalist]
Your chart is poetry, speak to me, let me read the trend
Tonight I'll be your rhythm as the green candles ascend
Don't leave your cash asleep while inflation eats it slow
Step onto the bull-run floor and watch the volume glow!

[Pre-Chorus: Rapid Snare Roll & Rising Electro Tension]
[Female Vocalist]
Turn the bass up loud as the breakout sparks the fire!
Riding ${bpm} BPM—taking portfolios higher!

[Chorus: Explosive 128 BPM Electro-House Drop & Soaring Raspy Belt!]
[Female Vocalist + Layered EDM Choir]
${hookLineEn}
Holding ${stockListEn} strong where the real leaders go!
Move your body, move your body—let the green light show!

[Verse 2: High-Octane 128 BPM Club Anthem Rap Feature!]
[Vocalist - Crisp 128 BPM 8-bar tight-rhyming club flow]
(Move it! Move it!) Liquidity rotating fast across the hottest names
Yesterday's red panic turning into breakout flames
Locking into ${stockListEn} as the volume starts to roar
Cash sitting idle never wins a bull-run war
Feel the four-on-the-floor kick shaking every bear away
Riding sector momentum through the close of the day
No hesitation on the beat when the signal turns bright
Compounding every move under the ${bpm} lights!

[Chorus: Full Thunderous EDM Bass Drop & Exotic Synth Lead!]
[Female Vocalist + Club Harmonies]
${hookLineEn}
Holding ${stockListEn} strong where the real leaders go!

[Bridge: Stripped-Back Exotic Synth Riff & Raw Belting Build]
[Female Vocalist]
Feel the heartbeat of the tape rising up inside!
Three, two, one—let the bull-run rhythm collide!

[Final Chorus: Maximum 128 BPM Electro-House Festival Climax!]
[Female Vocalist + Full Festival Choir]
${hookLineEn}
Riding ${stockListEn} all night—Move your money, move your body!

[Outro: Exotic Synth Riff & Heavy Kick Fade]
(Move your body... keep your capital in motion!)
[End]`;

  return {
    zh: {
      title: "讓資金動起來 (Move Your Body / 128 BPM 狂暴電音舞池輪動神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI狂暴電音】《讓資金動起來》｜致敬 Sia〈Move Your Body〉！128 BPM 拒絕通膨資金輪動舞池神曲`,
        `《讓資金動起來》Move Your Body｜「別讓現金在銀行裡沉睡！」128 BPM 鐵肺電音戰歌`,
        `跟著主流節奏動起來！⚡💸 致敬〈Move Your Body〉最炸場台美股電音神曲！`
      ],
      ytDesc: `⚡💸「讓資金動起來，讓資金動起來！(Move your money, move your body!) 甩開通膨的陰霾，今晚紅K舞池由我們全場主宰！」
致敬 Sia 超炸場 128 BPM 電音神曲〈Move Your Body (Single Mix)〉，這首《讓資金動起來》獻給每一位不甘被通膨吞噬、順著資金輪動抱緊 ${stockList} 讓資產高速運轉的行動派贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM B♭ 小調異國迷幻合成器 Riff × 狂暴 Electro-House 重低音 Drop
• 超燃洗腦副歌：「${hookLineZh}」
• Sia 風格撕裂沙啞鐵肺女高音 × 128 BPM 資金輪動八連押電音快嘴！

💬 你覺得這波資金輪動下一個最會動起來的主流族群是哪一塊？留言區分享 ⚡📈！

#台股 #美股 #MoveYourBody #Sia #狂暴電音 #抗通膨 #資金輪動 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "讓資金動起來 (Move Your Body / Move Your Money 128 BPM EDM Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Move Your Money (Sia 'Move Your Body' Stock Parody) | 128 BPM Electro-House Inflation-Beater Anthem`,
        `"Don't Leave Cash Asleep!" ⚡💸 128 BPM EDM Club Banger for Sector Rotation`,
        `Riding Liquidity Waves! 🪩📈 High-Octane 128 BPM Electro-Pop Trader Anthem`
      ],
      ytDesc: `⚡💸 "Move your money, move your body—get into the flow! Outrun inflation tonight on the bull-market floor below!"
Inspired by Sia's explosive 128 BPM Single Mix smash "Move Your Body", this club banger celebrates keeping capital active in leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Bb minor exotic synth riff, thunderous Electro-House drop & rapid snare builds
• Electrifying Hook: "${hookLineEn}"
• Raw raspy powerhouse vocals paired with a high-energy 128 BPM club rap verse!

💬 Which sector is catching the biggest liquidity rotation right now? Drop it below ⚡📈!

#MoveYourBody #Sia #ElectroHouse #BeatInflation #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildDelaceyDreamItPossiblePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我會奔跑，我會攀登，我會展翅翱翔！(I will run, I will climb, I will soar!) 跌倒過才懂怎麼飛翔，當夢想成真誰也無法阻擋！(Dream it possible!)";
  const hookLineEn =
    currentState.customHook ||
    "I will run, I will climb, I will soar—I'm undefeated! It's not until you fall that you truly learn to fly—Dream it possible!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Graceful 120 BPM Flowing Grand Piano Arpeggios & Warm Rising Strings (${bpm} BPM)]
[Female Vocalist - Crystalline Soaring Delacey Style]
(I will run, I will climb, I will soar... 跌過才懂得飛翔，讓複利夢想成真！)

[Verse 1: Intimate Expressive Vocals Over Flowing Grand Piano]
[Female Vocalist]
我曾從幾萬塊起步，對著滿屏數字許下願望
經歷過熊市的漫長黑夜，也扛過帳戶腰斬的迷惘
每次跌倒我都把眼淚擦乾，抬頭依然仰望星光
因為我知道只要紀律不散，終會迎來破曉的曙光！

[Chorus: Sweeping Cinematic Orchestra, Booming Pop Drums & Soaring Female Belt!]
[Female Vocalist + Uplifting Backing Choir]
${hookLineZh}
絕不被打敗，抱緊 ${stockList} 迎向萬丈光芒！(I'm undefeated!)
過去的虧損只是養分，絕不會定義我的未來模樣！

[Verse 2: Inspirational 120 BPM Cinematic Piano-Pop Rap Feature!]
[Vocalist - Crisp 120 BPM 8-bar tight-rhyming uplifting flow]
(Unstoppable!) 誰說普通上班族就不能翻轉命運的起點站
我把每份薪水精打細算，定期定額買進未來十年賽道不偷懶
別人笑我動作太慢，嫌我守著 ${stockList} 沒有當沖的刺激感
我卻看懂複利這座雪山，需要時間跟耐心一層一層慢慢疊滿
跌過停損才學會敬畏風險，熬過震盪才懂什麼叫作波瀾不驚的坦然
把每一次回測當作起跳踏板，讓資產曲線如鋼琴音階一路往上攀
不求奇蹟從天降，只信腳踏實地就能把星辰大海全都收進心坎
當複利齒輪開始高速運轉，全世界都將見證這場夢想成真的奇觀！

[Chorus: Full Cinematic Strings, Grand Piano & Euphoric Drum Impact!]
[Female Vocalist + Full Choir]
${hookLineZh}
抱緊 ${stockList} 絕不退讓，當夢想成真誰也無法阻擋！

[Bridge: Stripped-Back Grand Piano Breakdown -> Soaring High-Note Climax!]
[Female Vocalist]
只有跌落谷底，才真正學會逆風飛起的勇氣！
當信念化作雙翼，財富自由不再遙不可及—Unstoppable!

[Final Chorus: Maximum Orchestral Electropop & Soaring Soprano Climax!]
[Female Vocalist + Layered Angelic Choir]
${hookLineZh}
手握 ${stockList} 照亮漫天星光—Dream it possible!

[Outro: Graceful Grand Piano Arpeggios Fade]
(Dream it possible... 夢想成真，勢不可擋！)
[End]`;

  const lyricsEn = `[Intro: Graceful 120 BPM Flowing Grand Piano Arpeggios & Warm Rising Strings (${bpm} BPM)]
[Female Vocalist - Crystalline Soaring Delacey Style]
(I will run, I will climb, I will soar... Dream it possible!)

[Verse 1: Intimate Expressive Vocals Over Flowing Grand Piano]
[Female Vocalist]
I started with a modest dream and charts lit up at night
Survived the brutal winter bears to chase the morning light
Every drawdown left a mark that taught me how to stand
Building up my future now with discipline in hand!

[Chorus: Sweeping Cinematic Orchestra, Booming Pop Drums & Soaring Female Belt!]
[Female Vocalist + Uplifting Backing Choir]
${hookLineEn}
Holding ${stockListEn} through the storm, yeah, I believe it!
Unstoppable across the sky!

[Verse 2: Inspirational 120 BPM Cinematic Piano-Pop Rap Feature!]
[Vocalist - Crisp 120 BPM 8-bar tight-rhyming uplifting flow]
(Unstoppable!) Every paycheck invested while the doubters laugh and spend
Stacking ${stockListEn} patiently as compounding starts to bend
No overnight casino bets, no chasing hollow hype
Just steady focus every day until the harvest's ripe
Learned my lessons from the crashes, turned the scars into my wings
Watching quiet consistency deliver bigger things
From a tiny seed of savings to a skyline made of stars
The past was just the training ground—the future now is ours!

[Chorus: Full Cinematic Strings, Grand Piano & Euphoric Drum Impact!]
[Female Vocalist + Full Choir]
${hookLineEn}
Holding ${stockListEn} through the storm, yeah, I believe it!

[Bridge: Stripped-Back Grand Piano Breakdown -> Soaring High-Note Climax!]
[Female Vocalist]
It's not until you fall that you rise above the ground!
When your dreams come alive, nothing holds you down!

[Final Chorus: Maximum Orchestral Electropop & Soaring Soprano Climax!]
[Female Vocalist + Layered Angelic Choir]
${hookLineEn}
Stacking ${stockListEn} toward the stars—Dream it possible!

[Outro: Graceful Grand Piano Arpeggios Fade]
(Dream it possible... unstoppable!)
[End]`;

  return {
    zh: {
      title: "跌過才懂飛翔，複利夢想成真 (Dream It Possible / 120 BPM 史詩鋼琴交響勵志聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩交響】《跌過才懂飛翔，複利夢想成真》｜致敬 Delacey〈Dream It Possible〉！財富自由勵志聖歌 (${bpm} BPM)`,
        `《跌過才懂飛翔，複利夢想成真》Dream It Possible｜「從幾萬塊起步，用時間把複利疊成星海！」120 BPM 鋼琴神曲`,
        `獻給堅持定期定額的你！🌟🎹 致敬〈Dream It Possible〉最動人台美股夢想成真聖歌！`
      ],
      ytDesc: `🌟🎹「我會奔跑，我會攀登，我會展翅翱翔！(I will run, I will climb, I will soar!) 跌倒過才懂怎麼飛翔，當夢想成真誰也無法阻擋！(Dream it possible!)」
致敬 Delacey 感動無數人的 120 BPM 史詩鋼琴交響聖歌〈Dream It Possible〉，這首《跌過才懂飛翔，複利夢想成真》獻給每一位從小額起步、靠紀律與耐心抱緊 ${stockList} 走向財富自由的追夢人！

🎧 曲風與編曲亮點：
• ${bpm} BPM 優雅流暢純鋼琴分解和弦 × 澎湃史詩交響弦樂 × 磅礴電子流行鼓點
• 震撼穿透副歌：「${hookLineZh}」
• 清亮高亢女高音 × 勵志複利夢想八連押說唱！

💬 你在投資路上立下的終極「夢想成真」目標是什麼？留言區寫下來給未來的自己 🌟📈！

#台股 #美股 #DreamItPossible #Delacey #夢想成真 #複利 #財富自由 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "跌過才懂飛翔，複利夢想成真 (Dream It Possible / Unstoppable Compounding Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Dream It Possible (Financial Freedom Compounding Parody) | 120 BPM Orchestral Piano Pop Anthem`,
        `"Not Until You Fall That You Fly!" 🌟🎹 From Small Savings to Unstoppable Wealth`,
        `Compounding Dreams Into Reality! 🎻📈 Uplifting 120 BPM Cinematic Pop Anthem`
      ],
      ytDesc: `🌟🎹 "I will run, I will climb, I will soar—I'm undefeated! It's not until you fall that you truly learn to fly—Dream it possible!"
Inspired by Delacey's iconic 120 BPM orchestral piano anthem "Dream It Possible", this uplifting track celebrates steadily compounding ${stockListEn} into financial freedom!

🎧 Track Highlights:
• ${bpm} BPM flowing grand piano arpeggios exploding into sweeping orchestral strings & epic pop drums
• Soaring Anthem Hook: "${hookLineEn}"
• Crystalline female vocals paired with an inspiring 8-bar compounding rap verse!

💬 What financial milestone are you dreaming into reality? Drop it below 🌟📈!

#DreamItPossible #Delacey #FinancialFreedom #Compounding #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAdeleRollingDeepPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我們本可擁有一切！(We could have had it all!) 在深水洗盤裡翻滾淬鍊絕不妥協！(Rolling in the deep!)";
  const hookLineEn =
    currentState.customHook ||
    "We could have had it all—rolling in the deep! You had the market in your hand, now watch the bears fall off their feet!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Iconic 105 BPM C Minor Muted Acoustic Guitar Strumming & Building Floor-Tom Stomp (${bpm} BPM)]
[Female Soul Vocalist - Raw Powerhouse Adele Style]
(There's a fire starting in my heart... 這把復仇之火，在深水區正式點燃！)

[Verse 1: Gritty Blues-Soul Vocals Over Driving Muted Acoustic Guitar]
[Female Vocalist]
有一把火在我胸口燃燒到極限
穿透陰霾把整張K線圖都照得清晰可見
終於看穿你那些畫大餅的利多謊言
別低估我承受過的每一次回檔跟考驗！

[Pre-Chorus: Thunderous Floor-Tom Stomps & Rhythmic Handclaps]
[Female Vocalist + Backing Vocals]
盤面留下的傷痕提醒著我別再盲目慌張
你把散戶當成提款機，卻逼出了我最硬的肩膀！

[Chorus: Explosive Heavy Piano Chords, Gospel Choir & Soaring Soul Belt!]
[Female Vocalist + Gospel Backing Choir]
${hookLineZh}
莊家曾把籌碼握在掌心裡戲謔，如今換我用 ${stockList} 把空頭防線徹底撕裂！

[Verse 2: Fierce 105 BPM Blues-Soul Stomp Rap Feature!]
[Vocalist - Crisp 105 BPM 8-bar tight-rhyming gritty soul flow]
(You're gonna wish you never met me!) 跌破年線那天，整個市場哭喊著世界末日來到
融資斷頭令一張張寄出，多少人在阿呆谷把籌碼全部砍掉
我卻在深水區屏住呼吸，盯著 ${stockList} 的基本面冷靜思考
每一滴血汗換來的紀律，都變成我反擊最致命的利爪跟大砲
主力你越是砸盤恐嚇，我越是分批低接把底倉悄悄築牢
等到籌碼沉澱完畢，一根長紅突破直接把空軍老巢端掉
你以為把我按在深水裡就能讓我乖乖求饒
抱歉，這把靈魂之火今天就要讓全華爾街聽見我的咆哮！

[Chorus: Full Thunderous Drums, Gospel Choir & Raw Powerhouse Vocals!]
[Female Vocalist + Full Gospel Choir]
${hookLineZh}
抱緊 ${stockList} 迎戰黑夜，看我把這波逆轉勝寫進史冊這頁！

[Bridge: Stripped-Back Handclaps Only & Gospel Call-and-Response Climax!]
[Female Vocalist + Gospel Choir]
(Claps only!) 砸下所有空單吧！(Throw your soul through every open door!)
數著我的獲利一路往上開！(Count your blessings to find what you look for!)
把每一次挫敗化作王牌，今晚紅K之火燒盡所有陰霾！

[Final Chorus: Maximum Gospel Soul & Stomping Drum Explosion!]
[Female Vocalist + Full Gospel Choir]
${hookLineZh}
手握 ${stockList} 絕地反殺一切—Rolling in the deep!

[Outro: Final Stomping Drum Hit & Soulful Vocal Echo]
(Rolling in the deep... 深水淬鍊，王者歸來！)
[End]`;

  const lyricsEn = `[Intro: Iconic 105 BPM C Minor Muted Acoustic Guitar Strumming & Building Floor-Tom Stomp (${bpm} BPM)]
[Female Soul Vocalist - Raw Powerhouse Adele Style]
(There's a fire starting in my heart... forged in the deep!)

[Verse 1: Gritty Blues-Soul Vocals Over Driving Muted Acoustic Guitar]
[Female Vocalist]
There's a fire starting in my heart tonight
Reaching a fever pitch, bringing every chart to light
Finally I can see right through your fake-out game
Don't underestimate the grit forged in the flame!

[Pre-Chorus: Thunderous Floor-Tom Stomps & Rhythmic Handclaps]
[Female Vocalist + Backing Vocals]
The scars of every crash remind me how to stand
You tried to shake my shares right out of my hand!

[Chorus: Explosive Heavy Piano Chords, Gospel Choir & Soaring Soul Belt!]
[Female Vocalist + Gospel Backing Choir]
${hookLineEn}
Holding ${stockListEn} strong while the nervous traders weep!

[Verse 2: Fierce 105 BPM Blues-Soul Stomp Rap Feature!]
[Vocalist - Crisp 105 BPM 8-bar tight-rhyming gritty soul flow]
(You're gonna wish you never shorted me!) Margin calls ringing while the panic hit the floor
Weak hands dumping bargains straight out of the door
I held my breath underwater, studying the core
Stacking ${stockListEn} while the headlines screamed war
Every brutal drawdown sharpened up my sight
Built an iron fortress in the middle of the night
When the volume flipped green and broke above the line
That deep-water grit turned into pure gold shine!

[Chorus: Full Thunderous Drums, Gospel Choir & Raw Powerhouse Vocals!]
[Female Vocalist + Full Gospel Choir]
${hookLineEn}
Holding ${stockListEn} strong while the nervous traders weep!

[Bridge: Stripped-Back Handclaps Only & Gospel Call-and-Response Climax!]
[Female Vocalist + Gospel Choir]
(Handclaps only!) Throw your shorts through every open door!
Count the green candles rising from the floor!
Turn my drawdown into fire—watch the breakout roar!

[Final Chorus: Maximum Gospel Soul & Stomping Drum Explosion!]
[Female Vocalist + Full Gospel Choir]
${hookLineEn}
Stacking ${stockListEn} past the storm—Rolling in the deep!

[Outro: Final Stomping Drum Hit & Soulful Vocal Echo]
(Rolling in the deep... forged in fire, born to win!)
[End]`;

  return {
    zh: {
      title: "深水洗盤裡的怒火 (Rolling in the Deep / 105 BPM 藍調靈魂戰鼓反擊神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI藍調靈魂】《深水洗盤裡的怒火》｜致敬 Adele〈Rolling in the Deep〉！105 BPM 戰鼓福音絕地反擊神曲`,
        `《深水洗盤裡的怒火》Rolling in the Deep｜「在深水區低接反殺空頭！」105 BPM 撕裂靈魂戰歌`,
        `別小看扛過股災的散戶！🔥🥁 致敬葛萊美神曲〈Rolling in the Deep〉最震撼台美股反擊神曲！`
      ],
      ytDesc: `🔥🥁「我們本可擁有一切！(We could have had it all!) 在深水洗盤裡翻滾淬鍊絕不妥協！(Rolling in the deep!)」
致敬 Adele 橫掃葛萊美的 105 BPM 藍調靈魂神曲〈Rolling in the Deep〉，這首《深水洗盤裡的怒火》獻給每一位熬過跌破年線恐慌、在深水區分批低接 ${stockList} 迎來絕地大反攻的狠角色！

🎧 曲風與編曲亮點：
• ${bpm} BPM C 小調悶音木吉他刷弦 × 震撼地板跺腳戰鼓 × 澎湃福音大合唱
• 撕裂爆發靈魂副歌：「${hookLineZh}」
• Adele 風格渾厚女聲 × 105 BPM 藍調戰鼓八連押復仇說唱！

💬 你最難忘的一次「在深水區勇敢低接、最後大賺反殺」是哪一檔？留言區分享 🔥📈！

#台股 #美股 #RollingInTheDeep #Adele #藍調靈魂 #深水低接 #絕地反擊 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "深水洗盤裡的怒火 (Rolling in the Deep / Deep-Water Comeback Soul Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Rolling in the Deep Drawdown (Adele Stock Market Parody) | 105 BPM Blues-Soul Gospel Comeback Anthem`,
        `"Forged in the Deep!" 🔥🥁 Buying Quality Stocks Underwater While Bears Celebrate Early`,
        `Blues-Soul Short Squeeze! 🎸📈 105 BPM Stomp & Gospel Choir Trader Anthem`
      ],
      ytDesc: `🔥🥁 "We could have had it all—rolling in the deep! Holding ${stockListEn} strong while the nervous traders weep!"
Inspired by Adele's iconic 105 BPM blues-soul smash "Rolling in the Deep", this powerhouse anthem celebrates surviving brutal drawdowns and roaring back stronger!

🎧 Track Highlights:
• ${bpm} BPM C minor muted acoustic guitar, thunderous floor-tom stomps & soaring gospel choir
• Explosive Soul Hook: "${hookLineEn}"
• Raw powerhouse vocals paired with a gritty 8-bar blues-soul stomp rap verse!

💬 What was your greatest underwater comeback trade? Drop your ticker below 🔥📈!

#RollingInTheDeep #Adele #BluesSoul #ComebackTrade #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAvaMaxSaltPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我早流乾了鹽分，一滴眼淚都絕不浪費！(I'm all out of salt, I'm not gonna cry!) 主力想騙我砍在地板？門都沒有，絕不給你機會！";
  const hookLineEn =
    currentState.customHook ||
    "Oh, I'm all out of salt, I'm not gonna cry! Won't give the bears what they want—watch my green candles fly!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Sparkling 128 BPM F# Major Disco Strings, Pulsing Synth Bass & Four-on-the-Floor Club Beat (${bpm} BPM)]
[Female Pop Diva - Fierce Ava Max Style]
(Oh, I'm all out of salt! 主力別想逼我流一滴淚！)

[Verse 1: Confident Disco-Pop Groove & Shimmering Synths]
[Female Vocalist]
昨夜大盤跳水千點，多少人嚇到原地放棄
莊家等著看我崩潰停損，演著最老套的洗盤把戲
可是我化好妝換上戰袍，把恐慌情緒全丟進垃圾桶裡
打開帳戶加碼 ${stockList}，今晚的舞池由我重新定義！

[Pre-Chorus: Sweeping Disco Strings & Snare Build]
[Female Vocalist]
你想看我跌倒求饒？抱歉那套對我早就無效！
我把眼淚擦乾，準備好迎接紅K全線引爆！

[Chorus: Explosive 128 BPM Disco-Dance-Pop Drop & Powerhouse Diva Hook!]
[Female Vocalist + Shimmering Layered Harmonies]
${hookLineZh}
今晚紅K霓虹閃耀全場，抱緊 ${stockList} 直接起飛！
就算震盪再大也笑著乾杯，這場牛市舞池由我稱霸收尾！

[Verse 2: Fierce 128 BPM Disco-Pop Queen Rap Feature!]
[Female Vocalist - Crisp 128 BPM 8-bar tight-rhyming club flow]
(Oh, watch me shine!) 以前看綠K心跳漏拍，現在看回檔只覺得真香
市場恐慌指數飆高，正好讓我在低檔把籌碼通通掃光
管他分析師天天嚇唬人，說什麼泡沫破滅即將崩盤收場
我只信 ${stockList} 的硬核實力，踩著 ${bpm} 拍節奏穩步往上
虧損的眼淚早在去年流光，留下的全是鑽石般的膽量
誰敢在這裡放空挑釁，等著看軋空火車把你碾出球場
迪斯可燈球照亮漲停板，帳戶翻紅的畫面比鑽石還亮
舉起香檳致敬這場大反攻，女王的部位永遠站在多頭中央！

[Chorus: Full Glittering Disco Strings & Heavy Four-on-the-Floor Beat!]
[Female Vocalist + Club Choir]
${hookLineZh}
抱緊 ${stockList} 直接起飛—I'm all out of salt, I'm not gonna cry!

[Bridge: Stripped-Back Synth Pulse & Soaring Diva Modulation]
[Female Vocalist]
一滴淚都不流，這點震盪根本不算難關！
當鐘聲再次響起，看我把紅K煙火點燃全場狂歡！

[Final Chorus: Maximum 128 BPM Disco-Pop Fireworks Climax!]
[Female Vocalist + Full Layered Diva Harmonies]
${hookLineZh}
手握 ${stockList} 閃耀漲停舞台—I'm all out of salt tonight!

[Outro: Disco Strings & Synth Bass Fade]
(All out of salt... 一滴淚都不流，全場多頭稱王！)
[End]`;

  const lyricsEn = `[Intro: Sparkling 128 BPM F# Major Disco Strings, Pulsing Synth Bass & Four-on-the-Floor Club Beat (${bpm} BPM)]
[Female Pop Diva - Fierce Ava Max Style]
(Oh, I'm all out of salt! Bears can't make me shed a tear tonight!)

[Verse 1: Confident Disco-Pop Groove & Shimmering Synths]
[Female Vocalist]
Last night the market crashed a thousand points to test my nerve
Bears waiting for a panic dump, watching every curve
Put my armor on, wiped the red screen from my sight
Stacking ${stockListEn} on the dip—I'm owning this floor tonight!

[Pre-Chorus: Sweeping Disco Strings & Snare Build]
[Female Vocalist]
You wanna see me panic-sell? Sorry, I'm not playing that game!
Dry eyes, diamond hands—turning volatility into flame!

[Chorus: Explosive 128 BPM Disco-Dance-Pop Drop & Powerhouse Diva Hook!]
[Female Vocalist + Shimmering Layered Harmonies]
${hookLineEn}
Dancing on the bull-run floor holding ${stockListEn} tight!
All out of salt, I'm glowing under the neon lights tonight!

[Verse 2: Fierce 128 BPM Disco-Pop Queen Rap Feature!]
[Female Vocalist - Crisp 128 BPM 8-bar tight-rhyming club flow]
(Oh, watch me shine!) Used to sweat on every red bar, now I buy the fear
While the headlines scream collapse, my vision stays crystal clear
Locking in ${stockListEn} on the ${bpm} disco beat
Shorts getting squeezed while I turn up the heat
Shed all my paper-hands tears back in the bear-market past
Built a fortress of conviction that's designed to outlast
Disco lights flashing green across the trading hall
No salt left to cry—watch the short sellers fall!

[Chorus: Full Glittering Disco Strings & Heavy Four-on-the-Floor Beat!]
[Female Vocalist + Club Choir]
${hookLineEn}
Dancing on the bull-run floor holding ${stockListEn} tight!

[Bridge: Stripped-Back Synth Pulse & Soaring Diva Modulation]
[Female Vocalist]
Not a single tear left for a fake-out dip!
Hands on the wheel, I never lose my grip!
Turn the disco up loud—let the breakout rip!

[Final Chorus: Maximum 128 BPM Disco-Pop Fireworks Climax!]
[Female Vocalist + Full Layered Diva Harmonies]
${hookLineEn}
Holding ${stockListEn} past the stars—I'm all out of salt tonight!

[Outro: Disco Strings & Synth Bass Fade]
(All out of salt... dry eyes, diamond hands!)
[End]`;

  return {
    zh: {
      title: "眼淚早已流乾，絕不交出籌碼 (Salt / 128 BPM 迪斯可電音女王覺醒神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI迪斯可電音】《眼淚早已流乾，絕不交出籌碼》｜致敬 Ava Max〈Salt〉！128 BPM 鐵肺女王抗洗盤神曲`,
        `《眼淚早已流乾，絕不交出籌碼》Salt｜「一滴鹽都不剩！主力別想逼我砍在地板！」128 BPM 舞池神曲`,
        `越跌越冷靜！💎🔥 致敬洗腦舞曲〈Salt〉最霸氣台美股女王覺醒戰歌！`
      ],
      ytDesc: `💎🔥「我早流乾了鹽分，一滴眼淚都絕不浪費！(I'm all out of salt, I'm not gonna cry!) 主力想騙我砍在地板？門都沒有，絕不給你機會！」
致敬 Ava Max 閃耀 128 BPM 迪斯可電音舞曲〈Salt〉，這首《眼淚早已流乾，絕不交出籌碼》獻給每一位歷經熊市淬鍊、面對震盪照樣優雅加碼 ${stockList} 的鑽石手女王與王者！

🎧 曲風與編曲亮點：
• ${bpm} BPM F# 大調閃耀迪斯可弦樂 × 強勁四拍 Dance-Pop 重鼓 × 霓虹合成器
• 霸氣洗腦副歌：「${hookLineZh}」
• 鐵肺女王高音 × 128 BPM 迪斯可八連押反擊快嘴！

💬 經歷過幾次股災後，你現在看大盤大跌是不是也已經「眼淚流乾、內心毫無波瀾」？留言區簽到 💎📈！

#台股 #美股 #Salt #AvaMax #迪斯可電音 #鑽石手 #抗洗盤 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "眼淚早已流乾，絕不交出籌碼 (Salt / All Out of Salt Diamond-Hands Disco Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `All Out of Salt (Ava Max Stock Market Parody) | 128 BPM Glittering Disco-Pop Diamond-Hands Anthem`,
        `"Not Gonna Cry on a Red Day!" 💎🔥 128 BPM Disco-Pop Anthem for Unshakeable Traders`,
        `Dry Eyes & Diamond Hands! 🪩📈 Fierce 128 BPM Dance-Pop Trader Banger`
      ],
      ytDesc: `💎🔥 "Oh, I'm all out of salt, I'm not gonna cry—won't give the bears what they want, watch my green candles fly!"
Inspired by Ava Max's glittering 128 BPM disco-pop smash "Salt", this fierce club anthem celebrates buying the dip on ${stockListEn} without shedding a tear!

🎧 Track Highlights:
• ${bpm} BPM F# major sparkling disco strings, pulsing synth bass & four-on-the-floor club beat
• Fierce Diva Hook: "${hookLineEn}"
• Powerhouse pop vocals paired with a sassy 8-bar disco-pop rap verse!

💬 What crash forged your unshakeable diamond hands? Drop your story below 💎📈!

#Salt #AvaMax #DiscoPop #DiamondHands #BuyTheDip #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildChainsmokersJustLikeThisPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我不要當什麼神話英雄在K線裡拼命硬扛，我要的就只是這樣！(I want something just like this!) Doo-doo-doo, doo-doo-doo!";
  const hookLineEn =
    currentState.customHook ||
    "Just a steady winning trend I can hold and never miss—Oh, I want something just like this! Doo-doo-doo, doo-doo-doo!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Warm 103 BPM B Minor Dreamy Electric Piano Chords & Soft Finger Snaps (${bpm} BPM)]
[Male Vocalist - Warm Chris Martin British Style]
(Doo-doo-doo, doo-doo-doo... 不必當少年股神，穩穩複利就像這樣！)

[Verse 1: Intimate Storytelling Vocals Over Pulsing Warm Piano]
[Male Vocalist]
我讀過華爾街的神話跟無數投資筆記
巴菲特的複利奇蹟，還有索羅斯的精準狙擊
少年股神三天翻倍，量化機構的超級算力
可我照鏡子看了看，我根本沒有那種超能力！

[Pre-Chorus: Rising Snare & Warm Synth Swell]
[Male Vocalist]
市場問我想去哪裡，想承擔多大的風險重量？
我說我不要什麼奇蹟神話，只想睡得安穩心不慌！

[Chorus: Lush Euphoric Future Bass Supersaw Drop & Iconic "Doo-Doo-Doo!"]
[Male Vocalist + Dreamy Vocal Chops]
${hookLineZh}
只要一檔看懂的龍頭好股，陪我把資產慢慢養壯！
抱著 ${stockList} 穩穩領航，財富自由就像這樣！

[Verse 2: Smooth 103 BPM Dreamy Future Bass Rap Feature!]
[Male Vocalist / Rapper - Smooth 103 BPM 8-bar tight-rhyming reflective flow]
(Oh, I want something just like this!) 別人整天追高殺低，盯著當沖五分線滿頭大汗
我卻泡杯熱咖啡，看著 ${stockList} 的季報安心吃飯
不羨慕誰靠期權一夜暴富，也不怕盤中洗盤風雲變幻
每月薪水定期定額投入，讓時間當我最強的複利夥伴
沒有內線消息也沒關係，好公司的護城河最值得稱讚
把噪音跟焦慮全都關掉，心態穩住才不會被主力騙單
走過牛熊交替的春夏秋冬，帳戶曲線悄悄一路往上攀
原來最頂級的投資浪漫，就是這種不慌不忙的簡單！

[Chorus: Full Sidechained Future Bass Supersaw & Stadium Claps!]
[Male Vocalist + Layered Harmonies]
${hookLineZh}
陪著 ${stockList} 走過風浪，穩穩翻倍就像這樣！

[Bridge: Soaring Coldplay-Style Electric Guitar Solo & Starlight Arena Build!]
[Instrumental Break: Bright Echoing Arena Electric Guitar Solo]
[Male Vocalist + Stadium Choir]
不需要超能力，也能把未來親手打開！
穩穩抱著對的標的，就是最耀眼的王牌！

[Final Chorus: Maximum Euphoric Future Bass + Electric Guitar Climax!]
[Male Vocalist + Full Arena Singalong]
${hookLineZh}
手握 ${stockList} 穩穩長大—Oh, I want something just like this!

[Outro: Warm Electric Piano & Vocal Chops Fade]
(Doo-doo-doo, doo-doo-doo... 穩穩複利，就像這樣！)
[End]`;

  const lyricsEn = `[Intro: Warm 103 BPM B Minor Dreamy Electric Piano Chords & Soft Finger Snaps (${bpm} BPM)]
[Male Vocalist - Warm Chris Martin British Style]
(Doo-doo-doo, doo-doo-doo... No superhero hype, just steady wealth like this!)

[Verse 1: Intimate Storytelling Vocals Over Pulsing Warm Piano]
[Male Vocalist]
I've been reading books of Wall Street legends old and bold
Buffett's compounding empires and Soros strikes of gold
Quant machines with lightning speed, day-traders hitting highs
Clearly I don't see myself up in those mythic skies!

[Pre-Chorus: Rising Snare & Warm Synth Swell]
[Male Vocalist]
She said, where'd you wanna go? How much risk you wanna take?
I'm not looking for a gamble or a lucky lottery break!

[Chorus: Lush Euphoric Future Bass Supersaw Drop & Iconic "Doo-Doo-Doo!"]
[Male Vocalist + Dreamy Vocal Chops]
${hookLineEn}
Some simple compounder, something I can trust like this!
Holding ${stockListEn}—I want something just like this!

[Verse 2: Smooth 103 BPM Dreamy Future Bass Rap Feature!]
[Male Vocalist / Rapper - Smooth 103 BPM 8-bar tight-rhyming reflective flow]
(Oh, I want something just like this!) Folks sweating over zero-DTE options losing sleep at night
While I sip my morning coffee keeping my horizon bright
No secret insider tips, no chasing hype or meme
Just stacking ${stockListEn} inside a steady compounding dream
Dollar-costing every month through the sunshine and the rain
Letting quality and earnings wash away the choppy pain
No superhero powers needed just to beat the noisy game
Calm conviction in my pocket—quiet wealth instead of fame!

[Chorus: Full Sidechained Future Bass Supersaw & Stadium Claps!]
[Male Vocalist + Layered Harmonies]
${hookLineEn}
Holding ${stockListEn}—I want something just like this!

[Bridge: Soaring Coldplay-Style Electric Guitar Solo & Starlight Arena Build!]
[Instrumental Break: Bright Echoing Arena Electric Guitar Solo]
[Male Vocalist + Stadium Choir]
No magic crystal ball, just patience and the plan
Holding steady through the storm—building wealth the way I can!

[Final Chorus: Maximum Euphoric Future Bass + Electric Guitar Climax!]
[Male Vocalist + Full Arena Singalong]
${hookLineEn}
Stacking ${stockListEn} year by year—Oh, I want something just like this!

[Outro: Warm Electric Piano & Vocal Chops Fade]
(Doo-doo-doo, doo-doo-doo... Something just like this!)
[End]`;

  return {
    zh: {
      title: "我只想穩穩賺，就像這樣 (Something Just Like This / 103 BPM Future Bass 佛系複利聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI夢幻電音】《我只想穩穩賺，就像這樣》｜致敬 Chainsmokers & Coldplay〈Something Just Like This〉！佛系存股神曲 (${bpm} BPM)`,
        `《我只想穩穩賺，就像這樣》Something Just Like This｜「不必當少年股神，穩穩複利就像這樣！」103 BPM Future Bass 聖歌`,
        `不當衝也能財富自由！✨🎸 致敬破 23 億神曲〈Something Just Like This〉最治癒台美股複利神曲！`
      ],
      ytDesc: `✨🎸「我不要當什麼神話英雄在K線裡拼命硬扛，我要的就只是這樣！(I want something just like this!) Doo-doo-doo!」
致敬 The Chainsmokers & Coldplay 經典 103 BPM Future Bass 聖歌〈Something Just Like This〉，這首《我只想穩穩賺，就像這樣》獻給每一位不追高不躁進、定期定額抱緊 ${stockList} 享受安穩複利的聰明投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM B 小調溫暖夢幻電鋼琴前奏 × 寬廣 Future Bass Supersaw 合成器 Drop
• 超治癒洗腦副歌：「${hookLineZh}」
• 溫柔英倫男聲 × 八連押佛系複利說唱 × Coldplay 風格史詩清亮電吉他 Solo！

💬 你最想「不慌不忙穩穩抱十年」的安心好股是哪一檔？留言區分享 ✨📈！

#台股 #美股 #SomethingJustLikeThis #Chainsmokers #Coldplay #FutureBass #定期定額 #佛系投資 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "我只想穩穩賺，就像這樣 (Something Just Like This / Steady Compounding Future Bass)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Something Just Like This (Steady Compounding Future Bass Parody) | 103 BPM Chainsmokers & Coldplay Style`,
        `"No Superhero Hype!" ✨🎸 103 BPM Future Bass Anthem for Calm Long-Term Investors`,
        `Quiet Wealth Over Gambling! 🎹📈 Euphoric Electropop & Arena Guitar Trader Anthem`
      ],
      ytDesc: `✨🎸 "Just a steady winning trend I can hold and never miss—Oh, I want something just like this! Doo-doo-doo!"
Inspired by The Chainsmokers & Coldplay's iconic 103 BPM Future Bass anthem "Something Just Like This", this feel-good track celebrates calmly compounding ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM B minor warm electric piano intro dropping into lush Future Bass supersaw chords
• Iconic Feel-Good Hook: "${hookLineEn}"
• Warm British-style vocals, smooth 8-bar compounding rap & soaring arena electric guitar solo!

💬 Which steady compounder lets you sleep peacefully at night? Drop your ticker below ✨📈!

#SomethingJustLikeThis #TheChainsmokers #Coldplay #FutureBass #LongTermInvesting #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildScriptHallOfFamePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "站上股神名人堂！(Standing in the Hall of Fame!) 全世界都會記住你的名字在榜上閃亮！(And the world's gonna know your name!)";
  const hookLineEn =
    currentState.customHook ||
    "Standing in the Hall of Fame! And Wall Street's gonna know your name! 'Cause you burn with the brightest flame, never folding in the game!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Iconic 85 BPM G Minor Driving Piano Riff, Cinematic Strings & Booming Kick (${bpm} BPM)]
[Male Pop-Rock Vocalist - Passionate The Script Style + Hip-Hop Ad-libs]
(Yeah, you can be the greatest! 小散戶也能站上股神名人堂！)

[Verse 1: Determined Piano-Driven Storytelling & Rising Orchestral Tension]
[Male Vocalist]
你可以成為最強，把所有看衰的聲音全都擋在門外遠方
你可以扛住千點崩盤，在別人恐懼時把籌碼收進胸膛
你可以把紀律刻在心上，像巴菲特一樣用時間把複利擦亮
你可以不靠內線明牌，靠雙眼讀懂財報與趨勢的真章！

[Chorus: Sweeping Cinematic Strings & Triumphant Stadium Anthem Hook!]
[Male Vocalist + Uplifting Choir]
${hookLineZh}
因為你的信念比熊市更滾燙，抱緊 ${stockList} 絕不投降！
你將會站上名人堂，把小散戶的傳奇寫在華爾街的牆上！

[Verse 2: Inspirational will.i.am-Style Pop-Rap Feature!]
[Male Rapper - Determined 85 BPM 8-bar tight-rhyming motivational flow]
(Be a champion!) 曾經我也爆倉虧損，蹲在螢幕前懷疑自己
聽信過太多假老師帶單，把辛苦存的本金白白送出去
但我沒有從此認命離場，反而把每一次教訓刻成交易日記
研究產業週期跟資金流向，鎖定 ${stockList} 用耐心佈局到底
風控止損當作盾牌，順勢加碼就是最鋒利的武器
不求一夜暴富的運氣，只信複利十年磨一劍的奇蹟
就算大盤天天震盪洗盤，我的心態早已練成鋼鐵般的定力
等鐘聲敲響終局那一刻，全世界都將見證草根股神的逆襲！

[Chorus: Full Orchestral Strings, Driving Piano & Stadium Drums!]
[Male Vocalist + Male Rapper + Choir]
${hookLineZh}
因為你的信念比熊市更滾燙，抱緊 ${stockList} 絕不投降！
你將會站上股神名人堂！

[Bridge: Iconic "Be a Champion!" Rhythmic Build & Stadium Chant]
[Both Vocalists + Crowd]
做個投資家！(Be a champion!) 做個實踐者！(Be a champion!)
每天早起看財報不嫌煩，把每張K線當作修煉的考卷！
別等奇蹟從天而降，你的每一筆紀律都在替自己加冕！
(You'll be on the walls of the Hall of Fame!)

[Final Chorus: Maximum Cinematic Orchestra & Crowd Singalong Climax!]
[Male Vocalist + Male Rapper + Full Choir]
${hookLineZh}
手握 ${stockList} 寫下不敗傳奇—Standing in the Hall of Fame!

[Outro: Iconic Piano Riff Fade & Distant Stadium Cheer]
(Be a champion... 站上屬於你的股神名人堂！)
[End]`;

  const lyricsEn = `[Intro: Iconic 85 BPM G Minor Driving Piano Riff, Cinematic Strings & Booming Kick (${bpm} BPM)]
[Male Pop-Rock Vocalist - Passionate The Script Style + Hip-Hop Ad-libs]
(Yeah, you can be the greatest! Step into the trading Hall of Fame!)

[Verse 1: Determined Piano-Driven Storytelling & Rising Orchestral Tension]
[Male Vocalist]
Yeah, you can be the greatest, you can be the best
Holding through the red days while the panic fails the test
You can beat the market, you can beat the noise
Stacking ${stockListEn} with patience and with poise!

[Chorus: Sweeping Cinematic Strings & Triumphant Stadium Anthem Hook!]
[Male Vocalist + Uplifting Choir]
${hookLineEn}
And you'll be on the walls of the Hall of Fame!

[Verse 2: Inspirational will.i.am-Style Pop-Rap Feature!]
[Male Rapper - Determined 85 BPM 8-bar tight-rhyming motivational flow]
(Be a champion!) Started with a tiny account and a dream in my sight
Studying earnings reports through the quiet midnight
Took a few margin scars, learned to cut every loss
Turned discipline into armor—now I move like a boss
Locking in ${stockListEn} while the headlines scream fear
Compounding every win quarter after quarter, year after year
No luck, no hype, just conviction and the grind
Leaving all the short-term doubters in the dust behind!

[Chorus: Full Orchestral Strings, Driving Piano & Stadium Drums!]
[Male Vocalist + Male Rapper + Choir]
${hookLineEn}
And you'll be on the walls of the Hall of Fame!

[Bridge: Iconic "Be a Champion!" Rhythmic Build & Stadium Chant]
[Both Vocalists + Crowd]
Be a trader! Be a builder! Be a champion of the grind!
Dedicate yourself to the craft and leave the noise behind!
Stand tall—your name's engraved in the Hall of Fame!

[Final Chorus: Maximum Cinematic Orchestra & Crowd Singalong Climax!]
[Male Vocalist + Male Rapper + Full Choir]
${hookLineEn}
Holding ${stockListEn} through history—Standing in the Hall of Fame!

[Outro: Iconic Piano Riff Fade & Distant Stadium Cheer]
(Be a champion... Standing in the Hall of Fame!)
[End]`;

  return {
    zh: {
      title: "站上股神名人堂 (Hall of Fame / 85 BPM 史詩鋼琴交響小散戶逆襲聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩勵志】《站上股神名人堂》｜致敬 The Script & will.i.am〈Hall of Fame〉！小散戶逆襲聖歌 (${bpm} BPM)`,
        `《站上股神名人堂》Hall of Fame｜「Be a Champion！把每一次虧損刻成交易日記！」85 BPM 史詩鋼琴戰歌`,
        `獻給每一位沒放棄的交易員！🏆🔥 致敬〈Hall of Fame〉最熱血台美股逆襲神曲！`
      ],
      ytDesc: `🏆🔥「站上股神名人堂！(Standing in the Hall of Fame!) 因為你的信念比熊市更滾燙，抱緊 ${stockList} 絕不投降！」
致敬 The Script ft. will.i.am 傳奇 85 BPM 史詩勵志聖歌〈Hall of Fame〉，這首《站上股神名人堂》獻給每一位從虧損低谷爬起、用紀律與複利寫下逆襲傳奇的草根贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM G 小調標誌性史詩鋼琴迴旋 Riff × 澎湃交響弦樂 × 體育館大鼓
• 超燃熱血副歌：「${hookLineZh}」
• 英倫熱血男聲 × will.i.am 風格勵志八連押說唱 ×「Be a champion!」萬人大合唱！

💬 你在股市裡學到最珍貴的一條「冠軍紀律」是什麼？留言區寫下來互相激勵 🏆📈！

#台股 #美股 #HallOfFame #TheScript #William #股神名人堂 #小散戶逆襲 #複利紀律 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "站上股神名人堂 (Hall of Fame / Retail Trader Hall of Fame Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Trading Hall of Fame (The Script ft. will.i.am Parody) | 85 BPM Orchestral Pop-Rap Motivation Anthem`,
        `"Be a Champion!" 🏆🔥 From Tiny Account to Wall Street Hall of Fame`,
        `Discipline Over Hype! 🎹📈 Inspirational 85 BPM Piano & Strings Trader Anthem`
      ],
      ytDesc: `🏆🔥 "Standing in the Hall of Fame! And Wall Street's gonna know your name—'cause you burn with the brightest flame!"
Inspired by The Script ft. will.i.am's iconic 85 BPM anthem "Hall of Fame", this orchestral pop-rap tribute celebrates disciplined traders compounding ${stockListEn} into legends!

🎧 Track Highlights:
• ${bpm} BPM G minor driving piano riff, sweeping cinematic strings & stadium drums
• Triumphant Hook: "${hookLineEn}"
• Passionate pop-rock vocals paired with a motivational 8-bar rap verse and "Be a champion!" chant!

💬 What's the #1 trading rule that changed your life? Drop it below 🏆📈!

#HallOfFame #TheScript #TradingMotivation #Compounding #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildOllyThatGirlPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "有一檔神股，我居然親手讓她飛走！(There's a stock, but I let her get away!) 如果說我看著她噴出還裝作沒事，那絕對是騙人的藉口！";
  const hookLineEn =
    currentState.customHook ||
    "There's a stock, but I let her get away! It's all my fault 'cause ego got in the way! And I'd be lying if I said I was OK!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Crisp 89 BPM Bb Minor Muted Retro Funk Guitar, Finger Snaps & Bouncy Bass (${bpm} BPM)]
[Male Pop-Soul Vocalist - Charismatic Olly Murs Style]
(Oh, that stock... 那檔神股，我居然親手放她走！)

[Verse 1: Upbeat British Funk-Pop Groove & Snappy Claps]
[Male Vocalist]
賺了五趴我就得意忘形，以為自己看透主力把戲
想說先賣一趟等回檔再接，結果她連頭都不回直接衝上天際
每天打開看盤軟體，都像在提醒我當初多麼小氣
看著 ${stockList} 創下歷史新高，我只能對著空倉默默嘆氣！

[Chorus: Catchy Falsetto Jump & Bouncy Funk-Pop Hook!]
[Male Vocalist + Soulful Backing Harmonies]
${hookLineZh}
全都怪我太自以為聰明，想賺蠅頭小利才出糗！
就為那檔被我賣飛的飆股 (About that stock!)，眼睜睜看她翻倍遠走！

[Verse 2: Groovy 89 BPM Self-Deprecating Funk-Pop Rap Feature!]
[Male Vocalist - Crisp 89 BPM 8-bar tight-rhyming groovy flow]
(Oh, I messed up!) 朋友聚餐都在炫耀帳戶翻倍笑得燦爛
只有我低頭滑手機，翻著去年的對帳單心裡好酸
當年我買在起漲地板，成本低到連外資都要稱讚
結果一根小黑K嚇破膽，手賤按了市價全出清才算完
誰知道 ${stockList} 隔天直接鎖漲停一路往上攀
想追又怕買高被套，不追又看她漲到高不可攀
嘴上說著「有賺就好、賣飛永賺」安慰自己不遺憾
其實心裡比誰都想回到那天，把賣出鍵直接砸爛！

[Chorus: Full Retro Funk Brass Accents & Catchy Falsetto Hook!]
[Male Vocalist + Backing Choir]
${hookLineZh}
全都怪我太自以為聰明，想賺蠅頭小利才出糗！
就為那檔被我賣飛的飆股，這次學乖死抱絕不放手！

[Bridge: Half-Time Drum Drop & Soulful Falsetto Build]
[Male Vocalist]
Oh! 我說「沒關係，下檔會更乖！」
可是每當紅K亮起，我還是忘不了她的風采！
下一檔飆股來到面前，我發誓這次絕不再放開！

[Final Chorus: Maximum British Funk-Pop Singalong Climax!]
[Male Vocalist + Full Crowd Claps]
${hookLineZh}
看著 ${stockList} 絕不再賣飛—About that stock, the one I let get away!

[Outro: Muted Funk Guitar Fade & Wry Chuckle]
(Oh, that stock... 賣飛永賺？我才不信這套呢！)
[End]`;

  const lyricsEn = `[Intro: Crisp 89 BPM Bb Minor Muted Retro Funk Guitar, Finger Snaps & Bouncy Bass (${bpm} BPM)]
[Male Pop-Soul Vocalist - Charismatic Olly Murs Style]
(Oh, that stock... the one I let get away!)

[Verse 1: Upbeat British Funk-Pop Groove & Snappy Claps]
[Male Vocalist]
Took a quick five percent thinking I was slick and smart
Sold my shares for coffee money, now it breaks my heart
Thought I'd buy the dip tomorrow, watched her rocket to the moon
Now ${stockListEn} is doubling while I sing this lonely tune!

[Chorus: Catchy Falsetto Jump & Bouncy Funk-Pop Hook!]
[Male Vocalist + Soulful Backing Harmonies]
${hookLineEn}
About that stock, the one I let get away!

[Verse 2: Groovy 89 BPM Self-Deprecating Funk-Pop Rap Feature!]
[Male Vocalist - Crisp 89 BPM 8-bar tight-rhyming groovy flow]
(Oh, I messed up!) Homies bragging 'bout their ten-baggers at the bar
While I stare at old receipts wishing I'd held that star
Had the cheapest entry price right on the golden floor
One tiny red candle scared me straight out the door
Next morning ${stockListEn} gapped up leaving dust in my face
Too proud to chase her higher, stuck in second place
Saying "profit is still profit" just to hide all the pain
Never selling my next winner in the pouring rain!

[Chorus: Full Retro Funk Brass Accents & Catchy Falsetto Hook!]
[Male Vocalist + Backing Choir]
${hookLineEn}
About that stock, the one I let get away!

[Bridge: Half-Time Drum Drop & Soulful Falsetto Build]
[Male Vocalist]
Oh, I say I'm moving on, yeah, I'll find another trade
But nothing hits quite like the fortune that I could've made!
Next time a rocket lands in my hands, I'm never letting go!

[Final Chorus: Maximum British Funk-Pop Singalong Climax!]
[Male Vocalist + Full Crowd Claps]
${hookLineEn}
Holding ${stockListEn} tight next time—About that stock, the one I let get away!

[Outro: Muted Funk Guitar Fade & Wry Chuckle]
(Oh, that stock... lesson learned, diamond hands from now on!)
[End]`;

  return {
    zh: {
      title: "那檔被我賣飛的飆股 (That Girl / 89 BPM 英倫復古放克賣飛懊悔神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI英倫放克】《那檔被我賣飛的飆股》｜致敬 Olly Murs〈That Girl〉！賣飛永賺都是嘴硬神曲 (${bpm} BPM)`,
        `《那檔被我賣飛的飆股》That Girl｜「賺五趴就跑，看她翻倍好心酸！」89 BPM 超洗腦復古放克歌`,
        `賣飛比套牢還痛！😭🎸 致敬全網爆紅〈That Girl〉最扎心台美股自嘲神曲！`
      ],
      ytDesc: `😭🎸「有一檔神股，我居然親手讓她飛走！(There's a stock, but I let her get away!) 如果說我看著她噴出還裝作沒事，那絕對是騙人的藉口！」
致敬 Olly Murs 紅遍全網的 89 BPM 英倫復古放克神曲〈That Girl〉，這首《那檔被我賣飛的飆股》獻給每一位曾經賺一點小錢就手賤賣掉 ${stockList}、最後眼睜睜看她翻倍的股友！

🎧 曲風與編曲亮點：
• ${bpm} BPM B♭ 小調清脆復古放克電吉他刷弦 × 彈指拍手 × 輕快彈跳低音
• 超洗腦假音副歌：「${hookLineZh}」
• 迷人英倫男聲 × 賣飛嘴硬自嘲八連押快嘴！

💬 你人生中賣飛過最痛的一檔飆股是哪一支？留言區互相取暖 😭📈！

#台股 #美股 #ThatGirl #OllyMurs #賣飛 #賣飛永賺 #鑽石手 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "那檔被我賣飛的飆股 (That Girl / The Stock I Let Get Away)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `That Stock (Olly Murs 'That Girl' Stock Market Parody) | 89 BPM Retro Funk-Pop Paper-Hands Anthem`,
        `"The One I Let Get Away!" 😭🎸 Selling a Ten-Bagger for a 5% Gain`,
        `Paper Hands Regret! 🕺📈 Upbeat 89 BPM British Funk-Pop Trader Parody`
      ],
      ytDesc: `😭🎸 "There's a stock, but I let her get away—it's all my fault 'cause ego got in the way!"
Inspired by Olly Murs' infectious 89 BPM retro funk-pop hit "That Girl", this bittersweet banger is for every trader who sold ${stockListEn} way too early!

🎧 Track Highlights:
• ${bpm} BPM Bb minor crisp muted funk guitar, snappy handclaps & bouncy bassline
• Catchy Falsetto Hook: "${hookLineEn}"
• Charismatic pop-soul vocals paired with a witty 8-bar self-deprecating rap verse!

💬 Which winning stock did you sell way too early? Confess in the comments 😭📈!

#ThatGirl #OllyMurs #PaperHands #StockMarketParody #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildCascadaEverytimeWeTouchPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為每次一碰均線我就感覺全身通電起飛！(Everytime we touch, I get this feeling!) 每次一破前高我發誓帳戶直接衝破天際翻倍！(I swear I could fly!)";
  const hookLineEn =
    currentState.customHook ||
    "'Cause everytime we touch that moving line, I get this feeling! And everytime we break the ceiling high, I swear my portfolio could fly!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Dreamy Sentimental Piano Chords -> Explosive 142 BPM Eurodance Supersaw Drop (${bpm} BPM)]
[Female Vocalist - Soaring Cascada Style]
(每次股價輕輕碰上月線支撐，心跳就開始失控加速—Here we go!)

[Chorus: Iconic Opening Eurodance Drop & Euphoric Supersaw Synth Lead!]
[Female Vocalist + Layered Trance Harmonies]
${hookLineZh}
聽見我的心跳在 ${bpm} 拍裡狂飆不累？多頭紅K就像閃電劃破漆黑！
抱緊 ${stockList} 一起飛，這波歐陸電音主升段絕不後退！

[Verse 1: Driving 142 BPM Four-on-the-Floor Kick & Sparkling Synth Arps]
[Female Vocalist]
夜盤閃爍著霓虹燈光，我盯著螢幕卻不再迷惘
你的支撐線像最穩的肩膀，每次回測都把賣壓擋在門外遠方
別人還在擔心震盪恐慌，我早就把籌碼收進多頭行囊
等到量能點火衝破箱型高牆，紅K煙火瞬間照亮整片夜空中央！

[Chorus: Full Hands-Up Eurodance Synth Blast & Pounding Bassline!]
[Female Vocalist + Euphoric Choir]
${hookLineZh}
抱緊 ${stockList} 一起飛，這波主升段把所有空頭都震碎！

[Verse 2: High-Octane 142 BPM Eurodance Hands-Up Rap Feature!]
[Vocalist / Eurodance MC - Crisp 142 BPM 8-bar tight-rhyming club flow]
(Hands up! ${bpm} BPM!) 歐陸合成器拉滿，節拍直接衝上雲霄
看 ${stockList} 精準回測均線，一碰支撐立刻暴力反彈狂飆
空軍以為要破線崩盤，結果下一秒被軋到雙腿發軟求饒
雙腳踩在五日線起跳，每一根紅K都像電音副歌一樣高潮
不怕短線震盪吵鬧，只要多頭排列還在我就全速奔跑
鍵盤跟隨四拍重鼓敲打，獲利曲線一路拉成最美的飛翔軌道
雙手舉高迎接突破訊號，把帳面上的綠色陰霾通通清掉
今晚全場電音狂歡不睡覺，因為每次碰支撐我們就起飛引爆！

[Bridge: Stripped-Back Emotional Piano Breakdown -> Classic 8-Bar Snare Roll!]
[Female Vocalist]
你的趨勢像永恆的火焰，照亮我每個熬夜盯盤的瞬間
只要量價還在黃金多頭線，再大的風浪也擋不住我們直衝雲巔！
(Snare roll building... 3, 2, 1—DROP!)

[Final Chorus: Maximum 142 BPM Eurodance Supersaw Climax!]
[Female Vocalist + Soaring Octave Harmonies]
${hookLineZh}
抱緊 ${stockList} 衝向雲端翻倍—Everytime we touch, I swear I could fly!

[Outro: Blazing Supersaw Synth Riff Fade]
(Everytime we touch... 均線一碰，直接起飛！)
[End]`;

  const lyricsEn = `[Intro: Dreamy Sentimental Piano Chords -> Explosive 142 BPM Eurodance Supersaw Drop (${bpm} BPM)]
[Female Vocalist - Soaring Cascada Style]
(One touch on the moving average, and my heart starts racing—let's fly!)

[Chorus: Iconic Opening Eurodance Drop & Euphoric Supersaw Synth Lead!]
[Female Vocalist + Layered Trance Harmonies]
${hookLineEn}
Can't you feel my heart beat fast at ${bpm} tonight? Green candles burning bright!
Holding ${stockListEn} through the sky—this bull run's taking flight!

[Verse 1: Driving 142 BPM Four-on-the-Floor Kick & Sparkling Synth Arps]
[Female Vocalist]
Neon charts glowing late into the midnight air
Watching every support bounce with diamond hands to spare
Bears keep calling tops while we climb higher every day
One touch on the trendline blows the short sellers away!

[Chorus: Full Hands-Up Eurodance Synth Blast & Pounding Bassline!]
[Female Vocalist + Euphoric Choir]
${hookLineEn}
Holding ${stockListEn} through the sky—watch the shorts get blown away!

[Verse 2: High-Octane 142 BPM Eurodance Hands-Up Rap Feature!]
[Vocalist / Eurodance MC - Crisp 142 BPM 8-bar tight-rhyming club flow]
(Hands up! ${bpm}!) Supersaw synths blazing as the volume hits the sky
Every pullback to the support line is a golden chance to buy
Stacking ${stockListEn} while the four-on-the-floor kicks loud
Breaking past resistance right above the nervous crowd
Short sellers trapped below as the green candles ignite
Riding this euphoric breakout through the electric night
Raise your hands up high when the golden cross appears
Every touch on support launches us past all the bears' fears!

[Bridge: Stripped-Back Emotional Piano Breakdown -> Classic 8-Bar Snare Roll!]
[Female Vocalist]
Your trend is like an endless flame, lighting up the trading floor
Hold the line and feel the rush—we're ready to soar once more!
(Snare roll building... 3, 2, 1—DROP!)

[Final Chorus: Maximum 142 BPM Eurodance Supersaw Climax!]
[Female Vocalist + Soaring Octave Harmonies]
${hookLineEn}
Holding ${stockListEn} past the stars—Everytime we touch, I swear I could fly!

[Outro: Blazing Supersaw Synth Riff Fade]
(Everytime we touch... bounce off support and fly!)
[End]`;

  return {
    zh: {
      title: "每次碰均線就起飛 (Everytime We Touch / 142 BPM 歐陸電音回測暴衝聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI歐陸電音】《每次碰均線就起飛》｜致敬 Cascada〈Everytime We Touch〉！142 BPM 回測支撐暴衝神曲`,
        `《每次碰均線就起飛》Everytime We Touch｜「一碰均線全身通電起飛！」142 BPM Eurodance 舞曲聖歌`,
        `回測月線就是買點！🚀🔥 致敬千禧年神曲〈Everytime We Touch〉最燃台美股電音戰歌！`
      ],
      ytDesc: `🚀🔥「因為每次一碰均線我就感覺全身通電起飛！(Everytime we touch, I get this feeling!) 每次一破前高我發誓帳戶直接衝破天際翻倍！」
致敬 Cascada 經典 142 BPM 歐陸電音聖歌〈Everytime We Touch〉，這首《每次碰均線就起飛》獻給每一位最懂回測支撐買點、抱緊 ${stockList} 享受主升段暴衝的技術派贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM A♭ 大調夢幻鋼琴前奏突轉狂飆 Eurodance Supersaw 合成器與四拍重鼓
• 超燃洗腦副歌：「${hookLineZh}」
• 清亮高亢女高音 × 142 BPM Hands-Up 八連押電音快嘴！

💬 你最愛哪一條「一碰就起飛」的黃金均線（5日／10日／月線／季線）？留言區分享 🚀📈！

#台股 #美股 #EverytimeWeTouch #Cascada #Eurodance #均線支撐 #技術分析 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "每次碰均線就起飛 (Everytime We Touch / 142 BPM Eurodance Support-Bounce Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Everytime We Touch Support (Cascada Eurodance Stock Parody) | 142 BPM Hands-Up Bull-Run Anthem`,
        `"I Swear My Portfolio Could Fly!" 🚀🔥 142 BPM Eurodance Anthem for Moving-Average Bounces`,
        `Buying the Trendline Bounce! 🎹📈 Classic 2000s Eurodance Supersaw Trader Banger`
      ],
      ytDesc: `🚀🔥 "'Cause everytime we touch that moving line, I get this feeling—and everytime we break the ceiling high, I swear my portfolio could fly!"
Inspired by Cascada's timeless 142 BPM Eurodance classic "Everytime We Touch", this Hands-Up anthem celebrates buying clean trendline bounces on ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Ab major emotional piano intro dropping into blazing Eurodance supersaw synths & 4-on-the-floor kicks
• Euphoric Breakout Hook: "${hookLineEn}"
• Soaring diva vocals paired with a high-energy 142 BPM Eurodance rap verse!

💬 Which moving average gives you the cleanest bounce? Drop it below 🚀📈!

#EverytimeWeTouch #Cascada #Eurodance #TechnicalAnalysis #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildTonesDanceMonkeyPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "莊家喊著：「跳給我看，跳給我看，跳給我看，oh-oh-oh！」這次我偏不當主力跳舞猴，抱緊底倉換我笑看空頭原地跳腳！";
  const hookLineEn =
    currentState.customHook ||
    "They say: \"Dance for me, dance for me, dance for me, oh-oh-oh!\" Not your Dance Monkey anymore—I'm holding tight till the shorts all pay!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Iconic 98 BPM F# Minor Staccato Bouncy Electric Piano Loop & Crisp Handclaps (${bpm} BPM)]
[Female Vocalist - Quirky Raspy Tones and I Style]
(Ooh, I see you, see you, see you every time... 主力每次洗盤我都看在眼裡！)

[Verse 1: Bouncy Minimal Piano & Snappy Bass Groove]
[Female Vocalist]
他們說 oh my god 你看盤的眼神太著迷
雙手一抖，差點又把便宜籌碼全丟出去
主力天天拉高又倒貨，演著同樣的洗盤把戲
每次停損一砍完就立刻V轉，逼得散戶原地崩潰嘆氣！

[Pre-Chorus: Rising Claps & Playful Tension]
[Female Vocalist]
盤面都在大喊：「再給我跳一次，別想逃跑！」
追高殺低轉圈圈，像隻猴子被K線牽著鼻子繞！

[Chorus: Dramatic Drum Drop & Addictive Bouncy Dance-Pop Hook!]
[Female Vocalist + Layered Quirky Harmonies]
${hookLineZh}
紅K拉一根就逼你進場追高，綠K砸一根就嚇得你把 ${stockList} 賣掉！
他們說：「動給我看，動給我看，動給我看，ayy-ayy-ayy！」
這次我偏不當主力跳舞猴，抱緊底倉換我笑看空頭原地跳腳！

[Verse 2: Sassy 98 BPM Bouncy Rhythmic Flow Feature!]
[Female Vocalist - Crisp 98 BPM 8-bar tight-rhyming bouncy flow]
(Oh yeah!) 螢幕閃紅閃綠，就像馬戲團的聚光燈照亮全場
一下利空新聞砸盤，一下外資報告把目標價喊到天上
以前我跟著節奏亂跳，買在山頂砍在地板哭到斷腸
現在我關掉雜訊耳機，盯著 ${stockList} 的基本面穩坐中央
主力想騙我交出籌碼，不好意思我早就鎖進保險箱
震盪越兇我越冷靜，這隻覺醒的猴子不再任你擺佈慌張
既然這場盤面這麼愛演，那就讓我的多單跟著趨勢發光
等主升段正式噴出那天，換我拍手看空軍排隊回補跳到投降！

[Chorus: Full Staccato Synth-Piano Bounce & Heavy Dance Beat!]
[Female Vocalist + Crowd Claps]
${hookLineZh}
他們說：「動給我看，動給我看，ayy-ayy-ayy！」
這次換我坐在主場看你跳腳！

[Bridge: Stripped-Back Piano Only & Vocal Build-Up]
[Female Vocalist]
Ooh, whoa-oh, whoa-oh, oh!
一次又一次的假跌破，我早看穿你的劇本跟底牌全現！
別再叫我為你起舞，這次主導權握在我的指尖！

[Final Chorus: Maximum Quirky Dance-Pop Climax!]
[Female Vocalist + Full Chorus Harmonies]
${hookLineZh}
抱緊 ${stockList} 絕不被洗下車—Oh-oh-oh, ayy-ayy-ayy!

[Outro: Staccato Electric Piano Fade & Playful Laugh]
(Dance for me? No way! 這次換空軍跳給我看！)
[End]`;

  const lyricsEn = `[Intro: Iconic 98 BPM F# Minor Staccato Bouncy Electric Piano Loop & Crisp Handclaps (${bpm} BPM)]
[Female Vocalist - Quirky Raspy Tones and I Style]
(Ooh, I see you, see you, see you every time... Watching every shakeout on the line!)

[Verse 1: Bouncy Minimal Piano & Snappy Bass Groove]
[Female Vocalist]
They say oh my god, I see the way you trade the screen
Take your hands off the sell button, stay calm and stay clean
Market makers shaking trees to steal the shares you hold
Every time you panic-sell, they buy it back in gold!

[Pre-Chorus: Rising Claps & Playful Tension]
[Female Vocalist]
And the ticker screams: "Come on, jump one more time for the show!"
Chasing green and dumping red—every trader knows how it goes!

[Chorus: Dramatic Drum Drop & Addictive Bouncy Dance-Pop Hook!]
[Female Vocalist + Layered Quirky Harmonies]
${hookLineEn}
"I've never seen anybody panic-sell ${stockListEn} like you did before!"
They say: "Move for me, move for me, move for me, ayy-ayy-ayy!"
Not your Dance Monkey anymore—I'm holding tight till the shorts all pay!

[Verse 2: Sassy 98 BPM Bouncy Rhythmic Flow Feature!]
[Female Vocalist - Crisp 98 BPM 8-bar tight-rhyming bouncy flow]
(Oh yeah!) Flashing red and flashing green like a circus on my phone
Headlines screaming panic just to shake me off my throne
Used to jump on every candle, buying tops and selling lows
Now I lock in ${stockListEn} while the choppy whirlwind blows
Whales can try to fake a breakdown, I won't hand over a share
Sitting cool inside the storm while the amateurs despair
When the real breakout hits, watch the short squeeze start to soar
Now the bears are dancing monkeys begging mercy on the floor!

[Chorus: Full Staccato Synth-Piano Bounce & Heavy Dance Beat!]
[Female Vocalist + Crowd Claps]
${hookLineEn}
They say: "Move for me, move for me, ayy-ayy-ayy!"
Now it's my turn watching short sellers pay!

[Bridge: Stripped-Back Piano Only & Vocal Build-Up]
[Female Vocalist]
Ooh, whoa-oh, whoa-oh, oh!
Seen your fake-out traps a thousand times before!
Won't be your Dance Monkey—I'm running this trading floor!

[Final Chorus: Maximum Quirky Dance-Pop Climax!]
[Female Vocalist + Full Chorus Harmonies]
${hookLineEn}
Holding ${stockListEn} with diamond hands—Oh-oh-oh, ayy-ayy-ayy!

[Outro: Staccato Electric Piano Fade & Playful Laugh]
(Dance for me? No way! Watch the bears dance today!)
[End]`;

  return {
    zh: {
      title: "別當主力跳舞猴 (Dance Monkey / 98 BPM 魔性彈跳鋼琴 × 拒被洗盤覺醒神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI魔性電音】《別當主力跳舞猴》｜致敬 Tones and I〈Dance Monkey〉！拒絕追高殺低洗盤神曲 (${bpm} BPM)`,
        `《別當主力跳舞猴》Dance Monkey｜「跳給我看 Oh-Oh-Oh！這次換我笑看空頭跳腳！」98 BPM 魔性鋼琴洗腦歌`,
        `散戶覺醒啦！🐒🔥 致敬破 30 億神曲〈Dance Monkey〉吐槽主力洗盤最洗腦台美股神曲！`
      ],
      ytDesc: `🐒🔥「莊家喊著：跳給我看，跳給我看，oh-oh-oh！這次我偏不當主力跳舞猴，抱緊底倉換我笑看空頭原地跳腳！」
致敬 Tones and I 席捲全球的 98 BPM F# 小調神曲〈Dance Monkey〉，這首《別當主力跳舞猴》獻給每一位看穿主力假跌破洗盤、死抱 ${stockList} 不再被K線牽著鼻子走的覺醒散戶！

🎧 曲風與編曲亮點：
• ${bpm} BPM F# 小調標誌性彈跳電鋼琴四和弦 Loop × 清脆拍手停頓 × 強勁 Dance-Pop 鼓點
• 超魔性洗腦副歌：「${hookLineZh}」
• 怪奇俏皮高張力女聲 × 吐槽主力洗盤八連押快嘴！

💬 你曾經在哪一檔股票被主力洗到懷疑人生，最後決定死抱不賣？留言區分享 🐒📈！

#台股 #美股 #DanceMonkey #TonesAndI #主力洗盤 #別當跳舞猴 #鑽石手 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "別當主力跳舞猴 (Dance Monkey / Stop Being Wall Street's Dance Monkey)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Not Your Dance Monkey (Tones and I Stock Market Parody) | 98 BPM Bouncy Electro-Pop Trader Anthem`,
        `"Dance For Me, Oh-Oh-Oh!" 🐒🔥 Refusing to Panic-Sell During Market-Maker Shakeouts`,
        `Diamond Hands Awakening! 🎹📈 98 BPM Quirky Dance-Pop Anthem Against Fake-Outs`
      ],
      ytDesc: `🐒🔥 "They say: Dance for me, dance for me, oh-oh-oh! Not your Dance Monkey anymore—I'm holding tight till the shorts all pay!"
Inspired by Tones and I's global 98 BPM smash "Dance Monkey", this infectious electro-pop parody is for every trader refusing to get shaken out of ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM F# minor staccato bouncy electric piano loop, crisp claps & punchy dance-pop drums
• Addictive Reversal Hook: "${hookLineEn}"
• Quirky expressive vocals paired with an 8-bar sassy flow mocking Wall Street fake-outs!

💬 Which stock taught you to stop panic-selling during shakeouts? Drop your ticker below 🐒📈!

#DanceMonkey #TonesAndI #DiamondHands #Shakeout #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildRickyCupOfLifePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! 今晚就要舉起這座漲停之盃，讓全場都喝采！";
  const hookLineEn =
    currentState.customHook ||
    "Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! Tonight we're lifting up the Cup of Green, we came to play!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: Thunderous Samba Batucada Drums, Blasting Latin Brass Fanfare & Stadium Roar (${bpm} BPM)]
[Male Latin-Pop Vocalist - Powerhouse Ricky Martin Style + Stadium Crowd]
(Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! 漲停之盃開戰！)

[Verse 1: Driving 120 BPM Latin Samba Percussion & Punchy Horn Stabs]
[Male Vocalist]
你的熱血已經沸騰，盯緊開盤的鐘聲響亮
K線圖上的每一格跳動，都是給勇者的勳章
別再躲在場邊觀望，怕高的人永遠只能看別人風光
踏上這座多頭球場，把所有的懷疑全部踢飛到天上！

[Pre-Chorus: Rising Brass & Crowd Call]
[Male Vocalist + Crowd]
你準備好了嗎？全場量能正在引爆！(Do you really want it?)
Yeah! 紅K衝鋒的號角已經在耳邊狂嘯！(Yeah!)

[Chorus: Explosive World Cup Brass Blast & Iconic "Alé, Alé, Alé!" Chant!]
[Male Vocalist + Massive Stadium Choir]
${hookLineZh}
手握 ${stockList} 全力衝刺絕不退縮發呆！
這是屬於勇者的時代，把複利跟榮耀通通贏回來！
Go, go, go! Alé, alé, alé! 漲停之盃由我們主宰！

[Verse 2: High-Energy Latin Samba Carnival Rap Feature!]
[Male Vocalist / Rapper - Crisp 120 BPM 8-bar tight-rhyming carnival flow]
(Alé, alé!) 森巴鼓點加速，台美股雙線火力全開狂飆
空軍還在場邊放話，結果被這波軋空直接掃到跌倒
我們鎖定 ${stockList} 就像世界盃王牌前鋒起腳射門精巧
洗盤震盪算什麼，越是逆風越能把真正的王者鍛造
資金浪潮排山倒海，突破前高的那一刻全場尖叫
不看小道消息亂猜，只信量價結構跟趨勢發出的訊號
終場前最後一擊，一根長紅K直接貫穿天際線引爆
舉起生命之盃，今晚全華爾街跟台北股市都為我們鼓掌尖叫！

[Chorus: Full Carnival Samba Groove & Layered Horn Section!]
[Male Vocalist + Stadium Choir]
${hookLineZh}
手握 ${stockList} 全力衝刺絕不退縮發呆！
Go, go, go! Alé, alé, alé!

[Bridge: Iconic Stadium Call & Response Drum Break]
[Male Vocalist]
Do you really want it? (Yeah!) 想要財富自由的奇蹟？
[Stadium Crowd]
Alé, alé, alé! 就算震盪也絕不放棄！
[Male Vocalist + Crowd]
跟著銅管節奏全場跳起，把這座漲停之盃高高舉起！

[Final Chorus: Maximum Brass Fanfare & Championship Fireworks!]
[Male Vocalist + Full Stadium Choir]
${hookLineZh}
手握 ${stockList} 拿下這場多頭總決賽—Go, go, go! Alé, alé, alé!

[Outro: Samba Whistle, Brass Hit & Crowd Roar]
(Here we go! Alé, alé, alé! 漲停之盃，我們是冠軍！)
[End]`;

  const lyricsEn = `[Intro: Thunderous Samba Batucada Drums, Blasting Latin Brass Fanfare & Stadium Roar (${bpm} BPM)]
[Male Latin-Pop Vocalist - Powerhouse Ricky Martin Style + Stadium Crowd]
(Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! The Cup of Green begins!)

[Verse 1: Driving 120 BPM Latin Samba Percussion & Punchy Horn Stabs]
[Male Vocalist]
Feel the fire in your veins as the opening bell rings loud
Every green candle climbing is a roar from the stadium crowd
Don't sit waiting on the sidelines watching winners take the crown
Step into the bull arena—we're never backing down!

[Pre-Chorus: Rising Brass & Crowd Call]
[Male Vocalist + Crowd]
Do you really want it? Feel the breakout coming strong!
Yeah! The brass is blasting loud as the rally rolls along!

[Chorus: Explosive World Cup Brass Blast & Iconic "Alé, Alé, Alé!" Chant!]
[Male Vocalist + Massive Stadium Choir]
${hookLineEn}
Holding ${stockListEn} strong, we're scoring all the way!
The game is ours to win—watch the bears get blown away!
Go, go, go! Alé, alé, alé! It's our championship day!

[Verse 2: High-Energy Latin Samba Carnival Rap Feature!]
[Male Vocalist / Rapper - Crisp 120 BPM 8-bar tight-rhyming carnival flow]
(Alé, alé!) Samba drums pounding while the volume starts to soar
Short sellers panicking and scrambling for the door
Riding ${stockListEn} like a striker on a breakaway run
Every choppy dip is just a warmup in the sun
Brass horns screaming as we shatter every high
Diamond hands locked in while the green flags fly
Ninety minutes on the clock, we hit the winning trade
Lifting up the Cup of Life—that's how champions are made!

[Chorus: Full Carnival Samba Groove & Layered Horn Section!]
[Male Vocalist + Stadium Choir]
${hookLineEn}
Holding ${stockListEn} strong, we're scoring all the way!
Go, go, go! Alé, alé, alé!

[Bridge: Iconic Stadium Call & Response Drum Break]
[Male Vocalist]
Do you really want it? (Yeah!) Do you feel the bull-run heat?
[Stadium Crowd]
Alé, alé, alé! Never accepting defeat!
[Male Vocalist + Crowd]
Hands up to the stadium sky, feel that samba beat!

[Final Chorus: Maximum Brass Fanfare & Championship Fireworks!]
[Male Vocalist + Full Stadium Choir]
${hookLineEn}
Holding ${stockListEn} to the trophy—Go, go, go! Alé, alé, alé!

[Outro: Samba Whistle, Brass Hit & Crowd Roar]
(Here we go! Alé, alé, alé! Champions of the bull market!)
[End]`;

  return {
    zh: {
      title: "漲停之盃 (The Cup of Life / Go, Go, Go! Alé, Alé, Alé! 拉丁森巴狂歡聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI拉丁森巴】《漲停之盃》｜致敬 Ricky Martin〈The Cup of Life〉！Go, Go, Go! Alé, Alé, Alé! 牛市奪冠神曲 (${bpm} BPM)`,
        `《漲停之盃》The Cup of Life｜「今晚就要舉起這座漲停之盃！」120 BPM 世足銅管森巴戰歌`,
        `Do You Really Want It?! 🏆🔥 致敬史上最燃世足神曲〈生命之盃〉台美股多頭嘉年華！`
      ],
      ytDesc: `🏆🔥「Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! 今晚就要舉起這座漲停之盃，讓全場都喝采！」
致敬 Ricky Martin 1998 世足賽史上最經典的 120 BPM 拉丁森巴神曲〈The Cup of Life (生命之盃)〉，這首《漲停之盃》獻給每一位在股市球場上敢衝敢抱 ${stockList}、把榮耀與獲利一起舉過頭頂的贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM 巴西森巴戰鼓 Batucada × 炸裂拉丁銅管號角 × 萬人球場大合唱
• 超洗腦全場互動副歌：「${hookLineZh}」
• Ricky Martin 風格熱力拉丁男高音 × 嘉年華八連押快嘴說唱！

💬 你最想抱著哪一檔「王牌前鋒股」舉起漲停之盃？留言區喊出來 🏆📈！

#台股 #美股 #TheCupOfLife #RickyMartin #生命之盃 #漲停之盃 #拉丁森巴 #世足神曲 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "漲停之盃 (The Cup of Life / Go, Go, Go! Alé, Alé, Alé! Bull-Run Samba Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `The Cup of Green (The Cup of Life Parody) | 120 BPM Latin Samba Bull-Run Anthem (Ricky Martin Style)`,
        `"Go, Go, Go! Alé, Alé, Alé!" 🏆🔥 Lifting the Trophy in the Stock Market World Cup`,
        `Do You Really Want It?! 🎺📈 120 BPM Brass Fanfare & Samba Trader Anthem`
      ],
      ytDesc: `🏆🔥 "Here we go! Alé, alé, alé! Go, go, go! Alé, alé, alé! Tonight we're lifting up the Cup of Green, we came to play!"
Inspired by Ricky Martin's legendary 120 BPM World Cup smash "The Cup of Life", this brass-blasting samba anthem celebrates riding ${stockListEn} straight to championship glory!

🎧 Track Highlights:
• ${bpm} BPM Brazilian samba batucada drums, explosive Latin brass fanfare & roaring stadium chants
• Iconic Stadium Hook: "${hookLineEn}"
• Powerhouse Latin vocals paired with an electric 8-bar carnival rap verse!

💬 Which stock is scoring the winning goal in your portfolio? Drop your ticker below 🏆📈!

#TheCupOfLife #RickyMartin #LatinPop #SambaAnthem #BullMarket #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildShakiraDaiDaiPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Dai! Dai! Dai! (帶我飛起來！) 跟著多頭節奏衝向雲端舞台！把空軍防線一路踢爆絕不發呆！";
  const hookLineEn =
    currentState.customHook ||
    "Dai! Dai! Dai! Feel the bull-run rhythm taking us sky high! Kicking past the bears beneath the stadium lights tonight!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、中華資安";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, CHT Security";

  const lyricsZh = `[Intro: 2026 World Cup Stadium Crowd Roar, African Talking Drums & Latin Brass Stabs (${bpm} BPM)]
[Female Vocalist - Vibrant Shakira Style + Male Afrobeats Ad-libs]
(Oh-oh-oh! Dai, dai, dai! 2026 多頭世界盃，全場開賽！)

[Verse 1: Infectious 116 BPM Afrobeats Groove & Bright Latin Guitar]
[Female Vocalist]
鐘聲響起全球股市開賽全場發燙
紅K衝鋒像世界盃射門直掛球網中央
把昨天的震盪與焦慮全都拋在身後遠方
跟著鼓點起舞，今晚多頭主場由我們領航！

[Chorus: Explosive World Cup Stadium Anthem Drop & Crowd Chant!]
[Female Vocalist + Stadium Choir]
${hookLineZh}
抱緊 ${stockList} 一起拿下這場世界盃的漲停金牌！
Dai! Dai! Dai! (帶我飛起來！)
全場揮舞紅旗喝采，屬於贏家的狂歡現在展開！

[Verse 2: Deep Charismatic Burna Boy-Style Afrobeats Melodic Rap!]
[Male Afrobeats Rapper - Groovy 116 BPM 8-bar tight-rhyming flow]
(Yeah! Burna!) 非洲戰鼓敲響，華爾街跟台北同步狂飆
看那些空頭專家還在螢幕前面拼命鬼叫
我們踩著 Afrobeats 律動，籌碼早就佈局精巧
管他聯準會嘴砲還是消息面天天吵鬧
抱住 ${stockList} 的核心底倉穩如泰山絕不輕易動搖
每次拉回洗盤都是中場換氣的黃金訊號
倒數終場哨音前，把獲利曲線拉成最狂的弧線射門破網引爆
舉起冠軍獎盃，這波世界盃等級的主升段我們全場獨領風騷！

[Chorus: Full Afro-Latin Brass Blast & Massive Stadium Claps!]
[Female Vocalist + Male Ad-libs + Crowd]
${hookLineZh}
抱緊 ${stockList} 一起拿下這場世界盃的漲停金牌！
Dai! Dai! Dai! (全場跳起來！)

[Bridge: Call & Response Stadium Drum Break]
[Female Vocalist]
雙手舉高，聽見全球買盤的呼吸！(Dai, dai, dai!)
[Male Afrobeats Rapper]
節奏別停，把這波牛市踢成傳奇！(Let's go!)
[Both + Crowd]
跌倒沒關係，起身照樣全力衝刺破紀錄到底！

[Final Chorus: Maximum 2026 World Cup Championship Climax!]
[Female Vocalist + Male Rapper + Stadium Choir]
${hookLineZh}
抱緊 ${stockList} 舉起冠軍獎盃全場喝采—Dai! Dai! Dai!

[Outro: Talking Drums Fade & Stadium Fireworks]
(Dai, dai, dai! Oh-oh-oh! 冠軍多頭，帶我飛起來！)
[End]`;

  const lyricsEn = `[Intro: 2026 World Cup Stadium Crowd Roar, African Talking Drums & Latin Brass Stabs (${bpm} BPM)]
[Female Vocalist - Vibrant Shakira Style + Male Afrobeats Ad-libs]
(Oh-oh-oh! Dai, dai, dai! Welcome to the 2026 bull-market World Cup!)

[Verse 1: Infectious 116 BPM Afrobeats Groove & Bright Latin Guitar]
[Female Vocalist]
Opening bell rings loud, the whole arena starts to glow
Green candles flying high like a World Cup stadium show
Leave yesterday's red panic in the rearview down below
Move to the Afro-Latin rhythm as the bull-run starts to flow

[Chorus: Explosive World Cup Stadium Anthem Drop & Crowd Chant!]
[Female Vocalist + Stadium Choir]
${hookLineEn}
Holding ${stockListEn} strong until we claim the trophy bright!
Dai! Dai! Dai! (Take it sky high!)
Raise the green flags up and watch the breakout ignite!

[Verse 2: Deep Charismatic Burna Boy-Style Afrobeats Melodic Rap!]
[Male Afrobeats Rapper - Groovy 116 BPM 8-bar tight-rhyming flow]
(Yeah! Giant on the beat!) Talking drums knocking while the charts go wild
Bears talking noise while my portfolio's styled
Riding Afrobeats grooves from New York to Taipei
Stacking ${stockListEn} while the doubters fade away
Every choppy pullback is a halftime breath we take
Watching every ceiling crack and every breakout wake
Final whistle blowing as we score the winning trade
Lifting up the golden cup—that's how real legends get paid!

[Chorus: Full Afro-Latin Brass Blast & Massive Stadium Claps!]
[Female Vocalist + Male Ad-libs + Crowd]
${hookLineEn}
Holding ${stockListEn} strong until we claim the trophy bright!
Dai! Dai! Dai! (Light up the night!)

[Bridge: Call & Response Stadium Drum Break]
[Female Vocalist]
Hands up high, feel the global volume rise! (Dai, dai, dai!)
[Male Afrobeats Rapper]
Never back down, keep your focus on the prize! (Let's go!)
[Both + Crowd]
One world, one beat, watching green light up the skies!

[Final Chorus: Maximum 2026 World Cup Championship Climax!]
[Female Vocalist + Male Rapper + Stadium Choir]
${hookLineEn}
Holding ${stockListEn} all the way to glory—Dai! Dai! Dai!

[Outro: Talking Drums Fade & Stadium Fireworks]
(Dai, dai, dai! Oh-oh-oh! Champions of the bull run!)
[End]`;

  return {
    zh: {
      title: "帶我飛，牛市世界盃 (Dai Dai / 2026世足 Afrobeats × 拉丁狂歡神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI世足狂歡】《帶我飛，牛市世界盃》｜致敬 Shakira & Burna Boy〈Dai Dai〉！2026 世足風 Afrobeats 漲停聖歌 (${bpm} BPM)`,
        `《帶我飛，牛市世界盃》Dai Dai｜「Dai! Dai! Dai! 把空軍防線一路踢爆！」116 BPM 拉丁非洲戰鼓神曲`,
        `大盤震盪照樣奪冠！⚽🔥 致敬 2026 世足主題曲〈Dai Dai〉最洗腦台美股狂歡戰歌！`
      ],
      ytDesc: `⚽🔥「Dai! Dai! Dai! (帶我飛起來！) 跟著多頭節奏衝向雲端舞台！把空軍防線一路踢爆絕不發呆！」
致敬 Shakira & Burna Boy 的 2026 世足賽主題曲〈Dai Dai〉，這首《帶我飛，牛市世界盃》融合 116 BPM 非洲 Afrobeats 談話鼓與拉丁流行銅管，獻給每一位在震盪盤中死抱 ${stockList} 衝向漲停金牌的多頭冠軍！

🎧 曲風與編曲亮點：
• ${bpm} BPM C# 小調 Afrobeats 談話鼓 × 拉丁銅管 × 萬人體育場大合唱
• 超洗腦雙關副歌：「${hookLineZh}」
• Shakira 風格穿透女聲 × Burna Boy 風格渾厚八連押 Afrobeats 說唱！

💬 你心目中的「2026 牛市世界盃冠軍股」是哪一檔？留言區喊出來 ⚽📈！

#台股 #美股 #DaiDai #Shakira #BurnaBoy #2026世足賽 #Afrobeats #牛市世界盃 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "帶我飛，牛市世界盃 (Dai Dai / 2026 World Cup Afrobeats Bull-Run Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Dai Dai (2026 World Cup Bull-Run Anthem) | 116 BPM Afrobeats & Latin Pop Parody (Shakira & Burna Boy Style)`,
        `"Dai! Dai! Dai!" ⚽🔥 Kicking Past the Bears in the 2026 Market World Cup`,
        `From New York to Taipei! 🥁📈 116 BPM Afrobeats & Latin Stadium Trader Anthem`
      ],
      ytDesc: `⚽🔥 "Dai! Dai! Dai! Feel the bull-run rhythm taking us sky high—kicking past the bears beneath the stadium lights tonight!"
Inspired by Shakira & Burna Boy's 2026 World Cup anthem "Dai Dai", this 116 BPM Afro-Latin stadium banger celebrates riding leaders like ${stockListEn} straight to the championship trophy!

🎧 Track Highlights:
• ${bpm} BPM C# minor African talking drums, Afrobeats bounce & bright Latin brass stabs
• Euphoric Stadium Hook: "${hookLineEn}"
• Energetic Shakira-style vocals paired with a groovy Burna Boy-style Afrobeats rap verse!

💬 Which stock is your MVP for the 2026 Market World Cup? Drop your ticker below ⚽📈!

#DaiDai #Shakira #BurnaBoy #WorldCup2026 #Afrobeats #BullRunAnthem #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildFonsiDespacitoPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Des-pa-ci-to! (慢慢來！) 想要順著趨勢慢慢把部位建好，絕不急躁！聽我在你耳邊輕聲提醒風控口號，讓複利雪球一圈一圈悄悄越滾越高！";
  const hookLineEn =
    currentState.customHook ||
    "Des-pa-ci-to! I wanna build my position slow and clean, no chasing the top! Let the compounding snowballs roll and never stop!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Iconic Puerto Rican Cuatro Acoustic Guitar Riff & Tropical Sunset Vibe (${bpm} BPM)]
[Male Latin-Pop Vocalist - Smooth Luis Fonsi Style]
(Spoken warmly over solo nylon acoustic guitar: "Sí, sabes que ya llevo un rato mirándote... 盯著這張K線圖我早看透！")

[Verse 1: Smooth Sensual Vocals Over Bouncy 89 BPM Reggaeton Dembow Beat]
[Male Vocalist]
盯著這張K線圖，我早已經研究好久
別人愛衝短線當沖，急著追高卻總是落後
今天我要踩著雷鬼頓的節拍，跟多頭慢慢跳支舞走
看見你的量能跟財報都在閃爍，準備溫柔牽起你的手

[Chorus: Dramatic Pause & Iconic "Des-pa-ci-to!" Reggaeton Drop!]
[Male Vocalist]
${hookLineZh}
就算大盤震盪也能穩穩把本金顧牢
Des-pa-ci-to! (慢慢來！)
在每一條均線上寫下我們的榮耀
把 ${stockList} 抱成財富自由最狂的樂章引爆！(Sube, sube, sube!)

[Verse 2: Daddy Yankee-Style Rapid-Fire Reggaeton Rap Feature!]
[Male Reggaeton Rapper - Rapid-fire, crisp 89 BPM 8-bar tight-rhyming dembow flow]
(Come on!) 一步一步慢慢走，溫柔穩健不慌張 (Pasito a pasito, suave suavecito!)
別人一天沖十趟，手續費繳到快要抓狂
我卻像加勒比海風，抱緊 ${stockList} 穩穩領航
籌碼一點一點收進口袋，等著時間幫我發光發亮
追高殺低的噪音全擋在耳機外面的遠方
每次回測季線都是老天送來的加碼溫床
慢就是快，這才是滾出百萬千萬的超級寶藏
跟著雷鬼頓鼓點搖擺，今晚我們在多頭海灘舉杯歡唱！

[Chorus: Full Tropical Reggaeton Groove & Layered Latin Harmonies!]
[Male Vocalist + Rapper Ad-libs]
${hookLineZh}
就算大盤震盪也能穩穩把本金顧牢
Des-pa-ci-to! (Sube, sube, sube!)

[Bridge: Iconic "Pasito a Pasito, Suave Suavecito!" Crowd Chant]
[Both Vocalists + Crowd]
Pasito a pasito, suave suavecito!
一步一步慢慢來，複利穩穩累積不嫌慢
看著帳戶曲線一路優雅往上攀
慢就是快，這場牛市我們笑到最後這關！

[Final Chorus: Maximum Latin Fiesta Dembow Climax!]
[Male Vocalist + Reggaeton Rapper]
${hookLineZh}
手握 ${stockList} 一步一步登頂閃耀—Des-pa-ci-to!

[Outro: Fading Puerto Rican Acoustic Guitar Riff]
Pasito a pasito, suave suavecito... Des-pa-ci-to!
[End]`;

  const lyricsEn = `[Intro: Iconic Puerto Rican Cuatro Acoustic Guitar Riff & Tropical Sunset Vibe (${bpm} BPM)]
[Male Latin-Pop Vocalist - Smooth Luis Fonsi Style]
(Warm solo acoustic guitar riff kicking into the reggaeton dembow groove)

[Verse 1: Smooth Sensual Vocals Over Bouncy 89 BPM Reggaeton Dembow Beat]
[Male Vocalist]
Yeah, you know I've been watching this chart for a while
No need to rush the entry, I trade in my own style
Every dip is a rhythm, every breakout a sign
Slow and steady compounding makes the whole bull run mine

[Chorus: Dramatic Pause & Iconic "Des-pa-ci-to!" Reggaeton Drop!]
[Male Vocalist]
${hookLineEn}
Keep the stop-loss tight so the panic noise drops
Des-pa-ci-to!
Stacking ${stockListEn} on the dips with patience and grace
Winning the marathon while day-traders lose the race! (Sube, sube, sube!)

[Verse 2: Daddy Yankee-Style Rapid-Fire Reggaeton Rap Feature!]
[Male Reggaeton Rapper - Rapid-fire, crisp 89 BPM tight-rhyming dembow flow]
Pasito a pasito, suave suavecito—step by step I scale in clean
While the FOMO crowd chases every hype stock on the screen
Holding ${stockListEn} steady through the midnight wave
Letting real earnings compound every dollar that I save
No reckless leverage, no panic when the headlines roar
Slow is smooth and smooth is fast across the trading floor
Dembow drums pumping, green candles shining bright
Despacito to the top, we're winning every night!

[Chorus: Full Tropical Reggaeton Groove & Layered Latin Harmonies!]
[Male Vocalist + Rapper Ad-libs]
${hookLineEn}
Stacking ${stockListEn} on the dips with patience and grace!

[Bridge: Iconic "Pasito a Pasito, Suave Suavecito!" Crowd Chant]
[Both Vocalists + Crowd]
Pasito a pasito, suave suavecito!
Step by step, let the compounding snowball roll!

[Final Chorus: Maximum Latin Fiesta Dembow Climax!]
[Male Vocalist + Reggaeton Rapper]
${hookLineEn}
Riding ${stockListEn} slow and steady to the top—Des-pa-ci-to!

[Outro: Fading Puerto Rican Acoustic Guitar Riff]
Pasito a pasito, suave suavecito... Des-pa-ci-to!
[End]`;

  return {
    zh: {
      title: "慢慢來，複利滾雪球 (Despacito / 慢就是快拉丁雷鬼頓神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI拉丁雷鬼頓】《慢慢來，複利滾雪球》｜致敬 Luis Fonsi & Daddy Yankee〈Despacito〉！慢就是快存股神曲 (${bpm} BPM)`,
        `《慢慢來，複利滾雪球》Despacito｜「Pasito a Pasito！一步一步把複利滾成百萬千萬！」89 BPM 拉丁神曲`,
        `別再當沖瞎忙了！🌴🔥 致敬〈Despacito〉最洗腦台美股「慢就是快」複利神曲！`
      ],
      ytDesc: `🌴🔥「Des-pa-ci-to! 慢慢來！想要順著趨勢慢慢把部位建好，讓複利雪球一圈一圈悄悄越滾越高！」
致敬 Luis Fonsi ft. Daddy Yankee 破 80 億點擊的 89 BPM 拉丁雷鬼頓神曲〈Despacito〉，這首《慢慢來，複利滾雪球》獻給每一位不急不躁、用「慢就是快」哲學分批佈局 ${stockList} 的長線贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM 波多黎各木吉他前奏 × 魔性 Reggaeton Dembow 雷鬼頓律動
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 絲滑拉丁男聲 × Daddy Yankee 風格機關槍八連押雷鬼頓說唱！

💬 你最相信「慢慢來反而最快」的長線複利神股是哪一檔？留言區分享 🌴📈！

#台股 #美股 #Despacito #LuisFonsi #DaddyYankee #慢就是快 #複利滾雪球 #台積電 #輝達 #SunoAI #AI音樂 #雷鬼頓`
    },
    en: {
      title: "慢慢來，複利滾雪球 (Despacito / Slow & Steady Compounding Reggaeton)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Despacito (Slow & Steady Compounding Reggaeton Parody) | 89 BPM Latin Trader Anthem (Luis Fonsi Style)`,
        `"Pasito a Pasito!" 🌴🔥 Stacking Quality Leaders Slowly While Day-Traders Burn Out`,
        `Slow Is Smooth & Smooth Is Fast! 🎸📈 89 BPM Dembow Groove & Rapid-Fire Reggaeton Rap`
      ],
      ytDesc: `🌴🔥 "Des-pa-ci-to! I wanna build my position slow and clean, no chasing the top—let the compounding snowballs roll and never stop!"
Inspired by Luis Fonsi ft. Daddy Yankee's global 89 BPM reggaeton smash "Despacito", this infectious anthem celebrates scaling into leaders like ${stockListEn} step by step!

🎧 Track Highlights:
• ${bpm} BPM Puerto Rican cuatro guitar intro dropping into a hypnotic reggaeton dembow beat
• Iconic Slow-Compound Hook: "${hookLineEn}"
• Smooth Latin vocals paired with a rapid-fire Daddy Yankee-style reggaeton rap verse!

💬 Which long-term compounder are you stacking "pasito a pasito"? Drop your ticker below 🌴📈!

#WallStreetLatin #Despacito #CompoundingWealth #LongTermInvesting #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBrunoUptownFunkPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "華爾街放克直接點燃漲停板！(Uptown Funk gon' give it to ya!) 星期一開盤一路紅到星期五收盤！別不信我，睜大眼睛盯著看！(Don't believe me, just watch!)";
  const hookLineEn =
    currentState.customHook ||
    "Bull-market funk gon' give it to ya! Monday bell to Friday close, we're in the spot! Don't believe me, just watch!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Iconic 80s Vocoder Chant, Slap Bass & Crisp Snare Groove (${bpm} BPM)]
[Choir & Male Funk Vocalist - Charismatic Bruno Mars Style]
Doh! Doh-doh-doh, doh-doh-doh, doh-doh!
(Tight Minneapolis funk bassline & rhythmic handclaps!)

[Verse 1: Swaggering Funk-Pop Delivery Over Bouncy Slap Bass]
[Male Vocalist]
這根長紅冰冷銳利，像黃金一樣閃耀
獻給全場懂紀律的狠角色，籌碼佈局精準到位絕不胡鬧
在信義區跟華爾街踩著節拍狂飆
打開對帳單紅到發亮，帥到連我都想親自己一秒！

[Pre-Chorus: Iconic "I'm Too Hot! Hot Damn!" Call-and-Response]
[Male Vocalist + Crowd]
我這波太燙！(Hot damn!) 快叫警察跟消防隊來現場看！
我這波太燙！(Hot damn!) 連空頭巨龍看了都想直接退休不玩！
我這波太燙！(Hot damn!) 報上我的籌碼代號，全場都知道誰稱王這關！
我這波太燙！(Hot damn!) 說到賺錢我從不手軟，節奏直接放下來算！(Break it down!)

[Chorus: Explosive Blazing Brass Horn Drop & Funky Dance Floor!]
[Male Vocalist + Blazing Brass Section]
${hookLineZh}
(Blazing funk brass horn stab! Come on!)
別不信我，睜大眼睛盯著看！(Don't believe me, just watch! HEY!)

[Verse 2: Iconic "Stop, Wait A Minute!" Breakdown + Tight Funk-Rap]
[Male Funk Rapper - Razor-tight 115 BPM swaggering funk-rap flow]
停一下！先別急著追高，等我把咖啡倒滿杯再上場 (Stop, wait a minute!)
鎖定 ${stockList} 突破關鍵頸線，成交量炸開氣勢最張揚
財經台名嘴還在吵多空方向
我早把停損設好、部位拉滿，笑看空軍在平倉線旁發慌
別人追題材追到心臟快停擺，我抱著真龍頭穩穩吃主升段波浪
今天收盤直接慶功開香檳，華爾街霓虹全為這波放克閃亮！

[Pre-Chorus: High-Energy Call-and-Response]
[Male Vocalist + Crowd]
我這波太燙！(Hot damn!) 快叫警察跟消防隊來現場看！
我這波太燙！(Hot damn!) 連空頭巨龍看了都想直接退休不玩！

[Chorus: Full Brass Section & Funk Guitar Jam!]
[Male Vocalist + Choir]
${hookLineZh}
別不信我，睜大眼睛盯著看！(Don't believe me, just watch! HEY!)

[Bridge: Iconic Vocoder "Uptown Funk You Up!" Dance Breakdown!]
[Choir + Vocoder]
Uptown Funk you up, Uptown Funk you up!
Uptown Funk you up, Uptown Funk you up!
手握 ${stockList} 把空軍軋上天，別不信我，睜大眼睛盯著看！(Don't believe me, just watch!)

[Final Chorus & Outro: Maximum 80s Funk Brass Fiesta!]
[Male Vocalist + Full Brass Band]
${hookLineZh}
Uptown Funk you up! Uptown Funk you up! (Ow!)
[End]`;

  const lyricsEn = `[Intro: Iconic 80s Vocoder Chant, Slap Bass & Crisp Snare Groove (${bpm} BPM)]
[Choir & Male Funk Vocalist - Charismatic Bruno Mars Style]
Doh! Doh-doh-doh, doh-doh-doh, doh-doh!
(Tight Minneapolis funk bassline & rhythmic handclaps!)

[Verse 1: Swaggering Funk-Pop Delivery Over Bouncy Slap Bass]
[Male Vocalist]
This chart, that ice cold, breakout leaders like pure gold
This one for the sharp bulls, stacking green like real gold
Stylin', smilin', watching ${stockListEn} unfold
Gotta check my P&L, looking way too bold!

[Pre-Chorus: Iconic "I'm Too Hot! Hot Damn!" Call-and-Response]
[Male Vocalist + Crowd]
I'm too hot! (Hot damn!) Call the floor and the fireman!
I'm too hot! (Hot damn!) Make a short-seller wanna retire, man!
I'm too hot! (Hot damn!) Check my ticker, you know who I am!
I'm too hot! (Hot damn!) Am I sharp 'bout that money? Break it down!

[Chorus: Explosive Blazing Brass Horn Drop & Funky Dance Floor!]
[Male Vocalist + Blazing Brass Section]
${hookLineEn}
(Blazing funk brass horn stab! Come on!)
Don't believe me, just watch! HEY!

[Verse 2: Iconic "Stop, Wait A Minute!" Breakdown + Tight Funk-Rap]
[Male Funk Rapper - Razor-tight 115 BPM swaggering funk-rap flow]
Stop—wait a minute! Fill my cup, put some espresso in it!
Check the bids, lock the trend—${stockListEn} breaking out again!
Bears tried to fade the rip, now they're scrambling for the door
Uptown bull-market funk shaking up the trading floor!

[Pre-Chorus: High-Energy Call-and-Response]
[Male Vocalist + Crowd]
I'm too hot! (Hot damn!) Call the floor and the fireman!
I'm too hot! (Hot damn!) Make a short-seller wanna retire, man!

[Chorus: Full Brass Section & Funk Guitar Jam!]
[Male Vocalist + Choir]
${hookLineEn}
Don't believe me, just watch! HEY!

[Bridge: Iconic Vocoder "Uptown Funk You Up!" Dance Breakdown!]
[Choir + Vocoder]
Uptown Funk you up, Uptown Funk you up!
Riding ${stockListEn} straight to the top—don't believe me, just watch!

[Final Chorus & Outro: Maximum 80s Funk Brass Fiesta!]
[Male Vocalist + Full Brass Band]
${hookLineEn}
Uptown Funk you up! Uptown Funk you up! (Ow!)
[End]`;

  return {
    zh: {
      title: "華爾街放克狂潮 (Uptown Funk / 別不信，盯著紅K看！復古銅管神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI復古銅管放克】《華爾街放克狂潮》｜致敬 Bruno Mars〈Uptown Funk〉！我這波太燙、盯著紅K看 (${bpm} BPM)`,
        `《華爾街放克狂潮》Uptown Funk｜「連空頭巨龍都想直接退休不玩！Don't believe me, just watch!」115 BPM 放克神曲`,
        `Stop! Wait a minute! 🕶️🎺 致敬 Mark Ronson & Bruno Mars〈Uptown Funk〉最狂傲台美股軋空神曲！`
      ],
      ytDesc: `🕶️🎺「我這波太燙！(Hot damn!) 連空頭巨龍都想直接退休不玩！別不信我，睜大眼睛盯著看！(Don't believe me, just watch!)」
致敬 Mark Ronson ft. Bruno Mars 史上最狂傲的 115 BPM 復古銅管放克神曲〈Uptown Funk〉，這首《華爾街放克狂潮》用炸裂銅管與 Slap Bass 唱出抱緊 ${stockList} 帥氣軋空的滿格氣場！

🎧 曲風與編曲亮點：
• ${bpm} BPM D 小調 80s 復古 Slap Bass × 炸裂銅管齊奏與機器人聲和聲
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 經典「I'm too hot! Hot damn!」與「Stop, wait a minute!」橋段 × 霸氣放克六連押說唱！

💬 哪一檔讓你忍不住對空頭大喊「Don't believe me, just watch!」的飆股？留言區亮牌 🕶️🔥！

#台股 #美股 #BrunoMars #UptownFunk #華爾街放克 #軋空神曲 #台積電 #輝達 #SunoAI #AI音樂 #復古放克`
    },
    en: {
      title: "華爾街放克狂潮 (Uptown Bull-Market Funk / Don't Believe Me Just Watch)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Uptown Bull-Market Funk (Uptown Funk Parody) | 115 BPM Brass-Horn Trader Anthem (Bruno Mars Style)`,
        `"I'm Too Hot! Make A Short-Seller Wanna Retire!" 🕶️🎺 Don't Believe Me, Just Watch!`,
        `Stop, Wait A Minute! 🔥🚀 115 BPM 80s Slap-Bass Funk & Swaggering Breakout Rap`
      ],
      ytDesc: `🕶️🎺 "I'm too hot! (Hot damn!) Make a short-seller wanna retire, man! Don't believe me, just watch!"
Inspired by Mark Ronson ft. Bruno Mars' iconic 115 BPM brass-horn funk smash "Uptown Funk", this high-swagger anthem celebrates riding breakout leaders like ${stockListEn} all week long!

🎧 Track Highlights:
• ${bpm} BPM D-minor 80s slap bass, vocoder chants & blazing brass horn stabs
• Iconic Swagger Hook: "${hookLineEn}"
• Classic "Stop, wait a minute!" breakdown & tight-rhyming funk-rap verse!

💬 Which breakout trade had you telling the bears "Don't believe me, just watch"? Drop it below 🕶️🎺!

#WallStreetFunk #BrunoMars #UptownFunk #ShortSqueeze #TradingSwagger #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildShakiraWakaWakaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Tsamina mina, zangalewa—因為這場牛市由你主宰！Tsamina mina, eh, eh! Waka waka, eh, eh! Tsamina mina, zangalewa—這次換多頭站上大舞台！";
  const hookLineEn =
    currentState.customHook ||
    "Tsamina mina, zangalewa—'cause this is our bull run! Tsamina mina, eh, eh! Waka waka, eh, eh! Tsamina mina, zangalewa—this time for the bull run!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Iconic Cameroonian Tribal Chant, Sparkling South African Guitar & Carnival Drums (${bpm} BPM)]
[Choir & Female Latin-Pop Vocalist - Energetic Shakira Style]
Tsalee, tsalee, zangalewa, anawa aa!
(Upbeat stadium drums & jangly guitar riff building!)

[Verse 1: Driving Afro-Latin Pop Groove & Motivational Vocals]
[Female Vocalist]
你是百戰的操盤戰士，挑準最關鍵的戰場
就算跌倒拍拍灰塵，重新上馬氣勢依舊昂揚
你就站在多空前線，全場目光都在為你發燙
壓力很大你感覺得到，但你早握有實力準備起航
跌倒就站起來，Oh, oh! (When you fall get up, oh, oh!)
被洗掉就站起來，Eh, eh! (If you fall get up, eh, eh!)

[Chorus: Explosive 127 BPM World Cup Stadium Singalong!]
[Female Vocalist + Stadium Choir]
${hookLineZh}

[Verse 2: Bouncy Tribal Percussion + High-Energy Carnival Rap Verse]
[Female Vocalist]
相信你的系統與紀律，這就是我們的座右銘口號
輪到你閃耀的時候別再排隊，全力以赴把獲利抓牢
[Male Rapper - High-energy 127 BPM Afro-Latin festival tight-rhyming rap flow]
全世界都在等著看 ${stockList} 能不能把行情引爆
別再猶豫觀望，今天就是你的主場準備全場尖叫
過去每一次停損洗盤，都是為了今天蓄力起跑
跌倒就立刻站起來拍拍灰塵，號角吹響全場狂歡歡笑！
跌倒就站起來，Oh, oh! 被洗掉就站起來，Eh, eh!

[Chorus: Full Carnival Drums, Handclaps & Choir Roar!]
[Female Vocalist + Stadium Choir]
${hookLineZh}

[Bridge: Joyful Afro-Tribal Breakdown & Crowd Call-and-Response!]
[Choir + Female Vocalist]
(Pounding African drums & rhythmic stadium claps!)
拍起雙手跟著鼓點律動
讓 ${stockList} 帶起多頭氣勢如虹
把這股熱血傳遍全場每個角落沸騰翻湧
這次換我們站上冠軍舞台稱雄！

[Final Chorus: Maximum World Cup Fireworks Finale!]
[Female Vocalist + Full Stadium Choir]
${hookLineZh}
手握 ${stockList} 衝破雲霄喝采—Tsamina mina, eh, eh! Waka waka, eh, eh!
Tsamina mina, zangalewa—這次換多頭站上大舞台！

[Outro: Fading Tribal Drums & Joyous Crowd Cheers]
Waka waka, eh, eh! This time for the bull run!
[End]`;

  const lyricsEn = `[Intro: Iconic Cameroonian Tribal Chant, Sparkling South African Guitar & Carnival Drums (${bpm} BPM)]
[Choir & Female Latin-Pop Vocalist - Energetic Shakira Style]
Tsalee, tsalee, zangalewa, anawa aa!
(Upbeat stadium drums & jangly guitar riff building!)

[Verse 1: Driving Afro-Latin Pop Groove & Motivational Vocals]
[Female Vocalist]
You're a sharp trader, choosing your battles right
Dust off the drawdown and jump back in the fight
You're on the front line, whole market watching close
The pressure's building up, and you're ready to toast
When you fall get up, oh, oh!
If you fall get up, eh, eh!

[Chorus: Explosive 127 BPM World Cup Stadium Singalong!]
[Female Vocalist + Stadium Choir]
${hookLineEn}

[Verse 2: Bouncy Tribal Percussion + High-Energy Carnival Rap Verse]
[Female Vocalist]
Trust your plan, that's our motto on the floor
Your time to shine, don't wait outside the door
[Male Rapper - High-energy 127 BPM Afro-Latin festival tight-rhyming rap flow]
Eyes on ${stockListEn}, watch the volume roar
No hesitation when the breakout starts to soar
Every scar from the bear market paved the golden way
Dust yourself off, champion—today's your winning day!
If you get down, get up, oh, oh! When you get down, get up, eh, eh!

[Chorus: Full Carnival Drums, Handclaps & Choir Roar!]
[Female Vocalist + Stadium Choir]
${hookLineEn}

[Bridge: Joyful Afro-Tribal Breakdown & Crowd Call-and-Response!]
[Choir + Female Vocalist]
(Pounding African drums & rhythmic stadium claps!)
Hands up high, feel the bull-run rhythm rise!
Riding ${stockListEn} straight into the stadium skies!

[Final Chorus: Maximum World Cup Fireworks Finale!]
[Female Vocalist + Full Stadium Choir]
${hookLineEn}
Tsamina mina, eh, eh! Waka waka, eh, eh!
This time for the bull run!

[Outro: Fading Tribal Drums & Joyous Crowd Cheers]
Waka waka, eh, eh! This time for the bull run!
[End]`;

  return {
    zh: {
      title: "Waka Waka 跌倒站起來 (世界盃非洲拉丁多頭狂歡聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI世界盃戰鼓聖歌】《Waka Waka 跌倒站起來》｜致敬 Shakira〈Waka Waka〉！多頭主場狂歡逆襲神曲 (${bpm} BPM)`,
        `《Waka Waka 跌倒站起來》｜「跌倒就站起來 Oh, oh! 這次換多頭站上大舞台！」127 BPM 非洲拉丁神曲`,
        `Tsamina Mina, Eh, Eh! 🥁🔥 致敬 Shakira〈Waka Waka〉最熱血台美股散戶逆襲狂歡戰歌！`
      ],
      ytDesc: `🥁🔥「跌倒就站起來，Oh, oh! Tsamina mina, eh, eh! Waka waka, eh, eh! 這次換多頭站上大舞台！」
致敬 Shakira ft. Freshlyground 史上最熱血的世界盃 127 BPM 非洲拉丁聖歌〈Waka Waka〉，這首《Waka Waka 跌倒站起來》獻給每一位拍拍灰塵再上馬鞍、跟著 ${stockList} 重返多頭主場的股市戰士！

🎧 曲風與編曲亮點：
• ${bpm} BPM D 大調南非清脆節奏電吉他 × 狂歡部落戰鼓與萬人合唱
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 熱力女聲 × 嘉年華六連押說唱，把逆襲氣勢直接拉滿！

💬 哪一次「跌倒拍拍灰塵再站起來」讓你迎來最強主升段？留言區喊一聲 Waka Waka 🥁💪！

#台股 #美股 #Shakira #WakaWaka #跌倒站起來 #多頭狂歡 #台積電 #輝達 #SunoAI #AI音樂 #世界盃聖歌`
    },
    en: {
      title: "Waka Waka 跌倒站起來 (Waka Waka / This Time For The Bull Run Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Waka Waka (This Time For The Bull Run) | 127 BPM Afro-Latin Stadium Trader Anthem (Shakira Style)`,
        `"When You Fall Get Up, Oh, Oh!" 🥁🔥 Dust Off the Drawdown & Charge Back Into the Market`,
        `Tsamina Mina, Eh, Eh! 🏆🚀 127 BPM World Cup Carnival Pop & Comeback Rap Banger`
      ],
      ytDesc: `🥁🔥 "When you fall get up, oh, oh! Tsamina mina, eh, eh! Waka waka, eh, eh! This time for the bull run!"
Inspired by Shakira ft. Freshlyground's legendary 127 BPM World Cup anthem "Waka Waka", this stadium carnival banger celebrates dusting off past losses and riding leaders like ${stockListEn} back to victory!

🎧 Track Highlights:
• ${bpm} BPM D-major sparkling South African guitar riffs, tribal drums & stadium crowd chants
• Iconic Carnival Hook: "${hookLineEn}"
• Uplifting tight-rhyming festival rap verse built for unstoppable trading comebacks!

💬 Ready to dust off the dip and shout Waka Waka? Drop a 🥁🏆 below!

#WallStreetPop #Shakira #WakaWaka #BullRunAnthem #TradingComeback #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildCalvinWhatYouCameForPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "寶貝，這就是你進場守候的感動！(Baby, this is what you came for!) 每次這檔飆股一發動，就像閃電劃破多頭夜空！(Lightning strikes every time she moves!) 全場資金目光全都聚焦在它身上沸騰翻湧，而這波翻倍行情，正鎖定懂紀律的你！You, ooh-ooh!";
  const hookLineEn =
    currentState.customHook ||
    "Baby, this is what you came for! Lightning strikes every time she moves! And everybody's watching her breakout, but she's looking at you, ooh-ooh!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Shimmering A-Minor EDM House Synth Chords & Rising Snare Pulse (${bpm} BPM)]
[Female Pop Vocalist - Cool, Commanding Rihanna Style]
(Pulsing club synths & four-on-the-floor kick build-up)

[Chorus: Electrifying Dance-Pop Hook]
[Female Vocalist]
${hookLineZh}

[Drop: Explosive 124 BPM Festival House Synth Plucks & Iconic "You, Ooh-Ooh!" Vocal Chops!]
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh, ooh!
(Massive sidechained synth bass & festival club groove!)

[Verse 1: High-Voltage 124 BPM Festival EDM-Rap Verse]
[Male Rapper - Crisp, energetic, 6-bar tight-rhyming dance-rap flow]
等了三個禮拜盤整量縮，全場無聊到快睡著
只有我看見 ${stockList} 籌碼暗中集中、均線悄悄勾好
就在開盤鐘響那一秒，外資買盤瞬間把賣牆炸掉
紅K一根貫穿前高壓力，整座交易室心跳直接狂飆
別問我為什麼敢重倉進場，因為趨勢早就發出訊號
這一刻的腎上腺素，就是我們熬夜做功課最好的回報！

[Verse 2: Iconic Minimalist Chanted Build & Pre-Chorus]
[Female Vocalist]
我們節奏超快，籌碼一鎖就不甩閒言與阻礙
我們抓準節拍，量能一點火就讓全場空軍潰敗
每次這檔神股一發動，就像閃電把整片天際劈開！
Lightning strikes every time she moves!

[Chorus: Full Club EDM Vocal Hook]
[Female Vocalist]
${hookLineZh}

[Drop 2: Massive Festival EDM Drop & Vocal Chops!]
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh, ooh!

[Bridge: Euphoric Riser & Club-Rap Climax]
[Male Rapper + Female Diva Ad-libs]
霓虹燈閃爍在螢幕中央，這波主升段沒有終點站與圍牆
守住你的停損、放大你的格局，讓獲利在電音節拍裡盡情綻放
抬起雙手迎接這場閃電風暴，今晚全場都在為 ${stockList} 瘋狂！

[Final Chorus & Drop: Maximum Mainstage Fireworks Climax!]
[Female Vocalist]
${hookLineZh}
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
Baby, this is what you came for! Lightning strikes every time she moves!

[Outro: Echoing Synth Plucks & Final Vocal Chop]
You, ooh-ooh... Yeah!
[End]`;

  const lyricsEn = `[Intro: Shimmering A-Minor EDM House Synth Chords & Rising Snare Pulse (${bpm} BPM)]
[Female Pop Vocalist - Cool, Commanding Rihanna Style]
(Pulsing club synths & four-on-the-floor kick build-up)

[Chorus: Electrifying Dance-Pop Hook]
[Female Vocalist]
${hookLineEn}

[Drop: Explosive 124 BPM Festival House Synth Plucks & Iconic "You, Ooh-Ooh!" Vocal Chops!]
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh, ooh!
(Massive sidechained synth bass & festival club groove!)

[Verse 1: High-Voltage 124 BPM Festival EDM-Rap Verse]
[Male Rapper - Crisp, energetic, tight-rhyming dance-rap flow]
Weeks of tight consolidation, bored traders walking out the door
While I tracked ${stockListEn} loading volume right across the floor
Opening bell rings, sudden breakout hits like thunder in the night
Massive green candle slicing through resistance in a flash of light
Disciplined sizing, clean conviction, never chasing blind
When lightning strikes the chart, that's the edge you came to find!

[Verse 2: Iconic Minimalist Chanted Build & Pre-Chorus]
[Female Vocalist]
We go fast with the game we play, who knows why it's gotta be this way
We say nothing more than we need to say—lightning strikes every time she moves!

[Chorus: Full Club EDM Vocal Hook]
[Female Vocalist]
${hookLineEn}

[Drop 2: Massive Festival EDM Drop & Vocal Chops!]
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh, ooh!

[Bridge: Euphoric Riser & Club-Rap Climax]
[Male Rapper + Female Diva Ad-libs]
Hands up high when the volume drops, riding ${stockListEn} straight past the tops!
Baby, this is what you came for!

[Final Chorus & Drop: Maximum Mainstage Fireworks Climax!]
[Female Vocalist]
${hookLineEn}
You, ooh-ooh! You, ooh-ooh! You, ooh-ooh!
Baby, this is what you came for! Lightning strikes every time she moves!

[Outro: Echoing Synth Plucks & Final Vocal Chop]
You, ooh-ooh... Yeah!
[End]`;

  return {
    zh: {
      title: "這就是你進場的理由 (This Is What You Came For / 閃電突破電音舞曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI閃電電音 House】《這就是你進場的理由》｜致敬 Calvin Harris & Rihanna〈This Is What You Came For〉！突破量能炸場 (${bpm} BPM)`,
        `《這就是你進場的理由》This Is What You Came For｜「每次飆股一發動，就像閃電劃破夜空！」124 BPM 電音神曲`,
        `You, Ooh-Ooh! ⚡💥 致敬 Calvin Harris & Rihanna 最炸台美股量能突破電音舞曲！`
      ],
      ytDesc: `⚡💥「寶貝，這就是你進場守候的感動！每次這檔飆股一發動，就像閃電劃破多頭夜空！(Baby, this is what you came for!)」
致敬 Calvin Harris ft. Rihanna 席捲音樂節的 124 BPM 閃電電音 House 神曲〈This Is What You Came For〉，這首《這就是你進場的理由》獻給每一位在盤整裡耐心等待、終於等到 ${stockList} 閃電突破的熱血操盤手！

🎧 曲風與編曲亮點：
• ${bpm} BPM A 小調璀璨 EDM House 合成器 × 標誌性「You, ooh-ooh!」人聲切片 Drop
• 全篇工整連押電音副歌：「${hookLineZh}」
• 冷豔霸氣女聲 × 高能音樂節電音六連押饒舌，腎上腺素瞬間拉滿！

💬 哪一檔股票的「閃電突破」讓你覺得等待全都值得？留言區刷個閃電 ⚡🚀！

#台股 #美股 #CalvinHarris #Rihanna #ThisIsWhatYouCameFor #閃電突破 #台積電 #輝達 #SunoAI #AI音樂 #EDMHouse`
    },
    en: {
      title: "這就是你進場的理由 (This Is What You Came For / Breakout Festival House)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `This Is What You Came For (Breakout Festival House Parody) | 124 BPM EDM Trader Anthem (Calvin Harris Style)`,
        `"Lightning Strikes Every Time She Moves!" ⚡💥 124 BPM Vocal-Chop Drop & Breakout Rap`,
        `You, Ooh-Ooh! 🚀🔥 High-Voltage EDM House Banger for Volume Breakout Traders`
      ],
      ytDesc: `⚡💥 "Baby, this is what you came for! Lightning strikes every time she moves—and everybody's watching her breakout, but she's looking at you, ooh-ooh!"
Inspired by Calvin Harris ft. Rihanna's iconic 124 BPM festival house anthem "This Is What You Came For", this club banger celebrates catching explosive breakouts on leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM A-minor festival EDM house synth chords & iconic "You, ooh-ooh!" vocal-chop drop
• Commanding Hook: "${hookLineEn}"
• High-voltage tight-rhyming dance-rap verse built for mainstage breakout adrenaline!

💬 Which lightning-strike breakout trade made your whole week? Drop a ⚡ below!

#WallStreetEDM #CalvinHarris #Rihanna #ThisIsWhatYouCameFor #BreakoutTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildCamilaHavanaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "那斯達克，Ooh na-na (Ayy!) 我半顆心都留在那斯達克，Ooh na-na (Ayy, ayy!) 剛從台北早盤飛去華爾街打卡，Oh na-na-na，我整顆心都在那斯達克，籌碼全鎖在這不回家！";
  const hookLineEn =
    currentState.customHook ||
    "Nasdaq, ooh na-na (Ayy!) Half of my cash is in the Nasdaq, ooh na-na (Ayy, ayy!) Took my bids from Taipei straight to Wall Street, oh na-na-na, all of my heart is in the Nasdaq!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Iconic G-Minor Cuban Montuno Piano Riff & Warm Latin Bassline (${bpm} BPM)]
[Female Pop Vocalist - Smoky, Sultry Camila Cabello Style]
(Hypnotic salsa-jazz piano loop, crisp percussion & soft brass horn stabs)

[Chorus: Addictive Sultry Latin-Pop Hook]
[Female Vocalist]
${hookLineZh}
那斯達克，Ooh na-na!

[Verse 1: Sultry Rhythmic Delivery Over Bouncy Latin Piano Groove]
[Female Vocalist]
他一開盤走進來，紅K直接突破前高平台
盤中成交量爆開，氣場強到把空頭全都甩開
我嘴裡說著先觀望，手指卻早忍不住掛單買
「小心追高別發呆」，我笑著說這波趨勢誰都擋不下來！

[Pre-Chorus: Rising Brass Horns & Crisp Percussion]
[Female Vocalist]
我看過太多假突破的圈套
這次卻一眼認出真龍頭的訊號
當 ${stockList} 帶量點火一路狂飆
誰還管幾點睡覺，半夜盯盤心跳加速到爆！

[Chorus: Full Latin-Pop Groove & Brass Stabs]
[Female Vocalist]
${hookLineZh}
那斯達克，Ooh na-na!

[Verse 2: Young Thug-Style Smooth Melodic Trap-Rap Feature!]
[Male Rapper - Smooth, hypnotic, swaggering 8-bar tight-rhyming trap-pop flow]
Jeffery 般的絲滑語氣，深夜美股開盤我從不慌張 (Skrrt!)
左手抱著台股權值神山，右手把美股科技巨頭全收藏
看著 ${stockList} 在雲端上閃閃發亮
別人還在猜頂摸頭，我早就順勢加碼走在主升段中央
冰塊在杯裡輕輕晃，對帳單紅得像哈瓦那夕陽
停損紀律牢牢綁在身上，不靠運氣全靠真本事闖蕩
空軍想來敲門砸場，結果被暴力軋空嚇得落荒逃亡
跟我一起舉杯慶功，今晚華爾街霓虹全為我們綻放！

[Chorus: Sultry Vocal Harmonies & Full Cuban Horn Section]
[Female Vocalist + Male Rapper Ad-libs]
${hookLineZh}
那斯達克，Ooh na-na!

[Bridge: Stripped-Back Latin Piano & Seductive Vocal Riff]
[Female Vocalist]
Ooh na-na, oh na-na-na!
別再問我為什麼半夜還不關燈睡下
因為全球熱錢全在這裡開花
帶我回到那片紅通通的哈瓦那！

[Final Chorus: Maximum Latin-Pop Fiesta Climax]
[Female Vocalist + Choir]
${hookLineZh}
手握 ${stockList} 走紅整夜不回家，那斯達克，Ooh na-na!

[Outro: Fading Cuban Piano Riff & Soft Brass Echo]
Ooh na-na, oh na-na-na... 那斯達克，Ooh na-na!
[End]`;

  const lyricsEn = `[Intro: Iconic G-Minor Cuban Montuno Piano Riff & Warm Latin Bassline (${bpm} BPM)]
[Female Pop Vocalist - Smoky, Sultry Camila Cabello Style]
(Hypnotic salsa-jazz piano loop, crisp percussion & soft brass horn stabs)

[Chorus: Addictive Sultry Latin-Pop Hook]
[Female Vocalist]
${hookLineEn}
Nasdaq, ooh na-na!

[Verse 1: Sultry Rhythmic Delivery Over Bouncy Latin Piano Groove]
[Female Vocalist]
It didn't walk up with that "how you doin'?" slow pace
It gapped up on volume right into first place
I said there's a lot of tickers I can trade without a fuss
But once I saw that breakout, baby, I was all in with no rush

[Pre-Chorus: Rising Brass Horns & Crisp Percussion]
[Female Vocalist]
Knew it was the leader the second that it ran
Watching ${stockListEn} follow through on the plan
Midnight screen glow, coffee in my hand
Best bull-market rhythm in the whole wide land!

[Chorus: Full Latin-Pop Groove & Brass Stabs]
[Female Vocalist]
${hookLineEn}
Nasdaq, ooh na-na!

[Verse 2: Young Thug-Style Smooth Melodic Trap-Rap Feature!]
[Male Rapper - Smooth, hypnotic, swaggering tight-rhyming trap-pop flow]
Smooth like a Cuban piano riff, I'm surfing every wave (Ayy!)
Disciplined entries while the panic sellers misbehave
Holding ${stockListEn} steady in the midnight heat
Green candles dancing to a Latin-trap beat
Bears tried to short the top, now they're paying the fee
While my risk is locked tight and my profits run free
From Taipei morning bell to New York neon lights
Half my heart is in the Nasdaq, winning every night!

[Chorus: Sultry Vocal Harmonies & Full Cuban Horn Section]
[Female Vocalist + Male Rapper Ad-libs]
${hookLineEn}
Nasdaq, ooh na-na!

[Bridge: Stripped-Back Latin Piano & Seductive Vocal Riff]
[Female Vocalist]
Ooh na-na, oh na-na-na!
Take me back to the green glow where the leaders shine!

[Final Chorus: Maximum Latin-Pop Fiesta Climax]
[Female Vocalist + Choir]
${hookLineEn}
Riding ${stockListEn} all night long—Nasdaq, ooh na-na!

[Outro: Fading Cuban Piano Riff & Soft Brass Echo]
Ooh na-na, oh na-na-na... Nasdaq, ooh na-na!
[End]`;

  return {
    zh: {
      title: "那斯達克 Ooh Na-Na (Havana / 半顆心在華爾街拉丁爵士神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI拉丁爵士 Pop】《那斯達克 Ooh Na-Na》｜致敬 Camila Cabello〈Havana〉！台北早盤飛華爾街夜盤神曲 (${bpm} BPM)`,
        `《那斯達克 Ooh Na-Na》Havana｜「我半顆心都留在那斯達克！」105 BPM 古巴鋼琴×絲滑八連押 Trap 說唱`,
        `對帳單紅得像哈瓦那夕陽！💃🎹 致敬 Camila Cabello & Young Thug〈Havana〉最洗腦台美股神曲！`
      ],
      ytDesc: `💃🎹「那斯達克，Ooh na-na (Ayy!) 我半顆心都留在那斯達克，剛從台北早盤飛去華爾街打卡！」
致敬 Camila Cabello ft. Young Thug 席捲全球的 105 BPM 拉丁爵士鋼琴神曲〈Havana〉，這首《那斯達克 Ooh Na-Na》唱出白天看台股、半夜盯美股 ${stockList} 的跨時區操盤浪漫！

🎧 曲風與編曲亮點：
• ${bpm} BPM G 小調標誌性古巴拉丁鋼琴 Riff × 彈跳貝斯與微醺銅管齊奏
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 慵懶性感女聲 × Young Thug 風格絲滑旋律 Trap 八連押說唱！

💬 你也有「半顆心留在美股夜盤」嗎？留言區喊一聲 Ooh Na-Na 💃🌃！

#台股 #美股 #CamilaCabello #Havana #那斯達克 #美股夜盤 #台積電 #輝達 #SunoAI #AI音樂 #拉丁流行`
    },
    en: {
      title: "那斯達克 Ooh Na-Na (Nasdaq Ooh Na-Na / Latin-Jazz Pop & Melodic Trap)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Nasdaq, Ooh Na-Na (Havana Trader Parody) | 105 BPM Latin-Pop Piano & Melodic Trap (Camila Cabello Style)`,
        `"Half Of My Cash Is In The Nasdaq, Ooh Na-Na!" 💃🎹 Taipei Morning Bell to Wall Street Midnight Groove`,
        `Green Candles Dancing to a Latin-Trap Beat! 🔥🌃 105 BPM Cuban Piano & Young Thug-Style Rap`
      ],
      ytDesc: `💃🎹 "Nasdaq, ooh na-na (Ayy!) Half of my cash is in the Nasdaq, ooh na-na! Took my bids from Taipei straight to Wall Street!"
Inspired by Camila Cabello ft. Young Thug's iconic 105 BPM Cuban-piano pop smash "Havana", this sultry groove celebrates trading cross-market leaders like ${stockListEn} from Taipei to New York!

🎧 Track Highlights:
• ${bpm} BPM G-minor Cuban montuno piano loop, warm Latin bass & brass horn stabs
• Addictive Hook: "${hookLineEn}"
• Smoky female vocals paired with a smooth Young Thug-style melodic trap rap feature!

💬 Is half your heart in the Nasdaq tonight? Drop an Ooh Na-Na below 💃🌃!

#WallStreetPop #CamilaCabello #Havana #Nasdaq #TradingGroove #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildOneRepublicCountingStarsPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "最近我一直、一直在失眠，夢見帳戶翻倍、自由的那一天！寶貝我一直、一直在祈禱：別再數著碎銀零錢，我們數著滿天星光閃耀！(No more counting pennies, we'll be counting stars!)";
  const hookLineEn =
    currentState.customHook ||
    "Lately, I've been, I've been losing sleep, dreaming about the gains that we could keep! Said, 'No more counting pennies, we'll be counting stars!' Yeah, we'll be counting stars!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Brooding C#-Minor Acoustic Guitar & Emotional Piano Swell (${bpm} BPM)]
[Male Pop-Rock Vocalist - Soaring Ryan Tedder Style]
(Intimate acoustic guitar & hushed vocal opening before the stomping beat explodes!)

[Opening Chorus: Quiet Build Exploding Into 122 BPM Stomping Four-on-the-Floor Beat!]
[Male Vocalist]
${hookLineZh}
是的，我們一起數著漲停星光閃耀！(Yeah, we'll be counting stars!)

[Verse 1: Driving Acoustic Strums, Handclaps & Urgent Arena Energy]
[Male Vocalist]
我看這股海就像高空搖晃的藤蔓一樣
盪過震盪洗盤的紅線，守住心中的方向
螢幕上紅綠訊號閃爍，把每個機會照亮
只要你肯用心尋找，主升段就在前方
不算太老，但也早被市場教訓明白
不算衝動，卻也不再盲目聽信明牌
我感覺做著反人性的佈局反而超痛快
所有差點把我洗出場的暴跌，都讓我活得更自在！(Everything that kills me makes me feel alive!)

[Chorus: Explosive 122 BPM Disco-Folk Stadium Singalong!]
[Male Vocalist]
${hookLineZh}
是的，我們一起數著漲停星光閃耀！(Yeah, we'll be counting stars!)

[Verse 2: Urgent Stomping Percussion + High-Energy Folk-Rock Rap]
[Male Vocalist]
看這盤面總愛把散戶情緒牽著走
追高怕套牢，砍在低點又悔恨難受
我不再跟著群眾恐慌亂丟籌碼低頭
[Male Rapper - High-energy, driving 122 BPM tight-rhyming folk-rock rap flow]
以前天天數著小額當沖幾百塊，忙到半夜根本賺不夠
現在鎖定 ${stockList} 走波段大局，把趨勢與基本面全看透
每次大盤急殺回測都是老天給的禮物，我笑著逢低接手
不再數著幾塊零錢提心吊膽，我們要數的是漫天星光直到最後！

[Chorus: Full Soaring Tenor Belt & Orchestral Strings!]
[Male Vocalist]
${hookLineZh}
是的，我們一起數著漲停星光閃耀！(Yeah, we'll be counting stars!)

[Bridge: Iconic Stomping Tribal Drum Breakdown "Take That Money, Watch It Burn!"]
[Male Vocalist + Stadium Choir]
把過去繳的學費全燒掉，把每個教訓刻進腦！(Take that tuition, watch it burn! Sink in the river the lessons I learned!)
別再為了一點蠅頭小利，把整座金山輕易賣掉！
那些差點把我們擊垮的股災風暴
如今全都化作我們飛向星空的燃料！(Everything that drowns me makes me wanna fly!)

[Final Chorus: Maximum Euphoric Arena Climax & Gang Vocals!]
[Male Vocalist + Choir]
${hookLineZh}
手握 ${stockList} 迎向主升段破曉，我們數著滿天星光閃耀！
Yeah, we'll be counting stars!

[Outro: Final Stomping Chant & Fading Acoustic Guitar]
Take that tuition, watch it burn... sink in the river the lessons I've learned!
[End]`;

  const lyricsEn = `[Intro: Brooding C#-Minor Acoustic Guitar & Emotional Piano Swell (${bpm} BPM)]
[Male Pop-Rock Vocalist - Soaring Ryan Tedder Style]
(Intimate acoustic guitar & hushed vocal opening before the stomping beat explodes!)

[Opening Chorus: Quiet Build Exploding Into 122 BPM Stomping Four-on-the-Floor Beat!]
[Male Vocalist]
${hookLineEn}

[Verse 1: Driving Acoustic Strums, Handclaps & Urgent Arena Energy]
[Male Vocalist]
I see this market like a swinging vine
Swing my conviction right across the line
On my screen are flashing breakout signs
Seek out the leaders and ye shall find
Buying the fear feels so wrong, yet turns out so right
Everything that kills me makes me feel alive tonight!

[Chorus: Explosive 122 BPM Disco-Folk Stadium Singalong!]
[Male Vocalist]
${hookLineEn}

[Verse 2: Urgent Stomping Percussion + High-Energy Folk-Rock Rap]
[Male Vocalist]
I feel the tape moving faster than the news can tell
Weak hands panic at the opening bell
[Male Rapper - High-energy, driving 122 BPM tight-rhyming folk-rock rap flow]
Used to scalp for spare change, stressed out on every tick
Now I ride ${stockListEn} when the breakout candles click
No more chasing headlines, no more trading blind
Compounding real leaders leaves the noise behind!

[Chorus: Full Soaring Tenor Belt & Orchestral Strings!]
[Male Vocalist]
${hookLineEn}

[Bridge: Iconic Stomping Tribal Drum Breakdown "Take That Tuition, Watch It Burn!"]
[Male Vocalist + Stadium Choir]
Take that tuition, watch it burn—sink in the river the lessons I've learned!
Everything that kills me makes me feel alive!
Everything that drowns me makes me wanna fly!

[Final Chorus: Maximum Euphoric Arena Climax & Gang Vocals!]
[Male Vocalist + Choir]
${hookLineEn}
Riding ${stockListEn} straight into the sky—yeah, we'll be counting stars!

[Outro: Final Stomping Chant & Fading Acoustic Guitar]
Take that tuition, watch it burn... sink in the river the lessons I've learned!
[End]`;

  return {
    zh: {
      title: "不再數零錢，我們數漲停星光 (Counting Stars / 民謠電音搖滾翻倍聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI民謠搖滾聖歌】《不再數零錢，我們數漲停星光》｜致敬 OneRepublic〈Counting Stars〉！波段翻倍熱血戰歌 (${bpm} BPM)`,
        `《不再數零錢，我們數漲停星光》Counting Stars｜「所有差點把我洗出場的暴跌，都讓我活得更自在！」122 BPM 史詩神曲`,
        `把繳過的學費全燒成燃料！🌟🔥 致敬 OneRepublic〈Counting Stars〉最燃台美股波段聖歌！`
      ],
      ytDesc: `🌟🔥「別再數著碎銀零錢，我們數著滿天星光閃耀！(No more counting pennies, we'll be counting stars!)」
致敬 OneRepublic 席捲全球的 122 BPM 民謠電音搖滾聖歌〈Counting Stars〉，這首《不再數零錢，我們數漲停星光》獻給每一位告別瞎忙當沖、鎖定 ${stockList} 大波段格局的熱血投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM C♯ 小調木吉他與鋼琴漸強 × 四拍民謠搖滾舞曲重鼓點與弦樂齊鳴
• 全篇工整連押熱血副歌：「${hookLineZh}」
• 經典「Take that tuition, watch it burn!」戰鼓吶喊 × 疾馳連押民謠說唱！

💬 你正準備靠哪一檔神股告別數零錢、一起「Counting Stars」？留言區許願 🌟🚀！

#台股 #美股 #OneRepublic #CountingStars #數著漲停星光 #波段翻倍 #台積電 #輝達 #SunoAI #AI音樂 #民謠搖滾`
    },
    en: {
      title: "不再數零錢，我們數漲停星光 (Counting Stars / Breakout Arena Folk-Rock Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Counting Stars (Breakout Arena Folk-Rock Trader Anthem) | 122 BPM OneRepublic Style Banger`,
        `"No More Counting Pennies, We'll Be Counting Stars!" 🌟🔥 Leaving Tick-Scalping Behind for Big Trends`,
        `Take That Tuition, Watch It Burn! 🎸🚀 122 BPM Stomping Folk-Pop & High-Energy Breakout Rap`
      ],
      ytDesc: `🌟🔥 "Lately, I've been, I've been losing sleep, dreaming about the gains that we could keep—no more counting pennies, we'll be counting stars!"
Inspired by OneRepublic's iconic 122 BPM stomping folk-pop anthem "Counting Stars", this arena banger celebrates trading big leaders like ${stockListEn} and turning every past market lesson into fuel!

🎧 Track Highlights:
• ${bpm} BPM C#-minor brooding acoustic intro exploding into four-on-the-floor folk-rock drums
• Iconic Soaring Hook: "${hookLineEn}"
• High-energy tight-rhyming rap verse & stomping "Take that tuition, watch it burn!" bridge!

💬 Which trend trade helped you stop counting pennies and start counting stars? Drop it below 🌟🚀!

#WallStreetRock #OneRepublic #CountingStars #TrendTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBieberLoveYourselfPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為如果你那麼愛自己吹捧的假利多跟演技，寶貝，你乾脆去愛你自己！(Oh, baby, you should go and love yourself!) 如果你還以為我會死抱套牢等你奇蹟，你還是去愛你自己！(You should go and love yourself!)";
  const hookLineEn =
    currentState.customHook ||
    "'Cause if you like the way you pump that much, oh baby, you should go and love yourself! And if you think that I'm still holdin' on to your bag, you should go and love yourself!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Minimalist E-Major Clean Fingerpicked Electric Guitar (${bpm} BPM)]
[Male Pop-R&B Vocalist - Smooth, Intimate, Conversational Justin Bieber Style]
(Sparse warm clean electric guitar riff, intimate close-mic vocals)

[Verse 1: Effortless Laid-Back Vocals Over Clean Guitar]
[Male Vocalist]
每次大盤起飛，你偏偏澆冷水讓我心寒
還愛拿著題材去法說會到處吹牛裝大碗
你以為套牢我就能讓我痛哭流涕不甘
你以為我躲在角落哭？不好意思我早就砍單！

[Pre-Chorus: Subtle Rhythmic Pulse & Witty Delivery]
[Male Vocalist]
我本來懶得寫這首歌，怕別人以為我還對你有執迷
其實早就清倉了，偏偏你的新聞還天天跳進手機裡
以前聽你畫大餅，害我錯失多少真正飆股的時機
現在頭也不回轉身離去，再也不讓你消耗我的精力！

[Chorus: Iconic Minimalist Pop-R&B Kiss-Off Hook]
[Male Vocalist]
${hookLineZh}

[Verse 2: Smooth Guitar Groove + Laid-Back Conversational Pop-Rap]
[Male Vocalist]
你總嫌棄我買的績優權值股走得太慢太日常
其實是你自己沒基本面，只能靠題材消息亂裝腔
連我媽都不喜歡你這檔妖股，她平常對每支股票都大方 (My mama don't like you!)
[Male Melodic Rapper - Smooth, witty, tight-rhyming acoustic pop-rap flow]
我現在滿倉抱緊 ${stockList}，穩穩走在主升段中央
每天看財報算現金流，不再陪你玩隔日沖的荒唐
你愛開高走低留墓碑線，愛找下個接盤俠去上當
我早就設好紀律清倉，把資金全押在真正會發光的戰場！

[Pre-Chorus: Crisp Finger Snaps & Cool Attitude]
[Male Vocalist]
我本來懶得寫這首歌，怕別人以為我還對你有執迷
其實早就清倉了，別再妄想我會回頭撿你！

[Chorus: Smooth Harmonies & Sassy Singalong]
[Male Vocalist]
${hookLineZh}

[Bridge: Iconic Warm Muted Jazz Trumpet Solo & Stripped-Back Confession]
(Soulful, warm muted jazz trumpet solo floating over clean electric guitar)
[Male Vocalist]
過去你每次破底，都讓我覺得自己太渺小
曾經傻傻愛上你的故事，如今我什麼都不怕動搖
我從沒這麼清醒過，看穿你所有假突破的圈套
當初竟然蠢到拆掉停損防線，現在笑著揮手把你忘掉！

[Final Chorus: Minimalist Intimate Finale with Layered Falsetto Harmonies]
[Male Vocalist]
${hookLineZh}
手握 ${stockList} 走我的康莊大道，至於你這檔爛股？
Oh, baby, you should go and love yourself!
You should go and love yourself!

[Outro: Final Clean Electric Guitar Chord & Soft Muted Trumpet Echo]
[End]`;

  const lyricsEn = `[Intro: Minimalist E-Major Clean Fingerpicked Electric Guitar (${bpm} BPM)]
[Male Pop-R&B Vocalist - Smooth, Intimate, Conversational Justin Bieber Style]
(Sparse warm clean electric guitar riff, intimate close-mic vocals)

[Verse 1: Effortless Laid-Back Vocals Over Clean Guitar]
[Male Vocalist]
For all the times that you dumped on my parade
And all the hype you sold on every losing trade
You think you broke my account, oh stock, for goodness sake
You think I'm bagholding on my own, well I ain't!

[Pre-Chorus: Subtle Rhythmic Pulse & Witty Delivery]
[Male Vocalist]
And I didn't wanna write a song, 'cause I didn't want the floor thinking I still care
I sold you weeks ago, yet your fake press releases are still everywhere
Now I'm moving on to leaders with real earnings on the line
No more wasting capital on hype that wastes my time

[Chorus: Iconic Minimalist Pop-R&B Kiss-Off Hook]
[Male Vocalist]
${hookLineEn}

[Verse 2: Smooth Guitar Groove + Laid-Back Conversational Pop-Rap]
[Male Vocalist]
My mama don't like you, and she likes every stock on the screen
And I never like to admit when my entry wasn't clean
[Male Melodic Rapper - Smooth, witty, tight-rhyming acoustic pop-rap flow]
Now I'm riding ${stockListEn} with discipline and real cash flow
While you're still printing dilution shares watching retail confidence go
You love a gap-up fade, leaving bagholders stuck in the rain
I cut you clean at the stop-loss, zero stress and zero pain!

[Pre-Chorus: Crisp Finger Snaps & Cool Attitude]
[Male Vocalist]
And I didn't wanna write a song, 'cause I didn't want the street thinking I still care
I moved on clean, so keep your empty promises out there

[Chorus: Smooth Harmonies & Sassy Singalong]
[Male Vocalist]
${hookLineEn}

[Bridge: Iconic Warm Muted Jazz Trumpet Solo & Stripped-Back Confession]
(Soulful, warm muted jazz trumpet solo floating over clean electric guitar)
[Male Vocalist]
For all the times that you made my account feel small
I cut the dead weight, now I fear nothing at all
I learned my lesson clean, I rebuilt every wall
Never letting one bad ticker take the fall!

[Final Chorus: Minimalist Intimate Finale with Layered Falsetto Harmonies]
[Male Vocalist]
${hookLineEn}
Riding ${stockListEn} clean while you fade off the shelf—
Oh, baby, you should go and love yourself!
You should go and love yourself!

[Outro: Final Clean Electric Guitar Chord & Soft Muted Trumpet Echo]
[End]`;

  return {
    zh: {
      title: "爛股請你去愛你自己 (Love Yourself / 果斷停損極簡電吉他毒舌神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI極簡電吉他 R&B】《爛股請你去愛你自己》｜致敬 Justin Bieber〈Love Yourself〉！果斷停損妖股超舒壓 (${bpm} BPM)`,
        `《爛股請你去愛你自己》Love Yourself｜「那麼愛吹假利多，你乾脆自己買回去愛自己！」100 BPM 爵士小號毒舌神曲`,
        `連我媽都不喜歡你這檔妖股！🎺💅 致敬 Justin Bieber〈Love Yourself〉最帥氣台美股停損神曲！`
      ],
      ytDesc: `🎺💅「因為如果你那麼愛自己吹捧的假利多跟演技，寶貝，你乾脆去愛你自己！(Oh, baby, you should go and love yourself!)」
致敬 Justin Bieber 與 Ed Sheeran 聯手打造的 100 BPM 極簡電吉他神曲〈Love Yourself〉，這首《爛股請你去愛你自己》獻給每一位果斷砍掉畫大餅妖股、轉身擁抱 ${stockList} 真正龍頭的清醒操盤手！

🎧 曲風與編曲亮點：
• ${bpm} BPM E 大調極簡清音指彈電吉他 × Bridge 經典溫暖弱音爵士小號獨奏
• 全篇工整連押毒舌副歌：「${hookLineZh}」
• 輕柔口語男聲 × 慵懶吐槽說唱，把「果斷停損、不跟爛股談戀愛」唱得超瀟灑！

💬 哪一檔讓你最想大喊「Go and love yourself!」的妖股？留言區放生它 🎺👋！

#台股 #美股 #JustinBieber #LoveYourself #爛股請你去愛你自己 #果斷停損 #台積電 #輝達 #SunoAI #AI音樂 #極簡RnB`
    },
    en: {
      title: "爛股請你去愛你自己 (Love Yourself / Cut-Your-Losses Minimalist Pop-R&B)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Love Yourself (Cut-Your-Losses Trader Parody) | 100 BPM Minimalist Guitar & Trumpet Pop-R&B (Justin Bieber Style)`,
        `"If You Like The Way You Pump That Much, Go And Love Yourself!" 🎺💅 Cutting Toxic Stocks Clean`,
        `My Mama Don't Like That Ticker! 🎸😎 100 BPM Smooth Acoustic Pop-R&B & Witty Stop-Loss Rap`
      ],
      ytDesc: `🎺💅 "'Cause if you like the way you pump that much, oh baby, you should go and love yourself!"
Inspired by Justin Bieber & Ed Sheeran's iconic 100 BPM minimalist guitar-and-trumpet smash "Love Yourself", this witty kiss-off celebrates cutting toxic hype stocks clean and rotating into real leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM E-major clean fingerpicked electric guitar & signature muted jazz trumpet bridge solo
• Smooth Kiss-Off Hook: "${hookLineEn}"
• Effortless conversational pop-R&B vocals paired with a cool, tight-rhyming stop-loss rap verse!

💬 Which toxic hype stock did you finally tell to "go and love yourself"? Drop it below 🎺👋!

#WallStreetRnB #JustinBieber #LoveYourself #StopLossDiscipline #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildPharrellHappyPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "(Because I'm HAPPY!) 帳戶衝破天花板像沒有屋頂的高樓，跟著節奏拍拍手！(Clap along if you feel like a chart without a roof!)";
  const hookLineEn =
    currentState.customHook ||
    "(Because I'm HAPPY!) Clap along if you feel like a chart without a roof! Clap along if you feel like green candles are the truth!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Crispy Retro Handclaps, Warm Vintage Organ & Bouncy Funk Shuffle Drums (${bpm} BPM)]
[Male Pop-Soul Vocalist - Sunny Pharrell Falsetto Style]
(Upbeat Motown-style clap groove & walking funk bass)

[Verse 1: Playful Bouncy Neo-Soul Vocals Over Funk Groove]
[Male Vocalist]
聽起來也許有點狂，但今天開盤真的超爽 (It might seem crazy what I'm 'bout to say)
多頭暖陽照進來，就算去度假帳戶照樣漲
我像熱氣球突破前高，直接飛上外太空去闖
管他空軍怎麼唱衰，我連眉頭都懶得慌張

[Chorus: Explosive Gospel-Pop Handclap Singalong!]
[Male Vocalist + Joyful Gospel Choir]
${hookLineZh}
(Because I'm HAPPY!) 紅K連發讓你懂什麼叫財富自由的節奏，跟著節奏拍拍手！
(Because I'm HAPPY!) 紀律複利才是你在股海裡最爽的出口，跟著節奏拍拍手！
(Because I'm HAPPY!) 滿倉獲利就想這樣一路飛到最後，跟著節奏拍拍手！

[Verse 2: Groovy Organ Stabs & Confident Bounce]
[Male Vocalist]
盤前利空排隊來，新聞標題寫得滿天飛 (Here come bad news talking this and that)
管你喊崩喊衰退，我照樣把風控防線守到位
勸你最好別擋路，看 ${stockList} 買盤瘋狂猛追
洗盤震盪我照樣微笑，沒有什麼能把我擊退！

[Chorus: Full Neo-Soul Handclap Party!]
[Male Vocalist + Joyful Gospel Choir]
${hookLineZh}
(Because I'm HAPPY!) 紅K連發讓你懂什麼叫財富自由的節奏，跟著節奏拍拍手！
(Because I'm HAPPY!) 紀律複利才是你在股海裡最爽的出口，跟著節奏拍拍手！
(Because I'm HAPPY!) 滿倉獲利就想這樣一路飛到最後，跟著節奏拍拍手！

[Bridge: Iconic "Bring Me Down" Call-and-Response + Funky Soul-Rap!]
[Choir + Male Vocalist]
(Hey, come on!) 想把我心情拉下來？(Bring me down!)
門都沒有，空軍根本拉不動我半分毫！(Can't nothing bring me down!)
我的成本夠低、紀律夠高，誰都別想害我心情變糟！(Can't nothing bring me down!)
[Male Funk Rapper - Bouncy, joyful, tight-rhyming neo-soul rap flow]
不追高殺低，也不聽明牌群組到處亂繞
盯緊 ${stockList} 的量能與趨勢，逢低分批悄悄買好
盤中震盪就當幫我按摩，洗掉浮額更好起跑
打開對帳單一片紅通通，今天全場跟著我拍手歡笑！

[Final Chorus: Maximum Euphoric Gospel-Funk Celebration & Handclaps!]
[Male Vocalist + Full Choir]
${hookLineZh}
(Because I'm HAPPY!) 手握 ${stockList} 一路紅到收盤不回頭，跟著節奏拍拍手！
(Because I'm HAPPY!) 紀律複利才是你在股海裡最爽的出口，跟著節奏拍拍手！
(Because I'm HAPPY!) Clap along if you feel like that's what you wanna do!

[Outro: Fading Handclaps & Sunny Falsetto Ad-Libs]
(Happy, happy, happy!) 跟著節奏拍拍手！Yeah!
[End]`;

  const lyricsEn = `[Intro: Crispy Retro Handclaps, Warm Vintage Organ & Bouncy Funk Shuffle Drums (${bpm} BPM)]
[Male Pop-Soul Vocalist - Sunny Pharrell Falsetto Style]
(Upbeat Motown-style clap groove & walking funk bass)

[Verse 1: Playful Bouncy Neo-Soul Vocals Over Funk Groove]
[Male Vocalist]
It might seem crazy what I'm 'bout to say
Bull-market sunshine's here, you can take a holiday
I'm a hot-air balloon that could rocket to space
With the bears talking loud, I just smile in their face!

[Chorus: Explosive Gospel-Pop Handclap Singalong!]
[Male Vocalist + Joyful Gospel Choir]
${hookLineEn}
(Because I'm HAPPY!) Clap along if you know what compounding means to you!
(Because I'm HAPPY!) Clap along if you feel like letting winners run through!

[Verse 2: Groovy Organ Stabs & Confident Bounce]
[Male Vocalist]
Here come bad news talking doom and gloom
Well, give me all you got, I got plenty of room
Well, I should probably warn you, I'll be just fine
Riding ${stockListEn} past the breakout line!

[Chorus: Full Neo-Soul Handclap Party!]
[Male Vocalist + Joyful Gospel Choir]
${hookLineEn}
(Because I'm HAPPY!) Clap along if you know what compounding means to you!
(Because I'm HAPPY!) Clap along if you feel like letting winners run through!

[Bridge: Iconic "Bring Me Down" Call-and-Response + Funky Soul-Rap!]
[Choir + Male Vocalist]
(Hey, come on!) Bring me down—can't nothing bring me down!
My stop-loss is locked and my entries are crowned! (Can't nothing bring me down!)
[Male Funk Rapper - Upbeat joyful neo-soul groove rap]
No panic in the red, no FOMO at the top
Watching ${stockListEn} climb while the short sellers drop
Every dip is a gift when your sizing is clean
Clap your hands to the beat, whole portfolio green!

[Final Chorus: Maximum Euphoric Gospel-Funk Celebration & Handclaps!]
[Male Vocalist + Full Choir]
${hookLineEn}
(Because I'm HAPPY!) Riding ${stockListEn} all the way up to the roof!
(Because I'm HAPPY!) Clap along if you feel like green candles are the truth!
(Because I'm HAPPY!) Clap along if you feel like that's what you wanna do!

[Outro: Fading Handclaps & Sunny Falsetto Ad-Libs]
(Happy, happy, happy!) Clap along, yeah!
[End]`;

  return {
    zh: {
      title: "帳戶全紅好開心 (Happy / 漲停數錢拍手復古放克神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI復古放克拍手神曲】《帳戶全紅好開心》｜致敬 Pharrell Williams〈Happy〉！漲停數錢跟著拍手 (${bpm} BPM)`,
        `《帳戶全紅好開心》Happy｜「帳戶衝破天花板像沒有屋頂的高樓，跟著節奏拍拍手！」160 BPM 慶功神曲`,
        `空軍拉不動我半分毫！👏😄 致敬 Pharrell Williams〈Happy〉最歡樂台美股賺錢神曲！`
      ],
      ytDesc: `👏😄「Because I'm HAPPY! 帳戶衝破天花板像沒有屋頂的高樓，跟著節奏拍拍手！」
致敬 Pharrell Williams 史上最洗腦的 160 BPM 復古放克靈魂拍手神曲〈Happy〉，這首《帳戶全紅好開心》獻給每一位穩守紀律、看著 ${stockList} 帶動對帳單一片紅通通的快樂贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM 復古 Neo-Soul 拍手鼓組 × 溫暖風琴和弦與彈跳放克貝斯
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 經典「Bring me down? 門都沒有！」互動合唱 × 歡樂放克連押饒舌！

💬 今天你的對帳單讓你「Happy」嗎？留言區拍手慶祝 👏😄🚀！

#台股 #美股 #PharrellWilliams #Happy #帳戶全紅好開心 #漲停慶功 #台積電 #輝達 #SunoAI #AI音樂 #復古放克`
    },
    en: {
      title: "帳戶全紅好開心 (Happy / All-Green Portfolio Funk-Clap Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Happy (All-Green Portfolio Funk-Clap Anthem) | 160 BPM Neo-Soul Trader Banger (Pharrell Williams Style)`,
        `"Because I'm HAPPY!" 👏😄 Clap Along If Your Chart Has No Roof & Every Candle Is Green`,
        `Can't Nothing Bring Me Down! 🎈🚀 160 BPM Retro Funk-Pop & Joyful Bull-Market Rap`
      ],
      ytDesc: `👏😄 "(Because I'm HAPPY!) Clap along if you feel like a chart without a roof! Clap along if you feel like green candles are the truth!"
Inspired by Pharrell Williams' iconic 160 BPM retro neo-soul clap anthem "Happy", this feel-good celebration salutes disciplined traders riding ${stockListEn} with a smile!

🎧 Track Highlights:
• ${bpm} BPM upbeat Motown-funk shuffle, crisp handclaps & warm vintage organ
• Infectious Feel-Good Hook: "${hookLineEn}"
• Classic "Can't nothing bring me down!" breakdown & tight-rhyming funk-rap verse!

💬 What green trade made you feel like a room without a roof today? Clap it up below 👏😄!

#WallStreetFunk #PharrellWilliams #Happy #GreenPortfolio #TradingJoy #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildPassengerLetHerGoPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "只有在行情熄火，才懂那道紅光有多好！只有在股災飄雪，才懷念多頭的暖陽照！只有在把飆股放手，才懂愛她有多煎熬！(Only know you loved that stock when you let her go!)";
  const hookLineEn =
    currentState.customHook ||
    "Well, you only need the green when the candles burn low, only miss the bull run when the bear starts to snow, only know you loved that stock when you let her go!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Delicate Fingerpicked Acoustic Guitar & Shimmering Glockenspiel Chimes (${bpm} BPM)]
[Male Folk Vocalist - Raw, Fragile, Raspy Passenger Style]
(Intimate solo acoustic guitar arpeggio, quiet midnight atmosphere)

[Opening Chorus: Stripped-Back Heartfelt Acoustic Vocals]
[Male Folk Vocalist]
${hookLineZh}
只有在跌落谷底，才明白當初站在山頂有多高
只有在孤單盯盤，才痛恨這條漫長當沖道
只有在賣飛那刻，才懂她曾讓你多驕傲
而你卻親手把她賣掉 (And you let her go)

[Verse 1: Gentle Fingerpicked Guitar & Subtle Piano Swell]
[Male Folk Vocalist]
盯著冰冷螢幕上的未實現虧損單
盼著有天翻倍美夢能夠永遠不散
可行情來得太慢，賣飛卻只需要一瞬間
閉上雙眼全都是 ${stockList} 漲停的模樣
也許有天你會明白為什麼每次都慌張
因為只要一進場，所有信仰全都碎滿地傷

[Chorus: Warm Acoustic Drums & Bass Gently Enter]
[Male Folk Vocalist]
${hookLineZh}
只有在跌落谷底，才明白當初站在山頂有多高
只有在孤單盯盤，才痛恨這條漫長當沖道
只有在賣飛那刻，才懂她曾讓你多驕傲

[Verse 2: Swelling Strings + Heartfelt Acoustic Folk-Rap Interlude]
[Male Folk Vocalist]
深夜盯著天花板，在黑暗裡獨自發呆
心裡還是那股賣飛後的空虛與無奈
因為財富來得太慢，洗盤卻總是來得太快
[Male Melodic Rapper - Gentle, sincere, tight-rhyming acoustic folk-rap flow]
其實早就知道 ${stockList} 是這波行情的真愛
偏偏一根長黑回測就嚇到把籌碼全部甩賣
隔天跳空鎖死漲停，眼淚掉在鍵盤上怎麼也擦不開
總以為還有更低點能接回來，結果卻目送她直奔雲端再不回頭來

[Chorus: Full Emotional Folk-Rock Band & Sweeping Cello Strings]
[Male Folk Vocalist]
${hookLineZh}
只有在跌落谷底，才明白當初站在山頂有多高
只有在孤單盯盤，才痛恨這條漫長當沖道
只有在把飆股放手，才懂愛她有多煎熬
而你卻親手把她賣掉 (And you let her go)

[Bridge: Iconic Soaring Backing Harmonies "Ooh, Ooh, Ooh"]
[Male Folk Vocalist + Warm Choir]
(Ooh, ooh, ooh) 而你卻親手把她賣掉 (And you let her go)
(Ooh, ooh, ooh) 就在主升段起飛前一秒 (When you let her go)
下一次遇見屬於你的神股，別再被洗盤嚇跑
守住紀律抱緊籌碼，別再等到賣飛才懂她的好！

[Final Chorus: Cathartic Acoustic Singalong Fading Into Quiet Guitar]
[Male Folk Vocalist]
${hookLineZh}
只有在跌落谷底，才明白當初站在山頂有多高
看著 ${stockList} 衝上雲霄，才懂當初放手有多煎熬
Only know you loved that stock when you let her go...

[Outro: Solo Fingerpicked Acoustic Guitar & Final Glockenspiel Note]
And you let her go...
[End]`;

  const lyricsEn = `[Intro: Delicate Fingerpicked Acoustic Guitar & Shimmering Glockenspiel Chimes (${bpm} BPM)]
[Male Folk Vocalist - Raw, Fragile, Raspy Passenger Style]
(Intimate solo acoustic guitar arpeggio, quiet midnight atmosphere)

[Opening Chorus: Stripped-Back Heartfelt Acoustic Vocals]
[Male Folk Vocalist]
${hookLineEn}
Only know you caught the wave when you're stuck down low
Only hate the day-trade grind when you're trading alone
Only know you loved that winner when you let her go
And you let her go

[Verse 1: Gentle Fingerpicked Guitar & Subtle Piano Swell]
[Male Folk Vocalist]
Staring at the red screen with an empty glass
Hoping one day you'll make a bull run last
'Cause gains come slow, and they vanish so fast
You see ${stockListEn} when you close your eyes
Maybe one day you'll understand why
Every weak hand folds right before the skies

[Chorus: Warm Acoustic Drums & Bass Gently Enter]
[Male Folk Vocalist]
${hookLineEn}
Only know you caught the wave when you're stuck down low
Only hate the day-trade grind when you're trading alone
Only know you loved that winner when you let her go

[Verse 2: Swelling Strings + Heartfelt Acoustic Folk-Rap Interlude]
[Male Folk Vocalist]
Staring at the ceiling in the midnight dark
Same old paper-hand regret inside your heart
'Cause conviction builds slow, yet fear tears it apart
[Male Melodic Rapper - Gentle, sincere, tight-rhyming acoustic folk-rap flow]
Yeah, you held through the boredom, you studied the chart
Then one red flush made you fold from the start
Next morning ${stockListEn} gapped up into the sky
You watched it double from the sidelines asking yourself why
Never chase the noise, never panic in the dip
Hold the real leaders tight and never let 'em slip!

[Chorus: Full Emotional Folk-Rock Band & Sweeping Cello Strings]
[Male Folk Vocalist]
${hookLineEn}
Only know you caught the wave when you're stuck down low
Only hate the day-trade grind when you're trading alone
Only know you loved that winner when you let her go
And you let her go

[Bridge: Iconic Soaring Backing Harmonies "Ooh, Ooh, Ooh"]
[Male Folk Vocalist + Warm Choir]
(Ooh, ooh, ooh) And you let her go
(Ooh, ooh, ooh) Right before the breakout glow
When you let her go

[Final Chorus: Cathartic Acoustic Singalong Fading Into Quiet Guitar]
[Male Folk Vocalist]
${hookLineEn}
Only know you caught the wave when you're stuck down low
Watching ${stockListEn} fly away after you let her go
Only know you loved that stock when you let her go...

[Outro: Solo Fingerpicked Acoustic Guitar & Final Glockenspiel Note]
And you let her go...
[End]`;

  return {
    zh: {
      title: "賣飛以後才懂她多好 (Let Her Go / 紙手心碎指彈民謠催淚神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI催淚民謠說唱】《賣飛以後才懂她多好》｜致敬 Passenger〈Let Her Go〉！砍在阿呆谷必聽心碎神曲 (${bpm} BPM)`,
        `《賣飛以後才懂她多好》Let Her Go｜「只有在把飆股放手，才懂愛她有多煎熬！」76 BPM 指彈木吉他神曲`,
        `一賣就噴漲停板！🍂💔 致敬 Passenger〈Let Her Go〉最催淚台美股紙手賣飛抒情歌！`
      ],
      ytDesc: `🍂💔「只有在行情熄火，才懂那道紅光有多好！只有在把飆股放手，才懂愛她有多煎熬！(Only know you loved that stock when you let her go!)」
致敬 Passenger 經典 76 BPM 指彈木吉他民謠神曲〈Let Her Go〉，這首《賣飛以後才懂她多好》唱給每一位曾在洗盤時把 ${stockList} 砍在阿呆谷、隔天卻目送她鎖死漲停的紙手戰友！

🎧 曲風與編曲亮點：
• ${bpm} BPM 清脆指彈木吉他 × 星光鐵琴前奏，層層疊加溫暖鼓組與大提琴弦樂
• 全篇工整連押催淚副歌：「${hookLineZh}」
• 脆弱沙啞民謠男聲 × 深夜走心民謠說唱，唱盡賣飛神股的遺憾與成長！

💬 你賣飛過最痛心的一檔飆股是哪一支？留言區互相取暖 🍂💔！

#台股 #美股 #Passenger #LetHerGo #賣飛以後才懂她多好 #砍在阿呆谷 #台積電 #輝達 #SunoAI #AI音樂 #民謠搖滾`
    },
    en: {
      title: "賣飛以後才懂她多好 (Let Her Go / Paper-Hand Heartbreak Folk Ballad)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Let Her Go (Paper-Hand Heartbreak Folk Ballad) | 76 BPM Acoustic Guitar Trader Song (Passenger Style)`,
        `"Only Know You Loved That Stock When You Let Her Go!" 🍂💔 The Ultimate Selling-Too-Early Anthem`,
        `Sold Right Before the Breakout! 🎸😢 76 BPM Indie Folk-Rock & Heartfelt Acoustic Rap`
      ],
      ytDesc: `🍂💔 "Well, you only need the green when the candles burn low, only miss the bull run when the bear starts to snow, only know you loved that stock when you let her go!"
Inspired by Passenger's timeless 76 BPM acoustic folk ballad "Let Her Go", this emotional tribute is for every trader who paper-handed leaders like ${stockListEn} right before they doubled!

🎧 Track Highlights:
• ${bpm} BPM fingerpicked steel-string acoustic guitar & glockenspiel intro building into lush strings
• Iconic Bittersweet Hook: "${hookLineEn}"
• Fragile raspy folk vocals paired with a sincere, tight-rhyming acoustic rap interlude!

💬 Which winning stock hurts the most to have sold too early? Share your story below 🍂💔!

#WallStreetFolk #Passenger #LetHerGo #PaperHands #TradingRegret #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildMaroon5GirlsLikeYouPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為像你這樣的飆股，只配像我這樣的多頭！('Cause stocks like you run 'round with bulls like me!) 從開盤紅到收盤鐘響，鑽石手緊抱絕不鬆手！(I need a stock like you, yeah yeah!)";
  const hookLineEn =
    currentState.customHook ||
    "'Cause stocks like you run 'round with bulls like me! 'Til the closing bell when I come through, I need a stock like you, yeah yeah!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Warm C-Major Clean Palm-Muted Electric Guitar Arpeggio & Crisp Finger Snaps (${bpm} BPM)]
[Male Pop Vocalist - Smooth Adam Levine Falsetto Style]
(Clean sunlit electric guitar loop, gentle upbeat pop groove)

[Verse 1: Smooth Intimate Pop-R&B Vocals Over Warm Guitar Loop]
[Male Vocalist]
盯盤二十四小時，我還想多看你幾眼 (Spent 24 hours, I need more hours with you)
週末都在畫線覆盤，把情緒收進心裡面
熬了無數個夜盤，只想抓準起漲那瞬間
現在一切都到位，寶貝
籌碼都就位，寶貝
陪我抱緊主升段絕對不累

[Chorus: Upbeat 125 BPM Pop-R&B Bounce & Iconic Falsetto Singalong!]
[Male Vocalist]
${hookLineZh}
像你這樣的飆股愛突破，剛好我也懂這波節奏！(Stocks like you love runs, and yeah, me too!)
只要你帶量衝出整理區，就愛你這檔神股陪我走到最後！(I need a stock like you, yeah yeah!)
(Yeah yeah yeah, yeah yeah yeah!) 我就要像你這樣的飆股，Yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Verse 2: Bouncy Drums Kick In + Crisp Guitar Groove]
[Male Vocalist]
昨晚守著美股夜盤，盯著 ${stockList} 衝出新高牆
就算早盤急殺洗盤，我也穩住呼吸不慌張
我們花了一整天覆盤，把每個支撐壓力都看透亮
現在一切都到位，寶貝
風控都就位，寶貝
陪我收割翻倍行情絕對不累

[Chorus: Full Warm Pop-R&B Groove & Layered Harmonies!]
[Male Vocalist]
${hookLineZh}
像你這樣的飆股愛突破，剛好我也懂這波節奏！
(Yeah yeah yeah, yeah yeah yeah!) 我就要像你這樣的飆股，Yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Bridge: Iconic Stripped-Back "Maybe It's 6:45" Build-Up]
[Male Vocalist]
也許現在清晨六點四十五 (Maybe it's 6:45)
也許我盯盤盯到快撐不住 (Maybe I'm barely alive)
也許這次假跌破我絕不認輸，Yeah
也許外資在背後瘋狂倒貨嚇唬
也許我早認定你就是那檔天選神股
也許今晚換你接手方向盤，帶我衝上財富高速路！

[Verse 3: Fierce Cardi B-Style Female Rap Feature — Heavy 808 Beat Drop!]
[Female Rapper - Sassy, bold, razor-tight 8-bar rhyming flow]
不久之前我還在盤中搶帽當沖胡鬧 (Not too long ago!)
現在打開對帳單紅通通，連我媽都替我感到驕傲
你駕馭不了我這脾氣，我進場從不拖泥帶水亂繞
那些畫大餅的妖股全都是假貨，別想來跟我套招
穩健定存當然不錯，但你更需要強勢龍頭來加料
所以突破你要找誰？找女王進場帶隊全場尖叫！(Who you gonna call?)
引擎轟鳴像哈雷重機，把 ${stockList} 買盤油門踩爆
拉響警報像消防車衝鋒，今晚紅棒全場最閃耀！(Ring the alarm, I'm 'bout to light up!)

[Final Chorus: Maximum Euphoric Pop-R&B Climax & Ad-Lib Harmonies!]
[Male Vocalist + Female Rapper Ad-libs]
${hookLineZh}
像你這樣的飆股愛突破，剛好我也懂這波節奏！(Yeah, me too!)
手握 ${stockList} 一路紅到收盤，我就要像你這樣的飆股，Yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) 我就要像你這樣的飆股，Yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Outro: Warm Clean Guitar Loop Fade & Soft Falsetto]
Yeah yeah yeah, yeah yeah yeah... I need a stock like you!
[End]`;

  const lyricsEn = `[Intro: Warm C-Major Clean Palm-Muted Electric Guitar Arpeggio & Crisp Finger Snaps (${bpm} BPM)]
[Male Pop Vocalist - Smooth Adam Levine Falsetto Style]
(Clean sunlit electric guitar loop, gentle upbeat pop groove)

[Verse 1: Smooth Intimate Pop-R&B Vocals Over Warm Guitar Loop]
[Male Vocalist]
Spent twenty-four hours staring at the candles with you
Spent the whole weekend checking every chart breakthrough, ooh
We spent the late nights making every entry right between us
Now the trend's all good, babe
Risk is understood, babe
Keep that stop-loss close

[Chorus: Upbeat 125 BPM Pop-R&B Bounce & Iconic Falsetto Singalong!]
[Male Vocalist]
${hookLineEn}
Stocks like you love runs, and yeah, me too!
What I want when the volume breaks through, I need a stock like you, yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you, yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Verse 2: Bouncy Drums Kick In + Crisp Guitar Groove]
[Male Vocalist]
Spent last night on the night desk watching ${stockListEn} shine
Took a whole week just to break above that heavy resistance line, ooh
We spent the daylight sizing up the bids and keeping calm
Now the setup's good, babe
Conviction understood, babe
Hold that breakout close

[Chorus: Full Warm Pop-R&B Groove & Layered Harmonies!]
[Male Vocalist]
${hookLineEn}
Stocks like you love runs, and yeah, me too!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you, yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Bridge: Iconic Stripped-Back "Maybe It's 6:45" Build-Up]
[Male Vocalist]
Maybe it's 6:45
Maybe my margin's barely alive
Maybe you shook out the weak hands for the last time, yeah
Maybe I know that I'm bold
Maybe I know you're pure gold
Maybe you're taking the wheel while I let the winners ride!

[Verse 3: Fierce Cardi B-Style Female Rap Feature — Heavy 808 Beat Drop!]
[Female Rapper - Sassy, bold, razor-tight rhyming flow]
Not too long ago, I was scalping ticks for spare change
Now my green P&L got Wall Street checking out my range
You can't handle a boss like me, my breakout moves too bold
Every other hype stock out there is fool's gold, already sold
Sure, slow bonds are nice enough, they play it super safe
But you need a real leader like ${stockListEn} to set the pace
So who you gonna call? Queen of the tape, revving up like a Harley
Ring the alarm like a fire truck, watch me light up the whole bull-market party!

[Final Chorus: Maximum Euphoric Pop-R&B Climax & Ad-Lib Harmonies!]
[Male Vocalist + Female Rapper Ad-libs]
${hookLineEn}
Stocks like you love runs, and yeah, me too!
Riding ${stockListEn} all the way through, I need a stock like you, yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you, yeah yeah!
(Yeah yeah yeah, yeah yeah yeah!) I need a stock like you!

[Outro: Warm Clean Guitar Loop Fade & Soft Falsetto]
Yeah yeah yeah, yeah yeah yeah... I need a stock like you!
[End]`;

  return {
    zh: {
      title: "就愛像你這樣的飆股 (Girls Like You / 暖吉他 Pop-R&B × 女王饒舌神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI暖吉他 Pop-R&B】《就愛像你這樣的飆股》｜致敬 Maroon 5 ft. Cardi B〈Girls Like You〉！絲滑假音×霸氣女王八連押 (${bpm} BPM)`,
        `《就愛像你這樣的飆股》Girls Like You｜「像你這樣的飆股，只配像我這樣的多頭！」125 BPM 鑽石手告白神曲`,
        `Ring The Alarm 漲停引爆！🎸👑 致敬 Maroon 5 & Cardi B〈Girls Like You〉最洗腦台美股飆股神曲！`
      ],
      ytDesc: `🎸👑「'Cause stocks like you run 'round with bulls like me! 因為像你這樣的飆股，只配像我這樣的多頭！I need a stock like you, yeah yeah!」
致敬 Maroon 5 ft. Cardi B 全球爆紅 125 BPM 暖吉他 Pop-R&B 神曲〈Girls Like You〉，這首《就愛像你這樣的飆股》用絲滑假音唱出鑽石手對 ${stockList} 的真愛，更加入超炸 Cardi B 式霸氣女饒舌八連押點燃主升段！

🎧 曲風與編曲亮點：
• ${bpm} BPM C 大調標誌性清音悶音電吉他分解和弦 × 輕快彈跳 Pop-R&B 鼓組
• 全篇工整連押洗腦副歌：「${hookLineZh}」
• 經典「Maybe it's 6:45」Bridge 層層堆疊 × Cardi B 風格霸氣女聲八連押饒舌炸場！

💬 你最想大喊「I need a stock like you!」的本命神股是哪一檔？留言區曬出來 🎸💎！

#台股 #美股 #Maroon5 #CardiB #GirlsLikeYou #就愛像你這樣的飆股 #台積電 #輝達 #SunoAI #AI音樂 #PopRnB`
    },
    en: {
      title: "就愛像你這樣的飆股 (Stocks Like You / Warm Pop-R&B & Boss Female Rap)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Stocks Like You (Girls Like You Parody) | 125 BPM Warm Guitar Pop-R&B & Cardi B-Style Rap (Maroon 5 Style)`,
        `"I Need A Stock Like You, Yeah Yeah!" 🎸👑 Smooth Falsetto Hook Meets Boss Female Breakout Rap`,
        `Ring The Alarm! 🔥 125 BPM C-Major Pop-R&B Anthem for Diamond-Hands Bull Runs`
      ],
      ytDesc: `🎸👑 "'Cause stocks like you run 'round with bulls like me! 'Til the closing bell when I come through, I need a stock like you, yeah yeah!"
Inspired by Maroon 5 ft. Cardi B's iconic 125 BPM warm guitar Pop-R&B smash "Girls Like You", this upbeat banger pairs silky falsetto hooks with a fiery Cardi B-style female rap verse celebrating leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM C-major clean palm-muted electric guitar arpeggios & bouncy Pop-R&B groove
• Silky Singalong Hook: "${hookLineEn}"
• Classic "Maybe it's 6:45" bridge build-up exploding into a razor-tight boss female rap feature!

💬 Which market leader makes you sing "I need a stock like you, yeah yeah"? Drop your ticker below 🎸💎!

#WallStreetPop #Maroon5 #CardiB #GirlsLikeYou #StocksLikeYou #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildKatyFireworkPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為寶貝，你就是劃破夜空的漫天煙火！(Baby, you're a FIREWORK!) 站出來證明實力，別再退縮閃躲！讓空頭全都驚呼「Oh, oh, oh!」看長紅衝破雲朵！";
  const hookLineEn =
    currentState.customHook ||
    "'Cause baby, you're a FIREWORK! Come on, show 'em what you're worth! Make 'em go 'Oh, oh, oh!' as your breakout shoots across the sky!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Shimmering Ab-Major Orchestral Violin Strings & Pulsing Dance-Pop Heartbeat (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Soaring Powerhouse Style]
(Emotional sweeping strings & gentle rhythmic synth pulse)

[Verse 1: Intimate Vulnerable Vocals Building Over Sweeping Strings]
[Female Vocalist]
你是否曾覺得自己像股海裡漂泊的塑膠袋
隨便一根長黑洗盤就被吹得東倒西歪
你是否曾覺得自己薄得像張紙一碰就碎開
被套在冰冷谷底，以為再也等不到陽光到來

[Pre-Chorus: Rising Four-on-the-Floor Snare Build & Sparkling Synths!]
[Female Vocalist]
你知道嗎？暴風雨過後總會迎來彩虹綻放
你心裡早就藏著一道還沒點燃的火光
只要守住紀律把膽怯全都埋葬
今晚就讓整座交易大廳抬頭仰望！

[Chorus: Explosive 124 BPM Eurodance Synth Drop & Sky-Shattering Vocal Belt!]
[Female Vocalist]
${hookLineZh}
寶貝，你就是點亮帳戶的漫天煙火！
盡情釋放你最耀眼的本事與執著 (Come on, let your colors burst!)
讓全場全都驚呼「Oh, oh, oh!」看得目瞪口呆、無話可說！(All in awe, awe, awe!)

[Verse 2: Driving Dance-Pop Pulse + Uplifting Tight-Rhyming Male Rap Verse]
[Female Vocalist]
不需要羨慕別人對帳單上短暫的煙花
你心裡這股複利火花，註定會把整片星空照亮無暇！
[Male Rapper - Uplifting, punchy, tight-rhyming dance-pop rap flow]
過去在盤整裡默默耕耘，別人笑我太傻不懂追高
我卻把每一筆風控與 ${stockList} 的籌碼暗中佈局備好
就像跨年倒數前的引線，靜靜蓄勢等待量能引爆
一旦突破關鍵頸線，紅棒直衝雲霄把所有質疑震掉
不靠運氣賭博、不當盲目跟風的配角
屬於我們的煙火盛典，今晚就在華爾街夜空全面閃耀！

[Chorus: Full Festival EDM Explosion & Layered Orchestral Strings!]
[Female Vocalist]
${hookLineZh}
寶貝，你就是點亮帳戶的漫天煙火！
讓全場全都驚呼「Oh, oh, oh!」看得目瞪口呆、無話可說！

[Bridge: Iconic Stomping "Boom, Boom, Boom!" Breakdown & Fireworks Climax!]
[Female Vocalist + Stadium Choir]
Boom, boom, boom! 比滿月還要耀眼的光芒 (Even brighter than the moon, moon, moon!)
它一直藏在你心裡最深的地方 (It's always been inside of you, you, you!)
別再壓抑，把這股熱血與紀律全面釋放
讓整片多頭夜空因為你而發亮發燙！

[Final Chorus: Maximum Sky-High Diva Belt, Crashing Synths & Fireworks Roar!]
[Female Vocalist]
${hookLineZh}
手握 ${stockList} 點燃漫天煙火，照亮整片多頭夜空！
Make 'em go "Oh, oh, oh!" You're gonna leave 'em all in awe, awe, awe!

[Outro: Sparkling Synth Echo & Final Fireworks Boom]
Boom, boom, boom! Even brighter than the moon, moon, moon!
[End]`;

  const lyricsEn = `[Intro: Shimmering Ab-Major Orchestral Violin Strings & Pulsing Dance-Pop Heartbeat (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Soaring Powerhouse Style]
(Emotional sweeping strings & gentle rhythmic synth pulse)

[Verse 1: Intimate Vulnerable Vocals Building Over Sweeping Strings]
[Female Vocalist]
Do you ever feel like a plastic bag, drifting through the market wind wanting to bounce back?
Do you ever feel, feel so paper thin, like a house of cards one red candle caves right in?
Do you ever feel already buried deep, six feet under while the bears start to creep?

[Pre-Chorus: Rising Four-on-the-Floor Snare Build & Sparkling Synths!]
[Female Vocalist]
You know that there's still a chance for you, 'cause there's a spark in you!
You just gotta ignite the light and let it shine—just own the tape like the Fourth of July!

[Chorus: Explosive 124 BPM Eurodance Synth Drop & Sky-Shattering Vocal Belt!]
[Female Vocalist]
${hookLineEn}
Baby, you're a FIREWORK! Come on, let your colors burst!
Make 'em go "Oh, oh, oh!" You're gonna leave 'em all in awe, awe, awe!

[Verse 2: Driving Dance-Pop Pulse + Uplifting Tight-Rhyming Male Rap Verse]
[Female Vocalist]
You don't have to feel like a wasted space—you're original, nobody can take your place!
[Male Rapper - Uplifting, punchy, tight-rhyming dance-pop rap flow]
Yeah, I built my patience in a quiet range, studying the charts and getting ready for change
Now ${stockListEn} ignite the second that the volume hits, watch the breakout fuse light and the rocket lifts
No reckless gambling, just a steady plan, planting both feet firmly right where I stand
When the market gets loud I become the brightest spark, turning every green candle into fire in the dark!

[Chorus: Full Festival EDM Explosion & Layered Orchestral Strings!]
[Female Vocalist]
${hookLineEn}
Baby, you're a FIREWORK! Come on, let your colors burst!
You're gonna leave 'em all in awe, awe, awe!

[Bridge: Iconic Stomping "Boom, Boom, Boom!" Breakdown & Fireworks Climax!]
[Female Vocalist + Stadium Choir]
Boom, boom, boom! Even brighter than the moon, moon, moon!
It's always been inside of you, you, you—and now it's time to let it through!

[Final Chorus: Maximum Sky-High Diva Belt, Crashing Synths & Fireworks Roar!]
[Female Vocalist]
${hookLineEn}
Riding ${stockListEn} straight across the midnight sky!
Make 'em go "Oh, oh, oh!" You're gonna leave 'em all in awe, awe, awe!

[Outro: Sparkling Synth Echo & Final Fireworks Boom]
Boom, boom, boom! Even brighter than the moon, moon, moon!
[End]`;

  return {
    zh: {
      title: "帳戶點燃漫天煙火 (Firework / 漲停爆發交響電音聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI交響電音聖歌】《帳戶點燃漫天煙火》｜致敬 Katy Perry〈Firework〉！突破量能引爆「Boom Boom Boom」(${bpm} BPM)`,
        `《帳戶點燃漫天煙火》Firework｜「你就是劃破夜空的漫天煙火，讓空頭全都驚呼 Oh oh oh！」124 BPM 舞曲神曲`,
        `點燃你心裡的複利火種！🎆🚀 致敬 Katy Perry〈Firework〉最炸台美股漲停煙火聖歌！`
      ],
      ytDesc: `🎆🚀「'Cause baby, you're a FIREWORK! 因為寶貝，你就是劃破夜空的漫天煙火，讓空頭全都驚呼 Oh, oh, oh!」
致敬 Katy Perry 史上最璀璨的 124 BPM 交響電音舞曲聖歌〈Firework〉，這首《帳戶點燃漫天煙火》獻給每一位在枯燥盤整裡默默蓄勢、終於等到 ${stockList} 量能引爆「Boom, boom, boom!」劃破夜空的投資戰友！

🎧 曲風與編曲亮點：
• ${bpm} BPM A♭ 大調璀璨交響小提琴弦樂 × 核爆歐陸電音舞曲 Drop
• 全篇工整連押破頂副歌：「${hookLineZh}」
• 熱血連押電音說唱 ×「Boom, boom, boom!」高潮煙火爆發！

💬 哪一檔股票曾讓你的帳戶「點燃漫天煙火」？留言區放個煙火 🎆🚀！

#台股 #美股 #KatyPerry #Firework #漫天煙火 #漲停聖歌 #台積電 #輝達 #SunoAI #AI音樂 #交響電音`
    },
    en: {
      title: "帳戶點燃漫天煙火 (Firework / Breakout Sky-High Dance Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Firework (Breakout Sky-High Dance Anthem) | 124 BPM Orchestral Eurodance Trader Banger (Katy Perry Style)`,
        `"Baby, You're A FIREWORK!" 🎆🚀 Ignite Your Trading Edge & Shoot Across the Market Sky`,
        `Boom, Boom, Boom! 💥 124 BPM Orchestral Strings, Dance-Pop & Tight-Rhyming Breakout Rap`
      ],
      ytDesc: `🎆🚀 "'Cause baby, you're a FIREWORK! Come on, show 'em what you're worth—make 'em go 'Oh, oh, oh!' as your breakout shoots across the sky!"
Inspired by Katy Perry's dazzling 124 BPM orchestral Eurodance anthem "Firework", this uplifting banger celebrates building patience in quiet ranges until leaders like ${stockListEn} ignite and light up the night sky!

🎧 Track Highlights:
• ${bpm} BPM Ab-major sweeping orchestral strings slamming into an explosive Eurodance synth drop
• Sky-High Hook: "${hookLineEn}"
• Uplifting tight-rhyming dance-pop rap verse & massive "Boom, boom, boom!" climax!

💬 Which breakout trade lit up your portfolio like a firework? Drop a 🎆 below!

#WallStreetEDM #KatyPerry #Firework #BreakoutAnthem #TradingDiscipline #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBonJoviBecauseWeCanPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我不想只是股海裡隨波逐流的一道浪！我是屹立不搖的磐石，絕不當隨風飄散的細沙迷惘！因為我們做得到！('Cause we can, 'cause we can!)";
  const hookLineEn =
    currentState.customHook ||
    "I don't wanna be another wave in the ocean! I am a rock, not just another grain of sand! 'Cause we can, 'cause we can!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Driving F-Major Arena Electric Guitar Riff & Stomping Stadium Drums (${bpm} BPM)]
[Male Rock Vocalist - Jon Bon Jovi Gritty Heartfelt Style]
(Crunchy power chords & fist-pumping arena rock drum groove)

[Verse 1: Working-Class Storytelling Over Chugging Electric Guitars]
[Male Vocalist]
下班站在窗前望著城市灰白的天空
受夠了只領死薪水把人生困在牢籠
鏡子裡映著疲憊眼神與心裡的惶恐
卻有一團不服輸的火，在胸口越燒越濃

[Pre-Chorus: Rising Guitar Swell & Passionate Lift!]
[Male Vocalist]
無論這條複利之路多麼遙遠
我們並肩同行，看看如今站上高點的容顏！(Look at us now!)

[Chorus: Explosive Stadium Arena Rock Singalong & Crowd Backing Vocals!]
[Male Vocalist + Stadium Choir]
${hookLineZh}
我要當風暴裡最穩的舵手，把希望點亮
就算跌倒也能一起重新站起、迎風闖蕩
因為我們做得到！('Cause we can, 'cause we can!)

[Verse 2: Rebellious Acoustic-Electric Build + Gritty Underdog Rap-Rock Verse]
[Male Vocalist]
他站在巷口望著夜色裡穿梭的車流
滿腦子夢想、口袋卻還空空如也一無所有
那就擦亮火柴，把過去的畏懼全都燒個精透
我們從零出發，在谷底重新奪回主導權在手！
[Male Rapper - Gritty, passionate, tight-rhyming arena Rap-Rock flow]
沒有富爸爸的靠山，也沒有華爾街內線替我撐腰
我靠著下班熬夜讀財報，把每一檔 ${stockList} 的基本面看透摸牢
別人笑小散戶只配當韭菜，隨便一根長黑就會嚇到逃跑
我卻像岩石死守關鍵支撐，用紀律把每波主升段穩穩抓好
就算滿身灰塵從地下室起步，眼神依然鎖定雲端最高
為什麼敢跟巨鱷同台較量？答案很簡單——因為我們做得到！

[Chorus: Full-Throttle Crunchy Guitars & Thunderous Stadium Snare!]
[Male Vocalist + Stadium Choir]
${hookLineZh}
我要當風暴裡最穩的舵手，把希望點亮
因為我們做得到！('Cause we can, 'cause we can!)

[Bridge: Emotional Stripped-Back Guitar Arpeggio Building Into Soaring Rock Solo!]
[Male Vocalist]
這首歌獻給曾被市場傷透心的兄弟 (This is for the brokenhearted!)
獻給那些以為奇蹟早已將自己遺棄 (The ones that faith has left behind!)
看吧，屬於我們的星辰已經對齊
翻身的時刻分秒不差，就在這裡！(Right on time!)
(Roaring Arena Electric Guitar Solo!)

[Final Chorus: Maximum Stadium Climax, Layered Choir & Fist-Pumping Roar!]
[Male Vocalist + Stadium Choir]
${hookLineZh}
手握 ${stockList} 穩步向前，把命運牢牢握在手上！
'Cause we can! Yeah, because we can!

[Outro: Ringing Arena Guitar Chord & Passionate Sign-Off]
'Cause we can... 因為我們做得到！
[End]`;

  const lyricsEn = `[Intro: Driving F-Major Arena Electric Guitar Riff & Stomping Stadium Drums (${bpm} BPM)]
[Male Rock Vocalist - Jon Bon Jovi Gritty Heartfelt Style]
(Crunchy power chords & fist-pumping arena rock drum groove)

[Verse 1: Working-Class Storytelling Over Chugging Electric Guitars]
[Male Vocalist]
Staring out the window tired of living life in black and white
Dreaming of a breakout when the city turns down all the lights
Staring in the mirror fighting every doubt and broken trade
One promise left inside his chest—tonight he stands unafraid!

[Pre-Chorus: Rising Guitar Swell & Passionate Lift!]
[Male Vocalist]
Wherever this road leads, yeah we're gonna climb together
Baby, look at us now!

[Chorus: Explosive Stadium Arena Rock Singalong & Crowd Backing Vocals!]
[Male Vocalist + Stadium Choir]
${hookLineEn}
I wanna be the steady hand when the panic hits the street
Stand my ground through every storm and never taste defeat
'Cause we can, 'cause we can!

[Verse 2: Rebellious Acoustic-Electric Build + Gritty Underdog Rap-Rock Verse]
[Male Vocalist]
Out on the front porch staring at the highway turning fuel to gold
Head full of conviction and a comeback story left to be told
So light a match up, burn the old fear down—we'll rise up from the underground!
[Male Rapper - Gritty, passionate, tight-rhyming arena Rap-Rock flow]
Started from a nine-to-five grind, refusing to be left behind
Studying the tape after dark, building up a steady climb
Locking onto real leaders like ${stockListEn} every single time
Like a rock in a stormy sea, claiming what was meant to be
No silver spoon, just discipline—taking a bold stand
Why do we beat the odds? One reason—because we can!

[Chorus: Full-Throttle Crunchy Guitars & Thunderous Stadium Snare!]
[Male Vocalist + Stadium Choir]
${hookLineEn}
Stand my ground through every storm and never taste defeat
'Cause we can, 'cause we can!

[Bridge: Emotional Stripped-Back Guitar Arpeggio Building Into Soaring Rock Solo!]
[Male Vocalist]
This is for the brokenhearted, the ones that luck has left behind
The stars are lining up tonight—our breakout's right on time!
(Roaring Arena Electric Guitar Solo!)

[Final Chorus: Maximum Stadium Climax, Layered Choir & Fist-Pumping Roar!]
[Male Vocalist + Stadium Choir]
${hookLineEn}
Riding ${stockListEn} with an iron will—standing tall across the land!
'Cause we can! Yeah, because we can!

[Outro: Ringing Arena Guitar Chord & Passionate Sign-Off]
'Cause we can... yeah, because we can!
[End]`;

  return {
    zh: {
      title: "因為我們做得到 (Because We Can / 小散戶硬骨頭逆襲搖滾聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI體育館硬漢搖滾】《因為我們做得到》｜致敬 Bon Jovi〈Because We Can〉！小散戶拒當細沙×逆襲戰歌 (${bpm} BPM)`,
        `《因為我們做得到》Because We Can｜「我是屹立不搖的磐石，絕不當隨風飄散的細沙！」108 BPM 熱血搖滾聖歌`,
        `不甘只領死薪水！🪨🎸 致敬 Bon Jovi〈Because We Can〉獻給從零起步的小散戶逆襲戰歌！`
      ],
      ytDesc: `🪨🎸「I don't wanna be another wave in the ocean, I am a rock! 我是屹立不搖的磐石，絕不當隨風飄散的細沙迷惘！因為我們做得到！」
致敬 Bon Jovi 經典 108 BPM 體育館硬漢搖滾聖歌〈Because We Can〉，這首《因為我們做得到》獻給每一位從死薪水起步、熬夜讀財報、鎖定 ${stockList} 用紀律逆轉人生的硬骨頭小散戶！

🎧 曲風與編曲亮點：
• ${bpm} BPM F 大調熱血體育館失真電吉他 × 重踏戰鼓與萬人大合唱
• 全篇工整連押副歌：「${hookLineZh}」
• 硬漢逆襲 Rap-Rock 說唱 × 飆速電吉他 Solo：為什麼敢跟巨鱷同台較量？因為我們做得到！

💬 你在投資路上最引以為傲的一次「硬骨頭逆襲」是什麼？留言區一起熱血 🪨🎸！

#台股 #美股 #BonJovi #BecauseWeCan #因為我們做得到 #小散戶逆襲 #台積電 #輝達 #SunoAI #AI音樂 #體育館搖滾`
    },
    en: {
      title: "因為我們做得到 (Because We Can / Underdog Rock Trader Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Because We Can (Underdog Rock Trader Anthem) | 108 BPM Stadium Arena Pop-Rock Banger (Bon Jovi Style)`,
        `"I Am A Rock, Not Just Another Grain of Sand!" 🪨🎸 Working-Class Trader Comeback Rock Anthem`,
        `From Nine-to-Five Grind to Market Mastery 🔥 108 BPM Bon Jovi-Style Arena Rock & Rap-Rock`
      ],
      ytDesc: `🪨🎸 "I don't wanna be another wave in the ocean—I am a rock, not just another grain of sand! 'Cause we can!"
Inspired by Bon Jovi's fist-pumping 108 BPM arena rock anthem "Because We Can", this working-class battle cry celebrates everyday traders rising from the underground with discipline and quality leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM F-major driving electric guitar power chords & stomping stadium drums
• Fist-Pumping Hook: "${hookLineEn}"
• Gritty Rap-Rock underdog verse + roaring arena guitar solo!

💬 Why do you keep showing up and grinding every session? Because we can! Drop a 🪨 below!

#WallStreetRock #BonJovi #BecauseWeCan #UnderdogTrader #ArenaRock #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildKatyTeenageDreamPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "你讓我感覺活在最狂的少年股神夢境！(Teenage Dream!) 跳空長紅點燃心跳，興奮得雙眼亮晶晶！帶著籌碼一路狂飆，永遠別再回頭看！(Don't ever look back!)";
  const hookLineEn =
    currentState.customHook ||
    "You make me feel like I'm living a Teenage Dream! The way this breakout runs, I can't sleep! Let's ride the trend and don't ever look back!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Shimmering Bb-Major Electric Guitar Riff & Sun-Drenched Pulsing Synth-Pop Groove (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Radiant Euphoric Style]
(Bright palm-muted guitar chords & sparkling 120 BPM summer pop beat)

[Verse 1: Breezy Nostalgic Synth-Pop Melody & Warm Storytelling]
[Female Vocalist]
就算不靠內線包裝，你依然覺得我的選股最漂亮
就算偶爾看錯節奏，你也懂我守住風控的倔強
遇見這波主升段前，我的帳戶沉重得像背著鐵箱
是你把沉睡的複利喚醒，從此每個交易日都像春天一樣閃亮

[Pre-Chorus: Soaring Shimmering Synth Riser & Euphoric Heartbeat Build!]
[Female Vocalist]
今晚就讓多頭火力全開 (Let's go all the way tonight!)
沒有遺憾，只有純粹熱愛 (No regrets, just love!)
跟著Ｋ線舞動直到破曉到來
你和我的複利青春永遠不老不敗！

[Chorus: Explosive Max-Martin-Style Euphoric Synth-Pop Hook & Soaring Belt!]
[Female Vocalist]
${hookLineZh}
永遠別再回頭看！(Don't ever look back!)
當你突破前高那一秒，我的心跳幾乎暫停 (My heart stops when you break out clean!)
只要一根帶量紅棒，我就徹底相信這不是幻影 (Just one surge, now baby I believe!)
這是真的主升段，勇敢抓住這份浪漫
永遠別再回頭看！(Don't ever look back!)

[Verse 2: Coastal Highway Pop-Rock Drive + Sunny Tight-Rhyming Male Rap Verse]
[Female Vocalist]
我們開著敞篷跑車迎著加州海風狂飆
終於找到投資組合裡那塊最完美的拼圖主角！(I'm complete!)
[Male Rapper - Sunny, upbeat, tight-rhyming euphoric pop-rap flow]
曾幾何時我也只是個對著螢幕做夢的熱血年少
熬過無數次盤整與震盪，終於等到 ${stockList} 聯手發動狂潮
沒有內線捷徑、不靠運氣瞎猜，每筆進出都像交響樂一樣精準美妙
看著均線多頭排列像海岸公路一路衝上雲端最高
帳面獲利翻倍那一刻，所有熬夜複盤的辛苦全都一筆勾銷
緊緊握住這場少年股神的黃金夢境，讓複利把未來點燃閃耀！

[Pre-Chorus: Sparkling Synth Lift!]
[Female Vocalist]
今晚就讓多頭火力全開
沒有遺憾，只有純粹熱愛
你和我的複利青春永遠不老不敗！

[Chorus: Full Sun-Drenched Stadium Synth Explosion & Layered Harmonies!]
[Female Vocalist]
${hookLineZh}
當你突破前高那一秒，我的心跳幾乎暫停
只要一根帶量紅棒，我就徹底相信這不是幻影！

[Bridge: Dreamy Pulsing Breakdown Building Into Radiant Climax!]
[Female Vocalist]
心跳跟著成交量一路直衝雲端
所有的等待都在突破這刻有了答案
這不是曇花一現的短暫狂歡
抓住屬於我們的時代，永遠別再回頭看！(My heart stops!)

[Final Chorus: Maximum Euphoric Pop-Rock Climax & Sparkling High Notes!]
[Female Vocalist]
${hookLineZh}
手握 ${stockList} 迎著夕陽起飛，永遠別再回頭看！
This is real, so take a chance—and don't ever look back!

[Outro: Shimmering Guitar Echo & Radiant Vocal Fade]
Living a Teenage Dream... 永遠別再回頭看！
[End]`;

  const lyricsEn = `[Intro: Shimmering Bb-Major Electric Guitar Riff & Sun-Drenched Pulsing Synth-Pop Groove (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Radiant Euphoric Style]
(Bright palm-muted guitar chords & sparkling 120 BPM summer pop beat)

[Verse 1: Breezy Nostalgic Synth-Pop Melody & Warm Storytelling]
[Female Vocalist]
You love my thesis clean without a flashy headline on
You stay right by my side even when a timing call goes wrong
I know you get my edge, so I let the doubts come down, down
Before this bull run hit, the choppy range was kinda heavy
You brought my book to life—now every breakout feels so steady!

[Pre-Chorus: Soaring Shimmering Synth Riser & Euphoric Heartbeat Build!]
[Female Vocalist]
Let's go all the way tonight—no regrets, just conviction!
We can ride this trend until we fly—you and I, young forever!

[Chorus: Explosive Max-Martin-Style Euphoric Synth-Pop Hook & Soaring Belt!]
[Female Vocalist]
${hookLineEn}
Don't ever look back!
My heart stops when the breakout hits the screen
Just one green surge, now baby I believe
This is real, so take a chance—and don't ever look back!
Don't ever look back!

[Verse 2: Coastal Highway Pop-Rock Drive + Sunny Tight-Rhyming Male Rap Verse]
[Female Vocalist]
Cruising down the coast with the summer breeze
Finally found my missing puzzle piece—I'm complete!
[Male Rapper - Sunny, upbeat, tight-rhyming euphoric pop-rap flow]
Used to sit up late staring at an empty screen, chasing after my wildest dream
Now ${stockListEn} are lighting up the board with a breakout glow, watching every quarter grow
No panic, no chasing, riding the coastal breeze, letting compounding work with ease
Account hitting all-time highs beneath the golden sky—never letting this momentum pass me by!

[Pre-Chorus: Sparkling Synth Lift!]
[Female Vocalist]
Let's go all the way tonight—no regrets, just conviction!
You and I, we'll be young forever!

[Chorus: Full Sun-Drenched Stadium Synth Explosion & Layered Harmonies!]
[Female Vocalist]
${hookLineEn}
My heart stops when the breakout hits the screen
Just one green surge, now baby I believe
Don't ever look back!

[Bridge: Dreamy Pulsing Breakdown Building Into Radiant Climax!]
[Female Vocalist]
Volume rising, feel the summer heat
Every patient lesson finally feels complete!

[Final Chorus: Maximum Euphoric Pop-Rock Climax & Sparkling High Notes!]
[Female Vocalist]
${hookLineEn}
Riding ${stockListEn} straight into the sun—don't ever look back!
Don't ever look back!

[Outro: Shimmering Guitar Echo & Radiant Vocal Fade]
Living a Teenage Dream... don't ever look back!
[End]`;

  return {
    zh: {
      title: "少年股神之夢 (Teenage Bull-Run Dream / 主升段青春狂飆神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI加州陽光電音】《少年股神之夢》｜致敬 Katy Perry〈Teenage Dream〉！主升段狂飆×青春複利神曲 (${bpm} BPM)`,
        `《少年股神之夢》Teenage Dream｜「帶著籌碼一路狂飆，永遠別再回頭看！」120 BPM 陽光 Synth-Pop 神曲`,
        `抓到主升段就像談了一場青春戀愛！🌅🚀 致敬 Katy Perry〈Teenage Dream〉最暢快台美股神曲！`
      ],
      ytDesc: `🌅🚀「You make me feel like I'm living a Teenage Dream! 你讓我感覺活在最狂的少年股神夢境，帶著籌碼一路狂飆，永遠別再回頭看！」
致敬 Katy Perry 史上最陽光暢快的 120 BPM 電音流行搖滾經典〈Teenage Dream〉，這首《少年股神之夢》獻給每一位熬過枯燥盤整、終於等到 ${stockList} 主升段突破狂飆的追夢交易員！

🎧 曲風與編曲亮點：
• ${bpm} BPM B♭ 大調閃耀悶音電吉他 × Max Martin 級陽光 Synth-Pop 爆發副歌
• 全篇工整連押副歌：「${hookLineZh}」
• 加州陽光連押說唱：熬夜複盤的辛苦全都一筆勾銷，讓複利把未來點燃閃耀！

💬 哪一波主升段曾讓你覺得自己「活在少年股神的夢境裡」？留言區分享你的爽感 🌅🚀！

#台股 #美股 #KatyPerry #TeenageDream #少年股神 #主升段 #台積電 #輝達 #SunoAI #AI音樂 #陽光電音`
    },
    en: {
      title: "少年股神之夢 (Teenage Bull-Run Dream / Golden Breakout Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Teenage Bull-Run Dream | 120 BPM Sun-Drenched Synth-Pop Breakout Anthem (Katy Perry Style)`,
        `"You Make Me Feel Like I'm Living A Teenage Dream!" 🌅🚀 Riding a Golden Bull Run Without Looking Back`,
        `Catching the Breakout of a Lifetime ✨ 120 BPM California Synth-Pop & Upbeat Rap`
      ],
      ytDesc: `🌅🚀 "You make me feel like I'm living a Teenage Dream—let's ride the trend and don't ever look back!"
Inspired by Katy Perry's radiant 120 BPM sun-drenched Synth-Pop classic "Teenage Dream", this euphoric anthem captures the pure rush of watching your patient thesis and leaders like ${stockListEn} break out into blue skies!

🎧 Track Highlights:
• ${bpm} BPM Bb-major shimmering electric guitars & euphoric Max Martin-style synth-pop chorus
• Ecstatic Singalong Hook: "${hookLineEn}"
• Sunny tight-rhyming pop-rap verse celebrating compounding freedom and golden breakouts!

💬 What's the dreamiest breakout trade you've ever caught? Drop it below 🌅🚀!

#WallStreetPop #KatyPerry #TeenageDream #BullRun #BreakoutTrading #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildKatyRoarPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我擁有猛虎般的雙眼，在熊市火海裡無畏燃燒！因為我才是這場戰役的冠軍，你將聽見我的勝利怒哮！(You're gonna hear me ROAR!)";
  const hookLineEn =
    currentState.customHook ||
    "I got the eye of the tiger, a fighter, dancing through the fire! 'Cause I am a champion, and you're gonna hear me ROAR!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Stomping Bb-Major Tribal Stadium Drums & Bright Rhythmic Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Powerhouse Anthem Style]
(Heavy pounding tom drums & crisp rhythmic piano pulse)

[Verse 1: Restrained Confident Build Over Pulsing Piano & Drums]
[Female Vocalist]
過去我總是屏住呼吸，乖乖聽信群組的風向
怕錯過行情不敢反抗，只能默默點頭退讓
忘了自己也能主宰方向，任由主力推到斷頭邊緣搖晃
沒有自己的交易信仰，才會每波陷阱都往裡頭撞

[Pre-Chorus: Rising Thunderous Snare Roll & Empowering Lift!]
[Female Vocalist]
你把我壓在地板洗盤，但我拍拍灰塵重新站起來 (You held me down, but I got up!)
你聽見突破帶量的雷鳴，正把空頭防線震得崩壞 (Like thunder, gonna shake your ground!)
你把我壓在地板洗盤，這一次我徹底清醒過來
一切局勢我看得明明白白！(I see it all, I see it now!)

[Chorus: Explosive Stadium Power-Pop Hook & Layered Arena Choir!]
[Female Vocalist]
${hookLineZh}
比叢林雄獅更加響亮，把所有雜訊全都震掉！(Louder, louder than a lion!)
因為我才是最後的王者，你將聽見我的多頭怒哮！(You're gonna hear me ROAR!)
Oh-oh-oh-oh-oh-oh-oh!
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Verse 2: Triumphant Groove + Fierce Arena Pop-Rap Male Verse]
[Female Vocalist]
現在我像蝴蝶般輕盈閃過誘多圈套
又像蜜蜂般精準出擊，從谷底一路殺回最高榮耀！(Went from zero to my own hero!)
[Male Rapper - Confident, stomping, tight-rhyming arena pop-rap flow]
曾經我是任人宰割的溫順羊群，隨便一根黑棒就心驚膽戰
如今我煉出猛虎的眼神，用紀律跟風控把勝率徹底翻轉
精準鎖定 ${stockList} 的突破量能，絕不再跟風盲目追單
就算大盤千點震盪風聲鶴唳，我的倉位依然穩如泰山
從零開始一步步踩碎質疑，把過去的學費連本帶利討還
叢林戰鼓已經敲響，準備好聽見這聲震動華爾街的吶喊！

[Chorus: Full Stadium Synth Swell & Thunderous Drum Climax!]
[Female Vocalist]
${hookLineZh}
比叢林雄獅更加響亮，把所有雜訊全都震掉！
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Bridge: Iconic Tribal Drum Breakdown & Crowd Chant!]
[Female Vocalist + Stadium Choir]
Roar! Roar! Roar! Roar! Roar!
拍落身上的灰塵，點燃心裡的火焰——
手握 ${stockList} 迎風破浪，全場準備好聽見我的怒哮！

[Final Chorus: Maximum Arena Powerhouse Belt & Soaring High Notes!]
[Female Vocalist]
${hookLineZh}
Louder, louder than a lion!
'Cause I am a champion, and you're gonna hear me ROAR!
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Outro: Final Stomping Drum Hit & Triumphant Vocal Echo]
You're gonna hear me roar... (聽見我的多頭怒吼！)
[End]`;

  const lyricsEn = `[Intro: Stomping Bb-Major Tribal Stadium Drums & Bright Rhythmic Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Katy Perry Powerhouse Anthem Style]
(Heavy pounding tom drums & crisp rhythmic piano pulse)

[Verse 1: Restrained Confident Build Over Pulsing Piano & Drums]
[Female Vocalist]
I used to bite my tongue and hold my breath, scared to cut a loser and clean the mess
So I sat quietly, followed the herd politely
I guess that I forgot I had a choice, let the market noise drown out my voice
I stood for nothing, so I fell for every hype and trap!

[Pre-Chorus: Rising Thunderous Snare Roll & Empowering Lift!]
[Female Vocalist]
You held me down, but I got up—already brushing off the dust!
You hear my voice, you hear that sound—like thunder, gonna shake your ground!
You held me down, but I got up—get ready 'cause I've had enough!
I see it all, I see it now!

[Chorus: Explosive Stadium Power-Pop Hook & Layered Arena Choir!]
[Female Vocalist]
${hookLineEn}
Louder, louder than a lion!
'Cause I am a champion, and you're gonna hear me ROAR!
Oh-oh-oh-oh-oh-oh-oh!
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Verse 2: Triumphant Groove + Fierce Arena Pop-Rap Male Verse]
[Female Vocalist]
Now I'm floating like a butterfly, stinging like a bee—I earned my stripes!
I went from zero to my own trading hero!
[Male Rapper - Confident, stomping, tight-rhyming arena pop-rap flow]
Used to follow panic headlines living in fear, now my charts and my thesis are crystal clear
No more chasing fake breakouts or trading blind, locking onto ${stockListEn} with a disciplined mind
Built an iron risk plan and I know where I stand, holding cash with composure till the setup's in hand
When the breakout thunder gets rolling loud, watch the market champion rise above the crowd!

[Chorus: Full Stadium Synth Swell & Thunderous Drum Climax!]
[Female Vocalist]
${hookLineEn}
Louder, louder than a lion!
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Bridge: Iconic Tribal Drum Breakdown & Crowd Chant!]
[Female Vocalist + Stadium Choir]
Roar! Roar! Roar! Roar! Roar!
Brushing off the drawdowns, riding ${stockListEn} into the light!

[Final Chorus: Maximum Arena Powerhouse Belt & Soaring High Notes!]
[Female Vocalist]
${hookLineEn}
Louder, louder than a lion!
'Cause I am a champion, and you're gonna hear me ROAR!
Oh-oh-oh-oh-oh-oh-oh!
You're gonna hear me ROAR!

[Outro: Final Stomping Drum Hit & Triumphant Vocal Echo]
You're gonna hear me roar!
[End]`;

  return {
    zh: {
      title: "聽見我的多頭怒吼 (Roar / 散戶王者覺醒聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI叢林戰鼓聖歌】《聽見我的多頭怒吼》｜致敬 Katy Perry〈Roar〉！從溫順羊群蛻變為市場王者 (${bpm} BPM)`,
        `《聽見我的多頭怒吼》Roar｜「猛虎之眼×火海起舞！你將聽見我的勝利怒哮！」90 BPM 力量流行大合唱`,
        `拍拍灰塵重新站起來！🦁🔥 致敬 Katy Perry〈Roar〉最燃台美股王者覺醒戰歌！`
      ],
      ytDesc: `🦁🔥「I got the eye of the tiger, a fighter, dancing through the fire! 因為我才是最後的王者，你將聽見我的勝利怒哮！ROAR!」
致敬 Katy Perry 經典 90 BPM 叢林戰鼓力量流行聖歌〈Roar〉，這首《聽見我的多頭怒吼》獻給每一位告別盲從跟風、拍落震盪灰塵、鎖定 ${stockList} 蛻變為市場王者的覺醒交易員！

🎧 曲風與編曲亮點：
• ${bpm} BPM B♭ 大調震撼叢林戰鼓 × 清脆節奏鋼琴與體育館力量流行合成器
• 工整連押爆發副歌：「${hookLineZh}」
• 霸氣體育館說唱 × 萬人齊吼 Bridge：從零開始踩碎質疑，準備好聽見這聲震動華爾街的吶喊！

💬 你是從哪一刻開始「不再盲從群組、建立自己系統」的？留言區發出你的怒吼 🦁🔥！

#台股 #美股 #KatyPerry #Roar #多頭怒吼 #交易覺醒 #台積電 #輝達 #SunoAI #AI音樂 #力量流行`
    },
    en: {
      title: "聽見我的多頭怒吼 (Roar / Market Champion Awakening Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Roar (Market Champion Awakening) | 90 BPM Stadium Power-Pop & Arena Rap Anthem (Katy Perry Style)`,
        `"You're Gonna Hear Me ROAR!" 🦁🔥 Rising From Retail Sheep to Disciplined Market Champion`,
        `Eye of the Tiger, Dancing Through Market Fire 🏆 90 BPM Tribal Drum Power-Pop Banger`
      ],
      ytDesc: `🦁🔥 "I got the eye of the tiger, a fighter, dancing through the fire—'cause I am a champion, and you're gonna hear me ROAR!"
Inspired by Katy Perry's stadium-shaking 90 BPM Power-Pop anthem "Roar", this empowerment banger celebrates brushing off drawdowns, muting herd noise, and conquering the tape with leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Bb-major pounding tribal stadium drums & bright rhythmic piano chords
• Triumphant Singalong Hook: "${hookLineEn}"
• Confident arena pop-rap verse + roaring crowd breakdown!

💬 Ready to leave the herd behind and trade like a champion? Drop a 🦁 below!

#WallStreetPop #KatyPerry #Roar #MarketChampion #TradingMindset #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildOneDMidnightPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "午夜夜盤的回憶！(Midnight Memories, oh-oh-oh!) 凌晨兩點戰友並肩盯盤不曾放棄！(Do it, do it, do it, do it!)";
  const hookLineEn =
    currentState.customHook ||
    "Midnight Memories, oh-oh-oh! Baby you and me, chasing green candles on the screen! Never saying no, just do it, do it, do it, do it!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Stomping 80s Arena Drums, Rhythmic Handclaps & Crunchy F#-Minor Electric Guitar Riff (${bpm} BPM)]
[Male Rock-Pop Group Vocals - One Direction Arena Anthem Style]
(Heavy stomp-stomp-clap arena rock beat & roaring guitar chords)

[Verse 1: Driving Glam-Rock Beat & Rebellious Midnight Energy]
[Male Vocalist 1 & 2]
剛下班就衝回房間把雙螢幕點亮
美股開盤鐘聲響起全場熱血滾燙
群組裡名嘴吵翻天像擠爆的派對現場
閒言閒語滿天飛，我們戴起耳機全都不放在心上
說我太瘋狂，但我只照自己的劇本出招
咖啡一杯接一杯，現在的我最清楚自己要什麼目標！(Ooh!)

[Chorus: Explosive Stadium Clap-Along Rock Anthem & Group Shout!]
[Full Male Group Harmony]
${hookLineZh}
高聲唱著——
午夜夜盤的回憶！(Midnight Memories, oh-oh-oh!)
不管多空行情走到哪裡都全力出擊
絕不說放棄，直接——Do it, do it, do it, do it!

[Verse 2: Bouncing Arena Guitar + High-Energy Rock-Rap Male Verse]
[Male Vocalist 3]
穿著帽踢配冰美式，眼神鎖定前高不回頭
不管明天大盤怎麼演，今晚先抓準這波節奏！
[Male Rapper - Fiery, energetic, tight-rhyming arena rock-rap flow]
台北時間半夜一點半，整座城市早就熄燈入眠
我們還在盯著費半跟 ${stockList} 的跳空Ｋ線眼神發電
聯準會鮑爾還沒開口，夜盤已經先演完三場大戲上演
別人笑我們熬夜盯盤太癡狂，卻不懂我們抓準趨勢的快感無限
設好停損、控制倉位，每個午夜都寫成最狂的複利詩篇
等到天亮台股開盤跳空直衝，就是我們舉杯慶功的時間！

[Chorus: Full-Throttle Crunchy Guitars & Crowd Handclaps!]
[Full Male Group Harmony]
${hookLineZh}
午夜夜盤的回憶！(Midnight Memories, oh-oh-oh!)
不管多空行情走到哪裡都全力出擊
Do it, do it, do it, do it!

[Bridge: Stripped-Back Stomping Drums & Crowd Singalong Build!]
[Male Vocalist 4 + Group]
你和我還有這群操盤兄弟
熬過多少夜盤震盪從沒說過放棄
寶貝，這才是黑夜存在的意義！
管它盤面瘋得多麼不可思議
今晚就讓腎上腺素衝破天際
我還不想停下，再來一波漲停奇蹟！(Give me more!)

[Final Chorus: Maximum Arena Explosion, Soaring High Notes & Stadium Roar!]
[Full Male Group Harmony]
${hookLineZh}
手握 ${stockList} 熬過長夜，迎向破曉的勝利！
Midnight Memories, oh-oh-oh!
Anywhere we go, never saying no—just do it, do it, do it, do it!

[Outro: Final Stomping Guitar Chord & Crowd Cheer]
Midnight Memories! Do it, do it, do it, do it!
[End]`;

  const lyricsEn = `[Intro: Stomping 80s Arena Drums, Rhythmic Handclaps & Crunchy F#-Minor Electric Guitar Riff (${bpm} BPM)]
[Male Rock-Pop Group Vocals - One Direction Arena Anthem Style]
(Heavy stomp-stomp-clap arena rock beat & roaring guitar chords)

[Verse 1: Driving Glam-Rock Beat & Rebellious Midnight Energy]
[Male Vocalist 1 & 2]
Straight off the commute to the opening bell
Charts lit up bright, yeah you could never tell
Big trading room with a crowded chat
Gurus talk loud but we ain't listening to that
Tell me that I'm wild, still I trade how I please
Cold iced coffee in the midnight breeze
Now I'm at the stage when I know what I need—ooh!

[Chorus: Explosive Stadium Clap-Along Rock Anthem & Group Shout!]
[Full Male Group Harmony]
${hookLineEn}
Singing Midnight Memories, oh-oh-oh!
Anywhere we go, never saying no—just do it, do it, do it, do it!

[Verse 2: Bouncing Arena Guitar + High-Energy Rock-Rap Male Verse]
[Male Vocalist 3]
Hoodie pulled up with the ticker feed glow
Don't look back baby, watch this breakout go!
[Male Rapper - Fiery, energetic, tight-rhyming arena rock-rap flow]
Two A.M. on the clock while the whole city's asleep
We got eyes on the futures and promises to keep
Watching ${stockListEn} as the after-hours candles ignite
Riding momentum with discipline straight through the night
No reckless FOMO, just a tight risk plan and a steady hand
By the time the morning sun hits the floor, we've already won the stand!

[Chorus: Full-Throttle Crunchy Guitars & Crowd Handclaps!]
[Full Male Group Harmony]
${hookLineEn}
Singing Midnight Memories, oh-oh-oh!
Do it, do it, do it, do it!

[Bridge: Stripped-Back Stomping Drums & Crowd Singalong Build!]
[Male Vocalist 4 + Group]
You and me and all our trading friends
Never backing down before the session ends
Baby, this is what the night is for!
Even when the tape ain't making sense
Keep the stops tight, cut out the suspense
I don't wanna stop, so give me more!

[Final Chorus: Maximum Arena Explosion, Soaring High Notes & Stadium Roar!]
[Full Male Group Harmony]
${hookLineEn}
Riding ${stockListEn} straight into the sunrise!
Midnight Memories, oh-oh-oh!
Anywhere we go, never saying no—just do it, do it, do it, do it!

[Outro: Final Stomping Guitar Chord & Crowd Cheer]
Midnight Memories! Do it, do it, do it, do it!
[End]`;

  return {
    zh: {
      title: "午夜夜盤回憶錄 (Midnight Market Memories / 美股夜盤搖滾狂歡)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI體育館拍手搖滾】《午夜夜盤回憶錄》｜致敬 One Direction〈Midnight Memories〉！凌晨兩點盯美股夜盤熱血戰歌 (${bpm} BPM)`,
        `《午夜夜盤回憶錄》Midnight Memories｜「凌晨兩點戰友並肩盯盤不曾放棄！」80s 硬式搖滾大合唱`,
        `誰半夜不睡覺在盯美股夜盤？🌙🎸 致敬 One Direction〈Midnight Memories〉最燃夜盤狂歡曲！`
      ],
      ytDesc: `🌙🎸「Midnight Memories, oh-oh-oh! 凌晨兩點戰友並肩盯盤不曾放棄！Do it, do it, do it, do it!」
致敬 One Direction 經典 80s 體育館拍手硬式搖滾神曲〈Midnight Memories〉，這首《午夜夜盤回憶錄》獻給每一位在台北深夜點亮雙螢幕、守著美股開盤、聯準會與 ${stockList} 跳空行情的熱血夜盤戰友！

🎧 曲風與編曲亮點：
• ${bpm} BPM（78 Half-Time）F♯ 小調 80s 體育館重踏戰鼓 × 萬人拍手失真電吉他 Riff
• 工整連押熱血副歌：「${hookLineZh}」
• 疾馳搖滾說唱 × 兄弟大合唱 Bridge：設好停損、控制倉位，每個午夜都寫成最狂的複利詩篇！

💬 你最難忘的一次「熬夜盯美股夜盤」是哪一天？留言區分享你的午夜回憶 🌙🎸！

#台股 #美股 #OneDirection #MidnightMemories #午夜夜盤 #美股夜盤 #台積電 #輝達 #SunoAI #AI音樂 #硬式搖滾`
    },
    en: {
      title: "午夜夜盤回憶錄 (Midnight Market Memories / Late-Night Futures Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Midnight Market Memories | 155 BPM 80s Arena Clap-Rock Late-Night Trader Anthem (One Direction Style)`,
        `"Midnight Memories, Oh-Oh-Oh!" 🌙🎸 Chasing Green Candles at 2 A.M. | Stadium Pop-Rock Banger`,
        `Trading After Hours While The City Sleeps 🔥 80s Glam-Rock Handclap Anthem & Rock-Rap`
      ],
      ytDesc: `🌙🎸 "Midnight Memories, oh-oh-oh! Baby you and me, chasing green candles on the screen! Do it, do it, do it, do it!"
Inspired by One Direction's stomping 80s arena clap-rock anthem "Midnight Memories", this high-voltage banger celebrates late-night traders watching futures, earnings, and leaders like ${stockListEn} while the rest of the city sleeps!

🎧 Track Highlights:
• ${bpm} BPM (78 Half-Time stomp) F# minor crunchy power-chord guitars & stadium crowd handclaps
• Shout-Along Hook: "${hookLineEn}"
• High-energy rock-rap verse & brotherhood bridge made for midnight market sessions!

💬 What's your wildest 2 A.M. market memory? Drop it below 🌙🎸!

#WallStreetRock #OneDirection #MidnightMemories #AfterHoursTrading #NightFutures #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildChristinaFighterPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "因為這一切讓我變得更堅強，讓我複盤更拼命、眼光更雪亮！(Makes me that much stronger!) 所以謝謝你把我練成無畏的戰將！(Thanks for making me a FIGHTER!)";
  const hookLineEn =
    currentState.customHook ||
    "Makes me that much stronger, makes me work a little bit harder, makes me that much wiser—so thanks for making me a FIGHTER!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Dramatic E-Minor Baroque Classical Strings Building Into Heavy Distorted Guitar Riff (${bpm} BPM)]
[Female Soul-Rock Diva - Christina Aguilera Fierce Raspy Style]
經歷過你設下的所有陷阱與洗盤，你以為我會恨你一輩子——
其實到頭來我還真想謝謝你，因為你讓我變得無比強大！(Let's go!)

[Verse 1: Stomping Arena Drums, Tense Strings & Defiant Soul-Rock Vocals]
[Female Vocalist]
當初我也曾單純相信你吹的利多神話
以為跟著你進場就能一路躺著起飛發達
直到高檔爆量你反手倒貨把我一刀砍殺
看著帳面腰斬的紅轉綠，痛到眼淚流下
你以為這次陷阱會讓我從此認輸退場？
抱歉，反而讓我徹底看穿這座資本的戰場！

[Chorus: Explosive Hard-Rock Electric Guitars & Powerhouse Diva Belt!]
[Female Vocalist]
${hookLineZh}
讓我變得更清醒、不再輕易慌張 (Makes me that much wiser!)
讓我學會更果斷、步伐更鏗鏘 (Made me learn a little bit faster!)
讓我練出鋼鐵神經、扛得住風浪 (Made my skin a little bit thicker!)
謝謝你的洗盤背叛，把我練成真正的戰士！(Thanks for making me a FIGHTER!)

[Verse 2: Crunchy Guitar Groove + Ferocious Rap-Rock Male Verse]
[Female Vocalist]
如今你又想用假利多吹響誘多號角
可惜我早已練就火眼金睛看穿你的圈套！
[Male Rapper - Ferocious, gritty, tight-rhyming Rap-Rock flow]
謝謝你當初用無情長黑把我從美夢裡狠狠敲醒
逼我把每套籌碼與風控紀律都練到爐火純青
不再盲目聽信消息面，只看 ${stockList} 的硬核基本面與量能反應
當全場恐慌殺盤血流成河，我卻冷靜鎖定最甜的進場路徑
過去的傷疤沒有擊垮我，反而鑄成我身上最硬的盔甲與本領
這次換我主導節奏，看誰才是這片市場裡真正的精英！

[Chorus: Full-Throttle Distorted Guitar Wall & Soaring Soulful Growls!]
[Female Vocalist]
${hookLineZh}
讓我學會更果斷、步伐更鏗鏘
讓我練出鋼鐵神經、扛得住風浪
Thanks for making me a FIGHTER!

[Bridge: Blistering Electric Guitar Solo & High-Note Diva Belting Climax!]
[Female Vocalist]
曾經你以為我會就此倒下痛哭失聲
其實我是在廢墟裡磨利爪牙等待重生
謝謝你給我這場最殘酷的震撼課程
如今站上擂台，我迎向屬於我的完勝！
(Guitar Solo Roars — High-Note Soul Scream: "FIGHTER!!")

[Final Chorus: Maximum Stadium Power, Crashing Cymbals & Layered Harmonies!]
[Female Vocalist]
${hookLineZh}
手握 ${stockList} 鐵血出擊，再也不怕任何風浪！
Made me learn a little bit faster! Made my skin a little bit thicker!
謝謝你的洗盤背叛，把我練成真正的戰士！(Thanks for making me a FIGHTER!)

[Outro: Final Heavy Power Chord & Fierce Whispered Sign-Off]
I'm a fighter... 謝謝你，把我練成戰士！
[End]`;

  const lyricsEn = `[Intro: Dramatic E-Minor Baroque Classical Strings Building Into Heavy Distorted Guitar Riff (${bpm} BPM)]
[Female Soul-Rock Diva - Christina Aguilera Fierce Raspy Style]
After all the bull traps you put me through, you'd think I'd despise you—
But in the end, I wanna thank you, 'cause you made me that much stronger!

[Verse 1: Stomping Arena Drums, Tense Strings & Defiant Soul-Rock Vocals]
[Female Vocalist]
When I started out I was blind to see how those hype headlines were fooling me
Chased the green candle and took the bait, thought a quick breakout had sealed my fate
Then you dumped at the top and left me red, with every margin siren screaming inside my head
Thought you broke my nerve and cleared my seat—now look who's standing undefeated on Wall Street!

[Chorus: Explosive Hard-Rock Electric Guitars & Powerhouse Diva Belt!]
[Female Vocalist]
${hookLineEn}
Made me learn a little bit faster, made my skin a little bit thicker
Makes me that much smarter—so thanks for making me a FIGHTER!

[Verse 2: Crunchy Guitar Groove + Ferocious Rap-Rock Male Verse]
[Female Vocalist]
Heard you're spinning fresh fake-outs trying to lure me back in
Too bad I read every trick in your playbook and I'm playing to win!
[Male Rapper - Ferocious, gritty, tight-rhyming Rap-Rock flow]
Yeah, I took my bruises early, paid the market's heaviest cost
Turned every brutal stop-out into armor that can never be lost
Now my risk plan cuts like the sharpest blade on every single trade
Tracking real conviction in ${stockListEn} while the noisy rumors fade
When the panic drops and hunts the stops, I don't flinch or run away
You forged a steel-nerved fighter—now I'm built to last and here to stay!

[Chorus: Full-Throttle Distorted Guitar Wall & Soaring Soulful Growls!]
[Female Vocalist]
${hookLineEn}
Made me learn a little bit faster, made my skin a little bit thicker
So thanks for making me a FIGHTER!

[Bridge: Blistering Electric Guitar Solo & High-Note Diva Belting Climax!]
[Female Vocalist]
Thought I would forget, thought I'd fold under the pain
Instead I sharpened my edge standing right inside the rain!
(Blistering Electric Guitar Solo — Soaring Diva Belt: "I'M A FIGHTER!!")

[Final Chorus: Maximum Stadium Power, Crashing Cymbals & Layered Harmonies!]
[Female Vocalist]
${hookLineEn}
Riding ${stockListEn} with iron nerve—nothing shakes my stride!
Made me learn a little bit faster, made my skin a little bit thicker
Thanks for making me a FIGHTER!

[Outro: Final Heavy Power Chord & Fierce Sign-Off]
Thanks for making me a fighter!
[End]`;

  return {
    zh: {
      title: "感謝主力把我練成戰士 (Fighter / 鐵血操盤戰士覺醒戰歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI硬核搖滾女戰神】《感謝主力把我練成戰士》｜致敬 Christina Aguilera〈Fighter〉！交響弦樂×狂暴電吉他反擊戰歌 (${bpm} BPM)`,
        `《感謝主力把我練成戰士》Fighter｜「謝謝你的洗盤背叛，把我練成真正的戰士！」95 BPM 鐵肺靈魂搖滾神曲`,
        `被倒貨洗盤反而練成鋼鐵戰神！⚔️🎸 致敬 Christina Aguilera〈Fighter〉最炸台美股覺醒戰歌！`
      ],
      ytDesc: `⚔️🎸「經歷過你設下的所有陷阱與洗盤，其實到頭來我還真想謝謝你——Thanks for making me a FIGHTER!」
致敬 Christina Aguilera 經典 95 BPM 巴洛克弦樂×硬式搖滾神曲〈Fighter〉，這首《感謝主力把我練成戰士》獻給每一位曾被主力倒貨洗盤、卻把傷疤煉成盔甲，鎖定 ${stockList} 強勢反攻的鐵血操盤戰士！

🎧 曲風與編曲亮點：
• ${bpm} BPM E 小調巴洛克緊張弦樂開場 × 狂暴失真電吉他 Riff 與體育館戰鼓
• 工整連押炸裂副歌：「${hookLineZh}」
• 硬核 Rap-Rock 說唱 × 飆速電吉他 Solo：過去的傷疤鑄成最硬盔甲，這次換我主導節奏！

💬 哪一次主力洗盤讓你徹底蛻變成「操盤戰士」？留言區分享你的覺醒時刻 ⚔️🎸！

#台股 #美股 #ChristinaAguilera #Fighter #操盤戰士 #主力洗盤 #台積電 #輝達 #SunoAI #AI音樂 #硬式搖滾`
    },
    en: {
      title: "感謝主力把我練成戰士 (Fighter / Iron-Nerved Trader Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Fighter (Iron-Nerved Trader Anthem) | 95 BPM Orchestral Hard-Rock & Diva Soul Comeback Banger (Christina Aguilera Style)`,
        `"Thanks For Making Me A FIGHTER!" ⚔️🎸 Turning Market Traps Into Steel Trading Discipline`,
        `From Retail Traps to Arena Victory 🔥 95 BPM Distorted Guitar Rap-Rock & Powerhouse Soul`
      ],
      ytDesc: `⚔️🎸 "Makes me that much stronger, makes me work a little bit harder, makes me that much wiser—so thanks for making me a FIGHTER!"
Inspired by Christina Aguilera's ferocious 95 BPM orchestral hard-rock classic "Fighter", this defiant anthem celebrates every trader who turned brutal market traps into iron risk discipline and came back swinging with leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM E-minor baroque string stabs slamming into distorted hard-rock guitar riffs
• Defiant Powerhouse Hook: "${hookLineEn}"
• Gritty Rap-Rock verse + blistering guitar solo built for comeback trading sessions!

💬 What market trap forged you into a stronger fighter? Drop your lesson below ⚔️🎸!

#WallStreetRock #ChristinaAguilera #Fighter #TradingDiscipline #ComebackAnthem #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBastillePompeiiPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "但如果你閉上雙眼，是不是感覺一切都沒改變？(But if you close your eyes, does it almost feel like nothing changed at all?)";
  const hookLineEn =
    currentState.customHook ||
    "But if you close your eyes, does it almost feel like nothing changed at all? And if you close your eyes, does it almost feel like you've been here before?";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Iconic A-Major Male Choir Tribal Chant & Driving Festival Tom Drums (${bpm} BPM)]
[Stadium Choir Chant]
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!

[Verse 1: Sparkling British Indie Synth-Pop Pulse & Dramatic Storytelling]
[Male Indie Tenor Vocalist - Bastille Cinematic Style]
高牆一道道崩塌在我們深愛的多頭城邦
烏雲翻湧越過指數山頭，黑天鵝從天而降
螢幕上紅字轉綠像火山灰落滿整條街巷
我們站在風暴正中央，緊抓著最後一點希望

[Chorus: Explosive Euphoric Stadium Synth-Pop Hook & Layered Choir!]
[Male Indie Tenor Vocalist]
${hookLineZh}
只要你閉上雙眼，是不是就像回到牛市那一天？(You've been here before!)
面對這場暴跌洗盤，我該怎麼當個樂觀的少年？(How am I gonna be an optimist about this?)
面對這片綠油油的Ｋ線，我該怎麼笑著迎接明天？
(Choir: Eh, eh, oh, eh, oh! Eh, eh, oh, eh, oh!)

[Verse 2: Urgent Driving Synths + Cinematic Indie-Rock Male Rap Verse]
[Male Indie Tenor Vocalist]
我們曾迷失在槓桿與貪婪的迷霧
直到火山灰落滿帳戶才看清退路
[Male Rapper - Urgent, anthemic, tight-rhyming cinematic indie-rock flow]
歷史像龐貝古城一樣總在最狂熱時響起警鐘
昨天才剛喊著財富自由，今天就面臨千點急殺的寒冬
可是塵埃落定後仔細看，真正的王者從不會被淹沒其中
像 ${stockList} 的護城河與現金流，依舊在廢墟裡閃耀著霓虹
別只會刪掉軟體閉眼逃避，把這次教訓刻進風控系統
只要保留子彈活過風暴，下一次鐘聲響起我們照樣稱雄！

[Chorus: Full Stadium Synth Explosion & Thunderous Tom Drums!]
[Male Indie Tenor Vocalist]
${hookLineZh}
只要你閉上雙眼，是不是就像回到牛市那一天？
面對這場暴跌洗盤，我該怎麼當個樂觀的少年？
How am I gonna be an optimist about this?

[Bridge: Stripped-Back Dramatic Choral Echoes Building to Climax!]
[Male Indie Tenor Vocalist]
喔，我們該從哪裡重新開盤？(Oh, where do we begin?)
先清理斷頭的瓦礫，還是先戒掉心裡的貪婪？(The rubble or our sins?)
喔，我們該從哪裡重新開盤？
留住紀律與子彈，才配得上真正的逆轉！

[Final Chorus: Maximum Festival Anthem Climax, Soaring Strings & Choir!]
[Male Indie Tenor Vocalist + Stadium Choir]
${hookLineZh}
手握 ${stockList} 熬過這片火山灰，迎向破曉的藍天！
面對這場暴跌洗盤，我們依然是最清醒的樂觀少年！
Eh, eh, oh, eh, oh! Eh, eh, oh, eh, oh!

[Outro: Iconic Choir Chant Fading Over Shimmering Synths]
Eh, eh, oh, eh, oh... 只要閉上眼，彷彿一切都沒改變...
[End]`;

  const lyricsEn = `[Intro: Iconic A-Major Male Choir Tribal Chant & Driving Festival Tom Drums (${bpm} BPM)]
[Stadium Choir Chant]
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!
Eh, eh, oh, eh, oh!

[Verse 1: Sparkling British Indie Synth-Pop Pulse & Dramatic Storytelling]
[Male Indie Tenor Vocalist - Bastille Cinematic Style]
And the bids kept tumbling down in the bull-market town that we love
Great red clouds roll over the hills, bringing margin calls from above
We were caught up and lost in all of our greed and pride
Watch the ash settle down on the tape with nowhere left to hide

[Chorus: Explosive Euphoric Stadium Synth-Pop Hook & Layered Choir!]
[Male Indie Tenor Vocalist]
${hookLineEn}
How am I gonna be an optimist about this?
How am I gonna be an optimist about this?
(Choir: Eh, eh, oh, eh, oh! Eh, eh, oh, eh, oh!)

[Verse 2: Urgent Driving Synths + Cinematic Indie-Rock Male Rap Verse]
[Male Indie Tenor Vocalist]
We were staring at the screen as the candles started to fall
Promised ourselves that we'd somehow still be standing tall
[Male Rapper - Urgent, anthemic, tight-rhyming cinematic indie-rock flow]
Every bull cycle builds a Pompeii right before the sirens sound
One day we're calling new highs, next day the floor caves to the ground
But when the panic dust clears out, real value shines without a doubt
True compounders like ${stockListEn} keep their fortress standing proud
Don't just close your eyes and pray away the lessons that you paid
Protect your cash, survive the storm—that's how every legend's made!

[Chorus: Full Stadium Synth Explosion & Thunderous Tom Drums!]
[Male Indie Tenor Vocalist]
${hookLineEn}
How am I gonna be an optimist about this?
How am I gonna be an optimist about this?

[Bridge: Stripped-Back Dramatic Choral Echoes Building to Climax!]
[Male Indie Tenor Vocalist]
Oh, where do we begin? The rubble or our sins?
Oh, where do we begin? The rubble or our sins?

[Final Chorus: Maximum Festival Anthem Climax, Soaring Strings & Choir!]
[Male Indie Tenor Vocalist + Stadium Choir]
${hookLineEn}
Holding strong with ${stockListEn} when the sky turns bright again!
How am I gonna be an optimist about this?
Eh, eh, oh, eh, oh! Eh, eh, oh, eh, oh!

[Outro: Iconic Choir Chant Fading Over Shimmering Synths]
If you close your eyes, does it almost feel like nothing changed at all?
[End]`;

  return {
    zh: {
      title: "閉上眼就沒賠錢 (Pompeii / 股災古城樂觀主義聖歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩英倫聖歌】《閉上眼就沒賠錢》｜致敬 Bastille〈Pompeii〉！股災古城×萬人合唱「Eh eh oh eh oh」(${bpm} BPM)`,
        `《閉上眼就沒賠錢》Pompeii｜「只要你閉上雙眼，是不是感覺一切都沒改變？」127 BPM 史詩電音搖滾神曲`,
        `大盤崩盤該怎麼當個樂觀少年？🌋🙈 致敬 Bastille〈Pompeii〉最燃股災廢墟重建聖歌！`
      ],
      ytDesc: `🌋🙈「Eh, eh, oh, eh, oh! 但如果你閉上雙眼，是不是感覺一切都沒改變？」
致敬 Bastille 經典 127 BPM 英倫 Indie Synth-Pop 體育館聖歌〈Pompeii〉，這首《閉上眼就沒賠錢》用龐貝古城的史詩視角，唱出大盤高牆崩塌時的震撼，以及塵埃落定後手握 ${stockList}、保留子彈重建紀律的真正樂觀主義！

🎧 曲風與編曲亮點：
• ${bpm} BPM A 大調萬人部落合唱「Eh, eh, oh, eh, oh!」× 疾馳體育館戰鼓與璀璨英倫合成器
• 工整連押史詩副歌：「${hookLineZh}」
• 史詩級說唱 × 廢墟重生宣言：別只會閉眼逃避，保留子彈活過風暴，下一次鐘聲響起我們照樣稱雄！

💬 遇到大盤急殺時，你都是「閉眼蓋牌」還是「撿鑽石加碼」？留言區報到 🌋🙈！

#台股 #美股 #Bastille #Pompeii #閉上眼就沒賠錢 #股災聖歌 #台積電 #輝達 #SunoAI #AI音樂 #英倫搖滾`
    },
    en: {
      title: "閉上眼就沒賠錢 (Pompeii / Market Ashes Optimist Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Pompeii (Close Your Eyes Market Anthem) | 127 BPM British Indie Synth-Pop Stadium Banger (Bastille Style)`,
        `"If You Close Your Eyes, Does It Feel Like Nothing Changed At All?" 🌋🙈 Market Crash Optimist Anthem`,
        `Eh, Eh, Oh, Eh, Oh! 🔥 Rising From Market Ashes With Discipline & Conviction (127 BPM Indie Rock)`
      ],
      ytDesc: `🌋🙈 "Eh, eh, oh, eh, oh! But if you close your eyes, does it almost feel like nothing changed at all?"
Inspired by Bastille's euphoric 127 BPM British Indie Synth-Pop stadium anthem "Pompeii", this cinematic track captures the chaos of sudden market sell-offs—and the grit it takes to rebuild smarter around quality leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM A-major iconic tribal choir chant ("Eh, eh, oh, eh, oh!") & thunderous festival drums
• Euphoric Singalong Hook: "${hookLineEn}"
• Cinematic indie-rock rap verse on surviving drawdowns and rising stronger from the rubble!

💬 How do you stay optimistic during a brutal market crash? Share your rule below 🌋🙈!

#WallStreetAnthem #Bastille #Pompeii #MarketCrash #TradingMindset #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBrunoLazySongPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "今天我真的不想下任何一單！我只想賴在床上吹冷氣放空耍懶！(Today I don't feel like trading anything!)";
  const hookLineEn =
    currentState.customHook ||
    "Today I don't feel like trading anything! I just wanna lay in my bed and let my winners run!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Cheerful B-Major Whistling Melody & Bouncy Offbeat Reggae Ukulele Skank (${bpm} BPM)]
[Male Pop-Reggae Vocalist - Bruno Mars Playful Laid-Back Style]
(Whistling hook: doo-doo-doo-doo-doo-doo! Relaxed island rimshot groove)

[Chorus: Super Catchy Carefree Reggae-Pop Singalong!]
[Male Vocalist]
${hookLineZh}
不想盯著五檔跳動把眼睛看穿
乾脆關掉看盤軟體躺平最舒坦
因為今天我發誓，我連一張都不想換！
Nothing at all! (Woo-hoo, woo-hoo, ooh!)
Nothing at all! (Woo-hoo, woo-hoo, ooh!)

[Verse 1: Playful Bouncing Reggae Guitar & Humorous Storytelling]
[Male Vocalist]
明天再去研究什麼技術線型跟量價
今天我要把所有群組通知全都靜音退下
穿著居家睡衣躺在沙發翹腳喝冰紅茶
管它千點洗盤多空雙巴愛怎麼殺就怎麼殺
反正只要不手賤亂沖就不會賠到回老家
偶爾放自己一天公休，才是最高級的操盤兵法！

[Chorus: Upbeat Whistle & Group Harmony Clap-Along!]
[Male Vocalist]
${hookLineZh}
不想盯著五檔跳動把眼睛看穿
乾脆關掉看盤軟體躺平最舒坦
因為今天我發誓，我連一張都不想換！
Nothing at all!

[Verse 2: Breezy Island Groove + Laid-Back Reggae-Pop Male Rap Verse]
[Male Vocalist]
我明天一定會認真複盤整理選股清單
也會把停損線畫得清清楚楚絕不偷懶
但今天太陽這麼好，別逼我盯著紅綠閃個不完！
[Male Rapper - Breezy, humorous, sun-soaked island reggae rap flow]
交易圈有句老話說得超級實在：越勤勞亂按越容易被主力收割打敗
我早就把 ${stockList} 穩穩買在低檔放著蓋牌
管它盤中消息滿天飛、名嘴在電視上吼到破音失態
我戴上墨鏡吹著口哨去海邊喝椰子水多麼自在
有時候「什麼都不做」才是投資裡最頂尖的姿態
睡飽醒來帳戶照樣長大，佛系躺平才是真王牌！

[Bridge: Playful Spoken-Sung Breakdown With Finger Snaps]
[Male Vocalist]
Oh, yes I said it, I said it! (對啦，我今天就是要放假！)
不當沖、不追高、不看夜盤發抖——
把 ${stockList} 交給時間複利，老子先去睡午覺！

[Final Chorus: Full Sunny Island Singalong, Whistling & Feel-Good Vibes!]
[Male Vocalist]
${hookLineZh}
不想盯著五檔跳動把眼睛看穿
乾脆關掉看盤軟體躺平最舒坦
因為今天我發誓，我連一張都不想換！
Nothing at all! (Woo-hoo, woo-hoo, ooh!)

[Outro: Cheerful Whistling Fade-Out & Acoustic Ukulele Strum]
(Whistling gently into the sunset) Nothing at all... 今天就是不看盤！
[End]`;

  const lyricsEn = `[Intro: Cheerful B-Major Whistling Melody & Bouncy Offbeat Reggae Ukulele Skank (${bpm} BPM)]
[Male Pop-Reggae Vocalist - Bruno Mars Playful Laid-Back Style]
(Whistling hook: doo-doo-doo-doo-doo-doo! Relaxed island rimshot groove)

[Chorus: Super Catchy Carefree Reggae-Pop Singalong!]
[Male Vocalist]
${hookLineEn}
Don't feel like checking my brokerage phone
So leave a price alert at the tone
'Cause today I swear I'm not trading anything!
Nothing at all! (Woo-hoo, woo-hoo, ooh!)
Nothing at all! (Woo-hoo, woo-hoo, ooh!)

[Verse 1: Playful Bouncing Reggae Guitar & Humorous Storytelling]
[Male Vocalist]
Tomorrow I'll wake up and study every moving line
Today I'm kicking back in my chair feeling totally fine
Flip the phone on airplane mode, mute the panic screen
Sipping iced coffee in my pajamas living the dream
Chasing every noisy tick only makes a trader sick
Taking one whole day off is my smartest market trick!

[Chorus: Upbeat Whistle & Group Harmony Clap-Along!]
[Male Vocalist]
${hookLineEn}
Don't feel like checking my brokerage phone
So leave a price alert at the tone
'Cause today I swear I'm not trading anything!
Nothing at all!

[Verse 2: Breezy Island Groove + Laid-Back Reggae-Pop Male Rap Verse]
[Male Vocalist]
Tomorrow I'll journal my entries and update my plan
Watch the macro headlines like a disciplined fan
But right now the sunshine's calling, catch me if you can!
[Male Rapper - Breezy, humorous, sun-soaked island reggae rap flow]
Funny how the busiest hands watch their profits fade
The best money I ever made was the trade I never made
Already parked my core in ${stockListEn} and locked the door
Let the day-trade gladiators wrestle on the floor
Shades on, whistling through the whipsaw noise
Doing nothing with conviction takes the sharpest poise!

[Bridge: Playful Spoken-Sung Breakdown With Finger Snaps]
[Male Vocalist]
Oh, yes I said it, I said it! I'm sitting on my hands today!
Letting ${stockListEn} compound in peace while I drift away!

[Final Chorus: Full Sunny Island Singalong, Whistling & Feel-Good Vibes!]
[Male Vocalist]
${hookLineEn}
Don't feel like checking my brokerage phone
So leave a price alert at the tone
'Cause today I swear I'm not trading anything!
Nothing at all! (Woo-hoo, woo-hoo, ooh!)

[Outro: Cheerful Whistling Fade-Out & Acoustic Ukulele Strum]
(Whistling gently into the sunset) Nothing at all...
[End]`;

  return {
    zh: {
      title: "今天我不想看盤 (The Lazy Trader Song / 佛系躺平存股神曲)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI陽光雷鬼口哨】《今天我不想看盤》｜致敬 Bruno Mars〈The Lazy Song〉！關掉軟體佛系躺平反賺更多 (${bpm} BPM)`,
        `《今天我不想看盤》The Lazy Trader Song｜「今天我發誓連一張都不想換！」88 BPM 海島雷鬼超洗腦神曲`,
        `不手賤亂沖才是最高級兵法！🏝️🛌 致敬 Bruno Mars〈The Lazy Song〉最鬆弛台美股躺平戰歌！`
      ],
      ytDesc: `🏝️🛌「今天我真的不想下任何一單！我只想賴在床上吹冷氣放空耍懶！Nothing at all!」
致敬 Bruno Mars 超經典 88 BPM 海島雷鬼口哨神曲〈The Lazy Song〉，這首《今天我不想看盤》獻給每一位看透「越勤勞亂沖越容易賠錢」、乾脆把 ${stockList} 核心部位抱牢後關掉軟體去睡午覺的佛系贏家！

🎧 曲風與編曲亮點：
• ${bpm} BPM B 大調海島雷鬼反拍烏克麗麗 × 超洗腦俏皮吹口哨 Hook
• 工整連押慵懶副歌：「${hookLineZh}」
• 輕鬆海島雷鬼說唱：有時候「什麼都不做」才是投資裡最頂尖的姿態，睡飽醒來帳戶照樣長大！

💬 你最長曾經「多久沒打開看盤軟體」？留言區分享你的佛系戰績 🏝️🛌！

#台股 #美股 #BrunoMars #TheLazySong #今天不想看盤 #佛系存股 #台積電 #輝達 #SunoAI #AI音樂 #雷鬼流行`
    },
    en: {
      title: "今天我不想看盤 (The Lazy Trader Song / Hands-Off Compounding Groove)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `The Lazy Trader Song | 88 BPM Sunny Reggae-Pop Whistle Anthem for Hands-Off Investors (Bruno Mars Style)`,
        `"Today I Swear I'm Not Trading Anything!" 🏝️🛌 Skip the Intraday Noise & Let Compounders Run`,
        `The Best Trade Is Doing Nothing At All 😎✨ 88 BPM Island Reggae-Pop & Breezy Rap`
      ],
      ytDesc: `🏝️🛌 "Today I don't feel like trading anything—I just wanna lay in my bed and let my winners run!"
Inspired by Bruno Mars' iconic 88 BPM B-major whistling reggae-pop classic "The Lazy Song", this feel-good anthem celebrates sitting on your hands, muting market noise, and letting core positions like ${stockListEn} compound in peace!

🎧 Track Highlights:
• ${bpm} BPM sunny island reggae ukulele skank & catchy whistling hook
• Carefree Singalong Chorus: "${hookLineEn}"
• Breezy reggae-rap verse reminding traders that sometimes doing nothing is the smartest edge!

💬 How often do you force yourself to close the brokerage app? Drop your rule below 🏝️🛌!

#WallStreetPop #BrunoMars #TheLazySong #LazyInvestor #Compounding #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBrunoJustTheWayPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "每當我看見你的Ｋ線，沒有任何一點我想改變！因為你本就如此耀眼，就愛你這支飆股本來的容顏！(Just the way you are!)";
  const hookLineEn =
    currentState.customHook ||
    "When I see your chart, there's not a thing that I would change! 'Cause you're amazing, just the way you are!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Bright F-Major Staccato Piano Chords & Crisp Hip-Hop Snare Groove (${bpm} BPM)]
[Male Pop-R&B Vocalist - Bruno Mars Silky Tenor Style]
(Bouncing warm piano riff & upbeat drum pocket)

[Verse 1: Sweet Charming R&B Pop Melody Over Rhythmic Piano]
[Male Vocalist]
喔，你的Ｋ線、你的Ｋ線，亮得讓滿天星光都退讓
你的均線、你的均線，多頭排列天生就漂亮流暢
你如此迷人，我每天開盤都要為你歌唱
我知道、我知道，空頭唱衰時你偶爾也會迷惘
真遺憾他們看不懂我眼裡的寶藏
每次洗盤你問我「還抱得住嗎」，我只看緊你的方向
然後對你唱——

[Chorus: Uplifting Singalong R&B Pop Hook With Warm Synth Swell!]
[Male Vocalist]
${hookLineZh}
當你跳空開高微笑，整個市場都停下來為你傾倒 (The whole world stops and stares for a while!)
因為你本就如此閃耀，就愛你本來的樣子剛剛好！(Just the way you are!)
Yeah!

[Verse 2: Bouncy Piano Groove + Smooth Romantic R&B Male Rap Verse]
[Male Vocalist]
你的股息、你的股息，像午後暖陽照進帳戶裡頭
你的財報、你的財報，每一季成長都讓我心動點頭
你如此耀眼，我只想長抱陪你一起白頭
[Male Rapper - Silky, rhythmic, charming R&B pop rap flow]
別人愛追一天漲停隔天跌停的妖股心跳狂飆
我卻偏愛 ${stockList} 穩穩墊高底部的優雅步調
不需要天花亂墜的假新聞替你大肆吹捧包裝
扎實的營收跟毛利率就是你最迷人的光芒萬丈
就算偶爾大盤吹冷風，我照樣把你緊緊抱牢
因為真正的價值從不靠濾鏡，時間會證明你最閃耀！

[Chorus: Full Warm Harmony & Bouncing Hip-Hop Pop Groove!]
[Male Vocalist]
${hookLineZh}
當你跳空開高微笑，整個市場都停下來為你傾倒
因為你本就如此閃耀，就愛你本來的樣子剛剛好！(Just the way you are!)

[Bridge: Iconic Chant & Handclap Breakdown Building Back Up!]
[Male Vocalist]
The way you are, the way you are! (就是你原本的模樣！)
手握 ${stockList} 穩穩向上，你本就如此耀眼——
Just the way you are!

[Final Chorus: Maximum Feel-Good Singalong & Soaring Tenor Ad-Libs!]
[Male Vocalist]
${hookLineZh}
當你跳空開高微笑，整個市場都停下來為你傾倒
因為你本就如此閃耀，就愛你本來的樣子剛剛好！
Just the way you are!

[Outro: Crisp Piano Riff Fade & Warm Vocal Smile]
Yeah, just the way you are... (就愛你本來的樣子剛剛好！)
[End]`;

  const lyricsEn = `[Intro: Bright F-Major Staccato Piano Chords & Crisp Hip-Hop Snare Groove (${bpm} BPM)]
[Male Pop-R&B Vocalist - Bruno Mars Silky Tenor Style]
(Bouncing warm piano riff & upbeat drum pocket)

[Verse 1: Sweet Charming R&B Pop Melody Over Rhythmic Piano]
[Male Vocalist]
Oh, your candles, your candles make the whole exchange look like it's not shining
Your moving lines, your moving lines climb up so clean without even trying
You're so dependable, and I hold you every day
Yeah, I know, I know when the bears talk loud you think they won't believe me
And it's so, it's so sad to think the crowd don't see what I see
Every pullback when you ask me, "Do I look okay?"
I say—

[Chorus: Uplifting Singalong R&B Pop Hook With Warm Synth Swell!]
[Male Vocalist]
${hookLineEn}
And when you climb, the whole street stops and stares for a while!
'Cause you're amazing, just the way you are!
Yeah!

[Verse 2: Bouncy Piano Groove + Smooth Romantic R&B Male Rap Verse]
[Male Vocalist]
Your earnings, your earnings beat the street without a single flashy show
Your compound curve, your compound curve is the sweetest rhythm that I know
You're so remarkable, I'll never let you go
[Male Rapper - Silky, rhythmic, charming R&B pop rap flow]
Everybody else is chasing meme-stock fireworks overnight
While I'm right here with ${stockListEn}, watching steady candles climb
Don't need loud hype or flashy headlines just to prove your worth
Real free cash flow and widening moats outlast every storm on earth
Even when the macro shakes and headlines try to scare the crowd
I'm holding tight because you're shining like the brightest star around!

[Chorus: Full Warm Harmony & Bouncing Hip-Hop Pop Groove!]
[Male Vocalist]
${hookLineEn}
And when you climb, the whole street stops and stares for a while!
'Cause you're amazing, just the way you are!

[Bridge: Iconic Chant & Handclap Breakdown Building Back Up!]
[Male Vocalist]
The way you are, the way you are!
Holding ${stockListEn} through every season—you're amazing
Just the way you are!

[Final Chorus: Maximum Feel-Good Singalong & Soaring Tenor Ad-Libs!]
[Male Vocalist]
${hookLineEn}
And when you climb, the whole street stops and stares for a while!
'Cause you're amazing, just the way you are!

[Outro: Crisp Piano Riff Fade & Warm Vocal Smile]
Yeah, just the way you are...
[End]`;

  return {
    zh: {
      title: "就愛你這支飆股本來的樣子 (Just The Way You Are / 鑽石手甜蜜情歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI甜蜜鋼琴R&B】《就愛你這支飆股本來的樣子》｜致敬 Bruno Mars〈Just The Way You Are〉！鑽石手長抱績優股告白神曲 (${bpm} BPM)`,
        `《就愛你這支飆股本來的樣子》Just The Way You Are｜「每當我看見你的Ｋ線，沒有任何一點我想改變！」109 BPM 浪漫鋼琴情歌`,
        `不追妖股一夜情！💖📈 致敬 Bruno Mars〈Just The Way You Are〉獻給最穩健的核心績優股！`
      ],
      ytDesc: `🎹💖「每當我看見你的Ｋ線，沒有任何一點我想改變！因為你本就如此耀眼，就愛你這支飆股本來的容顏！」
致敬 Bruno Mars 經典 109 BPM F 大調浪漫鋼琴 R&B 神曲〈Just The Way You Are〉，這首《就愛你這支飆股本來的樣子》獻給每一位不追短線妖股、專情長抱 ${stockList} 等優質護城河龍頭的鑽石手投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM F 大調清脆斷奏鋼琴 × 輕快 Hip-Hop 鼓組與溫暖 R&B 合成器
• 工整連押甜蜜副歌：「${hookLineZh}」
• 絲滑浪漫 R&B 說唱：扎實營收與毛利率就是最迷人的光芒，時間會證明你最閃耀！

💬 你投資組合裡最想長抱一輩子的「真愛股」是哪一檔？留言區告白 💖📈！

#台股 #美股 #BrunoMars #JustTheWayYouAre #鑽石手 #價值投資 #台積電 #輝達 #SunoAI #AI音樂 #浪漫RnB`
    },
    en: {
      title: "就愛你這支飆股本來的樣子 (Just The Way You Are / Diamond Hands Serenade)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Just The Way You Are (Diamond Hands Serenade) | 109 BPM Romantic Piano R&B Pop for Long-Term Investors (Bruno Mars Style)`,
        `"When I See Your Chart, There's Not a Thing That I Would Change!" 💖📈 Feel-Good R&B Pop Stock Anthem`,
        `Skipping Meme Hype for True Compounders 🎹✨ 109 BPM Bruno Mars-Style Piano Pop & Melodic Rap`
      ],
      ytDesc: `🎹💖 "When I see your chart, there's not a thing that I would change—'cause you're amazing, just the way you are!"
Inspired by Bruno Mars' timeless 109 BPM F-major piano R&B pop classic "Just The Way You Are", this feel-good serenade celebrates long-term investors staying loyal to quality compounders like ${stockListEn} instead of chasing short-lived meme hype!

🎧 Track Highlights:
• ${bpm} BPM bright F-major staccato piano chords & crisp hip-hop drum groove
• Sweet Singalong Hook: "${hookLineEn}"
• Smooth R&B rap verse celebrating free cash flow, wide moats, and steady compounding!

💬 Which stock in your portfolio are you holding forever? Drop its ticker below 💖📈!

#WallStreetPop #BrunoMars #JustTheWayYouAre #DiamondHands #Compounding #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAdeleSomeoneLikeYouPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "沒關係，我會找到下一檔飆股像你一樣！(Never mind, I'll find a winner just like you!) 祝你一路長紅，也祝我不再迷惘！";
  const hookLineEn =
    currentState.customHook ||
    "Never mind, I'll find a winner just like you! I wish nothing but new highs for you, too!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Iconic Flowing A-Major Acoustic Grand Piano Arpeggios (${bpm} BPM / 68 Half-Time Feel)]
[Female Soul Vocalist - Adele Raw Emotional Husky Tone]
(Intimate solo piano rippling softly in a quiet midnight room)

[Verse 1: Vulnerable Storytelling Over Gentle Rolling Piano]
[Female Vocalist]
聽說你早已突破前高穩穩啟航
外資與投信排隊把你捧在手上
聽說你站上歷史天價閃閃發光
他們給得起耐心，而我卻太早離場
老朋友，為什麼量縮回測時我會心慌？
錯過你，才懂什麼叫最痛的遺忘

[Pre-Chorus: Piano Swelling Gently, Voice Trembling With Emotion]
[Female Vocalist]
我討厭自己又偷偷點開你的自選報價
明明早已清倉，心卻怎麼也放不下
總盼著回檔能再見你一面
提醒我這段故事還沒畫下句點

[Chorus: Soaring Cathartic Adele-Style Soulful Belt Over Rich Piano Chords!]
[Female Vocalist]
${hookLineZh}
別忘了曾陪你築底的我，在低檔守候 ("Don't forget me," I beg)
你像風一樣奔向天際，從不為誰停留 ("I remember," you said)
有時行情能長留，有時卻只剩難受 (Sometimes it lasts in green, sometimes it hurts instead!)
有時行情能長留，有時卻只剩難受

[Verse 2: Nostalgic Piano Pulse + Intimate Reflective Male Melodic Rap Verse]
[Female Vocalist]
你知道行情飛得多快
彷彿昨天才剛一起站上起漲舞台
我們誕生在多頭狂歡的盛夏霧靄
沉醉在連拉漲停的榮耀時代
[Male Rapper - Soft, heartfelt, tight-rhyming midnight confessional flow]
曾經我在起漲點握著 ${stockList} 的籌碼卻被震跑
眼看它一根長紅衝破天際，我卻站在場外苦笑
螢幕上紅字跳得像針扎進我心裡最軟的死角
怪不了主力洗盤太狠，只怪當初的自己太容易動搖
如今我學會關掉雜訊，不再對錯過的飆股拼命追高
把賣飛的眼淚寫進交易日誌，換成下一波起飛的門票

[Pre-Chorus: Rising Emotional Tension]
[Female Vocalist]
我不再半夜偷偷刷著你的Ｋ線報價
雖然曾痛徹心扉，今天終於決定放下
謝謝你教會我看懂趨勢與時間
讓我的下一筆買進不再留戀

[Chorus: Full Heart-Wrenching Vocal Power & Warm Subtle Cello Swell!]
[Female Vocalist]
${hookLineZh}
別忘了曾陪你築底的我，在低檔守候
有時行情能長留，有時卻只剩難受

[Bridge: Raw Acapella-Like Piano Break Building to Emotional Climax]
[Female Vocalist]
沒有誰能替代，沒有誰能重演 (Nothing compares, no worries or cares)
遺憾與失誤，全都刻進我的紀律裡面 (Regrets and mistakes, they're memories made)
誰會想到這口行情的滋味，竟如此又苦又甜？(Who would have known how bittersweet this would taste?)

[Final Chorus: Maximum Soulful Powerhouse Climax Then Pulling Back to Tender Peace]
[Female Vocalist]
${hookLineZh}
帶著 ${stockList} 教會我的耐心，迎向下一道曙光！
別忘了曾陪你築底的我，在低檔守候
有時行情能長留，有時卻只剩難受

[Outro: Solo Piano Arpeggio Fading Gently Into Silence]
沒關係，我會找到下一檔飆股像你一樣...
Sometimes it lasts in green, sometimes it hurts instead...
[End]`;

  const lyricsEn = `[Intro: Iconic Flowing A-Major Acoustic Grand Piano Arpeggios (${bpm} BPM / 68 Half-Time Feel)]
[Female Soul Vocalist - Adele Raw Emotional Husky Tone]
(Intimate solo piano rippling softly in a quiet midnight room)

[Verse 1: Vulnerable Storytelling Over Gentle Rolling Piano]
[Female Vocalist]
I heard that you broke out and settled high
Found stronger diamond hands beneath a brighter sky
I heard that all your bull-case dreams came true
Guess they gave you patience I didn't give to you
Old chart, why did I blink when you tested the line?
Letting go right before your finest shine

[Pre-Chorus: Piano Swelling Gently, Voice Trembling With Emotion]
[Female Vocalist]
I hate to check your ticker out of the blue, uninvited
But I couldn't look away, I couldn't fight it
I had hoped you'd pull back to my price again
Just to remind me that our run didn't have to end

[Chorus: Soaring Cathartic Adele-Style Soulful Belt Over Rich Piano Chords!]
[Female Vocalist]
${hookLineEn}
"Don't forget me," I beg
"I remember," you said
"Sometimes it lasts in green, but sometimes it hurts instead"
Sometimes it lasts in green, but sometimes it hurts instead

[Verse 2: Nostalgic Piano Pulse + Intimate Reflective Male Melodic Rap Verse]
[Female Vocalist]
You know how fast a bull run flies
Only yesterday was the trade of our lives
We were born and raised in a breakout haze
Bound by the wonder of our glory days
[Male Rapper - Soft, heartfelt, tight-rhyming midnight confessional flow]
Yeah, I held ${stockListEn} on the ground floor, then I sold way too soon
Watched the weekly candle rocket straight past the moon
Every green print stinging as I watched you climb
Promised myself I'd hold my winners next time
No more blaming the market for shaking my pride
I'm writing down the lesson for the next breakout ride!

[Pre-Chorus: Rising Emotional Tension]
[Female Vocalist]
I won't keep chasing shadows out of the blue, uninvited
I learned to let you run, no longer fighting it
I'll keep the wisdom that you left inside my plan
Until the next great leader lands right in my hand

[Chorus: Full Heart-Wrenching Vocal Power & Warm Subtle Cello Swell!]
[Female Vocalist]
${hookLineEn}
"Don't forget me," I beg
"I remember," you said
"Sometimes it lasts in green, but sometimes it hurts instead"

[Bridge: Raw Piano Break Building to Emotional Climax]
[Female Vocalist]
Nothing compares, no worries or cares
Missed trades and mistakes, they're lessons we made
Who would have known how bittersweet this would taste?

[Final Chorus: Maximum Soulful Powerhouse Climax Then Pulling Back to Tender Peace]
[Female Vocalist]
${hookLineEn}
Carrying the lessons of ${stockListEn} into a brand-new view!
"Don't forget me," I beg
"I remember," you said
"Sometimes it lasts in green, but sometimes it hurts instead"

[Outro: Solo Piano Arpeggio Fading Gently Into Silence]
Never mind, I'll find a winner just like you...
Sometimes it lasts in green, sometimes it hurts instead...
[End]`;

  return {
    zh: {
      title: "下一檔飆股像你一樣 (Someone Like You / 賣飛千金股催淚鋼琴抒情)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI催淚純鋼琴】《下一檔飆股像你一樣》｜致敬 Adele〈Someone Like You〉！賣飛翻倍飆股的含淚告別與釋懷`,
        `《下一檔飆股像你一樣》Someone Like You｜「有時行情能長留，有時卻只剩難受…」全網最催淚股市鋼琴抒情`,
        `賣飛在起漲點有多痛？🎹😭 致敬 Adele〈Someone Like You〉獻給每個把翻倍股賣早的交易員！`
      ],
      ytDesc: `🎹「沒關係，我會找到下一檔飆股像你一樣！祝你一路長紅，也祝我不再迷惘……」
致敬 Adele 史上最催淚純鋼琴靈魂神曲〈Someone Like You〉，這首《下一檔飆股像你一樣》獻給每一位曾經在起漲點買過 ${stockList} 等千金神股、卻因為洗盤震盪太早賣飛，只能含淚看著它一路創高的交易員。
把遺憾寫進交易日誌，學會釋懷與耐心，下一檔翻倍飆股就在前方等你！

🎧 曲風與編曲亮點：
• A 大調流淌純鋼琴分解和弦 × Adele 式沙啞靈魂女高音催淚爆發
• 工整連押催淚副歌：「${hookLineZh}」
• 深夜走心敘事說唱 × 成熟釋懷 Bridge：把賣飛的眼淚換成下一波起飛的門票！

💬 你這輩子最痛的一次「賣飛」是哪一檔股票？留言區一起取暖 🎹😭！

#台股 #美股 #Adele #SomeoneLikeYou #賣飛 #千金股 #台積電 #輝達 #SunoAI #AI音樂 #催淚鋼琴`
    },
    en: {
      title: "下一檔飆股像你一樣 (Someone Like You / Sold Too Soon Piano Ballad)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Someone Like You (A Winner Just Like You) | Heartbreaking Piano Soul Ballad for Traders Who Sold Too Soon (Adele Style)`,
        `"Sometimes It Lasts In Green, Sometimes It Hurts Instead" 🎹😭 Adele-Style Stock Market Piano Ballad`,
        `When You Sell a Ten-Bagger Right Before the Breakout 💔 Emotional Piano Soul & Melodic Rap Tribute`
      ],
      ytDesc: `🎹 "Never mind, I'll find a winner just like you—I wish nothing but new highs for you, too..."
Inspired by Adele's timeless A-major piano soul ballad "Someone Like You", this heartfelt tribute is for every trader who bought leaders like ${stockListEn} early, got shaken out right before the historic breakout, and learned to turn regret into patience.

🎧 Track Highlights:
• Flowing A-major solo grand piano arpeggios & raw husky soul vocals
• Cathartic Hook: "${hookLineEn}"
• Tight-rhyming midnight confessional rap verse + bittersweet bridge turning missed trades into future mastery!

💬 Which stock hurts the most to remember selling too early? Share it below 🎹😭!

#WallStreetBallad #Adele #SomeoneLikeYou #SoldTooSoon #TradingPsychology #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildKellyStrongerPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "殺不死我的暴跌只會讓我更強大！(What doesn't kill you makes you stronger!) 腰桿挺得更直，空手等待不代表孤單！";
  const hookLineEn =
    currentState.customHook ||
    "What doesn't kill you makes you stronger! Stand a little taller! Doesn't mean I'm lonely when I'm sitting in cash alone!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、波克夏";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Berkshire";

  const lyricsZh = `[Intro: Pulsing A-Minor Electropop Synth Bass & Crisp Four-on-the-Floor Kick (${bpm} BPM)]
[Female Pop-Rock Vocalist - Kelly Clarkson Powerhouse Style]
(Driving dance-pop synth arpeggio building momentum)

[Verse 1: Cool Confident Electropop Groove & Waking Up Clear-Headed]
[Female Vocalist]
你知道嗎？清掉爛倉以後，今晚的枕頭睡起來特別暖和
不再半夜驚醒盯著夜盤發抖，夢裡重新亮起鮮豔的顏色
你以為那波千點急殺已經把我徹底擊垮？
以為你笑到了最後，把我的信心全都吞噬消化？
以為斷頭追繳會讓我潰不成軍、哭著交出所有籌碼？
寶貝，你根本不懂我——這一次你大錯特錯啦！(Baby, you don't know me, 'cause you're dead wrong!)

[Chorus: Explosive Pop-Rock Distorted Guitars, Stadium Drums & Soaring Powerhouse Belt!]
[Female Vocalist]
${hookLineZh}
洗不掉我的主力只會逼出一個戰士！(What doesn't kill you makes a fighter!)
倉位更輕、腳步更快，把雜訊甩開我滿血重來！
殺不死我的只會讓我更強大、更強大！(Stronger, stronger!)
Just me, myself, and my trading plan! (只靠我自己與紀律王牌！)
What doesn't kill you makes you stronger! Stand a little taller!
Doesn't mean I'm lonely when I'm alone!

[Verse 2: Bouncing Synth-Rock Drive + Fierce Comeback Male Rap Verse]
[Female Vocalist]
聽說你打聽到我換了一套全新系統重新出發
他們告訴你我已經放下執念，不再替爛股牽掛
你壓根沒想到我會強勢回歸——而且是帶著滿格火力重拳還擊！(I'd come back swinging!)
[Male Rapper - Fiery, sharp, rhythmic pop-rock rap comeback flow]
上次你用千點急殺跟假利空把我掃出停損線，以為我會從此退場去睡公園？
沒錯，我吃過虧、繳過學費，但每道傷疤都刻進我的風控紀律裡面！
現在我不再盲目歐印、不聽名嘴畫大餅，精準鎖定 ${stockList} 的突破起漲點
空手時冷靜像狙擊手、出手時果斷像閃電，這一次換我看著空頭在軋空浪潮裡求饒喊冤！

[Chorus: Full-Throttle Crunchy Guitars & Layered Anthemic Harmonies!]
[Female Vocalist]
${hookLineZh}
What doesn't kill you makes a fighter! Footsteps even lighter!
Doesn't mean I'm over 'cause that drawdown came and went!
殺不死我的只會讓我更強大、更強大！(Stronger, stronger!)
Just me, myself and I!

[Bridge: Emotional Stripped-Back Synth Swell Building to a Massive Belted Climax!]
[Female Vocalist]
多虧了你，我開啟了全新的複利起點 (Thanks to you I got a new thing started!)
多虧了你，我再也不當心碎套牢的韭菜演員 (Thanks to you I'm not the broken-hearted!)
多虧了你，我終於把風控與自己擺在最前面！
你知道嗎？走到最後回頭看見——
你把我洗下車的那一天，其實正是我逆襲的開篇！(The day you shook me out was just my beginning!)
In the end...

[Final Chorus: Maximum Stadium Powerhouse Belt, Soaring Ad-Libs & Crashing Cymbals!]
[Female Vocalist]
${hookLineZh}
手握 ${stockList} 穩健出擊，把所有失地全部討回！
What doesn't kill you makes a fighter! Footsteps even lighter!
What doesn't kill you makes you stronger, stronger!
Just me, myself and I!
Doesn't mean I'm lonely when I'm alone!

[Outro: Triumphant Electric Guitar Ring-Out & Confident Vocal Fade]
Stronger, stronger! (殺不死我的，只會讓我更強大！)
[End]`;

  const lyricsEn = `[Intro: Pulsing A-Minor Electropop Synth Bass & Crisp Four-on-the-Floor Kick (${bpm} BPM)]
[Female Pop-Rock Vocalist - Kelly Clarkson Powerhouse Style]
(Driving dance-pop synth arpeggio building momentum)

[Verse 1: Cool Confident Electropop Groove & Waking Up Clear-Headed]
[Female Vocalist]
You know the sleep feels warmer when you cut dead weight and trade alone
You know I dream in green now, with a sharper edge I finally own
You think you've got the best of me, think that flash crash had the last laugh
Bet you think my spark is gone, left me broken on the aftermath
Think that I'd come chasing tops, begging for a lucky bounce back
Baby, you don't know me, 'cause you're dead wrong—I'm right back on track!

[Chorus: Explosive Pop-Rock Distorted Guitars, Stadium Drums & Soaring Powerhouse Belt!]
[Female Vocalist]
${hookLineEn}
What doesn't kill you makes a fighter, footsteps even lighter!
Doesn't mean I'm over 'cause the bear trap came and went!
What doesn't kill you makes you stronger, stronger!
Just me, myself and I!
What doesn't kill you makes you stronger, stand a little taller!
Doesn't mean I'm lonely when I'm alone!

[Verse 2: Bouncing Synth-Rock Drive + Fierce Comeback Male Rap Verse]
[Female Vocalist]
You heard that I was starting over with a cleaner system and a brand-new plan
They told you I was moving on, never marrying a losing bag again
You didn't think that I'd come back—I'd come back swinging!
You tried to shake me out, but now the victory bell is ringing!
[Male Rapper - Fiery, sharp, rhythmic pop-rock rap comeback flow]
Yeah, that thousand-point whipsaw hunted my stop and tried to knock me off the board
Paid my tuition in red candles, forged my risk rules like a sharpened sword
Now I don't chase hype or panic on a dip, locking onto leaders like ${stockListEn}
Patience in cash when the noise gets loud, striking clean when the breakout kicks back in!

[Chorus: Full-Throttle Crunchy Guitars & Layered Anthemic Harmonies!]
[Female Vocalist]
${hookLineEn}
What doesn't kill you makes a fighter, footsteps even lighter!
What doesn't kill you makes you stronger, stronger!
Just me, myself and I!

[Bridge: Emotional Stripped-Back Synth Swell Building to a Massive Belted Climax!]
[Female Vocalist]
Thanks to you I got a new edge started
Thanks to you I'm not the broken-hearted
Thanks to you I'm putting risk control and capital first today!
You know in the end, the day you shook me out was just my brand-new runway!
In the end...

[Final Chorus: Maximum Stadium Powerhouse Belt, Soaring Ad-Libs & Crashing Cymbals!]
[Female Vocalist]
${hookLineEn}
Riding ${stockListEn} with iron rules and standing taller!
What doesn't kill you makes a fighter, footsteps even lighter!
What doesn't kill you makes you stronger, stronger!
Just me, myself and I!
Doesn't mean I'm lonely when I'm alone!

[Outro: Triumphant Electric Guitar Ring-Out & Confident Vocal Fade]
Stronger, stronger!
[End]`;

  return {
    zh: {
      title: "殺不死我的只會讓我更強大 (Stronger / 崩盤逆襲戰歌)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI鐵肺逆襲戰歌】《殺不死我的只會讓我更強大》｜致敬 Kelly Clarkson〈Stronger〉！千點洗盤×爆倉重生必聽 (${bpm} BPM)`,
        `《殺不死我的只會讓我更強大》Stronger｜「你把我洗下車的那天，正是我逆襲的開始！」116 BPM Electropop 流行搖滾神曲`,
        `空手等待不代表孤單！💪🔥 致敬 Kelly Clarkson〈Stronger〉最燃台美股逆襲戰歌！`
      ],
      ytDesc: `💪「What doesn't kill you makes you stronger! 殺不死我的暴跌洗盤，只會讓我更強大！」
致敬 Kelly Clarkson 經典 116 BPM 核爆流行搖滾神曲〈Stronger (What Doesn't Kill You)〉，這首《殺不死我的只會讓我更強大》獻給每一位經歷過千點大洗盤、停損震撼教育，卻沒有被打倒、反而煉出鋼鐵紀律重返戰場的交易戰士！
「你把我洗下車的那天，正是我逆襲的開始！」手握核心王者 ${stockList}，昂首挺胸強勢回歸！

🎧 曲風與編曲亮點：
• ${bpm} BPM 動感 Electropop 合成器推進 × 副歌核爆 Pop-Rock 失真電吉他音牆
• 鐵肺女高音熱血副歌：「${hookLineZh}」
• 硬派逆襲說唱 × 紀律覺醒宣言：告別追高殺低，鎖定 ${stockList} 穩健反擊！

💬 你在哪一次大震盪裡學到了最珍貴的操盤紀律？留言區分享你的逆襲故事 💪🔥！

#台股 #美股 #KellyClarkson #Stronger #殺不死我的只會讓我更強大 #交易紀律 #台積電 #輝達 #SunoAI #AI音樂 #流行搖滾`
    },
    en: {
      title: "殺不死我的只會讓我更強大 (Stronger / Market Comeback Anthem)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Stronger (What Doesn't Kill You) | 116 BPM Pop-Rock Trader Comeback Anthem (Kelly Clarkson Style)`,
        `"The Day You Shook Me Out Was Just My Beginning!" 💪🔥 116 BPM Electropop-Rock Market Resilience Banger`,
        `What Doesn't Kill You Makes A Fighter 🚀 Surviving Market Whipsaws & Coming Back Swinging`
      ],
      ytDesc: `💪 "What doesn't kill you makes you stronger, stand a little taller—doesn't mean I'm lonely when I'm sitting in cash alone!"
Inspired by Kelly Clarkson's powerhouse 116 BPM Electropop / Pop-Rock anthem "Stronger (What Doesn't Kill You)", this comeback banger celebrates every trader who survived brutal drawdowns, forged iron risk management, and came back swinging with leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM driving A-minor Electropop synths exploding into stadium Pop-Rock guitars
• Powerhouse Hook: "${hookLineEn}"
• Fiery comeback rap verse + emotional bridge ("The day you shook me out was just my beginning!") featuring ${stockListEn}!

💬 What market drawdown made you a stronger trader? Drop your story below 💪🔥!

#WallStreetPop #KellyClarkson #Stronger #TradingDiscipline #ComebackAnthem #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAdelaAintInLaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "今晚不需要逃去哪裡！全都是騙局——最強的操盤手根本不在華爾街！(It's all a lie, the sharpest traders ain't in L.A.!)";
  const hookLineEn =
    currentState.customHook ||
    "Maybe tonight we don't gotta run away! It's all a lie, the sharpest traders ain't in L.A. or Wall Street's game!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro / Refrain: Trunk-Rattling Subwoofers & Gritty Y2K Broken-Beat Club Drop (${bpm} BPM)]
[Female Pop Vocalist - ADÉLA Edgy Swagger Style]
Uh, back it up! 後車廂低音砲開到最滿！
Uh, 帳面翻紅亮得像鑽石發光！
Uh, 點燃盤前戰火直接拉滿油門！
Uh, Honda Civic doin' donuts in the rain! (老喜美在雨裡甩尾轉彎！)

[Verse 1: Bouncy Early-2000s Synth-Pop & Street-Smart Storytelling]
[Female Vocalist]
在台北五坪小套房裡擺著二手雙螢幕，連鍵盤都是從老友那邊接手改造
沒穿百萬西裝、沒進信義區玻璃大樓，照樣練出全市場獨一無二的節奏與招數
牆上貼著經典Ｋ線結構圖，配著耳機裡的重低音把每次財報拆解到透徹

[Pre-Chorus: Rising Glittering Synths & Confident Attitude Build]
[Female Vocalist]
她天生就夠狠、夠清醒 (Uh!)
因為她知道真正的實力從不靠濾鏡包裝
他們總愛灌輸你「財富神話只在遠方名流圈」——

[Chorus: Explosive 140 BPM Y2K Club Synth-Pop Hook & Heavy Bass!]
[Female Vocalist]
${hookLineZh}
Enjoy the ride! 我知道盤勢洗刷時你偶爾也想逃跑
但看清真相吧——全都是騙局，最強的操盤手根本不在華爾街跟 L.A.！

[Refrain: Heavy Subwoofer Bounce & Hypnotic Chant!]
Uh, back it up! 低音砲震碎假利空的雜音！
Uh, 獲利紅Ｋ亮得讓空頭全都看暈！
Uh, 點燃行情把停損線守得像鋼筋！
Uh, Honda Civic doin' donuts in the rain!

[Verse 2: Underdog Pride + Razor-Sharp Street-Smart Male Rap Verse]
[Female Vocalist]
致所有藏在無名小城、巷口咖啡廳裡默默複盤的交易員
你的眼光如此獨到，根本不需要去複製任何人的臉
I'd rather be a nobody than to be like everyone! (我寧願當默默賺錢的無名小卒，也不願跟風當羊群！)
[Male Rapper - Slick, rebellious, fast-paced Y2K club flow]
誰說一定要待在華爾街摩天大樓才看得懂全球資金流向？
我們在自家書桌前盯緊產業趨勢，一樣把核心王者 ${stockList} 抱在最甜的成本區間上！
穿拖鞋配冰美式照樣抓準突破量能，讓那些收天價會費的西裝名嘴集體看傻
不用飛去 L.A. 炫富拍短片，對帳單上穩穩向上攀升的曲線就是最狂的勳章！

[Pre-Chorus: Shimmering Y2K Synth Lift]
[Female Vocalist]
你早就具備一切實力 (Uh!)
別再迷信別人的光環，你的主場就在自己手裡——

[Chorus: Full Club Explosion, Heavy 808 Subwoofers & Layered Vocal Harmonies!]
[Female Vocalist]
${hookLineZh}
Enjoy the ride! 手握 ${stockList} 享受這趟行情狂飆！
It's all a lie! 最強的草根贏家根本不在華爾街跟 L.A.！

[Outro / Final Refrain: Trunk-Rattling Bass Fade & Swagger Ad-Libs]
Uh, back it up, subwoofers in the trunk!
Uh, 帳面翻紅亮得像鑽石發光！
Uh, Honda Civic doin' donuts in the rain!
It's all a lie... the sharpest traders ain't in L.A.!
[End]`;

  const lyricsEn = `[Intro / Refrain: Trunk-Rattling Subwoofers & Gritty Y2K Broken-Beat Club Drop (${bpm} BPM)]
[Female Pop Vocalist - ADÉLA Edgy Swagger Style]
Uh, back it up, subwoofers in the trunk, and the—
Uh, green candles glowing bright go dumb, and the—
Uh, light the pre-market spark with the propane
Uh, Honda Civic doin' donuts in the rain!

[Verse 1: Bouncy Early-2000s Synth-Pop & Street-Smart Storytelling]
[Female Vocalist]
Trading from a tiny bedroom desk with a secondhand monitor screen
No tailored Wall Street suit, no penthouse office—still built the sharpest edge you've ever seen
Charts taped to the wall next to classic trading rules, cutting through the noise on her own terms

[Pre-Chorus: Rising Glittering Synths & Confident Attitude Build]
[Female Vocalist]
And she's all that, 'cause she knows her edge is real (Uh!)
Even though the headlines taught her that the big wins only live on Wall Street—

[Chorus: Explosive 140 BPM Y2K Club Synth-Pop Hook & Heavy Bass!]
[Female Vocalist]
${hookLineEn}
Enjoy the ride, I know that you might wanna escape the chop
It's all a lie—the sharpest traders ain't in L.A., they're winning right from home!

[Refrain: Heavy Subwoofer Bounce & Hypnotic Chant!]
Uh, back it up, subwoofers in the trunk, and the—
Uh, green candles glowing bright go dumb, and the—
Uh, light the pre-market spark with the propane
Uh, Honda Civic doin' donuts in the rain!

[Verse 2: Underdog Pride + Razor-Sharp Street-Smart Male Rap Verse]
[Female Vocalist]
All of the traders in them unknown cities grinding quietly after hours
Your thesis is unique, you don't chase the crowd—
I'd rather be a nobody than to be like everyone!
[Male Rapper - Slick, rebellious, fast-paced Y2K club flow]
Who said you need a Manhattan corner office just to read the global tape right?
From a quiet room with iced coffee and clean charts, locking real conviction onto ${stockListEn}
While loud gurus rent sports cars for clout, we let the audited equity curve do the talking
No need to fly to L.A. chasing velvet ropes—real alpha is built where nobody's watching!

[Pre-Chorus: Shimmering Y2K Synth Lift]
[Female Vocalist]
And you're all that, 'cause your discipline is real (Uh!)
Your biggest dreams live right where you stand—

[Chorus: Full Club Explosion, Heavy 808 Subwoofers & Layered Vocal Harmonies!]
[Female Vocalist]
${hookLineEn}
Enjoy the ride, riding ${stockListEn} straight into new highs!
It's all a lie—the sharpest traders ain't in L.A.!

[Outro / Final Refrain: Trunk-Rattling Bass Fade & Swagger Ad-Libs]
Uh, back it up, subwoofers in the trunk!
Uh, Honda Civic doin' donuts in the rain!
It's all a lie... the sharpest traders ain't in L.A.!
[End]`;

  return {
    zh: {
      title: "真贏家不在華爾街 (Ain't In Wall Street / Ain't In LA)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI潮流重低音】《真贏家不在華爾街》｜致敬 ADÉLA〈Ain't In LA〉！草根獨立操盤手×老喜美甩尾反骨神曲 (${bpm} BPM)`,
        `《真贏家不在華爾街》Ain't In Wall Street｜「Honda Civic doin' donuts in the rain!」140 BPM Y2K 重低音碎拍神曲`,
        `寧當無名贏家也不當跟風羊群！🔊🏎️ 致敬 ADÉLA〈Ain't In LA〉最帥台美股草根獨立操盤曲！`
      ],
      ytDesc: `🔊「Uh, back it up! Honda Civic doin' donuts in the rain! 全都是騙局——最強的操盤手根本不在華爾街跟 L.A.！」
致敬 ADÉLA 態度爆棚的 140 BPM Y2K 重低音碎拍神曲〈Ain't In LA〉，這首《真贏家不在華爾街 (Ain't In Wall Street)》獻給每一位在自家書桌前、巷口咖啡廳裡默默複盤、不穿西裝卻靠真本事打敗市場雜訊的草根獨立交易員！
「I'd rather be a nobody than to be like everyone!」手握真正有實力的核心王者 ${stockList}，開著老喜美在雨裡帥氣甩尾！

🎧 曲風與編曲亮點：
• ${bpm} BPM Y2K 潮流重低音 Club Synth-Pop / Broken-Beat R&B（低音砲震翻 + 街頭反骨節奏）
• 洗腦反骨副歌：「${hookLineZh}」
• 街頭快嘴說唱 × 草根獨立宣言：不追名流濾鏡，用紀律與 ${stockList} 的對帳單說話！

💬 你都是在什麼地方默默看盤複盤的？（套房書桌／咖啡廳／車上？）留言區報到 🔊🏎️！

#台股 #美股 #ADELA #AintInLA #獨立交易員 #草根贏家 #台積電 #輝達 #SunoAI #AI音樂 #Y2K電音`
    },
    en: {
      title: "真贏家不在華爾街 (Ain't In Wall Street / Ain't In LA)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Ain't In Wall Street (Ain't In LA) | 140 BPM Y2K Club Synth-Pop Underdog Trader Anthem (ADÉLA Style)`,
        `"The Sharpest Traders Ain't In L.A.!" 🔊🏎️ Honda Civic Doin' Donuts In The Rain | Retail Underdog Banger`,
        `I'd Rather Be a Nobody Than Follow The Herd 🔥 140 BPM Heavy-Subwoofer Club Pop & Rap Anthem`
      ],
      ytDesc: `🔊 "Uh, back it up, subwoofers in the trunk! Honda Civic doin' donuts in the rain! It's all a lie—the sharpest traders ain't in L.A.!"
Inspired by ADÉLA's trunk-rattling 140 BPM Y2K Club Synth-Pop anthem "Ain't In LA", this underdog banger celebrates independent traders quietly beating the noise from bedroom desks and unknown cities—staying original and riding core leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Y2K Club Synth-Pop & Broken-Beat R&B with heavy 808 subwoofer bounce
• Rebellious Hook: "${hookLineEn}"
• Underdog Manifesto ("I'd rather be a nobody than to be like everyone!") paired with a slick rap verse on ${stockListEn}!

💬 Where are you trading from today? Drop your city below 🔊🏎️!

#WallStreetPop #ADELA #AintInLA #IndependentTrader #UnderdogAnthem #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBebeRexhaNewReligionPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "我感受這波脈動、感受這波節奏，這就是我的新信仰！(New religion!) 在霓虹交易大廳裡找回清醒的自己，複利與紀律就是我的 New religion!";
  const hookLineEn =
    currentState.customHook ||
    "I feel the trend, I feel the pulse, it's like a new religion! Out on the trading floor, I found my calm inside the rhythm! Compounding discipline is my new religion!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、微軟";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Microsoft";

  const lyricsZh = `[Intro: Hypnotic Faithless-Style Pizzicato Synth Riff & Deep Pulsing Club Pads (${bpm} BPM)]
[Female Pop-EDM Vocalist - Bebe Rexha Powerhouse Tone]
(Atmospheric neon synth swell — four-on-the-floor pulse building)
深夜美股開盤的微光裡，我聽見一首把我從套牢裡喚醒的旋律...

[Verse 1: Driving Deep House Bassline & Ethereal Neon Synth Textures]
[Female Vocalist]
在深夜寂靜的盤面裡，一根帶量突破的長紅把我重新喚醒
量價齊揚的節奏像一首催眠旋律，讓我徹底看清這場資本的律動
每一個跳動的報價拉近了距離，直到突破前高親吻整片星空
我在閃耀紅綠霓虹的交易螢幕前，終於找到了真正屬於自己的方向——
So bright... (如此耀眼！)

[Pre-Chorus: Rising EDM Snare Roll & Shimmering Trance Synth Riser]
[Female Vocalist - Building into euphoric release]
今晚我徹底甦醒！(And tonight I come alive!)
甩開恐慌與貪婪的枷鎖，準備好迎接最純粹的趨勢重拍——

[Chorus: Explosive 128 BPM Deep House / Club Drop & Soaring Anthemic Vocals!]
[Female Vocalist]
${hookLineZh}
它把我從低谷高高托起 (It lifts me up!)，不靠運氣、不靠謠言的純粹信念！
I found the rhythm, found the discipline—my new religion!

[Post-Chorus: Iconic Hypnotic Faithless Synth Drop & Chanted Hooks!]
New religion! (Pulsing club synth riff!)
My new religion!
New religion!
I found the rhythm, found the compounding—my new religion!

[Verse 2: Sleek High-Energy Electronic Male Rap Over Driving House Groove]
[Male Rapper - Crisp, hypnotic club-cadence flow]
午夜一點半的霓虹燈照亮整張多螢幕戰情室，美債殖利率與期指跳動像電音節拍
以前我信明牌、信小道消息、信聊天室裡一窩蜂的狂熱噪音，結果次次被洗出場外
現在我只信三件事：量價結構、嚴格停損、以及真正掌握時代算力與獲利的 ${stockList}
不用在紅綠閃爍裡焦慮失眠，當你的交易系統穩如磐石，每一次震盪都成了舞池裡的節奏點！
Hands up in the neon lights—把雜訊調成靜音，讓複利的低頻帶著帳面一路起飛！

[Pre-Chorus: Euphoric Synth Swell & Racing Hi-Hats]
[Female Vocalist]
今晚我徹底甦醒！(And tonight I come alive!)
在霓虹交織的Ｋ線教堂裡，看準趨勢、果斷執行——

[Chorus: Full Festival Club Explosion, Pounding Four-on-the-Floor & Layered Vocals!]
[Female Vocalist]
${hookLineZh}
Out on the floor, out on the floor, 手握 ${stockList} 穩穩踩準多頭節奏！
It lifts me up, it lifts me up, 穿越牛熊的堅定紀律！
I found the discipline, found the compounding—my new religion!

[Bridge / Final Drop: Massive European Trance-House Climax & Crowd Euphoria!]
[Female Vocalist + Male Rapper Ad-Libs]
New religion! (Faithless-style synth riff explodes!)
My new religion! (手握 ${stockList}，鎖定主升段！)
New religion!
I feel the beat, I feel the trend—my new religion!

[Outro: Fading Hypnotic Synth Riff & Deep Club Bass Pulse]
[Female Vocalist]
New religion...
My new religion...
(Neon lights fading into the closing bell...)
[End]`;

  const lyricsEn = `[Intro: Hypnotic Faithless-Style Pizzicato Synth Riff & Deep Pulsing Club Pads (${bpm} BPM)]
[Female Pop-EDM Vocalist - Bebe Rexha Powerhouse Tone]
(Atmospheric neon synth swell — four-on-the-floor pulse building)
Deep in the midnight session, I heard a rhythm that brought my portfolio back to life...

[Verse 1: Driving Deep House Bassline & Ethereal Neon Synth Textures]
[Female Vocalist]
Deep in the night, I saw a clean breakout that brought me back to life
It moved like a melody across the tape and I was hypnotized
With every green tick, it pulled me close until we kissed the sky
I found my purpose in the trading rooms filled with neon lights
So bright...

[Pre-Chorus: Rising EDM Snare Roll & Shimmering Trance Synth Riser]
[Female Vocalist - Building into euphoric release]
And tonight I come alive!
Dropping the fear, dropping the noise—stepping straight into the flow!

[Chorus: Explosive 128 BPM Deep House / Club Drop & Soaring Anthemic Vocals!]
[Female Vocalist]
${hookLineEn}
It lifts me up, it lifts me up—pure conviction with no hesitation!
I found the rhythm, found the discipline—my new religion!

[Post-Chorus: Iconic Hypnotic Faithless Synth Drop & Chanted Hooks!]
New religion! (Pulsing club synth riff!)
My new religion!
New religion!
I found the rhythm, found the compounding—my new religion!

[Verse 2: Sleek High-Energy Electronic Male Rap Over Driving House Groove]
[Male Rapper - Crisp, hypnotic club-cadence flow]
Midnight glow across six screens, futures pulsing like a four-on-the-floor club beat
Used to worship viral tips and panic headlines till the whipsaw knocked me off my feet
Now I keep it simple: clean price action, iron stop-losses, and relentless leaders like ${stockListEn}
No more insomnia staring at every penny tick—when your system's locked in, volatility is just music!
Hands up in the neon lights—mute the bears and let compounding run the night!

[Pre-Chorus: Euphoric Synth Swell & Racing Hi-Hats]
[Female Vocalist]
And tonight I come alive!
Inside the neon cathedral of the charts, crystal clear and unshakable—

[Chorus: Full Festival Club Explosion, Pounding Four-on-the-Floor & Layered Vocals!]
[Female Vocalist]
${hookLineEn}
Out on the floor, out on the floor, riding ${stockListEn} right on the beat!
It lifts me up, it lifts me up—unstoppable focus through every cycle!
I found the rhythm, found the compounding—my new religion!

[Bridge / Final Drop: Massive European Trance-House Climax & Crowd Euphoria!]
[Female Vocalist + Male Rapper Ad-Libs]
New religion! (Faithless-style synth riff explodes!)
My new religion! (Locked in on ${stockListEn}!)
New religion!
I feel the beat, I feel the trend—my new religion!

[Outro: Fading Hypnotic Synth Riff & Deep Club Bass Pulse]
[Female Vocalist]
New religion...
My new religion...
(Neon lights fading into the closing bell...)
[End]`;

  return {
    zh: {
      title: "Ｋ線新信仰 (New Religion - Market Rhythm)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI霓虹電音聖歌】《Ｋ線新信仰》｜致敬 Bebe Rexha & Faithless〈New Religion〉！深夜美股夜盤×複利紀律神曲 (${bpm} BPM)`,
        `《Ｋ線新信仰》Market Rhythm｜「I feel the beat, it's like a new religion!」128 BPM Deep House 台美股電音狂潮`,
        `深夜霓虹交易室的電音覺醒！⚡⛪ 致敬 Bebe Rexha & Faithless〈New Religion〉超炸舞池神曲！`
      ],
      ytDesc: `⚡「I feel the beat, I feel the beat, it's like a new religion! 在霓虹交易大廳裡找回清醒的自己，複利與紀律就是我的新信仰！」
致敬 Bebe Rexha 聯手傳奇電音天團 Faithless 打造的歐陸俱樂部聖歌〈New Religion〉，這首《Ｋ線新信仰 (Market Rhythm)》以 ${bpm} BPM 催眠電音合成器 Riff、炸裂四拍 Deep House 重拍與穿透力高亢女聲，完美還原深夜美股交易室霓虹閃爍的腎上腺素氛圍！
告別盲目追消息與失眠焦慮，用紀律與複利鎖定 ${stockList}，把每一次市場震盪都變成屬於贏家的舞池節奏！

🎧 曲風與編曲亮點：
• ${bpm} BPM 歐陸 Deep House / Trance-House 電音聖歌（Faithless 級迷幻合成器 Drop + 霓虹氛圍拉滿）
• 超燃洗腦副歌：「${hookLineZh}」
• 穿透力女聲大合唱 × 深夜電音節奏說唱，帶你手握 ${stockList} 進入最強操盤心流！

💬 你的「交易新信仰」是什麼？在留言區刷一排「New Religion ⚡⛪」！

#台股 #美股 #BebeRexha #Faithless #NewReligion #EDM #DeepHouse #美股夜盤 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "Ｋ線新信仰 (New Religion - Market Rhythm)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Market Rhythm (New Religion) | 128 BPM Deep House & EDM Trading Anthem (Bebe Rexha & Faithless Style)`,
        `"Compounding Discipline Is My New Religion!" ⚡⛪ Neon Wall Street Club Anthem (${bpm} BPM)`,
        `Deep In The Midnight Session 🌃 Bebe Rexha & Faithless Style Euphoric EDM Stock Market Anthem`
      ],
      ytDesc: `⚡ "I feel the trend, I feel the pulse, it's like a new religion — out on the trading floor, compounding discipline is my new religion!"
Inspired by Bebe Rexha & Faithless's euphoric 128 BPM club anthem "New Religion", this neon-lit Deep House & Trance-Pop track fuses hypnotic synth riffs, pounding four-on-the-floor drums, and powerhouse vocals with a razor-sharp rap verse — turning midnight market discipline and conviction in ${stockListEn} into pure dancefloor euphoria!

🎧 Track Highlights:
• ${bpm} BPM European Deep House / EDM Club Anthem with hypnotic Faithless-style synth drops
• Uplifting Club Hook: "${hookLineEn}"
• Powerhouse Vocal Chorus + Midnight Trading Rap: Mute the noise, ride ${stockListEn} on the beat!

💬 What's your #1 rule in your trading "New Religion"? Drop it below ⚡⛪!

#WallStreetEDM #BebeRexha #Faithless #NewReligion #DeepHouse #TradingMindset #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAlexWarrenPassengerPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "坐在副駕駛座我怎麼開這台車？(Woop-woop!) 死抓著別人的明牌電話線撐著！(Woop-woop!) 幫主力圓夢，那我的財富自由呢？";
  const hookLineEn =
    currentState.customHook ||
    "How do I drive from the passenger side? (Woop-woop!) Been holding on tight to a headline hype line! (Woop-woop!) Funding Wall Street's dream, baby, what about mine?";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Urgent Acoustic Guitar Strums & Driving Pop-Folk Rock Kick Drum (${bpm} BPM)]
[Male Rock-Pop Vocalist - Alex Warren Gritty Passionate Style]
(Pulsing rhythm kicks in — bright guitar riff rising)
我知道這場行情從來不照劇本走，也不想聽起來像在抱怨什麼

[Verse 1: Driving Upbeat Pop-Rock Pulse & Raw Confessional Vocals]
[Male Vocalist]
我真希望能鑽進外資跟主力的腦袋裡，看清他們下一步到底要把盤帶去哪裡
盯著分時走勢一秒一秒跟著節拍器流逝，我在螢幕這頭拿著大聲公狂喊停損
偏偏每次一跟單就被鎖在副駕駛座動彈不得——
I try, try, try! 我真的拼命試過了！

[Chorus: Explosive Anthemic Pop-Rock Drop, Soaring Guitars & Crowd "Woop-woop!" Chants!]
[Male Vocalist + Crowd]
${hookLineZh}
Living your dream, baby, what about mine? (Woop-woop!)
告訴我這份獲利真的屬於我，好想知道自己掌舵是什麼滋味——
What it feels like! (What it feels like!)

[Verse 2: Racing Folk-Rock Groove + Fierce Awakening Male Rap Verse]
[Male Vocalist]
乾脆甩開所有雜訊逃離這場無腦追高遊戲，老天啊，讓我回到真正屬於我的節奏裡！
盤面上那隻誰都不敢提的風險大象就坐在房間正中央，我不再裝作看不見
[Male Rapper - Gritty, urgent, high-energy awakening flow]
聽清楚——別再把帳戶密碼交給新聞標題、投顧老師或聊天室的陌生人！
你在副駕駛座繫著安全帶，卻讓別人的貪婪跟恐懼踩著你的油門狂奔
每次跳空震盪就手忙腳亂，因為你從來沒自己畫過支撐壓力線、沒算過風險報酬比
今天起一把搶回方向盤！把核心資金穩穩錨定在真正有護城河的 ${stockList}
自己的停損自己設、自己的獲利自己抱——從乘客進化成真正的駕駛員！

[Chorus: Full Stadium Pop-Rock Singalong, Stomping Drums & Loud "Woop-woop!" Callouts!]
[Male Vocalist + Crowd]
${hookLineZh}
Living your dream, baby, what about mine? (Woop-woop!)
不再聽從雜訊擺布，親手握住 ${stockList} 的方向盤，才懂什麼叫做真正的自由滋味——
What it feels like!

[Bridge: Raw Emotional Strip-Down Building into Explosive Cathartic Belt!]
[Male Vocalist - Gritty, tearful determination]
我曾經把全部本金像放在銀盤上一樣，毫無防備地交給這個市場
每一次跌倒我都咬牙重來，就算市場從不在乎你的眼淚——
But I try (Try), I try (Try), I try (Try), I try!
(Drums crash back in — massive guitar swell!)
不再當副駕駛座的乘客！今天我自己握緊方向盤！

[Final Chorus: Grand Festival Finale, Soaring Guitars & Full Crowd Chants!]
[Male Vocalist + Male Rapper Ad-Libs]
${hookLineZh}
(Woop-woop!) 甩開假明牌，手握 ${stockList} 開上屬於自己的主升段高速公路！
Living my own dream! 這一次不再替別人買單，終於知道自己掌舵是什麼滋味——
What it feels like! (Woop-woop!)

[Outro: Fading Acoustic Strums & Resonant Crowd Echo]
[Male Vocalist]
Not a passenger anymore...
(Hands on the wheel — owning the closing bell!)
What it feels like...
[End]`;

  const lyricsEn = `[Intro: Urgent Acoustic Guitar Strums & Driving Pop-Folk Rock Kick Drum (${bpm} BPM)]
[Male Rock-Pop Vocalist - Alex Warren Gritty Passionate Style]
(Pulsing rhythm kicks in — bright guitar riff rising)
I know this market isn't typical, I don't wanna come across difficult...

[Verse 1: Driving Upbeat Pop-Rock Pulse & Raw Confessional Vocals]
[Male Vocalist]
I wish I could climb inside the institutional algo's head and see where the next candle's going
I'm losing my patience to a ticking ticker metronome, yelling through a megaphone at a red screen
Every time I blindly copy someone else's alert, I'm trapped watching my own account slide—
I try, try, try!

[Chorus: Explosive Anthemic Pop-Rock Drop, Soaring Guitars & Crowd "Woop-woop!" Chants!]
[Male Vocalist + Crowd]
${hookLineEn}
Tell me this profit's really mine—wonder what it feels like to steer my own ride!
What it feels like! (What it feels like!)

[Verse 2: Racing Folk-Rock Groove + Fierce Awakening Male Rap Verse]
[Male Vocalist]
Let's break out of the hype-cycle noise for the hell of it—God, put me back in my element!
No more ignoring the leverage elephant sitting right in the middle of the room
[Male Rapper - Gritty, urgent, high-energy awakening flow]
Wake up—stop handing your brokerage keys to viral headlines, hype gurus, and midnight panic threads!
You're buckled in the passenger seat while somebody else's greed floors the gas toward a cliff
Getting whipsawed on every open because you never mapped your own levels or sized your own risk
Today you grab the wheel back! Build your own thesis around unstoppable moats like ${stockListEn}
Your own entries, your own stops, your own conviction—no more riding shotgun on your own future!

[Chorus: Full Stadium Pop-Rock Singalong, Stomping Drums & Loud "Woop-woop!" Callouts!]
[Male Vocalist + Crowd]
${hookLineEn}
Done chasing signals—hands on the wheel riding ${stockListEn}, now I know what real freedom feels like!
What it feels like!

[Bridge: Raw Emotional Strip-Down Building into Explosive Cathartic Belt!]
[Male Vocalist - Gritty, tearful determination]
I put my whole account out on a silver plate, bled for every lesson on this tape
The market never cared how hard it hurt—
But I try (Try), I try (Try), I try (Try), I try!
(Drums crash back in — massive guitar swell!)
No more sitting in the passenger seat—today I take back the wheel!

[Final Chorus: Grand Festival Finale, Soaring Guitars & Full Crowd Chants!]
[Male Vocalist + Male Rapper Ad-Libs]
${hookLineEn}
(Woop-woop!) Done being exit liquidity—driving ${stockListEn} straight into my own bull run!
Living my own dream—tell me I'm in control, now I know what it feels like!
What it feels like! (Woop-woop!)

[Outro: Fading Acoustic Strums & Resonant Crowd Echo]
[Male Vocalist]
Not a passenger anymore...
(Hands on the wheel — owning the closing bell!)
What it feels like...
[End]`;

  return {
    zh: {
      title: "副駕駛座操盤手 (PASSENGER - Take Back The Wheel)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI熱血民謠搖滾】《副駕駛座操盤手》｜致敬 Alex Warren〈PASSENGER〉！拒當被動韭菜乘客×搶回方向盤神曲 (${bpm} BPM)`,
        `《拒當股市乘客》Take Back The Wheel｜「How do I drive from the passenger side? (Woop-woop!)」台美股熱血覺醒神曲`,
        `幫主力圓夢那我的夢想呢？🚗🔥 致敬 Alex Warren〈PASSENGER〉搶回投資方向盤超燃搖滾！`
      ],
      ytDesc: `🚗「How do I drive from the passenger side? (Woop-woop!) 坐在副駕駛座我怎麼開這台車？幫主力圓夢，那我的財富自由呢？」
致敬 Alex Warren 熱血疾馳的民謠流行搖滾神曲〈PASSENGER〉，這首《副駕駛座操盤手 (Take Back The Wheel)》以 ${bpm} BPM 強勁推進木吉他、熱血大鼓與招牌「Woop-woop!」萬人互動呼喊，唱出散戶不再盲從明牌與雜訊、親手搶回投資方向盤的熱血覺醒！
把核心部位穩穩鎖定在 ${stockList}，自己的停損自己設、自己的趨勢自己掌舵！

🎧 曲風與編曲亮點：
• ${bpm} BPM 熱血 Pop-Folk Rock（疾馳木吉他 × 沙啞撕裂靈魂吶喊 × Woop-woop! 現場感拉滿）
• 超燃洗腦副歌：「${hookLineZh}」
• 覺醒男聲說唱 × 催淚 Bridge「I try, try, try!」大爆發，手握 ${stockList} 成為自己人生的駕駛員！

💬 你是什麼時候決定「不再盲從明牌、自己搶回投資方向盤」的？留言區刷一排「Woop-woop 🚗🔥」！

#台股 #美股 #AlexWarren #PASSENGER #交易覺醒 #獨立思考 #台積電 #輝達 #SunoAI #AI音樂 #流行搖滾`
    },
    en: {
      title: "副駕駛座操盤手 (PASSENGER - Take Back The Wheel)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Take Back The Wheel (PASSENGER) | Anthemic Pop-Folk Rock Trading Awakening (Alex Warren Style, ${bpm} BPM)`,
        `"How Do I Drive From The Passenger Side? (Woop-woop!)" 🚗🔥 Take Back The Wheel | Wall Street Rock Anthem`,
        `Funding Wall Street's Dream, What About Mine?! ⚡ High-Energy Pop-Rock Anthem for Independent Traders (${bpm} BPM)`
      ],
      ytDesc: `🚗 "How do I drive from the passenger side? (Woop-woop!) Funding Wall Street's dream, baby, what about mine?"
Inspired by Alex Warren's soaring, high-energy Pop-Rock anthem "PASSENGER", this ${bpm} BPM stadium banger blends driving acoustic guitars, stomping drums, and raw gritty vocals with an empowering rap verse — calling every trader to step out of the retail passenger seat, stop chasing noisy alerts, and take back the wheel with conviction in ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Anthemic Pop-Folk Rock with driving guitars, gritty vocals & crowd "Woop-woop!" chants
• Cathartic Chorus: "${hookLineEn}"
• Empowering Bridge ("I try, try, try!") exploding into full independent mastery with ${stockListEn}!

💬 When did you finally take back the wheel of your own portfolio? Drop a 🚗🔥 below!

#WallStreetRock #AlexWarren #PASSENGER #TradingDiscipline #TakeBackTheWheel #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildAsheStopTheWeddingPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "警示燈全都在閃紅了！快取消這筆下單！(Ah-ah!) Stop the wedding! 別跟爛股票結婚！(Ah-ah!)";
  const hookLineEn =
    currentState.customHook ||
    "The warning signs are flashing now! Stop the order! (Ah-ah!) Stop the wedding! Don't marry a falling knife! (Ah-ah!)";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、微軟";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Microsoft";

  const lyricsZh = `[Intro: Dramatic Surging String Orchestra & Suspenseful Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Ashe Theatrical Cinematic Style]
(Urgent strings swell — racing heartbeat drums enter)
我在盤前收到一張神秘內線紙條，上面寫著「看完立刻焚毀」——

[Verse 1: Tense Cinematic Storytelling Over Driving Strings & Crisp Percussion]
[Female Vocalist]
我打開這份吹上天的利多報告，一種詭異的直覺慢慢沉進心底
這不是什麼起飛前的緊張手軟，眼前閃爍的更不是漲停煙火
天空烏雲密布，前面那塊明明就是專撞散戶的融資斷頭冰山！(That's an iceberg!)
主力自以為拉抬的演技像絲絨一樣滑順，差點讓我傻傻信以為真
但我在另一間房間透過財報裂縫看穿了真相——
腦海裡的聲音全都在對我尖叫：「不要買！快住手！」("No! Don't!")

[Chorus: Explosive Sweeping Orchestral Pop Drop & Rich Broadway Harmonies!]
[Female Vocalist + Choir]
你不需要浪費整個夜晚，把真心與本金全賠在這場騙局！
${hookLineZh}
就算限價買單已經擺好在桌上、全場群組都在敲碗等你接最後一棒
立刻撕掉委託單轉身狂奔逃跑——
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Verse 2: Racing Strings + Sharp Cinematic Male Rap Warning]
[Male Rapper - Urgent, razor-clear theatrical flow]
醒醒吧！九點鐘開盤的鐘聲不是婚禮進行曲，是主力倒貨的倒數計時！
把爛股票抱進禮堂發誓「套牢也不賣」，這不叫深情，這叫拿本金陪葬！
營收衰退、大股東偷偷申報轉讓，新聞卻還在跟你畫十年太空大餅
既然已經在裂縫裡看見了冰山，就別為了那點面子硬把船往礁石上撞！
把子彈收回來，真正值得你長線相守、基本面經得起考驗的是 ${stockList}！

[Chorus: Grand Surging Orchestra, Racing Drums & Soaring Vocal Harmonies!]
[Female Vocalist + Choir]
你不需要浪費整個牛市，把血汗錢鎖死在沒有未來的空殼！
${hookLineZh}
就算大家都在喊「錯過就來不及」、就算群組老師催你趕快歐印簽字
立刻點下刪單鍵，燒掉那張追高幻想快逃跑——
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Bridge: Dramatic Tempo Slow-Down to Lone Piano & Swelling Cellos — Moment of Clarity!]
[Female Vocalist - Vulnerable, building into fearless power]
差一點我就按下確認鍵，把未來交給一場美麗的幻覺
差一點我就為了別人的掌聲，親手簽下套牢十年的賣身契
(Strings explode back to full tempo!)
但今天我聽見了內心最清醒的警報聲！
拒絕跟空氣題材結婚，把資金留給真正能陪我穿越風暴的 ${stockList}！

[Final Chorus: Full Broadway Orchestral Climax, Soaring Choir & Triumphant Escape!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineZh}
The warning signs are flashing now! 刪掉追高委託單，奪回我的自由與現金！
Even though the table's set, 就算盤面演得再華麗，我看穿真相轉身就走！
帶著清醒的紀律奔向 ${stockList}——
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Outro: Dramatic Final String Flourish & Crisp Piano Chord]
[Female Vocalist]
Stop the wedding! (Ah-ah!)
(Order cancelled — capital saved!)
[End]`;

  const lyricsEn = `[Intro: Dramatic Surging String Orchestra & Suspenseful Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Ashe Theatrical Cinematic Style]
(Urgent strings swell — racing heartbeat drums enter)
I found a secret hot-tip note: "Buy before the bell, burn after reading this..."

[Verse 1: Tense Cinematic Storytelling Over Driving Strings & Crisp Percussion]
[Female Vocalist]
It's supernatural, the sinking feeling crawling through the tape
This isn't pre-market cold feet, and those green flashes aren't fireworks
The sky is menacing, and dead ahead—that's a margin-call iceberg!
The promoter thinks he's velvet smooth, I almost fell for the hype-train act
Till I peeked behind the earnings sheet and saw right through the cracks
The voices in my head are screaming: "No! Don't!"

[Chorus: Explosive Sweeping Orchestral Pop Drop & Rich Broadway Harmonies!]
[Female Vocalist + Choir]
You don't have to waste your capital and wear your portfolio out!
${hookLineEn}
Even though the limit buy is set and the whole chatroom is waiting
You can cancel that order and run away—
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Verse 2: Racing Strings + Sharp Cinematic Male Rap Warning]
[Male Rapper - Urgent, razor-clear theatrical flow]
Wake up! That opening bell isn't wedding chimes—it's exit-liquidity crunch time!
Vowing "til death do us part" to a dying meme stock ain't loyalty, it's financial suicide
Insiders quietly dumping shares while headlines paint a fairy-tale parade
You spotted the iceberg through the fog, don't steer your whole account into the blade!
Pull your bid back, protect your cash, and save that commitment for true moats like ${stockListEn}!

[Chorus: Grand Surging Orchestra, Racing Drums & Soaring Vocal Harmonies!]
[Female Vocalist + Choir]
You don't have to waste this whole bull run chained to a broken chart!
${hookLineEn}
Even though the hype table's set and the gurus are screaming "buy now!"
Hit cancel, burn the FOMO script, and sprint out the door—
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Bridge: Dramatic Tempo Slow-Down to Lone Piano & Swelling Cellos — Moment of Clarity!]
[Female Vocalist - Vulnerable, building into fearless power]
One click away from marrying a trap dressed up in velvet headlines
One second away from trading all my discipline for empty noise
(Strings explode back to full tempo!)
Not today—I hear every alarm loud and clear!
Saving my conviction for real compounding leaders like ${stockListEn}!

[Final Chorus: Full Broadway Orchestral Climax, Soaring Choir & Triumphant Escape!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineEn}
The warning signs are flashing now! Cancel the chase, reclaim my capital!
Even though the guests are waiting, I'm walking out the chapel with my cash intact!
Running straight toward real value in ${stockListEn}—
Stop the wedding! (Ah-ah!) Stop the wedding! (Ah-ah!)

[Outro: Dramatic Final String Flourish & Crisp Piano Chord]
[Female Vocalist]
Stop the wedding! (Ah-ah!)
(Order cancelled — capital saved!)
[End]`;

  return {
    zh: {
      title: "快取消這筆下單！(Stop The Wedding! - Abort The Trade!)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI戲劇交響流行】《快取消這筆下單！》｜致敬 Ashe〈Stop The Wedding!〉！別跟爛股票結婚×最後一秒撤單逃生神曲 (${bpm} BPM)`,
        `《別跟爛股結婚！》Abort The Trade｜「The warning signs are flashing now! Stop the wedding!」百老匯交響級台美股警示神曲`,
        `差一秒按確認鍵買在山頂？腦中警鈴大響：「No! Don't! Stop The Wedding!」🎻🚨 致敬 Ashe 電影感神曲！`
      ],
      ytDesc: `🎻「The warning signs are flashing now! Stop the wedding! (Ah-ah!) 快取消這筆下單，別跟爛股票結婚！」
致敬 Ashe 充滿百老匯電影張力的交響流行神曲〈Stop The Wedding!〉，這首《快取消這筆下單！(Abort The Trade!)》以 ${bpm} BPM 宏大管弦弦樂、緊湊心跳鼓點與高張力大合唱，演繹散戶在開盤前夕識破假利多冰山、拒絕跟空氣爛股綁死十年的熱血「撤單逃婚記」！
在委託成交最後一秒果斷刪單，把資金留給真正值得長期相守的 ${stockList}！

🎧 曲風與編曲亮點：
• ${bpm} BPM 宏大戲劇交響流行 Orchestral Pop（電影級弦樂推進 + 戲劇變速 Bridge）
• 超燃洗腦副歌：「${hookLineZh}」
• 音樂劇般女聲張力 × 清醒風控男聲說唱，守護本金並鎖定 ${stockList}！

💬 你有沒有哪一次「最後一秒按下撤單鍵」成功躲過大崩盤？留言區分享你的神救援 🎻🚨！

#台股 #美股 #Ashe #StopTheWedding #撤單 #避雷 #風險控管 #台積電 #輝達 #SunoAI #AI音樂 #交響流行`
    },
    en: {
      title: "快取消這筆下單！(Stop The Wedding! - Abort The Trade!)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Abort The Trade! (Stop The Wedding!) | Theatrical Orchestral Pop Stock Warning Anthem (Ashe Style, ${bpm} BPM)`,
        `"The Warning Signs Are Flashing Now! Stop The Wedding!" 🎻🚨 Don't Marry a Falling Knife | Cinematic Pop & Rap`,
        `One Click Away From Buying The Top?! "No! Don't! Stop The Wedding!" 🧊 Theatrical Wall Street Anthem (${bpm} BPM)`
      ],
      ytDesc: `🎻 "The warning signs are flashing now! Stop the order! Stop the wedding! Don't marry a falling knife!"
Inspired by Ashe's sweeping theatrical Orchestral Pop anthem "Stop The Wedding!", this ${bpm} BPM cinematic banger captures that split-second moment of clarity when you spot the iceberg behind a hype stock, hit cancel before the opening bell, and save your capital for true compounding leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Grand Orchestral Pop with surging strings, racing drums & Broadway-scale harmonies
• Urgent Anthemic Hook: "${hookLineEn}"
• Dramatic Tempo-Shift Bridge + Risk-Management Rap: Walk away from hype traps, commit to ${stockListEn}!

💬 What was the best trade you ever cancelled at the last second? Tell us below 🎻🚨!

#WallStreetPop #Ashe #StopTheWedding #OrchestralPop #RiskManagement #TradingDiscipline #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildSabrinaManchildPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Man-child! 股市巨嬰！為什麼賠錢總是跑來找我哭？從來不懂設停損，腦袋一半都在追高賭！";
  const hookLineEn =
    currentState.customHook ||
    "Man-child! Market baby! Why you always come a-running to my DMs when it dips? Never heard of a stop-loss, half your brain chasing hype tips!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Playful Twangy Guitar & Sparkling 80s Synth Bounce (${bpm} BPM)]
[Female Pop Vocalist - Sabrina Carpenter Sassy Spoken Sigh]
Ha, oh boy... 又來私訊問我明天買哪支了？

[Verse 1: Bouncy Country-Synth Pop Groove & Witty Sarcastic Phrasing]
[Female Vocalist]
你說看盤軟體當機沒辦法停損，其實只是自己手軟忘記按下去
你這套「追高殺低」的操作穿搭，天啊，我真心希望你是在反串搞笑而已
剛才還跟我說這波翻倍穩了？我怎麼連你進場邏輯都沒看到影子
這套甩鍋劇本實在太眼熟了，寶貝，你管這種交易性格叫什麼名字？

[Pre-Chorus: Snappy Rhythmic Pause & Cheeky Teasing Build]
[Female Vocalist]
是笨嗎？(Stupid?)
還是慢半拍？(Or is it slow?)
還是單純沒救了？(Maybe it's useless?)
但我知道一個更可愛的詞來形容你——

[Chorus: Catchy Country-Inflected Synth-Pop Explosion & Sassy Singalong!]
[Female Vocalist]
${hookLineZh}
Oh my life! 能不能放過一個無辜的操盤手讓我清靜點？
從來沒聽過風險控管 (Self-care)，連基本財報都不看就滿倉梭哈！
Man-child! 賺錢叫自己少年股神、套牢就跑來把我的耐心全吸光！

[Verse 2: Cheeky Upbeat Groove + Witty Conversational Male Rap Roast]
[Female Vocalist]
為什麼買在最高點的時候這麼自信，卻連Ｋ線怎麼看都裝傻？
每天這樣無腦融資歐印，你到底是怎麼在股海裡活到今天的啊？
只要沒人在旁邊盯著你設停損，你就永遠把部位放著爛到斷頭
算了，這筆學費我決定直接怪你當初沒把風險意識學透！
[Male Rapper - Playful, sharp, tongue-in-cheek flow]
拜託長大一點吧兄弟，市場不是你家客廳更不會給你發奶嘴
追漲停的時候沒問過我，跌停鎖死突然半夜三點打來問「現在怎麼賠？」
別再把自己的帳戶當作遊樂場，功課不做只想伸手要免費明牌
把眼睛擦亮看清楚基本面，穩穩研究真正有獲利護城河的 ${stockList} 才算成年人的買賣！

[Chorus: Full Bouncy Country-Disco Pop Chorus & Layered Backing Harmonies!]
[Female Vocalist]
${hookLineZh}
Oh my life! 能不能別再把投顧群組的廢話當作聖旨？
從來不懂資金分配，腦袋一半都在幻想隔日沖翻倍！
Man-child! 為什麼每次大盤回檔都要跑來找我當情緒保母？

[Bridge: Iconic Call-and-Response Gospel-Pop Chant — Hilarious & Super Catchy!]
[Female Vocalist + Backing Choir]
喔，我最愛那些裝作很懂技術分析的男孩
我最愛那些連停損單都不會掛的巨嬰天才
但我發誓是他們自己跑來私訊我，我可沒去招惹他們！
Amen! Hey, men!
喔，我最愛那些追高套牢還嘴硬的男孩 (Play hard to get!)
我最愛那些賠錢就怪外資跟聯準會的天才 (Incompetent!)
我發誓是他們自己挑上我當許願池，我可沒選他們！(Not choosin' them!)
Amen (Amen!), hey, men (Hey, men!)
學會獨立看懂 ${stockList} 的價值，才是真正長大的第一步！

[Outro: Sassy Singalong Fade Over Twangy Guitar & Retro Synth Groove]
[Female Vocalist + Choir Ad-Libs]
Man-child! 為什麼每次回檔都要跑來找我哭？(Always come a-running to me!)
Oh my life! 放過無辜的交易員吧！(Amen!)
學會自己管好部位、抱緊 ${stockList}，別再當股市巨嬰！
Amen... (Hey, men!)
[End]`;

  const lyricsEn = `[Intro: Playful Twangy Guitar & Sparkling 80s Synth Bounce (${bpm} BPM)]
[Female Pop Vocalist - Sabrina Carpenter Sassy Spoken Sigh]
Ha, oh boy... another midnight DM asking for a "guaranteed ten-bagger"?

[Verse 1: Bouncy Country-Synth Pop Groove & Witty Sarcastic Phrasing]
[Female Vocalist]
You said your broker app froze up, you just forgot to set a stop-loss
That whole YOLO options portfolio—God, I really hope it's ironic
Did you just say you're retiring early? Didn't know you even read an earnings chart
It's all just so familiar, baby, what do you call that?

[Pre-Chorus: Snappy Rhythmic Pause & Cheeky Teasing Build]
[Female Vocalist]
Stupid?
Or is it slow?
Maybe it's FOMO?
But there's a cuter word for it, I know...

[Chorus: Catchy Country-Inflected Synth-Pop Explosion & Sassy Singalong!]
[Female Vocalist]
${hookLineEn}
Oh my life! Won't you let an innocent trader drink her coffee in peace?
Never heard of risk management, half your brain just ain't there!
Man-child! Bragging on green days, crying in my inbox when the market pulls back!

[Verse 2: Cheeky Upbeat Groove + Witty Conversational Male Rap Roast]
[Female Vocalist]
Why so confident if so clueless? And how'd your account survive the market so long?
If I'm not right there reminding you to size down, you blow up before the opening gong!
[Male Rapper - Playful, sharp, tongue-in-cheek flow]
Grow up a little, bro—Wall Street ain't a daycare handing out free bounce-backs
Never asked my advice when you chased the top, now calling at 3 AM yelling "how do I get my cash back?"
Quit treating your brokerage like a slot machine begging strangers for free ticker alerts
Do your homework, respect the stops, and build real conviction in leaders like ${stockListEn}!

[Chorus: Full Bouncy Country-Disco Pop Chorus & Layered Backing Harmonies!]
[Female Vocalist]
${hookLineEn}
Oh my life! Won't you let an innocent trader be?
Never heard of position sizing, half your brain chasing viral memes!
Man-child! Why you always come a-running, draining all my patience from me?

[Bridge: Iconic Call-and-Response Gospel-Pop Chant — Hilarious & Super Catchy!]
[Female Vocalist + Backing Choir]
Oh, I like my traders playin' hard to read charts
And I like my bagholders blaming the Fed for every red bar
And I swear they DM me, I'm not choosin' them!
Amen, hey, men!
Oh, I like my traders playin' hard to get (Play hard to get!)
And I like my leverage kings completely unprepared (Incompetent!)
And I swear they choose me, I'm not choosin' them (Not choosin' them!)
Amen (Amen!), hey, men (Hey, men!)
Learn real discipline with ${stockListEn} and finally graduate!

[Outro: Sassy Singalong Fade Over Twangy Guitar & Retro Synth Groove]
[Female Vocalist + Choir Ad-Libs]
Man-child, why you always come a-running to me? (Always come a-running to me!)
Oh my life, won't you let an innocent trader be? (Amen!)
Manage your own risk, ride ${stockListEn} like a grown-up!
Amen... (Hey, men!)
[End]`;

  return {
    zh: {
      title: "股市巨嬰 (Manchild - Market Baby)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI俏皮毒舌神曲】《股市巨嬰》｜致敬 Sabrina Carpenter〈Manchild〉！吐槽不設停損×賺錢吹牛賠錢哭神曲 (${bpm} BPM)`,
        `《股市巨嬰》Market Baby｜「Man-child! 為什麼賠錢總跑來找我哭？」鄉村 Synth-Pop 台美股爆笑吐槽曲`,
        `Ha, oh boy... 又來私訊問明牌？🍼🤠 致敬 Sabrina Carpenter〈Manchild〉「Amen, hey, men!」爆笑台美股神曲！`
      ],
      ytDesc: `🤠「Ha, oh boy... Man-child! 股市巨嬰！為什麼賠錢總是跑來找我哭？從來不懂設停損，腦袋一半都在追高賭！」
致敬 Sabrina Carpenter 超俏皮毒舌神曲〈Manchild〉，這首《股市巨嬰 (Market Baby)》以 ${bpm} BPM 輕快復古鄉村融合 80s Synth-Pop 彈跳律動，把「賺錢自稱少年股神、賠錢半夜私訊哭訴怪大盤、永遠不設停損只想伸手要免費明牌」的股市巨嬰吐槽到笑翻！
搭配超魔性 Bridge 合唱「Amen, hey, men!」與清醒說唱，提醒巨嬰們趕快長大、自己研究像 ${stockList} 這樣真正有護城河的好公司！

🎧 曲風與編曲亮點：
• ${bpm} BPM 復古鄉村吉他 × 80s 閃耀 Synth-Pop（俏皮毒舌、輕鬆洗腦）
• 爆笑靈魂副歌：「${hookLineZh}」
• 招牌互動合唱「Amen, hey, men!」× 犀利說唱，告別巨嬰心態、穩健鎖定 ${stockList}！

💬 你身邊也有這種「賺錢自己神、賠錢怪別人」的股市巨嬰嗎？留言區刷一排「Amen, hey, men 🤠🍼」！

#台股 #美股 #SabrinaCarpenter #Manchild #股市巨嬰 #明牌 #停損 #台積電 #輝達 #SunoAI #AI音樂 #股市吐槽`
    },
    en: {
      title: "股市巨嬰 (Manchild - Market Baby)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Market Baby (Manchild) | Sassy Country Synth-Pop Stock Market Roast (Sabrina Carpenter Style, ${bpm} BPM)`,
        `"Man-Child! Why You Always Running To My DMs When It Dips?" 🤠🍼 Market Baby | Witty Wall Street Pop`,
        `Ha, Oh Boy... Another Trader With Zero Stop-Loss! 😂 "Amen, Hey, Men!" Stock Market Parody (${bpm} BPM)`
      ],
      ytDesc: `🤠 "Ha, oh boy... Man-child! Why you always come a-running to my DMs when it dips? Never heard of a stop-loss, half your brain chasing hype tips!"
Inspired by Sabrina Carpenter's witty Country-inflected Synth-Pop smash "Manchild", this ${bpm} BPM cheeky roast anthem calls out every immature FOMO chaser who brags on green days and cries in your inbox on red days — complete with the iconic "Amen, hey, men!" bridge and a playful rap verse pointing back to real discipline with ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Playful Country-Synth Pop & bouncy retro disco groove
• Sassy Roast Hook: "${hookLineEn}"
• Hilarious Call-and-Response Bridge: "Amen, hey, men!" — time to grow up and manage risk with ${stockListEn}!

💬 Tag a friend who still refuses to set a stop-loss 🤠🍼!

#WallStreetPop #SabrinaCarpenter #Manchild #StockMarketHumor #TradingComedy #StopLoss #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBensonMysticalPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Mystical, magical! Oh baby, 一旦抓到主升段節奏你就回不去！這波漲停噴出簡直 Mystical, magical!";
  const hookLineEn =
    currentState.customHook ||
    "Mystical, magical! Oh baby, 'cause once you catch the breakout, once you know! This bull run feels so mystical, magical!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、廣達";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Quanta";

  const lyricsZh = `[Intro: Punchy 80s Retro Synth-Bass & Snappy Glam Pop-Rock Groove (${bpm} BPM)]
[Male Rock-Pop Vocalist - Benson Boone Style, playful charismatic energy]
(Retro synth stabs & clap groove kick in!)
沒有什麼比橫盤整理更冷酷，偏偏下一秒又拉出一根紅Ｋ讓人神魂顛倒！

[Verse 1: Bouncy Retro Pop-Rock Beat & Cheeky Playful Phrasing]
[Male Vocalist]
沒有什麼比你這張股票給我的冷暴力還要冷
連跌五天裝死橫盤，硬是把我拖在盤整區間裡磨耐心 (Like you do, like you do!)
然後毫無預警突然在九點半直接轉強翻紅
一根帶量長紅Ｋ親上來像熱戀一樣，真是太沒禮貌了 (How rude, how rude!)

[Refrain: Driving Funky Bassline & Catchy Singalong Bounce]
[Male Vocalist]
但我偏偏就是吃這一套 (Anyways!)
就算這場築底要等上一百萬天我也沒在怕
我知道只要坐穩了、放輕鬆、跟對好公司的節奏 (Join my company, my company!)
總有一天主升段會親自走回來向我報到！

[Pre-Chorus: Sparkling 80s Synth Rise & Soaring Falsetto Tease]
[Male Vocalist - Building theatrical excitement]
一旦你嚐過主升段拉開成本的滋味，其他短線小菜再也不對味！
感覺就像——
Moonbeam ice cream! 甩掉緊繃的看盤焦慮、在螢幕前直接跳起勝利之舞！
'Cause it feels so—

[Chorus: Explosive 80s Glam Pop-Rock Chorus, Raspy High-Note Belts & Arena Claps!]
[Male Vocalist]
${hookLineZh}
Oh, baby, 'cause once you know, once you know!
帳面獲利翻紅跳動的感覺簡直 Mystical, magical!
Moonbeam ice cream! 漲停鎖死甜過月光冰淇淋，全場一起嗨翻天！

[Verse 2: Playful Upbeat Rhythmic Rap Interplay Over Driving Synth-Rock]
[Male Rapper - Slick, joyful, energetic bounce]
昨天還在問「怎麼都不動？」今天直接跳空開高讓空頭集體看懂！
別再每天為了兩趴震盪在那邊心碎、被主力假跌破洗到懷疑人生
看清楚這場魔術背後不是運氣，是實打實的營收與訂單撐腰的 ${stockList}
量縮整理是在幫你上車繫安全帶，爆量長紅就是魔幻煙火正式點燃！
Sit back, relax, 拿著你的月光冰淇淋，看對帳單從綠翻紅一路飆上天際！

[Pre-Chorus: Glittering Vintage Piano & Drum Fill Lift]
[Male Vocalist]
一旦你體會過趨勢起飛的推背感，再也不想回去追那些空氣題材！
感覺就像——
Moonbeam ice cream! 關掉吵雜的群組雜訊，跟著多頭節奏在房間旋轉起舞！
'Cause it feels so—

[Chorus: Full Stadium Glam-Rock Singalong & Soaring Falsetto Harmonies!]
[Male Vocalist]
${hookLineZh}
Oh, baby, 'cause once you know, once you know!
手握 ${stockList} 乘風破浪簡直 Mystical, magical!
Once you catch that wave, you'll never let it go!

[Bridge: Theatrical Benson-Boone Style Sky-High Falsetto Belt Over Chugging Guitars!]
[Male Vocalist - Raw, ecstatic, roof-blowing high notes]
洗盤再冷都冷不熄我心裡的火 (Whoa-oh-oh!)
忍過寂寞的盤整期，才有資格收下這份魔幻的結果！
鎖定 ${stockList}，把紀律變成最強的魔法棒——
(Drum roll explodes into key-lift finale!)
OH, BABY, IT FEELS SO—

[Final Chorus: Grand 80s Arena Finale, Sparkling Synths & Full Crowd Chants!]
[Male Vocalist + Backing Choir]
${hookLineZh}
Moonbeam ice cream! 看著 ${stockList} 創下新高在電影院裡跳起慶功舞！
Mystical, magical! Oh, baby, 'cause once you know, once you know!
這波台美股主升段就是這麼 Mystical, magical!

[Outro: Fading Retro Synth-Bass & Playful Falsetto Ad-Libs]
[Male Vocalist]
Mystical, magical... (Once you know, once you know!)
Moonbeam ice cream! Take your profits and enjoy the show!
[End]`;

  const lyricsEn = `[Intro: Punchy 80s Retro Synth-Bass & Snappy Glam Pop-Rock Groove (${bpm} BPM)]
[Male Rock-Pop Vocalist - Benson Boone Style, playful charismatic energy]
(Retro synth stabs & clap groove kick in!)
Nothing colder than a sideways chart—until that sudden breakout steals your heart!

[Verse 1: Bouncy Retro Pop-Rock Beat & Cheeky Playful Phrasing]
[Male Vocalist]
There's nothing colder than your shoulder when you're chopping sideways all month like you do, like you do
And then you switch up with no warnin', print a massive green candle at the open—how rude, how rude!

[Refrain: Driving Funky Bassline & Catchy Singalong Bounce]
[Male Vocalist]
But I kinda like it anyways
I don't mind if this base takes a million days
I know this trend'll come around eventually
If I sit back, relax, and hold great company, great company!

[Pre-Chorus: Sparkling 80s Synth Rise & Soaring Falsetto Tease]
[Male Vocalist - Building theatrical excitement]
Once you know what a true breakout feels like, nothing else will ever feel right—you can feel like:
Moonbeam ice cream, kicking off the market stress, dancing at the closing bell!
'Cause it feels so—

[Chorus: Explosive 80s Glam Pop-Rock Chorus, Raspy High-Note Belts & Arena Claps!]
[Male Vocalist]
${hookLineEn}
Oh, baby, 'cause once you know, once you know!
When the portfolio turns bright green it's so mystical, magical!
Moonbeam ice cream! Sweeter than a limit-up squeeze, lighting up the whole screen!

[Verse 2: Playful Upbeat Rhythmic Rap Interplay Over Driving Synth-Rock]
[Male Rapper - Slick, joyful, energetic bounce]
Yesterday bears laughed saying "nothing's moving", today it gaps up ten percent with the volume booming!
Stop stressing every two-percent shakeout designed to make impatient traders bail out
Look behind the magic trick—it isn't luck, it's real earnings power driving ${stockListEn}
Quiet consolidation was just strapping in the seatbelt before the rocket lit up the night!
Sit back, relax, grab your moonbeam ice cream, and watch that compounding chart take flight!

[Pre-Chorus: Glittering Vintage Piano & Drum Fill Lift]
[Male Vocalist]
Once you know what real momentum feels like, you'll never chase empty hype again—you can feel like:
Moonbeam ice cream, muting all the panic noise, dancing at the movies 'cause we nailed the trend!
'Cause it feels so—

[Chorus: Full Stadium Glam-Rock Singalong & Soaring Falsetto Harmonies!]
[Male Vocalist]
${hookLineEn}
Oh, baby, 'cause once you know, once you know!
Riding ${stockListEn} into blue skies feels so mystical, magical!
Once you catch that wave, you'll never let it go!

[Bridge: Theatrical Benson-Boone Style Sky-High Falsetto Belt Over Chugging Guitars!]
[Male Vocalist - Raw, ecstatic, roof-blowing high notes]
No choppy red week can freeze the fire inside (Whoa-oh-oh!)
We waited through the quiet base to earn this dazzling ride!
Locked in on ${stockListEn}, turning patience into pure gold magic—
(Drum roll explodes into key-lift finale!)
OH, BABY, IT FEELS SO—

[Final Chorus: Grand 80s Arena Finale, Sparkling Synths & Full Crowd Chants!]
[Male Vocalist + Backing Choir]
${hookLineEn}
Moonbeam ice cream! Celebrating new highs with ${stockListEn}, dancing at the movies tonight!
Mystical, magical! Oh, baby, 'cause once you know, once you know!
This bull-run breakout feels so mystical, magical!

[Outro: Fading Retro Synth-Bass & Playful Falsetto Ad-Libs]
[Male Vocalist]
Mystical, magical... (Once you know, once you know!)
Moonbeam ice cream! Enjoy the ride!
[End]`;

  return {
    zh: {
      title: "魔幻主升段 (Mystical Magical - Bull Run Magic)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI復古華麗搖滾】《魔幻主升段》｜致敬 Benson Boone〈Mystical Magical〉！橫盤冷暴力→漲停噴出神曲 (${bpm} BPM)`,
        `《魔幻主升段》Bull Run Magic｜「Moonbeam Ice Cream! Mystical, Magical!」80s 復古 Glam Pop-Rock 台美股狂歡曲`,
        `連跌五天突然無預警鎖漲停？這波主升段簡直 Mystical Magical！✨🍦 致敬 Benson Boone 超洗腦神曲！`
      ],
      ytDesc: `✨「Moonbeam ice cream! 這波主升段簡直 Mystical, magical — Oh baby, once you know, once you know!」
致敬 Benson Boone 超洗腦 80s 復古華麗搖滾神曲〈Mystical Magical〉，這首《魔幻主升段 (Bull Run Magic)》以 ${bpm} BPM 彈跳復古合成器貝斯、亮麗電吉他與 Benson 式高亢假音嘶吼，把「橫盤冷暴力洗盤後毫無預警噴出漲停」的極致爽感唱得歡樂又炸裂！
坐穩了、放輕鬆、手握真正有基本面撐腰的 ${stockList}，一起享受月光冰淇淋般的漲停魔幻時刻！

🎧 曲風與編曲亮點：
• ${bpm} BPM 80s 復古 Glam Pop-Rock / Synth-Rock（超洗腦律動 + 炸裂高音假音嘶吼）
• 魔性洗腦副歌：「${hookLineZh}」
• 輕快說唱穿插實戰心法：忍過無聊盤整期，迎接 ${stockList} 的主升段噴出煙火！

💬 你最近哪一支股票上演了「橫盤裝死→突然噴出漲停」的 Mystical Magical 時刻？留言區曬出來 ✨🍦！

#台股 #美股 #BensonBoone #MysticalMagical #MoonbeamIceCream #主升段 #漲停 #台積電 #輝達 #SunoAI #AI音樂 #復古搖滾`
    },
    en: {
      title: "魔幻主升段 (Mystical Magical - Bull Run Magic)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Bull Run Magic (Mystical Magical) | 80s Glam Pop-Rock Stock Breakout Anthem (Benson Boone Style, ${bpm} BPM)`,
        `"Moonbeam Ice Cream! Mystical, Magical!" ✨🍦 Bull Run Magic | Retro Synth-Rock & Breakout Rap`,
        `From Sideways Chop to Explosive Breakout 🚀 "Mystical Magical" Wall Street Arena Anthem (${bpm} BPM)`
      ],
      ytDesc: `✨ "Moonbeam ice cream! This bull-run breakout feels so mystical, magical — oh baby, once you know, once you know!"
Inspired by Benson Boone's infectious 80s-infused Glam Pop-Rock smash "Mystical Magical", this ${bpm} BPM arena anthem captures the pure euphoria of surviving weeks of cold sideways chop only to watch core leaders like ${stockListEn} erupt into a dazzling breakout!

🎧 Track Highlights:
• ${bpm} BPM Upbeat 80s Glam Pop-Rock / Synth-Rock with soaring falsetto belts & infectious retro bassline
• Addictive Singalong Hook: "${hookLineEn}"
• Playful Rap Verse + Sky-High Bridge: Patience through the base turns into pure bull-run magic with ${stockListEn}!

💬 Which ticker gave you a "Mystical Magical" breakout moment this week? Drop it below ✨🍦!

#WallStreetRock #BensonBoone #MysticalMagical #MoonbeamIceCream #BullRun #StockBreakout #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildBillieBirdsPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Birds of a feather, 鑽石手我們一起死抱到底！我說過絕不孤單放手——I'll hold you 'til the day that I die!";
  const hookLineEn =
    currentState.customHook ||
    "Birds of a feather, diamond hands we gotta stick together! I said I'd never sell the core—I'll hold you 'til the day that I die!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、蘋果";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Apple";

  const lyricsZh = `[Intro: Bright 80s Shimmering Analog Synth Plucks & Warm Retro Drum Pulse (${bpm} BPM)]
[Female Vocalist - Billie Eilish Style, intimate close-mic'd breathy tone]
(Warm jangly guitar & sunlit synth bass fade in)
我要這張核心神股留在我庫存裡，直到我進墳墓那天都不賣出

[Verse 1: Breezy Nostalgic Indie Synth-Pop Groove & Intimate Layered Whispers]
[Female Vocalist]
我要你一直留在我帳戶裡，直到我老去、直到寫進遺囑傳給下一代
就算盤中上沖下洗把膽小的人全都嚇跑，我依然握緊這張票不曾放開
如果大盤真的崩成冰河時期，我也陪你一起扛過所有風雨
因為從開戶第一天到現在，真正值得長抱的始終只有你

[Pre-Chorus: Warm Rising Synth Harmonies & Driving Bassline]
[Female Vocalist - Airy voice lifting into sweet emotional resonance]
別再說這趟多頭已經走完，別在回檔的時候輕易轉身離開
如果今天把核心籌碼全砍在阿呆谷，我大概會哭著後悔整個未來
(And I don't know what I'm crying for...)
我根本不需要為了短線雜訊掉眼淚，因為真正的複利需要時間去發光！

[Chorus: Sunlit Bittersweet Euphoria, Stacked Vocal Harmonies & Shimmering 80s Synths!]
[Female Vocalist - Soaring, heartfelt, irresistibly catchy]
${hookLineZh}
就算市場每天都在喊崩盤、就算震盪把人心洗得發白
'Til the light leaves my screen, 無論紅Ｋ還是綠Ｋ，我們並肩飛越這片雲海！
我說過別再當短線客追高殺低——
Birds of a feather, 鑽石手就該一起死抱到進墳墓，陪彼此看到財富自由的花開！

[Verse 2: Warm Reflective Melodic Male Rap Over Nostalgic Synth-Pop Beat]
[Male Rapper - Gentle, sincere, conversational flow]
還記得嗎？那年大跌三千點，群組裡大家安靜得只剩下風聲
有人砍在最低點刪了看盤軟體，只有我們還一起盯著財報與毛利苦撐
別人笑我們死抱不懂得做波段，笑我們像傻鳥一樣守著同一個巢
但三年過去、五年過去，真正把時間變成印鈔機的，正是穩穩抱牢的 ${stockList}
不用每天猜聯準會明天講什麼、不用半夜盯夜盤盯到心悸失眠
只要企業護城河還在擴張，這張股票就是我們寫給未來最浪漫的誓言！

[Chorus: Full Golden-Hour Indie-Pop Glow, Driving Beat & Soaring Backing Harmonies!]
[Female Vocalist]
${hookLineZh}
就算空頭新聞天天刷滿版面，我依然把核心部位鎖進最深的抽屜
'Til I'm in the grave, 陪著 ${stockList} 一起穿越牛熊、見證時代的奇蹟！
Birds of a feather, 戰友們我們一起撐過寒冬，迎接最溫暖的長紅天際！

[Bridge: Cathartic High-Note Head-Voice Belt — Signature Billie Eilish Emotional Climax!]
[Female Vocalist - Soaring, raw, goosebump-inducing belt]
I knew you in another life——彷彿上輩子我就看過這條完美向上的長線斜率！
你眼裡閃著一樣的光，我們不信一夜暴富的賭局，只信複利與時間的奇蹟！
(Soaring vocal run: "I'll hold you 'til the day that I die—!")
就算全世界都叫我獲利了結先落袋，只要基本面沒變壞——
I want you to stay! (Stay right here in my portfolio!)

[Final Chorus: Sunlit Nostalgic Singalong & Lush Multi-Layered Choir Fade]
[Female Vocalist + Male Rapper Soft Harmonies]
${hookLineZh}
Birds of a feather, we should stick together!
手握 ${stockList}，穿過每一次洗盤與恐慌，直到複利替我們買下整片晴空！
I'll hold you 'til the day that I die...
'Til the light leaves my eyes...

[Outro: Fading 80s Shimmering Synth Chords & Intimate Breathy Whisper]
[Female Vocalist]
Birds of a feather, we should stick together...
(Hold the core, enjoy the ride...)
I'll hold you 'til the day that I die...
[End]`;

  const lyricsEn = `[Intro: Bright 80s Shimmering Analog Synth Plucks & Warm Retro Drum Pulse (${bpm} BPM)]
[Female Vocalist - Billie Eilish Style, intimate close-mic'd breathy tone]
(Warm jangly guitar & sunlit synth bass fade in)
I want these core shares to stay, 'til I'm in the grave...

[Verse 1: Breezy Nostalgic Indie Synth-Pop Groove & Intimate Layered Whispers]
[Female Vocalist]
I want you to stay, 'til I'm in the grave, 'til I pass this portfolio down to my name
Even when the intraday whipsaw shakes all the weak hands out of the game
If the whole index dips, I'm riding through it too, 'cause from the very first trade it was always you
And if I'm turning blue staring at the red screen, please don't panic-sell the dream

[Pre-Chorus: Warm Rising Synth Harmonies & Driving Bassline]
[Female Vocalist - Airy voice lifting into sweet emotional resonance]
And I don't know what I'm crying for, I don't think I could hold you any more
Wait—it might not be long, baby, before this consolidation breaks through the floor to the sky!
Don't you ever let the daily noise make you say goodbye!

[Chorus: Sunlit Bittersweet Euphoria, Stacked Vocal Harmonies & Shimmering 80s Synths!]
[Female Vocalist - Soaring, heartfelt, irresistibly catchy]
${hookLineEn}
'Til the light leaves my screen, through the red and the green, we're flying above the noise
I told you I'd never panic-sell alone when the headlines break our poise
Birds of a feather, diamond hands together—compounding 'til we're old and gray!

[Verse 2: Warm Reflective Melodic Male Rap Over Nostalgic Synth-Pop Beat]
[Male Rapper - Gentle, sincere, conversational flow]
Remember that brutal crash when the whole group chat went ghost?
Folks dumping at the bottom while we stayed up reading earnings coast to coast
They laughed and called us stubborn for refusing to swing-trade every little dip
Said we're crazy holding steady while the market does a backflip
Three years later, five years later, look who turned patience into gold—
Quietly compounding with unstoppable leaders like ${stockListEn} that we never sold
No losing sleep over every midnight headline or guessing every Fed rate tease—
When the moat keeps growing, time is the wind beneath our wings!

[Chorus: Full Golden-Hour Indie-Pop Glow, Driving Beat & Soaring Backing Harmonies!]
[Female Vocalist]
${hookLineEn}
'Til I'm in the grave, holding ${stockListEn} through every storm and sunlit rally!
Birds of a feather, we should stick together—watching compounding turn valleys into peaks!

[Bridge: Cathartic High-Note Head-Voice Belt — Signature Billie Eilish Emotional Climax!]
[Female Vocalist - Soaring, raw, goosebump-inducing belt]
I knew you in another life—I swear I saw this long-term uptrend in my dreams!
You had that same spark in your earnings, built to outlast every panic-driven scheme!
(Soaring vocal run: "I'll hold you 'til the day that I die—!")
Even when the whole crowd screams to bail out on a tiny red day—
I want you to stay! (Stay right here in my portfolio!)

[Final Chorus: Sunlit Nostalgic Singalong & Lush Multi-Layered Choir Fade]
[Female Vocalist + Male Rapper Soft Harmonies]
${hookLineEn}
Birds of a feather, we should stick together!
Holding ${stockListEn} through every shakeout until compounding buys our freedom!
I'll hold you 'til the day that I die...
'Til the light leaves my eyes...

[Outro: Fading 80s Shimmering Synth Chords & Intimate Breathy Whisper]
[Female Vocalist]
Birds of a feather, we should stick together...
(Hold the core, enjoy the ride...)
I'll hold you 'til the day that I die...
[End]`;

  return {
    zh: {
      title: "死抱到進墳墓 (BIRDS OF A FEATHER - Diamond Hands Forever)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI復古夢幻流行】《死抱到進墳墓》｜致敬 Billie Eilish〈BIRDS OF A FEATHER〉！鑽石手長抱神股×陽光催淚複利神曲 (${bpm} BPM)`,
        `《鑽石手死抱到底》Diamond Hands Forever｜「Birds of a feather, we should stick together!」怪奇比莉風 80s 合成器存股神曲`,
        `這張核心神股我要留到進墳墓！🪶💎 致敬 Billie Eilish〈BIRDS OF A FEATHER〉獻給每一位不離不棄的股市戰友！`
      ],
      ytDesc: `🪶「Birds of a feather, 鑽石手我們一起死抱到底——I'll hold you 'til the day that I die！」
致敬 Billie Eilish 與 FINNEAS 聯手打造的全球現象級神曲〈BIRDS OF A FEATHER〉，這首《死抱到進墳墓 (Diamond Hands Forever)》以 ${bpm} BPM 溫暖陽光的 80s 復古 Indie Synth-Pop、清脆吉他撥弦與 Billie 式貼耳氣音高音爆發，唱出長線存股人面對盤中洗盤依然不離不棄的「偏執浪漫」！
獻給所有在熊市寒冬裡沒被洗出場、依然緊握核心護城河標的 ${stockList} 並肩飛越雲海的股市戰友！

🎧 曲風與編曲亮點：
• ${bpm} BPM 80s 復古夢幻 Indie Synth-Pop / New Wave（陽光溫暖卻帶催淚後勁）
• 洗腦靈魂副歌：「${hookLineZh}」
• Bridge 招牌氣音飆高音爆發 × 溫暖走心男聲說唱，用時間與複利鎖定 ${stockList} 的長線奇蹟！

💬 你帳戶裡有沒有一支「死抱到進墳墓都不賣」的傳家寶神股？在留言區寫下代號 🪶💎！

#台股 #美股 #BillieEilish #BirdsOfAFeather #鑽石手 #存股 #長期投資 #台積電 #輝達 #SunoAI #AI音樂 #復古流行`
    },
    en: {
      title: "死抱到進墳墓 (BIRDS OF A FEATHER - Diamond Hands Forever)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Diamond Hands Forever (BIRDS OF A FEATHER) | 80s Dreamy Indie Synth-Pop Stock Anthem (Billie Eilish Style, ${bpm} BPM)`,
        `"I'll Hold You 'Til The Day That I Die!" 🪶💎 Diamond Hands Forever | Bittersweet Compounding Pop & Rap`,
        `Birds of a Feather, Diamond Hands Together ✨ Nostalgic 80s Synth-Pop Anthem for Long-Term Investors (${bpm} BPM)`
      ],
      ytDesc: `🪶 "Birds of a feather, diamond hands we gotta stick together — I'll hold you 'til the day that I die!"
Inspired by Billie Eilish & FINNEAS's sunlit 80s-inflected Indie Synth-Pop smash "BIRDS OF A FEATHER", this ${bpm} BPM track blends jangly nostalgic guitars, warm analog synth plucks, and soaring emotional vocals with a heartfelt melodic rap verse — celebrating the bittersweet beauty of compounding and holding core leaders like ${stockListEn} through every storm!

🎧 Track Highlights:
• ${bpm} BPM Sunlit 1980s Indie Synth-Pop / New Wave with intimate layered vocals & cathartic high-note bridge
• Addictive Devotion Hook: "${hookLineEn}"
• Dedicated to every long-term investor who stayed steady with ${stockListEn} when the headlines screamed panic!

💬 Which forever-hold stock are you keeping 'til the grave? Drop the ticker below 🪶💎!

#WallStreetPop #BillieEilish #BirdsOfAFeather #DiamondHands #LongTermInvesting #Compounding #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildTaylorOpheliaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "這段時間我獨自困在山頂高塔，你卻在默默磨練主升段的力量！深夜那根長紅把我拉出套牢深淵，救我逃離歐菲莉亞斷頭的宿命！(The fate of Ophelia!)";
  const hookLineEn =
    currentState.customHook ||
    "All that time I sat alone in my bagholder tower, while real conviction kept honing its power! Late one night that breakout pulled me out of the red, saved my portfolio from the fate of Ophelia!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Dramatic Snare Drum Roll & Moody Minor-Key Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Taylor Swift Theatrical Showgirl Style]
(Drum roll hits — sparkling bassline fades in)
我聽見市場拿著擴音器在盤前大喊，想把我單獨逼進恐慌的角落

[Verse 1: Buoyant Funk-Synth Groove, Driving Bassline & Crisp Acoustic Strums]
[Female Vocalist - Vivid, cinematic storytelling delivery]
我聽見空頭拿著大聲公在喊崩盤，恨不得看我孤立無援全砍在地板
江湖傳說這市場天生愛點火，劃亮一根利空火柴就想看全場爆炸燃燒
以前我也曾對著滿江紅的幻想許願，卻被假突破反覆洗盤洗到懷疑人生

[Pre-Chorus: Rising Synth Arpeggios & Snappy Call-and-Response Harmonies]
[Female Vocalist]
如果紀律跟趨勢從來沒來救我，我早就溺死在融資追繳的憂鬱長河
我曾發誓只效忠於我自己——me (Me)、myself (Myself)、and I (I)
就在這波真正的長紅點亮我整片夜空之前！

[Chorus: Euphoric Glittering Synth-Pop Dance Drop, Heavy Bass & Stadium Singalong!]
[Female Vocalist]
${hookLineZh}
現在我全看清楚了 (See it all!)，不再對著震盪發抖！
Keep it one hundred on the land (Land), the sea (The sea), the sky!
對自己的交易紀律、核心部位、與趨勢節奏宣誓忠誠 (Your plan, your stops, your vibes!)
管他過去套在多深多冷的熊市谷底 (Been)，從今以後主場屬於我 (You're mine!)
這將是你夢寐以求的不眠翻身之夜——改寫 The fate of Ophelia!

[Verse 2: Sparkling New Wave Beat + Crisp Melodic Male Rap Interplay]
[Female Vocalist]
曾經天真以為自己是華爾街貴族的長女，活在「只漲不跌」的童話幻境
直到發現沒有風控的信仰，不過是鋪滿毒蠍的冰冷床榻，毒液差點偷走我的理智
[Male Rapper - Sleek, confident rhythmic flow over funky synth bass]
聽清楚——莎士比亞寫的悲劇，我們偏要在Ｋ線圖上親手翻頁改寫！
別當那個抱著爛股沉入河底的歐菲莉亞，把槓桿鎖鍊斬斷、把籌碼重新集結
看準真正掌握算力與全球供應鏈王座的 ${stockList}
量價齊揚突破前高，這次不再是假戲真做的陷阱，而是主升段真正的加冕典禮！

[Pre-Chorus: Shimmering Synth Lift & Energetic Drum Build]
[Female Vocalist]
如果沒學會在風暴裡冷靜設好停損，我早就沉沒在無盡攤平的深淵裡頭
曾經緊抓著執念——me (Me)、myself (Myself)、and I (I)
直到我看見資金洪流點亮了整片多頭星空！

[Chorus: Full Max-Martin Style Dance-Pop Explosion & Layered Backing Choir!]
[Female Vocalist]
${hookLineZh}
現在我全看清楚了 (See it all!)，從高塔一步跨進主場舞台！
Keep it one hundred on the land (Land), the sea (The sea), the sky!
對自己的交易系統、風控團隊、與節奏頻率宣誓忠誠 (Your hands, your team, your vibes!)
管他以前跌過幾次停板 (Been)，現在籌碼在我手裡 (Now you're mine!)
這就是你夢寐以求的狂歡翻倍之夜——告別 The fate of Ophelia!

[Bridge: Theatrical Strip-Down to Piano & Claps, Building into Triumphant Crown Finale]
[Female Vocalist - Soaring, dramatic reclamation]
打破高塔的鐵窗，扯斷套牢的鎖鍊與藤蔓
我不再是等待奇蹟的悲劇配角，我要親手戴上屬於贏家的皇冠！
盯緊 ${stockList} 的長線護城河，陸海空全線百分之百火力到位——
(Snare roll builds — explosive brassy synth hit!)
Tonight, I rewrite the tragedy!

[Final Chorus: Grand Showgirl Stadium Finale, Sparkling Synths & Crowd Chants!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineZh}
Keep it one hundred on the land (Land), the sea (The sea), the sky!
Pledge allegiance to your plan, your team, your vibes!
管他過去被洗盤洗得多狼狽 (Been)，這一波主升段完全屬於我們 (Now you're mine!)
手握 ${stockList} 迎接最耀眼的不眠慶功夜——
不再有悲劇！No more fate of Ophelia!

[Outro: Fading Funk Bass, Minor Piano Echo & Glittering Synth Sparkle]
[Female Vocalist]
Saved my heart from the fate of Ophelia...
Keep it one hundred on the land, the sea, the sky...
(The showgirl owns the closing bell.)
[End]`;

  const lyricsEn = `[Intro: Dramatic Snare Drum Roll & Moody Minor-Key Piano Chords (${bpm} BPM)]
[Female Pop Vocalist - Taylor Swift Theatrical Showgirl Style]
(Drum roll hits — sparkling bassline fades in)
I heard the bears callin' on the megaphone, wanting to catch me panicking all alone

[Verse 1: Buoyant Funk-Synth Groove, Driving Bassline & Crisp Acoustic Strums]
[Female Vocalist - Vivid, cinematic storytelling delivery]
I heard the headlines callin' on the megaphone, swearing the rally was dead and gone
As legend has it, this market's quite the pyro—lights a rumor match just to watch the retail blow
I used to chase every glittering breakout mirage, trapped on a ledge watching red candles grow

[Pre-Chorus: Rising Synth Arpeggios & Snappy Call-and-Response Harmonies]
[Female Vocalist]
And if discipline had never come for me, I might've drowned in margin melancholy
I swore my loyalty to me (Me), myself (Myself), and I (I)
Right before that breakout lit my whole sky up!

[Chorus: Euphoric Glittering Synth-Pop Dance Drop, Heavy Bass & Stadium Singalong!]
[Female Vocalist]
${hookLineEn}
Now I can see it all (See it all!), crystal clear above the noise!
Keep it one hundred on the land (Land), the sea (The sea), the sky!
Pledge allegiance to your plan, your team, your vibes!
Don't care how deep the drawdown's been (Been) 'cause now (Now), this trend is mine!
It's 'bout to be the sleepless green-candle night you've been dreamin' of—
Escaping the fate of Ophelia!

[Verse 2: Sparkling New Wave Beat + Crisp Melodic Male Rap Interplay]
[Female Vocalist]
Like the eldest daughter of a Wall Street dream, I lived inside a bull-run fantasy
Till blind hope turned to a cold bed full of scorpions—the leverage venom nearly stole my sanity
[Male Rapper - Sleek, confident rhythmic flow over funky synth bass]
Listen close—Shakespeare wrote the tragedy, we're rewriting the chart on the live tape!
No sinking to the bottom holding dead weight—cutting the chains, making the clean escape
Locking real conviction into leaders with unstoppable moats like ${stockListEn}
Volume surging through resistance, no illusion—this is the comeback coronation!

[Pre-Chorus: Shimmering Synth Lift & Energetic Drum Build]
[Female Vocalist]
And if risk control had never come for me, I would've sunk beneath that bearish sea
I kept my guard up—me (Me), myself (Myself), and I (I)
Right before the institutional flow lit up my sky!

[Chorus: Full Max-Martin Style Dance-Pop Explosion & Layered Backing Choir!]
[Female Vocalist]
${hookLineEn}
Now I can see it all (See it all!), stepping out the tower to the spotlight floor!
Keep it one hundred on the land (Land), the sea (The sea), the sky!
Pledge allegiance to your hands, your team, your vibes!
Don't care where the hell the bears have been (Been) 'cause now (Now), this run is mine!
It's 'bout to be the sleepless victory night you've been dreamin' of—
No more fate of Ophelia!

[Bridge: Theatrical Strip-Down to Piano & Claps, Building into Triumphant Crown Finale]
[Female Vocalist - Soaring, dramatic reclamation]
Break down the tower walls, shake off the chains and tangled vines
I'm not a tragic footnote drifting downstream—I'm claiming the crown that's mine!
Riding real earnings and unstoppable moats with ${stockListEn}, locked in at a hundred percent—
(Snare roll builds — explosive brassy synth hit!)
Tonight, I rewrite the tragedy!

[Final Chorus: Grand Showgirl Stadium Finale, Sparkling Synths & Crowd Chants!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineEn}
Keep it one hundred on the land (Land), the sea (The sea), the sky!
Pledge allegiance to your plan, your team, your vibes!
Don't care how rough the whipsaw's been (Been) 'cause now (Now), this bull run's mine!
Holding ${stockListEn} into the brightest closing bell we've been dreamin' of—
Saved my heart from the fate of Ophelia!

[Outro: Fading Funk Bass, Minor Piano Echo & Glittering Synth Sparkle]
[Female Vocalist]
Saved my heart from the fate of Ophelia...
Keep it one hundred on the land, the sea, the sky...
(The showgirl owns the closing bell.)
[End]`;

  return {
    zh: {
      title: "逃離歐菲莉亞宿命 (The Fate of Ophelia - Bull Rescue)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI華麗舞曲】《逃離歐菲莉亞宿命》｜致敬 Taylor Swift〈The Fate of Ophelia〉！拒絕山頂套牢溺水×台美股逆轉勝神曲 (${bpm} BPM)`,
        `《逃離歐菲莉亞宿命》Bull Rescue｜「Keep it 100 on the land, the sea, the sky!」泰勒絲風 Synth-Pop 股市翻身讚歌`,
        `從山頂高塔到主升段加冕！👑🌊 致敬 Taylor Swift〈The Fate of Ophelia〉台美股最閃耀逆轉神曲！`
      ],
      ytDesc: `👑「這段時間我獨自困在山頂高塔，你卻在默默磨練主升段的力量——深夜那根長紅救我逃離歐菲莉亞斷頭的宿命！」
致敬 Taylor Swift 攜手 Max Martin & Shellback 打造的華麗舞曲神曲〈The Fate of Ophelia〉，這首《逃離歐菲莉亞宿命 (Bull Rescue)》以標誌性小調鋼琴與鼓捲開場，瞬間展開 ${bpm} BPM Funk / New Wave 閃耀重貝斯 Synth-Pop 律動！
把莎士比亞歐菲莉亞溺水的悲劇宿命，翻轉成散戶告別「滿床毒蠍的盲目槓桿與山頂套牢」，鎖定真正擁有護城河的 ${stockList} 帥氣逆轉勝的 Showgirl 級大合唱！

🎧 曲風與編曲亮點：
• ${bpm} BPM 華麗 Synth-Pop / Dance-Pop × Funk 重貝斯與閃耀合成器律動
• 洗腦救贖副歌：「${hookLineZh}」
• 經典互動和聲「Keep it 100 on the land, the sea, the sky」× 犀利男聲說唱，帶你手握 ${stockList} 改寫悲劇劇本！

💬 你曾經靠哪一波操作把自己從「套牢高塔」救出來？在留言區刷一排「Keep it 100 👑🌊」！

#台股 #美股 #TaylorSwift #TheFateOfOphelia #SynthPop #泰勒絲 #台積電 #輝達 #逆轉勝 #SunoAI #AI音樂 #股市翻身`
    },
    en: {
      title: "逃離歐菲莉亞宿命 (The Fate of Ophelia - Bull Rescue)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Escaping The Fate of Ophelia (Bull Rescue) | Glittering Synth-Pop Stock Market Anthem (Taylor Swift Style, ${bpm} BPM)`,
        `"Keep It 100 on the Land, the Sea, the Sky!" 👑🌊 Bull Rescue | Theatrical Dance-Pop & Comeback Rap`,
        `Saved My Portfolio From The Fate of Ophelia! ✨ From Bagholder Tower to Breakout Coronation (${bpm} BPM)`
      ],
      ytDesc: `👑 "All that time I sat alone in my bagholder tower, while real conviction kept honing its power — late one night that breakout saved my portfolio from the fate of Ophelia!"
Inspired by Taylor Swift's glittering Max Martin & Shellback Dance-Pop anthem "The Fate of Ophelia", this ${bpm} BPM track opens with dramatic drum rolls and minor-key piano before erupting into a buoyant Funk-Synth groove — turning Shakespearean tragedy into a triumphant Wall Street comeback powered by discipline and core leaders like ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Theatrical Synth-Pop / Dance-Pop with heavy Funk-New Wave bassline & stadium singalong chorus
• Euphoric Comeback Hook: "${hookLineEn}"
• Interactive Chant: "Keep it one hundred on the land, the sea, the sky — pledge allegiance to your plan, your team, your vibes!"

💬 What trade pulled your portfolio out of the tower? Drop it below with 👑🌊!

#WallStreetPop #TaylorSwift #TheFateOfOphelia #SynthPop #DancePop #StockMarketComeback #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildArianaHateThatIMadeYouLoveMePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Yeah, I, I, I，怪我讓你愛上我的 K 線紅！抱歉剛好長成你最暈的夢！Yeah, I, I，怪我讓你為我滿倉衝——可我甚至都沒怎麼動！";
  const hookLineEn =
    currentState.customHook ||
    "Yeah, I, I, I, hate that I made you love my rally high! Sorry if my breakout made me your type! Yeah, I, I, hate that I made you go all-in on me—'cause I barely even tried!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、聯發科";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, MediaTek";

  const lyricsZh = `[Intro: Shimmering Dark Synth Pads & Velvet Breathy Vocal Harmonies (${bpm} BPM)]
[Female Soprano - Ariana Grande Style, silky breathy ad-libs]
(Mmm, yeah, I, I, I...)
(Look at that green candle glow...)
你盯著螢幕心跳加速，以為這場漲停是為你寫的序幕
Turned your tears into diamonds, got good at goodbyes...

[Verse 1: Sultry Downtempo Synth-Pop R&B Groove & Crisp Trap Hi-Hats]
[Female Vocalist - Detached, hypnotic, velvety tone]
我也說不上來為什麼，你總對我移不開視線
開盤跳空像火在跳舞，紅Ｋ亮得照穿整片天
我把追高者的眼淚煉成高檔出貨的鑽石，早就練就最優雅的告別
你以為這叫真愛，其實只是籌碼在月色裡換了幾條線

[Pre-Chorus: Rising Moody Synth Pulse & Layered Whisper Harmonies]
[Female Vocalist]
你該知道我終究會從你手裡優雅抽身 (抽身)
像從冰冷籌碼堆裡盛開的花，趁你還在猜測我是真是假
我一眼就能看穿你的貪婪，像月蝕前的陰影悄悄爬上天花板
And it's all bad news... (All bad news...)

[Chorus: Glossy Dark Synth-Pop Drop, Deep Pulsing Sub-Bass & Stacked Ariana Harmonies!]
[Female Vocalist]
${hookLineZh}
Sorry if I made me your type，漲停鎖死只是我隨手留下的迷幻
Yeah, I, I, I，怪我讓你愛上我 (You love me, baby)
明明連主力都還沒真正用力拉抬——'Cause I barely tried!
Yeah, I, I, I... (Ooh, ooh, yeah)

[Verse 2: Sleek Midnight Male R&B-Trap Rap Interplay Over Pulsing Bass]
[Male Rapper - Cool, razor-sharp nocturnal flow]
醒醒吧兄弟，現在盤面到底發生了什麼事？
你研究我的線型像膜拜皇冠，融資加碼借滿了所有籌碼跟意志
昨天陽光照得你暖烘烘，今天一根長黑冷風吹得你全身僵硬
就像一隻蜜蜂死死黏在甜蜜的漲停板蜂蜜裡，連停損鍵都按不下去！
[Female Vocalist - Soft ghostly echo]
(Warm, kissed by the sun, then cold like the wind...)
(A bee stuck in honey, never letting go...)

[Pre-Chorus: Hypnotic Synth Build & Ethereal Backing Vocals]
[Female Vocalist]
你還覺得自己挺深情，死抱著我停在半山腰不肯走 (不肯走)
但我早就看透這場戲，別想用幻想遮住頭頂的月亮 (Don't eclipse the moon)
因為利多出盡的時候，全市場響起的——'Cause it's all bad news!

[Chorus: Velvet Trap-Pop Groove, Lush High Harmonies & Crisp Rimshots!]
[Female Vocalist]
${hookLineZh}
Sorry if I made me your type，開高走低只是我最溫柔的淘汰
Yeah, I, I, I，怪我讓你愛上我 (Hate that I made you)
還沒出全力就讓你繳出全部籌碼——'Cause I barely tried!
Yeah, I, I, I...

[Bridge: Beat Strips Down to Cinematic Dark Synths & Soaring Whistle-Register Echoes]
[Female Vocalist - Cool, piercing, unapologetic delivery]
我承接過你每一次不安的投射、每一次盲目的信仰
告訴我，為什麼永遠都是這樣？
賺的時候喊我女神，跌停的時候卻恨不得把市場全罵光？
難道真是我的錯，你們自願把身家與槓桿雙手奉上？
(Beat cuts dead — icy whispered line)
I don't really think so.
[Male Rapper - Calm, grounded conviction]
所以別再對妖股暈船，把視線拉回真正有護城河的 ${stockList}
守好紀律與風控，才不用在月蝕降臨時替別人的狂歡買單！

[Final Chorus: Explosive Dark Synth-Pop Finale, Layered Soprano Runs & Deep 808 Pulse!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineZh}
(Yeah, I, I, hate that I made you love me, baby!)
Sorry if I made me your type，看懂趨勢的人早就繫好安全帶！
Yeah, I, I，怪我讓你愛上我，守住 ${stockList} 才配得上真正的精彩！
'Cause I barely tried...
Yeah, I, I, I... (Ooh, yeah, hate that I made you love me...)

[Outro: Fading Midnight Synth Arpeggios & Ethereal Breathy Harmonies]
[Female Vocalist]
Yeah, I hate that I made you love me
Sorry if I made me your type...
(Keep your stops tight, baby...)
'Cause I barely tried... Yeah, I, I, I...
[End]`;

  const lyricsEn = `[Intro: Shimmering Dark Synth Pads & Velvet Breathy Vocal Harmonies (${bpm} BPM)]
[Female Soprano - Ariana Grande Style, silky breathy ad-libs]
(Mmm, yeah, I, I, I...)
(Watch that midnight ticker glow...)
Turned retail tears into diamonds, got so good at goodbyes...

[Verse 1: Sultry Downtempo Synth-Pop R&B Groove & Crisp Trap Hi-Hats]
[Female Vocalist - Detached, hypnotic, velvety tone]
I can't tell you why, but something on your screen
Is dancing with fire, green candles lit like the sky
Turned panic tears into diamonds, got good at taking profits and saying goodbye
You called it conviction, I called it liquidity passing by

[Pre-Chorus: Rising Moody Synth Pulse & Layered Whisper Harmonies]
[Female Vocalist]
Just know that I will find my way from you (My way from you)
Like flowers from a tomb while you're still guessing if the breakout's true
And I can see right through your leverage, like shadows on the moon
And it's all bad news... (All bad news...)

[Chorus: Glossy Dark Synth-Pop Drop, Deep Pulsing Sub-Bass & Stacked Ariana Harmonies!]
[Female Vocalist]
${hookLineEn}
Sorry if my breakout made me your type, locking limit-up without even breaking a sweat
Yeah, I, I, I, hate that I made you love me (You love me, baby)
Leveraged to the ceiling on a headline bet—'cause I barely even tried!
Yeah, I, I, I... (Ooh, ooh, yeah)

[Verse 2: Sleek Midnight Male R&B-Trap Rap Interplay Over Pulsing Bass]
[Male Rapper - Cool, razor-sharp nocturnal flow]
What's happening now? Check the tape before the bell rings out
You studied my chart like a golden crown, borrowed margin till your account went down
Warm, kissed by the bull-run sun, then cold like a gap-down wind
A bee stuck in honey on a parabolic spike, praying for a bounce that's never coming in!
[Female Vocalist - Soft ghostly echo]
(Warm, kissed by the sun, then cold like the wind...)
(A bee stuck in honey, never letting go...)

[Pre-Chorus: Hypnotic Synth Build & Ethereal Backing Vocals]
[Female Vocalist]
Know that I will find my way from you (My way from you)
I guess it's kinda cute how you're still holding bags right where you are
But I can see right through (Right through)
Just don't eclipse the moon
'Cause it's all bad news!

[Chorus: Velvet Trap-Pop Groove, Lush High Harmonies & Crisp Rimshots!]
[Female Vocalist]
${hookLineEn}
Sorry if I made me your type, a siren on the tape dressed in velvet green
Yeah, I, I, hate that I made you love me (Hate that I made you)
Gave away your stop-loss chasing a dream—'cause I barely tried!
Yeah, I, I, I...

[Bridge: Beat Strips Down to Cinematic Dark Synths & Soaring Whistle-Register Echoes]
[Female Vocalist - Cool, piercing, unapologetic delivery]
I've held your projections when your portfolio felt so insecure
Tell me, why is it always this way?
Cheer when I'm vertical, blame the whole market the moment I fade?
Is it really my fault you all gave me your margin of your own accord?
(Beat cuts dead — icy whispered line)
I don't really think so.
[Male Rapper - Calm, grounded conviction]
So snap out the spell, stop chasing sirens and lock back into real moats like ${stockListEn}
Respect the risk, protect the principal—don't pay the tab when the eclipse rolls in!

[Final Chorus: Explosive Dark Synth-Pop Finale, Layered Soprano Runs & Deep 808 Pulse!]
[Female Vocalist + Male Rapper Ad-Libs]
${hookLineEn}
(Yeah, I, I, hate that I made you love me, baby!)
Sorry if I made me your type—real traders keep their discipline tight!
Yeah, I, I, hate that I made you love me, riding ${stockListEn} with a plan in sight!
'Cause I barely tried...
Yeah, I, I, I... (Ooh, yeah, hate that I made you love me...)

[Outro: Fading Midnight Synth Arpeggios & Ethereal Breathy Harmonies]
[Female Vocalist]
Yeah, I hate that I made you love me
Sorry if I made me your type...
(Keep your stops tight, baby...)
'Cause I barely tried... Yeah, I, I, I...
[End]`;

  return {
    zh: {
      title: "怪我讓你愛上我 (Hate That I Made You Love Me - Market Siren)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI暗黑R&B說唱】《怪我讓你愛上我》｜致敬 Ariana Grande〈hate that i made you love me〉！飆股女王冷豔獨白×散戶暈船神曲 (${bpm} BPM)`,
        `《怪我讓你愛上我的K線紅》Market Siren｜「'Cause I barely tried！」絲絨暗黑 Synth-Pop × 台美股追高暈船告誡`,
        `難道真是我的錯，你們自己把融資交給我？「I don't really think so.」🌙💎 Ariana Grande 風台美股暗黑神曲！`
      ],
      ytDesc: `🌙「Yeah, I, I, I，怪我讓你愛上我的 K 線紅——抱歉剛好長成你最暈的夢，可我甚至都沒怎麼動！」
致敬 Ariana Grande 絲絨暗黑 Synth-Pop R&B 神曲〈hate that i made you love me〉，這首《怪我讓你愛上我 (Market Siren)》以 ${bpm} BPM 迷幻暗黑合成器、空靈氣音女聲和聲與清脆現代 Trap 鼓點，化身「當紅飆股女王」冷豔直視所有追高暈船、滿倉歐印、像蜜蜂黏在漲停板蜂蜜裡的散戶！
更在 Bridge 霸氣還原靈魂拷問：「難道真是我的錯，你們自願把身家與槓桿雙手奉上？I don't really think so.」提醒所有交易者別被妖股迷惑，把籌碼回歸真正有護城河的 ${stockList}！

🎧 曲風與編曲亮點：
• ${bpm} BPM 絲絨暗黑 Alt-Pop / Synth-Pop R&B × 現代清脆 Trap 律動
• 洗腦致命副歌：「${hookLineZh}」
• 冷豔女高音和聲 × 清醒深夜男聲 R&B-Trap 說唱交錯對比，鎖定 ${stockList} 穩守風控紀律！

💬 你曾經對哪一支妖股「暈船滿倉」最後才清醒？在留言區分享你的故事 🌙💎！

#台股 #美股 #ArianaGrande #HateThatIMadeYouLoveMe #SynthPop #暗黑RnB #飆股 #追高 #台積電 #輝達 #SunoAI #AI音樂 #股市情歌`
    },
    en: {
      title: "怪我讓你愛上我 (Hate That I Made You Love Me - Market Siren)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Market Siren (Hate That I Made You Love Me) | Dark Synth-Pop R&B Stock Market Anthem (Ariana Grande Style, ${bpm} BPM)`,
        `"Sorry If My Breakout Made Me Your Type" 🌙💎 Market Siren | Velvet Alt-Pop & Midnight Trap-Rap`,
        `"Is It Really My Fault You Gave Me Your Margin? I Don't Really Think So." 💋 Dark Wall Street R&B Anthem`
      ],
      ytDesc: `🌙 "Yeah, I, I, I, hate that I made you love my rally high — sorry if my breakout made me your type, 'cause I barely even tried!"
Inspired by Ariana Grande's velvety dark Synth-Pop R&B track "hate that i made you love me", this ${bpm} BPM midnight groove turns the chart's hottest parabolic stock into a detached siren singing to FOMO chasers stuck like a bee in honey — before a razor-sharp male R&B-Trap verse snaps you back to real moats like ${stockListEn} and strict risk discipline!

🎧 Track Highlights:
• ${bpm} BPM Dark Alt-Pop / Glossy Synth-Pop R&B with crisp modern Trap drums & lush soprano harmonies
• Addictive Detached Hook: "${hookLineEn}"
• Cold Bridge Drop: "Is it really my fault you all gave me your margin of your own accord? I don't really think so."

💬 Which parabolic ticker made you fall in love at the top? Drop it in the comments 🌙💎!

#WallStreetRnB #DarkSynthPop #ArianaGrande #HateThatIMadeYouLoveMe #StockMarketMusic #FOMO #RiskManagement #NVDA #TSMC #SunoAI #AIMusic`
    }
  };
}

function buildWizHRap101Package(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Woo！沒難度！簡單函數，買在高點的愛因斯坦！送分題記結論就行了——抄明牌比呼吸還簡單！";
  const hookLineEn =
    currentState.customHook ||
    "Woo! Too easy! Simple math, I'm the Einstein of buying the top! Copy-paste every ticker alert—losing cash like it never stops!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Deadpan Humorous Spoken-Word Tutorial Over Bouncy Dark Synth Plucks (${bpm} BPM)]
[Male Rapper - Wiz_H Style, cheeky deadpan lecture tone]
OK，今天給大家帶來一個這個……「股市入門教學 2.0」
不管你是剛開戶的小白，還是天天在公園排隊的老韭菜
只要照著老師今天教的這套反指標公式操作
你會發現，在台股跟美股虧錢——會變得像呼吸一樣簡單！
準備好筆記了嗎？Drop the 808! Let's go!

[Verse 1: Bouncy Satirical Trap Flow, Snappy Hi-Hats & Punchy 808 Bounce]
[Rapper] （反諷教學毒舌快嘴 × 洗腦律動 Flow）
第一課送分題，不用看財報記結論就行了，直接抄別人的明牌
股版、投顧、財經網紅誰昨天漲停就追誰的，買進前記得先喊聲「起飛囉」才算專業對白
什麼基本面、毛利率、本益比？太複雜了咱們直接略過不看
新聞利多一出來立刻市價歐印滿倉幹進去，順便把融資跟質押全部開到最滿！
還要記得學幾句聽起來很高級的華爾街英文裝一下專業——
"I'm 買保險！I'm 價值投資！" (Yeah!)
"Buy high, sell low! At the park bench eating my tea-egg!" (Skrrt!)
賺三趴就手抖全砍掉生怕賣飛，套三十趴突然領悟人生改口說「我買的是未來」
對帳單只截賺錢那兩百塊發限動炫耀，虧掉半年薪水的那幾支就當作從來沒存在！

[Chorus: High-Energy Live-Stage Chant Hook, Booming 808 Sub-Bass & Crowd Bounce!]
${hookLineZh}
Woo！沒難度！今天開高我追進、明天跌停我蓋牌！
只要不打開看盤軟體就等於沒賠錢，這套心法全市場誰敢說不帥？
Woo！沒難度！簡單函數，當沖界的愛因斯坦！
別人恐懼我貪婪，別人小賠我直接預約公園第一排！

[Verse 2: Razor-Sharp Sarcastic Flow Exposing Fake Gurus & Paper-Hands Hypocrisy]
[Rapper] （機關槍精準咬字 × 犀利揭穿股市亂象）
第二課教你認識市場裡的假股神，免費飆股群組裡九十九個暗樁在喊「謝謝老師帶飛」
五支股票蓋牌四支、只挑剛好鎖漲停那一支出來吹，虧錢的時候全群禁言直接已讀不回
昨天還私訊問我哪支能翻倍，今天賺了點零頭就跑去開課收學費
欠了市場幾次停損都不肯學乖，連最基本的風控都不懂，拿什麼在股海裡談發財？
看清楚了——那些整天喊著「穩賺不賠送分題」的，往往都在等著你幫他接最後一棒
追高殺低兩面被主力巴到頭暈目眩，還以為自己只是運氣稍微差了一點點剛好撞牆！

[Bridge: Beat Strips Down to Dark Bass & Sharp Rimshot — Attitude Shifts from Satire to Real Mastery!]
[Rapper, calm, lethal, razor-focused delivery]
好了，玩笑開到這邊，現在講點真正能救你命的乾貨
交易不是比誰手速快、也不是在賭場裡閉著眼睛猜大小
我寫的交易計畫跟畫的結構線，每一筆進退都像一首嚴謹的詩
足夠鋒利所以需要紀律當作刀鞘，盯緊真正有護城河的 ${stockList} 才是王道
別賺了兩根漲停就飄到外太空忘記自己是誰
上坡路就低著頭默默複盤——Little kid, be humble!

[Chorus: Explosive Final Stage Finale, Full 808 Drop & Ad-Lib Callouts!]
${hookLineZh}
Woo！沒難度！看穿假神話的套路，把紀律刻進骨子裡才叫真痛快！
不抄別人的明牌，只信自己的Ｋ線量價與風控底牌！
Woo！沒難度！簡單函數，手握 ${stockList} 穩穩走上主升段！
上坡路就低著頭，等收盤交出最硬的對帳單！

[Outro: Playful Spoken Wrap-Up Over Fading 808 & Synth Pluck]
[Rapper]
OK，今天的《股市入門教學 2.0》就上到這裡
聽懂反諷的記得設好停損、管好部位；沒聽懂的……記得去大安森林公園幫我佔個位子
Class dismissed! Be humble! Peace!
[End]`;

  const lyricsEn = `[Intro: Deadpan Humorous Spoken-Word Tutorial Over Bouncy Dark Synth Plucks (${bpm} BPM)]
[Male Rapper - Cheeky deadpan professor tone]
OK, welcome back everyone to "Retail Trader 101, Version 2.0"
Whether you just opened your brokerage app or you've been camping on a park bench since last quarter
Just follow this foolproof inverse-indicator formula step by step
And I promise—losing money on Wall Street will feel as effortless as breathing!
Got your notebooks ready? Drop the 808! Let's go!

[Verse 1: Bouncy Satirical Trap Flow, Snappy Hi-Hats & Punchy 808 Bounce]
Lesson one, free points—skip the earnings report, just copy everybody's ticker hype
Whoever printed a green candle on social media yesterday, smash market-buy at the open with your eyes shut tight
Fundamentals, margins, valuation? Way too boring, throw that textbook out the door
Wait till the headline hits peak euphoria, then max out your margin and double down for more!
Make sure you sprinkle in some fancy Wall Street buzzwords so you sound legit—
"I'm a value investor! I'm hedging the dip!" (Yeah!)
"Buy high, sell low! At the bus stop eating cold noodles on the go!" (Skrrt!)
Take three-percent profits with shaking hands, then hold a forty-percent drawdown calling it "long-term conviction"
Screenshot the one tiny green trade for your story, while hiding the blown-up account like it's pure fiction!

[Chorus: High-Energy Live-Stage Chant Hook, Booming 808 Sub-Bass & Crowd Bounce!]
${hookLineEn}
Woo! Too easy! Chase the gap-up at nine-thirty, delete the app by noon!
If I never check my balance then the loss ain't real—every retail legend knows this tune!
Woo! Too easy! Simple math, I'm the Einstein of the trading floor!
Be greedy when they're fearful, then get margin-called straight out the door!

[Verse 2: Razor-Sharp Sarcastic Flow Exposing Fake Gurus & Paper-Hands Hypocrisy]
Lesson two—spot the fake trading gurus running "free" alert groups with ninety-nine bots cheering "thanks coach!"
Hide four red alerts behind the curtain, parade the one lucky limit-up ticker like a golden brooch
Yesterday begging for tips in the DMs, today selling a five-thousand-dollar course on how to get rich quick
Won't respect a stop-loss, won't own a mistake—if you can't manage risk, how you gonna survive this market's kick?
Wake up—every "guaranteed free money" signal is just someone looking for exit liquidity to dump on your lap
Getting whipsawed both ways at the top and bottom, still blaming bad luck while walking straight into the trap!

[Bridge: Beat Strips Down to Dark Bass & Sharp Rimshot — Attitude Shifts from Satire to Real Mastery!]
[Rapper, calm, lethal, razor-focused delivery]
Alright, jokes aside—now let's talk about what actually keeps you alive in this game
Trading isn't a button-mashing contest or flipping coins in the dark
Every level I map and every position I size reads like a disciplined poem on the chart
A blade this sharp needs risk management as its sheath—locking real conviction onto ${stockListEn}
Don't catch two green days and start acting like you invented the bull market
Keep your head down on the uphill climb—Little kid, be humble!

[Chorus: Explosive Final Stage Finale, Full 808 Drop & Ad-Lib Callouts!]
${hookLineEn}
Woo! Too easy! Seeing right through the fake guru circus—discipline is the real flex tonight!
No blind copy-pasting signals, just clean price action and risk control locked tight!
Woo! Too easy! Simple math, riding ${stockListEn} with a real plan in sight!
Keep your head down on the climb, let the audited PnL speak when the bell rings bright!

[Outro: Playful Spoken Wrap-Up Over Fading 808 & Synth Pluck]
[Rapper]
Alright, that's a wrap for "Retail Trader 101 Version 2.0"
If you caught the sarcasm, respect your stops and size smart; if you didn't... save me a bench at the park
Class dismissed! Be humble! Peace!
[End]`;

  return {
    zh: {
      title: "韭菜入門教學2.0 (Retail Trader 101 v2.0)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI反諷饒舌】《韭菜入門教學2.0》｜致敬 Wiz_H 張子豪〈說唱入門教學2.0〉！毒舌拆穿假股神×追高抄明牌神曲 (${bpm} BPM)`,
        `《韭菜入門教學2.0》Retail Trader 101｜「Woo 沒難度！簡單函數，買在高點的愛因斯坦！」台美股必聽反諷 Trap`,
        `OK今天帶來股市入門教學2.0！只要照著做虧錢像呼吸一樣簡單😂 後半段反轉超炸裂！🎓🔥`
      ],
      ytDesc: `🎓「OK，今天給大家帶來一個這個股市入門教學 2.0——只要照著這套反指標公式做，虧錢會變得像呼吸一樣簡單！」
致敬 Wiz_H 張子豪在《中國說唱巔峰對決》炸翻全場的經典反諷神曲〈說唱入門教學 2.0〉，這首《韭菜入門教學 2.0》以 ${bpm} BPM 現代重低音 808 炸場 Trap 節奏，用一本正經的「反向教學」把股版抄明牌、詐騙飆股群組、蓋牌投顧老師、追高殺低與套牢變價值投資一次吐槽個夠！
更在 Bridge 帥氣反轉氣場：「足夠鋒利所以需要紀律當刀鞘，上坡路就低著頭——Little kid, be humble！」獻給每一位從繳學費一路進化成紀律贏家的實戰操盤手！

🎧 曲風與編曲亮點：
• ${bpm} BPM 現代毒舌反諷 Trap（一本正經教學口白開場 + 炸裂 808 Bounce + 現場互動感拉滿）
• 洗腦反諷副歌：「${hookLineZh}」
• 後半段帥氣反轉：鎖定真正有護城河的 ${stockList}，用風控紀律交出最硬的對帳單！

💬 你中了「韭菜入門教學」裡面的哪幾條？在留言區自首刷一排「Little kid be humble 🎓🔥」！

#台股 #美股 #說唱入門教學 #WizH #張子豪 #韭菜入門教學 #假股神 #當沖 #台積電 #輝達 #SunoAI #AI音樂 #中文饒舌 #股市迷因`
    },
    en: {
      title: "韭菜入門教學2.0 (Retail Trader 101 v2.0)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Retail Trader 101 v2.0 | Satirical Trap Hip-Hop Stock Market Anthem (Wiz_H "Rap 101" Style, ${bpm} BPM)`,
        `"Too Easy! Simple Math, Einstein of Buying the Top!" 🎓 Retail Trader 101 v2.0 | Wall Street Satire Rap`,
        `Losing Money Like Breathing 😂 "Retail Trader 101 v2.0" — Exposing Fake Stock Gurus & FOMO Chasers 🔥`
      ],
      ytDesc: `🎓 "OK, welcome to Retail Trader 101 v2.0 — follow this inverse-indicator formula and losing money on Wall Street will feel as effortless as breathing!"
Inspired by Wiz_H Zhang Zihao's viral satirical Trap anthem "Rap Introduction 2.0", this ${bpm} BPM hard-hitting 808 banger roasts fake stock gurus, blind ticker copying, FOMO top-buying, and accidental "value investing" — before flipping the switch in the bridge to real trading discipline and staying humble on the climb with ${stockListEn}!

🎧 Track Highlights:
• ${bpm} BPM Hard-Hitting Satirical Trap (Deadpan spoken tutorial intro + heavy 808 bounce + razor-sharp double-time switch)
• Catchy Parody Hook: "${hookLineEn}"
• Real Talk Bridge: "A blade this sharp needs risk management as its sheath — Little kid, be humble!"

💬 Which rule from Retail Trader 101 have you been guilty of? Drop it in the comments!

#WallStreetRap #StockMarketSatire #TrapHipHop #WizH #TradingHumor #RiskManagement #NVDA #TSMC #SunoAI #AIMusic #BeHumble`
    }
  };
}

function buildAvrilHappyEndingPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "So much for my happy ending! 說好的財富自由大結局呢，結果變成利多出盡套山頂！";
  const hookLineEn =
    currentState.customHook ||
    "So much for my happy ending! You were all the gains I thought I knew, till the sell-the-news dump broke right through!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Haunting "Oh-oh, oh-oh!" Female Vocal Hook Over Crunchy Palm-Muted Distorted Electric Guitar Chugs (112 BPM)]
[Edgy Rebellious Female Rock Vocal - Avril Style]
Oh-oh, oh-oh!
Oh-oh, oh-oh!
當初喊著必噴翻倍的劇本，怎麼開盤直接演成災難片？

[Verse 1: Punchy Attitude-Filled Female Vocal, Driving Palm-Muted Rock Guitars & Crisp Snare]
Let's talk this over, 這已經不是第一次被法說會畫大餅騙進去
新聞頭條寫得天花亂墜，說今年營收翻倍、目標價上看無窮大
我信了那句「送分題不買可惜」，把年終跟積蓄全部歐印壓身家
結果財報一開完隔天開高走低，留我一個人在高檔墓碑線上吹冷風！

[Pre-Chorus: Escalating Distorted Power Chords & Tom-Drum Build]
All this time, 你說這支是穩賺不賠的寶藏
怎麼一買進就公告董監申報轉讓，把我的信任踩在腳底下——！

[Chorus: Explosive Post-Grunge Pop-Punk Guitar Wall & Fierce Cathartic Female Belt!]
You were everything, everything that I wanted
我們明明說好一起破頂翻倍 (We were meant to be!)
卻在最後一刻利多出盡把我丟在阿呆谷裡 (You took it all away!)
${hookLineZh}
Oh-oh, oh-oh!
說好的財富自由大結局呢——全都碎成一片青青草原！

[Verse 2: Razor-Sharp Sarcastic Male Rapper Trading Bars with Fierce Female Vocal Over Heavy Rock Groove!]
[Rapper] （犀利吐槽後油漬龐克說唱 × 機關槍連押 Flow）
Yo! 昨天新聞才剛吹爆訂單能見度看到西元三千年，今天開盤外資直接倒貨兩萬張不留情面
說好的穩健配息結果賺了股息賠了價差，除息後一路貼息貼到我開始懷疑人生
投顧老師還敢在節目上說拉回就是買點，我看是拉高出貨準備幫主力結帳還差不多
別再跟爛股票談戀愛幻想它會回心轉意，套牢了還騙自己叫做「長期價值投資」
果斷砍掉那些沒有基本面的題材陷阱，把資金全部集中回真正有護城河的 ${stockList}！
[Female Vocal] It's nice to know that you were there, 謝謝你用一根跌停板把我徹底打醒
Now I'm walking away from the hype—絕不再當任何人的接盤俠！

[Chorus: Explosive Post-Grunge Pop-Punk Guitar Wall & Full Stadium Sing-Along!]
You were everything, everything that I wanted
曾經以為滿倉歐印就能提前退休 (We were meant to be!)
結果差點被五檔假單跟融資維持率送進公園 (You took it all away!)
${hookLineZh}
Oh-oh, oh-oh!
告別毒藥飆股，我自己的大結局由我自己來寫！

[Bridge: Stripped-Back Grunge Guitar Riff & Defiant Dual-Vocal Build-Up!]
[Female Vocal, raw and defiant]
It's nice to know that you were there... 謝謝這場最貴的震撼教育
Thanks for acting like you cared—我再也不會聽信任何盤後馬後砲！
([Rapper] 認錯停損不可恥！把子彈留給 ${stockList} 的真突破，這次換我們笑到最後！)
[Female Vocal, Maximum Rock Scream Belt!]
NO MORE FAKE PROMISES—I'M TAKING BACK CONTROL!

[Chorus: Final Maximum Voltage Post-Grunge Pop-Punk Finale, Crashing Cymbals & Soaring Ad-libs!]
You were everything, everything that I wanted
如今我看穿了所有畫大餅的套路，只相信 K 線量價與紀律
${hookLineZh}
握緊 ${stockList}，親手改寫屬於我的真正 Happy Ending!
Oh-oh, oh-oh!

[Outro: Iconic Palm-Muted Guitar Chugs & Fading "Oh-oh" Hook]
[Female Vocal]
Oh-oh, oh-oh... So much for the fake tips.
真正的 Happy Ending，靠自己的紀律贏回來。收盤！
[End]`;

  const lyricsEn = `[Intro: Iconic Haunting "Oh-oh, oh-oh!" Female Vocal Hook Over Crunchy Palm-Muted Distorted Electric Guitar Chugs (112 BPM)]
[Edgy Rebellious Female Rock Vocal - Avril Style]
Oh-oh, oh-oh!
Oh-oh, oh-oh!
They promised a guaranteed breakout—and handed me a bag instead.

[Verse 1: Punchy Attitude-Filled Female Vocal, Driving Palm-Muted Rock Guitars & Crisp Snare]
Let's talk this over, it's not like we're gonna stay bagholding all year
Every headline screamed easy money, every analyst raised the target to the stratosphere
I bought the hype right at the open, went all-in dreaming of early retirement bliss
Then the earnings call turned into a funeral and left me hanging on a cliff like this!

[Pre-Chorus: Escalating Distorted Power Chords & Tom-Drum Build]
All this time, you were pretending to be a safe-haven gem
Till insiders filed to dump their shares right on top of retail again—!

[Chorus: Explosive Post-Grunge Pop-Punk Guitar Wall & Fierce Cathartic Female Belt!]
You were everything, everything that I wanted
We were meant to be a ten-bagger breakout dream
You were all the gains I thought I knew, and I thought we were bulletproof
${hookLineEn}
Oh-oh, oh-oh!
So much for my happy ending!

[Verse 2: Razor-Sharp Sarcastic Male Rapper Trading Bars with Fierce Female Vocal Over Heavy Rock Groove!]
[Rapper] (Biting Post-Grunge Rap-Rock Flow)
Yo! Yesterday the headlines hyped a backlog stretching to the year three thousand
Next morning institutions dumped twenty million shares while retail stood there frowning
Promised juicy dividends just to lose twenty percent on the share price drop
TV guru yelling buy the dip while smart money's cashing out right at the top
Never marry a broken chart pretending it's a long-term value play
Cut the dead weight fast and rotate straight into ${stockListEn} today!
[Female Vocal] It's nice to know that you were there, thanks for waking me up with a red-candle slap
Now I'm done being exit liquidity for any Wall Street trap!

[Chorus: Explosive Post-Grunge Pop-Punk Guitar Wall & Full Stadium Sing-Along!]
You were everything, everything that I wanted
Thought one YOLO trade would buy the Lambo keys
Instead a five-minute stop-hunt brought my margin to its knees
${hookLineEn}
Oh-oh, oh-oh!
Writing my own happy ending with discipline instead!

[Bridge: Stripped-Back Grunge Guitar Riff & Defiant Dual-Vocal Build-Up!]
[Female Vocal, raw and defiant]
It's nice to know that you were there... thanks for the most expensive lesson of my life
Thanks for acting like you cared—never falling for hype again!
([Rapper] Cut the losers ruthlessly, back ${stockListEn} with iron rules—this time we win!)
[Female Vocal, Maximum Rock Scream Belt!]
NO MORE FAKE HYPE—I'M TAKING BACK CONTROL!

[Chorus: Final Maximum Voltage Post-Grunge Pop-Punk Finale, Crashing Cymbals & Soaring Ad-libs!]
You were everything, everything that I wanted
Now I trust the tape, the volume, and my stop-loss over every rumor spun
${hookLineEn}
Holding ${stockListEn}—rewriting my real Happy Ending!
Oh-oh, oh-oh!

[Outro: Iconic Palm-Muted Guitar Chugs & Fading "Oh-oh" Hook]
[Female Vocal]
Oh-oh, oh-oh... So much for the hype.
Real Happy Ending earned by discipline. Market closed!
[End]`;

  return {
    zh: {
      title: "說好的財富自由大結局呢 (So Much For My Happy Ending)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI硬派龐克搖滾饒舌】《說好的財富自由大結局呢 My Happy Ending》｜致敬艾薇兒 Avril Lavigne 經典神曲！吐槽法說會變法會與利多出盡 (Official Audio)`,
        `《說好的財富自由大結局呢 (So Much For My Happy Ending)》｜「Oh-oh, oh-oh!」後油漬龐克悶音電吉他 × 犀利吐槽快嘴 Rap (${bpm} BPM)`,
        `說好的送分題怎麼變套牢題？聽完艾薇兒風《My Happy Ending》果斷砍爛股換回台積電與輝達 🎸🔥`
      ],
      ytDesc: `🎸「Oh-oh, oh-oh! So much for my happy ending! 說好的財富自由大結局呢，結果變成利多出盡套山頂！」
致敬搖滾小天后 Avril Lavigne（艾薇兒）《Under My Skin》時期最具爆發力的硬派後油漬流行龐克經典《My Happy Ending》（參考網址：s8QYxmpuyxg），這首《說好的財富自由大結局呢 (So Much For My Happy Ending)》以 ${bpm} BPM 標誌性的「Oh-oh, oh-oh!」洗腦開場與厚重悶音失真電吉他切分音炸裂登場！
用艾薇兒式酷帥不羈、直球對決的搖滾怒吼，搭配中段犀利辛辣的男聲快嘴 Rap，狠狠吐槽法說會變法會、董監申報轉讓、賺了股息賠了價差、跟爛股票談戀愛自我安慰的慘痛經歷——果斷揮別題材陷阱，把資金重新聚焦在 ${stockList}，靠自己的紀律親手改寫真正的 Happy Ending！

🎧 曲風與編曲亮點：
• ${bpm} BPM 後油漬龐克 (Post-Grunge Pop-Punk) 悶音電吉他 × 強勁現場搖滾鼓組
• 標誌性「Oh-oh, oh-oh! So much for my happy ending!」高張力副歌大合唱
• 酷帥女聲搖滾怒吼 × 中段犀利吐槽股市迷因快嘴 Rap

💬 你曾經買過最「So much for my happy ending」的送分題變套牢題是哪一支？留言區互相取暖 🎸🔥！

#台股 #美股 #AvrilLavigne #MyHappyEnding #艾薇兒 #流行龐克 #後油漬搖滾 #利多出盡 #法說會變法會 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "說好的財富自由大結局呢 (So Much For My Happy Ending)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `說好的財富自由大結局呢 (So Much For My Happy Ending) | Avril Lavigne Style Post-Grunge Pop-Punk × Stock Rap (${bpm} BPM)`,
        `"So Much For My Happy Ending!" 🎸🔥 Roasting Sell-The-News Traps & Fake Stock Tips (Official AI Audio)`,
        `When The "Guaranteed Breakout" Turns Into Exit Liquidity 😂 Avril Lavigne Style Wall Street Rock Anthem`
      ],
      ytDesc: `🎸 "Oh-oh, oh-oh! So much for my happy ending!"
Inspired by Avril Lavigne's iconic 2004 post-grunge pop-punk smash "My Happy Ending", this ${bpm} BPM crunchy-guitar rock anthem and biting rap crossover roasts sell-the-news dumps, insider selling, and dividend traps—before rotating back into ${stockListEn} with iron discipline!

#StockMarketRap #AvrilLavigne #MyHappyEnding #PopPunk #PostGrunge #SellTheNews #WallStreetMemes #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildAvrilWhenYoureGonePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "When you're gone! 當多頭離去、本金不見以後，螢幕上每一根Ｋ線都好想念你";
  const hookLineEn =
    currentState.customHook ||
    "When you're gone, the pieces of my portfolio are missing you! When you're gone, the green candles I knew are fading too!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Delicate Melancholic Grand Piano Solo & Warm Sweeping Orchestral Cello (75 BPM)]
[Fragile Emotional Female Vocal - Avril Style]
我一直以為，多頭行情永遠不會離開……
直到螢幕染成一片沉默的綠，我才明白，原來失去本金是這麼安靜又這麼痛。

[Verse 1: Intimate Breathy Female Vocal, Grand Piano Arpeggios & Soft Strings]
I always needed time on my own
曾經我以為自己看懂了每一根均線與多空
直到那場毫無預警的崩盤海嘯捲走所有漲幅，只留我獨自坐在凌晨的螢幕前發抖
All I ever wanted was for ${stockList} to stay above the line
但當融資維持率拉響警報、停損單無情成交的那一刻，整個世界瞬間安靜下來

[Pre-Chorus: Swelling Orchestral Violins & Slow Heartbeat Snare Build]
我曾以為只要關掉 APP 就能忘記痛楚
但每一次開盤鐘聲響起，都在提醒我失去的歲月與籌碼——！

[Chorus: Explosive Symphonic Rock Guitars, Crashing Stadium Drums & Tear-Jerking High Female Belt!]
${hookLineZh}
When you're gone, 曾經紅通通的漲停板，如今只剩回憶裡閃爍的光影
And all the words I needed to hear—「牛市回來了」—總是太晚才響起
I've never felt this way before, 看著空蕩蕩的帳戶才懂紀律多珍貴
Everything that I do, 都在等著多頭再次回頭！

[Verse 2: Sincere Melodic Male Rapper Storytelling Over Emotional Piano & Driving Rock Drums!]
[Rapper] （深夜走心鋼琴搖滾說唱 × 深刻自省敘事 Flow）
Yo! 以前總覺得錢來得太容易，隨手點滑鼠就能多出幾個月的薪水
從來沒想過熊市來的時候連逃命波都不給，把無本當沖跟高倍槓桿的傲慢徹底碾碎
那段關燈吃泡麵、躲在公司廁所偷看盤的日子，每一筆交割單都像刻在心上的傷痕
曾經越攤越平接到滿手鮮血，才終於看懂「留得青山在」比一夜暴富更值得敬畏
現在我把浮躁的賭性全部埋葬在過去的阿呆谷底，只專注守好 ${stockList} 的核心趨勢與停損紀律
就算此刻多頭暫時離席，我也在黑夜裡磨利了刀鋒，準備好迎接下一次破曉的晨曦！
[Female Vocal] We were made for the bull run, 只是當時的我太不懂得敬畏風險
Now I'm standing here stronger, 等著黎明再次照亮這片盤面——！

[Chorus: Explosive Symphonic Rock Guitars, Full Orchestra & Soaring Female Power Belt!]
${hookLineZh}
When you're gone, 帳戶裡消失的數字教會我什麼是真正的成熟
And the days feel like years while waiting through the consolidation chop
I've never felt this way before, 不再盲目追高殺低，只為守住未來的每一分勝率
Everything that I do, 都在等著 ${stockList} 重返榮耀！

[Bridge: Stripped-Back Emotional Piano & Cello Solo Rising into Cathartic Symphonic Climax!]
[Female Vocal, raw and tearful]
We were meant to ride the wave... 曾經的輝煌並不是夢
擦乾眼淚，把所有的虧損當成最昂貴的學費……
([Rapper] 失去的本金終會靠紀律一點一滴贏回來！這一次，絕不重蹈覆轍！)
[Female Vocal, Maximum Soaring High-Note Belt!]
I MISS YOU—AND I'M READY FOR THE COMEBACK!

[Chorus: Final Maximum Cinematic Orchestra & Rock Guitar Wall Climax!]
${hookLineZh}
When you're gone, 每一次跌倒都讓我離真正的贏家更近一步
不再害怕震盪洗盤，握緊紀律與 ${stockList} 走過最長的黑夜
When you're gone... 直到多頭歸來的那一天！

[Outro: Returning Solo Grand Piano & Fading Cello Whisper]
[Female Vocal]
When you're gone... 敬畏市場，守住本金。
下一次牛市，我會以最強的姿態迎接你。收盤！
[End]`;

  const lyricsEn = `[Intro: Delicate Melancholic Grand Piano Solo & Warm Sweeping Orchestral Cello (75 BPM)]
[Fragile Emotional Female Vocal - Avril Style]
I always thought the bull market would never leave...
Until the screens bled quiet, and I learned how loud an empty account can be.

[Verse 1: Intimate Breathy Female Vocal, Grand Piano Arpeggios & Soft Strings]
I always needed time on my own
Never thought I'd sit in front of red candles completely alone
All I ever wanted was for ${stockListEn} to hold the support line
Till the margin-call alert shattered the silence and took away everything that was mine

[Pre-Chorus: Swelling Orchestral Violins & Slow Heartbeat Snare Build]
I tried deleting the broker app to numb the sting
Every opening bell still echoes with the gains I lost chasing everything—!

[Chorus: Explosive Symphonic Rock Guitars, Crashing Stadium Drums & Tear-Jerking High Female Belt!]
${hookLineEn}
And the words I need to hear—the bull is back—will always get me through the day
I've never felt this way before, learning what real risk control is worth
Everything that I do reminds me of the highs we used to know!

[Verse 2: Sincere Melodic Male Rapper Storytelling Over Emotional Piano & Driving Rock Drums!]
[Rapper] (Emotional Piano-Rock Storytelling Rap Flow)
Yo! Used to think profits grew on trees every time I tapped the buy screen
Never respected the bear cycle till leverage wiped my balance completely clean
Late nights eating instant noodles hiding in the office stall staring at the red tape
Averaging down into a falling knife with zero stop-loss left me no escape
Now I buried the gambler's ego in that drawdown valley and forged iron discipline instead
Watching ${stockListEn} quietly build a base while sharpening my edge for the dawn ahead!
[Female Vocal] We were made to ride the trend, I just learned the hard way how to survive
Now I'm standing here wiser, keeping my conviction alive—!

[Chorus: Explosive Symphonic Rock Guitars, Full Orchestra & Soaring Female Power Belt!]
${hookLineEn}
And the days feel like years waiting through the sideways chop
I've never felt this way before, never chasing hype again, protecting every dollar earned
Everything that I do is preparing for ${stockListEn} to rise again!

[Bridge: Stripped-Back Emotional Piano & Cello Solo Rising into Cathartic Symphonic Climax!]
[Female Vocal, raw and tearful]
We were made for each other... those breakout days were real...
Turning every painful loss into tuition for the trader I'm becoming...
([Rapper] What we lost to greed, we win back with patience and iron discipline!)
[Female Vocal, Maximum Soaring High-Note Belt!]
I'M READY FOR THE BULL RUN TO COME HOME!

[Chorus: Final Maximum Cinematic Orchestra & Rock Guitar Wall Climax!]
${hookLineEn}
When you're gone, every scar taught me how to protect the crown
Standing steady with ${stockListEn} through the darkest storm
Until the bull returns!

[Outro: Returning Solo Grand Piano & Fading Cello Whisper]
[Female Vocal]
When you're gone... respect the market, protect your capital.
Next bull run, I'll be ready. Market closed!
[End]`;

  return {
    zh: {
      title: "當多頭離去・本金不見以後 (When The Bull Is Gone)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI鋼琴弦樂搖滾說唱】《當多頭離去 When The Bull Is Gone》｜致敬艾薇兒 Avril Lavigne 催淚神曲〈When You're Gone〉！爆倉沉澱與重生之歌 (Official Audio)`,
        `《當多頭離去・本金不見以後 (When The Bull Is Gone)》｜淒美鋼琴大提琴轉史詩搖滾 × 深夜走心說唱 (${bpm} BPM)`,
        `只有賠過大錢的股民才聽得懂！當艾薇兒《When You're Gone》遇上熊市爆倉與紀律覺醒 🎹😭`
      ],
      ytDesc: `🎹「When you're gone! 當多頭離去、本金不見以後，螢幕上每一根Ｋ線都好想念你……」
致敬搖滾小天后 Avril Lavigne（艾薇兒）最具代表性的鋼琴弦樂催淚神曲《When You're Gone》（參考網址：0G3_kG5FFfQ），這首《當多頭離去・本金不見以後 (When The Bull Is Gone)》以 ${bpm} BPM 淒美動人的鋼琴獨奏與深沉大提琴揭開序幕，在副歌瞬間推進為磅礴交響弦樂、失真電吉他音牆與撕心裂肺的女聲高音！
獻給每一位在股海經歷過大起大落、融資斷頭、越攤越平與刪 APP 自閉的交易者——失去本金的痛雖然安靜卻刻骨銘心，但在中段走心的深夜敘事說唱中，我們把賭徒的傲慢埋葬在過去的阿呆谷底，用鋼鐵紀律守望 ${stockList}，靜待下一次多頭破曉歸來！

🎧 曲風與編曲亮點：
• ${bpm} BPM 淒美鋼琴獨奏 × 交響弦樂大提琴 ➔ 副歌史詩級抒情搖滾爆發
• 完美致敬原曲「When you're gone」催淚情感張力與高音吶喊
• 深夜走心自省男聲 Rap 唱出散戶最真實的成長與覺醒

💬 哪一次虧損讓你徹底覺醒、學會敬畏市場與停損紀律？在留言區分享你的故事，一起守住本金迎向下一波牛市 🎹🔥！

#台股 #美股 #AvrilLavigne #WhenYoureGone #艾薇兒 #鋼琴搖滾 #催淚神曲 #爆倉重生 #交易紀律 #台積電 #輝達 #SunoAI #AI音樂`
    },
    en: {
      title: "當多頭離去・本金不見以後 (When The Bull Is Gone)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `當多頭離去 (When The Bull Is Gone) | Avril Lavigne "When You're Gone" Style Piano-Rock Ballad × Stock Rap (${bpm} BPM)`,
        `"When You're Gone, The Pieces of My Portfolio Are Missing You..." 🎹😭 Bear Market Comeback Anthem`,
        `Only Traders Who Survived a Drawdown Will Feel This 💔 Piano & Strings Rock Ballad (TSMC, NVDA)`
      ],
      ytDesc: `🎹 "When you're gone, the pieces of my portfolio are missing you..."
Inspired by Avril Lavigne's timeless piano-and-strings power ballad "When You're Gone", this ${bpm} BPM symphonic rock and heartfelt storytelling rap anthem reflects on the painful tuition of a bear-market drawdown—and rising back stronger with iron discipline on ${stockListEn}!

#StockMarketRap #AvrilLavigne #WhenYoureGone #PianoRockBallad #TradingDiscipline #BearMarket #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildAvrilWishYouWereHerePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Damn, damn, damn! 真希望我的持股還在車上，I wish you were here, here, here!";
  const hookLineEn =
    currentState.customHook ||
    "Damn, damn, damn! What I'd do to still hold you here, here, here! I wish you were here!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Tender Crisp Strummed Acoustic Guitar Arpeggios & Soft Heartbeat Kick Drum (82 BPM)]
[Vulnerable Emotional Female Rock Vocal - Avril Style]
我可以很堅強，我可以假裝不在乎帳面上的盈虧
但一打開 ${stockList} 的日Ｋ線，看著它甩開我一路直衝雲霄……
所有的防備瞬間瓦解。

[Verse 1: Intimate Emotional Female Vocal, Clean Acoustic Guitar Strums & Gentle Bass]
I can be tough, I can be strong
面對千點震盪我曾發誓絕不退讓
但那天早盤的一根假跌破長黑棒，卻把我的信心徹底擊碎在地上
我在阿呆谷底顫抖著按下全部市價賣出
以為自己逃過了崩盤，卻在十分鐘後眼睜睜看著它鎖死漲停一字線飛向天際！

[Pre-Chorus: Escalating Electric Guitar Swell & Building Tom-Drum Roll]
Everything I say, 說好一張不賣奇蹟自來
Now I'm staring at an empty portfolio, 空手望著主升段離開
Every single tick it climbs higher without me, 痛到快無法呼吸——！

[Chorus: Explosive Pop-Punk Power-Chord Electric Guitars & Soaring Raw Female High-Note Belt!]
${hookLineZh}
What I'd do to have my shares back right here, here, here!
看著 ${stockList} 破頂創歷史新高，我卻只能在場外拍斷大腿 (I wish you were here!)
Damn, damn, damn! 那天為什麼要手賤砍在最低點
如果時間能倒流回開盤九點零五分，我發誓用鑽石手死抱到永遠
I wish, I wish you were here!

[Verse 2: Heartfelt Melodic Male Rapper Trading Emotional Bars with Female Vocal Over Driving Rock Drums!]
[Rapper] （深情走心流行龐克說唱 × 密集押韻自嘲 Flow）
Yo! 打開對帳單看著已實現獲利只有可憐的三千塊便當錢
轉頭看我剛賣掉的 ${stockList} 連拉五根漲停板，少賺了一台保時捷跟半間信義區套房的頭期款
昨天被主力精準掃掉停損就立刻Ｖ轉噴出，感覺市場在我螢幕後面裝了監視器
聽信股版冥燈反指標喊高檔出貨，結果追高殺低兩面巴，賣飛在起漲點比套牢還讓人窒息
關掉看盤 APP 走進公園吹冷風，看著螢幕上別人曬出的翻倍對帳單只剩滿腔悔恨
但這次擦乾眼淚我不再當軟弱的紙手，等下一次回測頸線與 VWAP 支撐，我一定把失去的榮耀全部討回來！
[Female Vocal] Everything I did, 砍倉的那一秒我真的後悔莫及
Now I'm never gonna let a fakeout shake me out again——！

[Chorus: Explosive Pop-Punk Power-Chord Electric Guitars & Full Band Stadium Climax!]
${hookLineZh}
What I'd do to have my shares back right here, here, here!
看著 ${stockList} 軋空噴出不回頭，空手的痛比融資斷頭還撕裂 (I wish you were here!)
Damn, damn, damn! 明明買在最漂亮的起漲點
卻為了區區幾趴的洗盤把整段波段主升段雙手拱讓給外資
I wish, I wish you were here!

[Bridge: Stripped-Back Heartbreaking Acoustic Guitar & Raw Whispering Vocal Building into Screaming Climax!]
[Female Vocal, soft and fragile]
No, I don't wanna let go... 我再也不要輕易放手
這一次我看穿了五檔抽單與假跌破的詭計……
([Rapper] 記住賣飛的痛！下次上車握緊鑽石手，絕不在黎明前下車！Let's go!)
[Female Vocal, Maximum Soaring High-Note Belt!]
I'm holding on to the next breakout—NEVER LETTING GO!

[Chorus: Final Maximum Voltage Arena Pop-Punk Finale, Overlapping Dual Vocals & Crashing Cymbals!]
${hookLineZh}
What I'd do to have you here, here, here!
從今天起告別紙手與追高殺低，鎖定 ${stockList} 迎接下一段輝煌主升段
Damn, damn, damn! 曾經賣飛的眼淚，都會化作未來翻倍的勳章
I wish, I wish you were here!

[Outro: Fading Acoustic Guitar Chords & Bittersweet Whisper]
[Female Vocal]
Damn, damn, damn... 下一次漲停，我一定還在車上。
I wish you were here... 收盤！
[End]`;

  const lyricsEn = `[Intro: Tender Crisp Strummed Acoustic Guitar Arpeggios & Soft Heartbeat Kick Drum (82 BPM)]
[Vulnerable Emotional Female Rock Vocal - Avril Style]
I can be tough, I can be strong
Staring at the ${stockListEn} breakout chart after I sold the bottom...
It's not like that at all.

[Verse 1: Intimate Emotional Female Vocal, Clean Acoustic Guitar Strums & Gentle Bass]
I can be tough, I can be strong
Thought I could survive every shakeout all day long
There's just something about that morning fakeout candle that broke my nerve
Hit market sell right at the exact bottom tick, thought I was being smart
Ten minutes later it reversed and locked limit-up, tearing my whole heart apart!

[Pre-Chorus: Escalating Electric Guitar Swell & Building Tom-Drum Roll]
Everything I swore about having diamond hands
Vanished in a panic when the stop-hunt hit the stands
Watching every green candle climb higher without me—!

[Chorus: Explosive Pop-Punk Power-Chord Electric Guitars & Soaring Raw Female High-Note Belt!]
${hookLineEn}
Watching ${stockListEn} blast past all-time highs from the sidelines in tears!
Damn, damn, damn! Why did my paper hands fold right at the floor?
If I could rewind back to 9:05 AM, I'd hold forevermore
I wish, I wish you were here!

[Verse 2: Heartfelt Melodic Male Rapper Trading Emotional Bars with Female Vocal Over Driving Rock Drums!]
[Rapper] (Heartfelt Pop-Punk Rap Flow × Relatable Retail Confession)
Yo! Sold for a tiny lunch-money profit thinking I outsmarted the tape
Then watched ${stockListEn} rip five straight sessions into outer space without a brake
Swear the market maker tapped my stop-loss to the penny just to V-shape and fly
Selling early at the launchpad hurts ten times worse than watching a bag bleed dry
Closed the broker app walking past the park bench replaying that panic click in my head
Never again—next pullback to VWAP support I'm strapping in with iron hands instead!
[Female Vocal] Everything I lost, I'm learning from the pain
Next time the bull run starts I'm riding through the rain—!

[Chorus: Explosive Pop-Punk Power-Chord Electric Guitars & Full Band Stadium Climax!]
${hookLineEn}
Watching ${stockListEn} squeeze the shorts without my position on board!
Damn, damn, damn! Had the cleanest breakout entry of the year
Gave it all away to a five-minute stop-hunt fueled by fear
I wish, I wish you were here!

[Bridge: Stripped-Back Heartbreaking Acoustic Guitar & Raw Whispering Vocal Building into Screaming Climax!]
[Female Vocal, soft and fragile]
No, I don't wanna let go... never folding on a shakeout again...
([Rapper] Remember the pain of selling too early—next wave we hold to the moon!)
[Female Vocal, Maximum Soaring High-Note Belt!]
I'm staying on the rocket—NEVER LETTING GO!

[Chorus: Final Maximum Voltage Arena Pop-Punk Finale, Overlapping Dual Vocals & Crashing Cymbals!]
${hookLineEn}
Goodbye paper hands, locking onto ${stockListEn} for the next parabolic run
Damn, damn, damn! Every missed-gain tear turns into diamond discipline won
I wish, I wish you were here!

[Outro: Fading Acoustic Guitar Chords & Bittersweet Whisper]
[Female Vocal]
Damn, damn, damn... next limit-up, I'll still be on board.
I wish you were here... Market closed!
[End]`;

  return {
    zh: {
      title: "真希望持股還在車上・賣飛的眼淚 (Wish You Were Here on the Bull Run)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI催淚流行龐克搖滾】《真希望持股還在車上 Wish You Were Here》｜致敬艾薇兒 Avril Lavigne 經典神曲！唱出賣飛在起漲點的痛 (Official Audio)`,
        `《真希望持股還在車上 (Wish You Were Here on the Bull Run)》｜「Damn, damn, damn!」木吉他抒情轉核爆搖滾 × 走心說唱 (${bpm} BPM)`,
        `砍在阿呆谷十分鐘後直接漲停噴出？聽完艾薇兒風《Wish You Were Here》全體散戶破防落淚 💔🎸`
      ],
      ytDesc: `💔「Damn, damn, damn! 真希望我的持股還在車上，I wish you were here, here, here!」
致敬搖滾小天后 Avril Lavigne（艾薇兒）全球破數億點擊的最催淚流行龐克神曲《Wish You Were Here》（參考網址：VT1-sitWRtY），這首《真希望持股還在車上・賣飛的眼淚 (Wish You Were Here on the Bull Run)》以 ${bpm} BPM 清脆心碎的木吉他刷弦與脆弱真誠女聲主歌揭開序幕，並在副歌瞬間炸裂為核爆級失真電吉他音牆與艾薇兒式撕裂吶喊高音！
精準唱出每個股民最破防的共同回憶——比套牢更痛的，就是早盤被一根假跌破長黑棒洗出場、在阿呆谷底砍掉 ${stockList}，結果十分鐘後眼睜睜看著它鎖死漲停一路破頂創歷史新高（「賣飛在起漲點」）；中段更加入走心男聲快嘴 Rap，從自嘲「只賺便當錢卻少賺一台保時捷」到立誓下次用鑽石手死抱到底！

🎧 曲風與編曲亮點：
• ${bpm} BPM 催淚木吉他流行搖滾抒情 ➔ 副歌核爆級 Pop-Punk 失真電吉他音牆
• 完美還原原曲標誌性「Damn, damn, damn! I wish you were here!」撕裂情感爆發力
• 女聲搖滾吶喊 × 中段深情走心快嘴 Rap 雙軌交織

💬 你最痛的一次「賣飛在起漲點」是哪一支股票？在留言區刷一排「💔 Damn! 真希望我還在車上」！

#台股 #美股 #AvrilLavigne #WishYouWereHere #艾薇兒 #流行龐克 #搖滾饒舌 #賣飛 #阿呆谷 #台積電 #輝達 #股市迷因 #SunoAI #AI音樂`
    },
    en: {
      title: "真希望持股還在車上・賣飛的眼淚 (Wish You Were Here on the Bull Run)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `真希望持股還在車上 (Wish You Were Here on the Bull Run) | Avril Lavigne Style Pop-Punk Ballad × Stock Rap (${bpm} BPM)`,
        `"Damn, Damn, Damn! Why Did I Sell the Bottom?" 💔🎸 Selling Too Early Anthem (Official AI Audio)`,
        `When You Paper-Hand Right Before the Breakout 🚀 Avril Lavigne "Wish You Were Here" Wall Street Parody`
      ],
      ytDesc: `💔 "Damn, damn, damn! What I'd do to still hold you here, here, here! I wish you were here!"
Inspired by Avril Lavigne's iconic emotional pop-punk power ballad "Wish You Were Here", this ${bpm} BPM acoustic-to-explosive rock anthem and heartfelt rap crossover captures the most heartbreaking feeling in trading: getting shaken out at the exact bottom of ${stockListEn} and watching it rocket to all-time highs without you!

#StockMarketRap #AvrilLavigne #WishYouWereHere #PopPunk #PaperHands #DiamondHands #WallStreetMemes #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildKafehuEconomyCabinPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "撥不通的電話，遍布Ｋ線的晚上，跟我輕輕唱，就算你在經濟艙";
  const hookLineEn =
    currentState.customHook ||
    "Unanswered phone calls on a starlit night, sing along with me even if you're in the economy cabin";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Airplane Cabin Seatbelt Chime (Ding-Dong!), Warm Jazzy Rhodes Piano Chords, Mellow Saxophone & Dusty Boom-Bap Drums (82 BPM)]
[Rapper A - Kafe.Hu Style, deep magnetic laid-back spoken-word jazz flow]
上段行情剛結束了一場大洗盤
感謝所有在跌停板還沒放棄的夥伴
但今天這根Ｋ線我沒現成的公式可以套
所以靈魂繼續熬，盯著美股夜盤準備寫一個通宵……

[Verse 1: Rapper A - Kafe.Hu Style, poetic introspective conversational cadence, dense internal rhymes]
當我打開了看盤軟體，經歷的虧損又成為我的草稿
買了幾張零股坐在散戶的經濟艙，來到華爾街這個地方
隔著租屋處的窗，望著那斯達克的月亮思故鄉
我的股齡說新不算新，對於 ${stockList} 的題材總目不轉睛
心裡面想怎麼在主升段拿冠軍，讓漲停的喝彩不再成為深夜的幻聽
我把五檔跳動比喻成鋼琴，而我被天地針刺穿的憂鬱是否需要張OK繃（邦迪）
保護一些追高殺低的傷，保護一些砍在阿呆谷的秘密
等時間的複利發酵，解套後我寫首歌送給你
（爵士鋼琴微醺過門）
46A 我靠著Ｋ線窗邊坐下，遇見了群組的戰友他略顯得驚訝
「開玩笑嗎？操盤手還坐在散戶經濟艙、吃著泡麵面子傷不傷？」
我笑著說：這是通往財富自由最踏實的方向。
結束談話，沉默在三萬點的高空上，降噪耳機隔開了股版冥燈與投顧老師的喧囂
安靜的夜盤容易讓我想起遠方的家人，不敢讓他們知道今天維持率差點跌破一百三的驚濤
透過窗，月光灑下均線雲層的剎那，希望不會因為一則半夜關稅推文而泡湯
散戶的希望輕輕飄在經濟艙，希望前後排套牢的水手表情別哭喪
你的交易軌跡有沒有偏航？你所期盼的財富自由是否發生在實際上？

[Chorus: Soulful Raspy Melodic Male Vocal - KEY.L Liu Cong Style, Soaring Emotional Hook!]
Ladies and gentlemen...
${hookLineZh}
撥不通的電話，信號丟失在均線雲層上
${hookLineZh}
哪怕還沒買到頭等艙，把 ${stockList} 的信仰握在手心上

[Verse 2: Rapper B - KEY.L Liu Cong Style, gritty resilient boom-bap flow with philosophical punchlines]
（劉聰 KEY.L 式江湖勵志韻腳 Flow）
兄弟別緊張，股市不是一天定生死的競技場
平常心，最怕在橫盤整理中停歇像塊冰
別忘了李小龍 Be Water 順勢而為的經驗
Homie 說你本金不多還這麼拼，當然需要鋼鐵般的信心
老鷹不可以留戀無本當沖搶便當錢的地平線
這散戶經濟艙畢竟看不見主力頭等艙裡外資有求必應
但種子在主升段發芽前，得先在阿呆谷底跟泥土比拼
直到 ${stockList} 的護城河足以和天空比鄰！
不可思議的鑽石手韌性來自幾次暴跌洗盤的經歷，你別不信
千篇一律的熬夜盯盤，那些足印涉過斷頭與處置五分盤的艱險
幫我滅卻了追高殺低的驕傲與惰性
當被壓抑與回撤逼到臨界，才了解 Champion 的翻譯是活到最後的冠軍
Yeah, let's begin!
心心相印的看盤人別停止想念，把停損的傷口輕輕清創，迎著黃金交叉的風再次起航！

[Chorus: Soulful Melodic Male Vocal & Rapper A Harmony, Full Jazz Piano & Strings Swell]
${hookLineZh}
撥不通的電話，信號丟失在均線雲層上
${hookLineZh}
走過關燈吃麵的晚上，黎明降臨時我們頭等艙見！

[Outro: Mellow Saxophone Solo, Rhodes Piano Chords & Cabin Chime Fade Out]
[Rapper A - Kafe.Hu Style, quiet magnetic whisper]
46A，靠窗的位置……
散戶坐在經濟艙面子傷不傷？
我說，這是通往破頂成功的方向。收盤。
[End]`;

  const lyricsEn = `[Intro: Airplane Cabin Seatbelt Chime (Ding-Dong!), Warm Jazzy Rhodes Piano Chords, Mellow Saxophone & Dusty Boom-Bap Drums (82 BPM)]
[Rapper A - Kafe.Hu Style, deep magnetic laid-back spoken-word jazz flow]
Last week's volatility just finished another brutal shakeout
Thankful for everyone who didn't fold their hand at the bottom
No textbook indicator fits tonight's chart
So my soul stays up late, writing through the Nasdaq night session...

[Verse 1: Rapper A - Kafe.Hu Style, poetic introspective conversational cadence, dense internal rhymes]
Opened up my laptop, every past drawdown became my rough draft
Sitting in the retail economy cabin with a small account, flying toward Wall Street
Looking out the studio window at the glowing candlestick moon
My years in the market aren't brand new, eyes locked onto ${stockListEn}
Thinking how to win the championship so the cheering isn't just a 3 AM hallucination
I treat the Level-two order book like piano keys, wondering if my stop-hunt scars need a Band-Aid
Protecting a few paper-hand wounds, protecting a few bagholding secrets
Waiting for compounding to ferment, when we break even I'll write this song for you
(Jazzy Rhodes Piano Interlude)
Seat 46A by the window, met a fellow trader from the forum looking surprised
"Are you kidding me? A full-time trader sitting in the retail economy cabin eating ramen—doesn't that hurt your pride?"
I smiled and said: This is the most honest flight path toward financial freedom.
Silence at thirty-thousand points altitude, noise-canceling headphones blocking out the forum jinxes and fake TV gurus
Quiet night sessions make me think of my family back home, hiding the 130-percent margin-call storm from their phone
Moonlight piercing through the moving-average clouds, praying one midnight tariff tweet doesn't ruin the flight
Retail dreams floating gently inside the economy cabin, hoping the bagholding sailors in the back row stop crying tonight
Has your trading trajectory drifted off course? Is the freedom you prayed for finally happening in reality?

[Chorus: Soulful Raspy Melodic Male Vocal - KEY.L Style, Soaring Emotional Hook!]
Ladies and gentlemen...
${hookLineEn}
Unanswered calls, signal lost above the candlestick clouds
${hookLineEn}
Holding ${stockListEn} through the night until we land in first class

[Verse 2: Rapper B - KEY.L Style, gritty resilient boom-bap flow with philosophical punchlines]
(Resilient Conscious Boom-Bap Flow)
Relax kid, life isn't a one-day casino arena
Stay calm when the sideways chop freezes your patience like ice
Never forget Bruce Lee's philosophy—Be Water, flow with the trend
Homie said you're grinding from a small account so you need iron conviction
An eagle cannot fall in love with the zero-day scalping horizon
From this economy seat you don't get the Wall Street VIP bailout
A seed has to wrestle with the dark soil in the valley floor before it sprouts
Until the silicon moat of ${stockListEn} stands shoulder to shoulder with the sky!
Unbelievable diamond-hand resilience comes from surviving the crashes, believe the grind
Every sleepless night staring at the tape burned away my arrogance and FOMO greed
When drawdown pressure pushes you to the edge, you learn that champion means surviving to the end
Yeah, let's begin!
Clean the wounds from the stop-loss, catch the golden-cross wind and fly again!

[Chorus: Soulful Melodic Male Vocal & Rapper A Harmony, Full Jazz Piano & Strings Swell]
${hookLineEn}
Unanswered calls, signal lost above the candlestick clouds
${hookLineEn}

[Outro: Mellow Saxophone Solo, Rhodes Piano Chords & Cabin Chime Fade Out]
[Rapper A, quiet magnetic whisper]
Seat 46A by the window...
Does sitting in the retail economy cabin hurt your pride?
No—this is the direction to the top. Market closed.
[End]`;

  return {
    zh: {
      title: "散戶經濟艙・通往財富自由的航向 (Economy Cabin Trader)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI走心爵士說唱】《散戶經濟艙》｜致敬 KAFE.HU & 劉聰〈經濟艙〉神級舞台！「散戶坐在經濟艙面子傷不傷？我說這是通往成功的方向！」(Official Audio)`,
        `《散戶經濟艙 (Economy Cabin Trader)》｜「撥不通的電話，遍布Ｋ線的晚上，跟我輕輕唱，就算你在經濟艙…」(${bpm} BPM 催淚說唱)`,
        `小資金散戶深夜必聽！當 KAFE.HU 詩意爵士說唱 × 劉聰靈魂副歌遇上台美股長線信仰 ✈️🌙`
      ],
      ytDesc: `✈️「46A 我靠著Ｋ線窗邊坐下，遇見了群組的戰友他略顯得驚訝：『開玩笑嗎？操盤手還坐在散戶經濟艙、吃著泡麵面子傷不傷？』我笑著說：這是通往財富自由最踏實的方向。」
致敬《中國新說唱2020》最催淚走心的神級舞台——KAFE.HU 與 KEY.L 劉聰代表作《經濟艙》（參考網址：X8COjmk4Jkg），這首《散戶經濟艙・通往財富自由的航向 (Economy Cabin Trader)》以 ${bpm} BPM 微醺溫暖的 Rhodes 爵士電鋼琴、薩克斯風與機艙廣播音效揭開序幕！
前半段以 KAFE.HU 式低沉磁性、充滿文學隱喻的意識流敘事 Flow（「我把五檔跳動比喻成鋼琴，而我被天地針刺穿的憂鬱是否需要張邦迪」），道出小資金散戶在夜盤震盪、關燈吃麵與家人牽掛中的溫柔與倔強；副歌與第二段則由 KEY.L 劉聰式穿透靈魂的旋律唱腔（「${hookLineZh}」）與「Be Water 順勢而為、種子發芽前先在阿呆谷底和泥土比拼」的江湖哲理接力，獻給每一位雖然現在還坐在「小資金散戶經濟艙」、卻緊握 ${stockList} 核心信仰飛往財富自由的看盤人！

🎧 曲風與編曲亮點：
• ${bpm} BPM 微醺詩意爵士嘻哈 (Poetic Jazz-Hop / Conscious Boom-Bap) + 機艙廣播叮咚聲
• KAFE.HU 式磁性意識流說唱 × KEY.L 劉聰式穿透高音旋律副歌與勵志主歌
• 金句重現：「老鷹不可以留戀無本當沖的地平線，種子在主升段發芽前得先和泥土比拼！」

💬 你現在也坐在「46A 散戶經濟艙」默默累積複利嗎？在留言區寫下你的目的地，我們頭等艙見 ✈️🌙！

#台股 #美股 #經濟艙 #KAFEHU #劉聰 #KEYL #中國新說唱 #爵士說唱 #走心說唱 #散戶心聲 #台積電 #輝達 #SunoAI #AI音樂 #股票饒舌`
    },
    en: {
      title: "散戶經濟艙・通往財富自由的航向 (Economy Cabin Trader)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `散戶經濟艙 (Economy Cabin Trader) | Kafe.Hu & KEY.L "Economy Cabin" Style Poetic Jazz-Hop (${bpm} BPM)`,
        `"Does Sitting in the Retail Economy Cabin Hurt Your Pride? No—This Is the Flight Path to Freedom!" ✈️🌙`,
        `For Every Small-Account Trader Grinding Through the Night Session 🎷 "Economy Cabin Trader" (Official AI Audio)`
      ],
      ytDesc: `✈️ "Seat 46A by the window... Does sitting in the retail economy cabin hurt your pride? I said: This is the flight path toward financial freedom."
Inspired by Kafe.Hu and KEY.L Liu Cong's acclaimed jazz-hop masterpiece "Economy Cabin (經濟艙)", this ${bpm} BPM poetic conscious boom-bap duet blends warm Rhodes piano chords, late-night saxophone, introspective spoken-word metaphors, and a soaring soulful chorus dedicated to small-account traders holding ${stockListEn} through the clouds!

#StockMarketRap #EconomyCabin #KafeHu #LiuCong #JazzHop #ConsciousHipHop #SmallAccountTrader #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildDragonsRadioactivePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Welcome to the new age, to the new age! 歡迎來到 AI 算力新紀元，I'm radioactive, 核爆級軋空！";
  const hookLineEn =
    currentState.customHook ||
    "Welcome to the new age, to the new age! Whoa, oh, oh, oh, I'm radioactive, short-squeeze radioactive!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Haunting Melancholic Acoustic Guitar Arpeggios, Distant Apocalyptic Wind... Sudden Deep Inhale (Gasp!) & Earth-Shaking Dubstep Sub-Bass + Stadium War Drums Drop!]
[Powerhouse Raspy Arena Rock Vocal & Rapper Hype]
(Deep Inhale... BOOM!)
Whoa, oh, oh, oh, oh...
Whoa, oh, oh, oh, oh...
從融資斷頭的灰燼裡醒來，歡迎來到算力統治的新紀元！

[Verse 1: Gritty Raspy Rock Male Vocal, Booming Industrial War Drums & Heavy Distorted Bass]
I'm waking up to ash and dust
我在千點重挫的灰燼裡醒來，擦乾額頭的汗與交割的淚
I'm breathing in the silicon
深深吸一口氣，聞到晶圓與伺服器機房滿載燃燒的氣味—— *(Deep Inhale!)*
[Explosive Vocal Roar]
我衝破了五檔假單的牢籠，在阿呆谷底重新給槓桿上膛
當外資借券砸盤的末日降臨，我卻在廢墟裡看見 ${stockList} 核爆般的長紅光芒！
This is it, the apocalypse, whoa!

[Pre-Chorus: Escalating Stadium Taiko War Drums & Choir Chant]
I'm waking up, 我感覺主升段的血液在骨頭裡沸騰
Enough to make my trading system blow
${hookLineZh}

[Chorus: Maximum Voltage Dubstep-Rock Drop, Thunderous War Drums & Soaring Raspy Scream!]
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, 籌碼正在核爆，I'm radioactive, radioactive!

[Verse 2: Aggressive Hardcore Male Rapper Trading Bars with Arena Rock Vocal, Heavy Industrial Bass!]
[Rapper] （末日工業重低音 × 炸裂硬核快嘴 Rap Flow）
Yo! 我升起多軍的戰旗，把那些關燈吃泡麵的舊時代徹底埋葬
昨天還在公園紙箱位與溫蒂漢堡排班表前嘆氣，今天 ${stockList} 跳空鎖死一字線直接掀翻全場
看股版冥燈反指標在山頂發抖、投顧老師蓋牌四張跌停股還在馬後砲畫線
你把短線當沖做成了傳家寶、刪掉 APP 調成黑白模式，連阿公都從族譜跳出來問你買了哪支妖股
（雙倍速核爆快嘴衝刺）
但當黃仁勳皮衣刀客揮手點燃算力新紀元，處置五分盤也關不住這頭出柙的猛獸
我們用鑽石手頂開 Call Wall 最大壓力天花板，讓空軍在週三結算日的 Gamma 核爆裡無處可逃！
[Rock Vocal] I raise my flags, don my clothes
It's a revolution, I suppose
We're painted red to fit right in, 全場紅通通漲停亮燈——Whoa!

[Pre-Chorus: Escalating Stadium Taiko War Drums & Choir Chant]
I'm breaking in, shaping up, checking out on the prison bus
This is it, the short-squeeze apocalypse, whoa!
I'm waking up, 我感覺滾燙的買單在指尖跳動
Enough to make the Wall Street bears explode
${hookLineZh}

[Chorus: Maximum Voltage Dubstep-Rock Drop, Thunderous War Drums & Soaring Raspy Scream!]
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, 空單全面融化，I'm radioactive, radioactive!

[Bridge: Stripped-Back Acoustic Guitar & Choral Harmony Building to Nuclear Drum Explosion!]
[Rock Vocal, haunting and solemn]
All systems go, the sun hasn't died
Deep in my bones, straight from inside...
([Rapper] 倒數三、二、一，九點整集合競價開盤！所有算力引擎全開，把四萬點天花板徹底轟碎！)

[Chorus: Final Earth-Shattering Stadium Climax, Maximum Vocal Roar + Dubstep Bass + Full Choir!]
I'm waking up, I feel it in my bones
Enough to make my portfolio blow
${hookLineZh}
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!
握緊 ${stockList}，開創我們的算力新紀元！
I'm radioactive, radioactive!

[Outro: Echoing War Drums & Fading Acoustic Guitar Chords]
[Rock Vocal]
Welcome to the new age... 算力新紀元，漲停收盤！
[End]`;

  const lyricsEn = `[Intro: Haunting Melancholic Acoustic Guitar Arpeggios, Distant Apocalyptic Wind... Sudden Deep Inhale (Gasp!) & Earth-Shaking Dubstep Sub-Bass + Stadium War Drums Drop!]
[Powerhouse Raspy Arena Rock Vocal & Rapper Hype]
(Deep Inhale... BOOM!)
Whoa, oh, oh, oh, oh...
Whoa, oh, oh, oh, oh...
Rising from the ashes of the margin call—welcome to the AI compute new age!

[Verse 1: Gritty Raspy Rock Male Vocal, Booming Industrial War Drums & Heavy Distorted Bass]
I'm waking up to ash and dust
I wipe my brow and I sweat my rust
I'm breathing in the silicon — *(Deep Inhale!)*
[Explosive Vocal Roar]
I'm breaking in, shaping up, checking out on the liquidation bus
This is it, the short-squeeze apocalypse, whoa!

[Pre-Chorus: Escalating Stadium Taiko War Drums & Choir Chant]
I'm waking up, I feel it in my bones
Enough to make my portfolio blow
${hookLineEn}

[Chorus: Maximum Voltage Dubstep-Rock Drop, Thunderous War Drums & Soaring Raspy Scream!]
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!

[Verse 2: Aggressive Hardcore Male Rapper Trading Bars with Arena Rock Vocal, Heavy Industrial Bass!]
[Rapper] (Apocalyptic Industrial Dubstep-Rock × Hardcore Fast Rap Flow)
Yo! I raise my bull flags, burn the Wendy's night-shift application to the ground
Yesterday sleeping in a park cardboard box, today ${stockListEn} locking limit-up with a nuclear sound
Forum jinxes trembling at the top while fake TV gurus hide four losers under the desk
Turned a five-minute scalp into a family heirloom, grandpa jumping out the family tree at my request
Deleted the broker app in grayscale mode eating instant noodles in the cold
Now the silicon revolution is here, diamond hands crushing every hedge-fund short that sold!
[Rock Vocal] I raise my flags, don my clothes
It's a revolution, I suppose
We're painted green to fit right in, whoa!

[Chorus: Maximum Voltage Dubstep-Rock Drop, Thunderous War Drums & Soaring Raspy Scream!]
${hookLineEn}
Whoa, oh, oh, oh, oh
Whoa, oh, oh, oh, I'm radioactive, radioactive!

[Bridge: Stripped-Back Acoustic Guitar & Choral Harmony Building to Nuclear Drum Explosion!]
[Rock Vocal, haunting and solemn]
All systems go, the bull hasn't died
Deep in my bones, straight from inside...
([Rapper] Countdown three, two, one—opening bell ignition! Smashing through the Call Wall ceiling!)

[Chorus: Final Earth-Shattering Stadium Climax, Maximum Vocal Roar + Dubstep Bass + Full Choir!]
I'm waking up, I feel it in my bones
Enough to make my portfolio blow
${hookLineEn}
Holding ${stockListEn} into the new age!
I'm radioactive, radioactive!

[Outro: Echoing War Drums & Fading Acoustic Guitar Chords]
[Rock Vocal]
Welcome to the new age... Market conquered!
[End]`;

  return {
    zh: {
      title: "核爆級軋空・歡迎來到算力新紀元 (Radioactive Short Squeeze)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI末日戰鼓搖滾饒舌】《核爆級軋空 Radioactive》｜致敬 Imagine Dragons 破二十億神曲！「歡迎來到 AI 算力新紀元！」(Official Audio)`,
        `《核爆級軋空 (Radioactive Short Squeeze)》｜深呼吸一聲後重低音核爆 Drop × 體育館戰鼓說唱 (${bpm} BPM)`,
        `從斷頭灰燼中滿血復活！當 Imagine Dragons《Radioactive》遇上台積電與輝達算力新紀元 ☢️🥁`
      ],
      ytDesc: `☢️「I'm waking up to ash and dust... 深深吸一口氣，聞到晶圓與伺服器機房滿載燃燒的氣味—— *(Deep Inhale!)* Welcome to the new age! 歡迎來到 AI 算力新紀元，I'm radioactive, 核爆級軋空！」
致敬搖滾天團 Imagine Dragons（謎幻樂團）榮獲葛萊美獎、全球破二十億點擊的末日戰鼓神曲《Radioactive》（參考網址：ktvTqknDobU），這首《核爆級軋空・歡迎來到算力新紀元 (Radioactive Short Squeeze)》以 ${bpm} BPM 完美重現原曲最震撼的「空靈木吉他前奏 ➔ 深吸一口氣停頓 ➔ 毀天滅地 Dubstep 重低音與體育館太鼓炸裂 Drop」！
將散戶在經歷千點暴跌灰燼（關燈吃泡麵、公園紙箱位、溫蒂漢堡排班、刪 APP 調黑白模式、阿公從族譜跳出來）後，伴隨輝達（NVIDIA）與台積電（2330）（${stockList}）開啟 AI 算力新紀元、升起多軍紅旗（"We're painted red to fit right in!"）引爆核爆級軋空主升段的史詩氣勢唱到極致！

🎧 曲風與編曲亮點：
• ${bpm} BPM 末日工業搖滾 × Dubstep 重低音合成器 × 震耳欲聾的體育館太鼓 (Taiko War Drums)
• 完美還原原曲標誌性「I'm breathing in the silicon — *(Deep Inhale!)*」深呼吸停頓與重拍炸裂
• Dan Reynolds 式嘶吼男高音副歌 × 中段硬核雙倍速快嘴 Rap 雙軌轟炸

💬 你準備好迎接這場「Welcome to the new age」的核爆級主升段了嗎？在留言區刷一排「☢️ I'm Radioactive! 漲停核爆」！

#台股 #美股 #ImagineDragons #Radioactive #謎幻樂團 #搖滾饒舌 #AI算力 #台積電 #輝達 #軋空 #股市迷因 #SunoAI #AI音樂 #股票戰歌`
    },
    en: {
      title: "核爆級軋空・歡迎來到算力新紀元 (Radioactive Short Squeeze)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `核爆級軋空 (Radioactive Short Squeeze) | Imagine Dragons "Radioactive" Style Dubstep-Rock × Stock Rap (${bpm} BPM)`,
        `"I'm Waking Up to Ash and Dust... Welcome to the AI New Age!" ☢️🥁 Nuclear Bull Run Anthem (Official AI Audio)`,
        `Wait for the Deep Breath & Bass Drop 🔥 When Imagine Dragons' "Radioactive" Meets Wall Street Short Squeeze`
      ],
      ytDesc: `☢️ "I'm waking up to ash and dust... I'm breathing in the silicon — *(Deep Inhale!)* ${hookLineEn}!"
Inspired by Imagine Dragons' Grammy-winning apocalyptic arena-rock smash "Radioactive", this ${bpm} BPM industrial dubstep-rock and hardcore rap anthem rises from the ashes of a market crash into a nuclear AI bull run on ${stockListEn}—complete with the signature deep-breath drop, booming stadium war drums, and rapid-fire Wall Street meme bars!

#StockMarketRap #ImagineDragons #Radioactive #ArenaRock #DubstepRock #ShortSqueeze #WallStreetMemes #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildAvrilComplicatedPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Why'd you have to go and make trading so complicated? 幹嘛把看盤搞得這麼複雜，最後還不是砍在阿呆谷底！";
  const hookLineEn =
    currentState.customHook ||
    "Why'd you have to go and make trading so complicated? I see the way you're drawing twenty indicators and getting liquidated!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Bright Strummed Acoustic Guitar & Punchy Mid-Tempo Y2K Pop-Rock Boom-Bap Drums (78 BPM)]
[Sassy Rebellious Female Vocal - Avril Style, casual spoken attitude]
Uh-huh, market's like this...
Uh-huh, uh-huh... that's the way it is
'Cause life's like this
Uh-huh, uh-huh, that's the way it is...
（深呼吸，放下你螢幕上那二十條五顏六色的技術指標好嗎？Chill out!）

[Verse 1: Sassy Young Female Rock Vocal, Crisp Acoustic Guitar Strums & Bass Groove]
Chill out, 你在那裡大驚小怪吵什麼？
Lay back, 這不過就是一根回測五日線的正常洗盤
而且我們才剛走到主升段的一半
When you're 獨自在書房，你明明也知道只要買進 ${stockList} 抱緊就能贏
但一走進股版跟同學會群組，你卻突然換了一副假股神的面具

[Pre-Chorus: Building Electric Guitar Arpeggios & Snare Drum Roll]
你從來不肯老實承認自己又追高套在山頂
你只會在收盤後畫滿馬後砲的波浪理論來騙自己
You're making me
Laugh out when you strike your guru pose
把那個雷射筆給我拿開，你的維持率早就已經洩了底——！

[Chorus: Explosive Y2K Distorted Power-Chord Electric Guitars & Powerhouse Pop-Punk Female Belt!]
${hookLineZh}
我看穿你在群組裡假裝算準每一根天地針的模樣
讓我越看越無奈 (Makes me frustrated!)
行情明明就是這樣，你卻被無本當沖跟五檔假單耍得團團轉
You fall, and you crawl, and you break
然後在 T加2 交割日前把本金賠光，honesty, you promised me
你說這次絕對一張不賣，結果一跌兩趴你就嚇得全部砍光
Why'd you have to go and make things so complicated?

[Post-Chorus: Acoustic Guitar Riff & Sassy Vocal]
Uh-huh, that's the way it is!

[Verse 2: Witty Male Rapper & Sassy Female Vocal Trading Double-Time 156 BPM Rapid-Fire Roast Bars!]
[Rapper] （雙倍速 156 BPM 吐槽快嘴 Rap Flow × Y2K 搖滾節拍）
Yo! 你螢幕上開了 KD、MACD、布林通道外加八條費波南希黃金分割線
結果股版冥燈反指標隨便喊一句滿倉歐印，你馬上把所有交易紀律丟到天邊
投顧老師電視上蓋牌四張跌停股只吹漲停那一張，你也跟著刷卡入會喊恭喜會員
昨天才在看信義區豪宅跟藍寶堅尼型錄，今晚跌停鎖死只能關起燈吃泡麵連茶葉蛋都不敢添！
[Female Vocal] 只要不打開看盤 APP 就當作沒賠錢，把手機調成黑白模式自欺欺人
[Rapper] 短線當沖搶便當錢最後變成傳家寶寫進遺囑，連阿公都從族譜跳出來問你買了什麼鬼東西
明明只要跟著 ${stockList} 的基本面與 VWAP 均價線順勢走就海闊天空
你偏要把簡單的多頭趨勢搞得像量子力學一樣複雜，最後再去大安森林公園排隊領紙箱！

[Pre-Chorus: Escalating Rock Guitars & Drum Fill]
你從來不肯承認自己只是手癢想賭一把
你在夜盤面前裝得像華爾街之狼，卻在清晨追繳簡訊前雙腿發麻
Take off all your preppy guru clothes
You know you're not fooling anyone when your margin blows——！

[Chorus: Explosive Y2K Distorted Power-Chord Electric Guitars & Full Band Sing-Along!]
${hookLineZh}
我看穿你在那裡算來算去最後還是賣飛在起漲點
讓我越看越無奈 (Makes me frustrated!)
牛市明明就是這樣，只要鑽石手抱緊 ${stockList} 就能一路破頂
You fall, and you crawl, and you break
何必為了幾個 tick 的價差天天幫券商打工，honesty, you promised me
放下那些花裡胡哨的複雜指標，回歸最純粹的趨勢信仰
Why'd you have to go and make things so complicated?

[Bridge: Stripped-Back Acoustic Guitar & Emotional Female Vocal Building to Final Rock Explosion!]
[Female Vocal]
Chill out, what ya yellin' for?
Lay back, it's all been done before
And if you could only let it be, 刪掉那些雜訊，你會看見主升段有多清晰——！
([Rapper] Keep it simple! 抱緊核心龍頭，讓時間的複利替你說話！Let's go!)

[Chorus: Final Maximum Y2K Pop-Punk Stadium Climax, Soaring High-Note Ad-libs!]
${hookLineZh}
我看穿你假裝不在乎帳面虧損、其實半夜偷看美股期貨的模樣
Makes me frustrated!
Life's like this, you
把複雜的當沖槓桿全部砍掉，跟著 ${stockList} 迎向破頂的曙光
You truth, you promised me, I'm never gonna find you fake it
No, no, no!

[Outro: Iconic Acoustic Guitar Strum & Sassy Spoken Ad-lib]
[Female Vocal]
Uh-huh, market's like this...
一點都不複雜，抱緊就對了。收盤！
[End]`;

  const lyricsEn = `[Intro: Bright Strummed Acoustic Guitar & Punchy Mid-Tempo Y2K Pop-Rock Boom-Bap Drums (78 BPM)]
[Sassy Rebellious Female Vocal - Avril Style, casual spoken attitude]
Uh-huh, market's like this...
Uh-huh, uh-huh... that's the way it is
'Cause trading's like this
Uh-huh, uh-huh, that's the way it is...

[Verse 1: Sassy Young Female Rock Vocal, Crisp Acoustic Guitar Strums & Bass Groove]
Chill out, what ya panic-sellin' for?
Lay back, it's just a normal pullback we've seen before
And if you could only let it ride, you will see
I like you the way you trade when we're holding ${stockListEn} alone
And we're buying the dip and you're in the zone
But then we log onto the forum and you become somebody else 'round everyone else

[Pre-Chorus: Building Electric Guitar Arpeggios & Snare Drum Roll]
You're watchin' your back like you can't relax
You're tryin' to be cool, drawing fifty trendlines on the tracks
You're makin' me
Laugh out when you strike your guru pose
Take off all your Wall Street suits, you know you're not fooling anyone, no—!

[Chorus: Explosive Y2K Distorted Power-Chord Electric Guitars & Powerhouse Pop-Punk Female Belt!]
${hookLineEn}
Acting like you're a hedge-fund quant gets me frustrated
Market's like this, you
And you fall, and you crawl, and you break
And you take what you get, and you turn a five-minute scalp into a family heirloom
And honesty, you promised me I'm never gonna find you paper-handing
No, no, no!

[Verse 2: Witty Male Rapper & Sassy Female Vocal Trading Double-Time 156 BPM Rapid-Fire Roast Bars!]
[Rapper] (156 BPM Double-Time Satirical Rap Flow Over Y2K Pop-Rock Beat)
Yo! You got RSI, MACD, Bollinger Bands and twelve Fibonacci retracements on your screen
Then the forum jinx screams YOLO at the top and you blow your whole margin routine
TV guru waving a laser pointer bragging about one winner while hiding four losers in the drawer
Yesterday configuring a Lamborghini, tonight eating instant noodles on the Wendy's floor!
[Female Vocal] Deleting the broker app in grayscale mode pretending you haven't lost a dime
[Rapper] Even your grandpa jumped out the family tree asking why you bought the top every single time
All you had to do was hold ${stockListEn} above the VWAP line and let the bull run pay
Instead you over-complicated a simple breakout and gave your whole portfolio away!

[Chorus: Explosive Y2K Distorted Power-Chord Electric Guitars & Full Band Sing-Along!]
${hookLineEn}
Acting like you're Warren Buffett gets me frustrated
Trading's like this, you
And you fall, and you crawl, and you break
Stop over-trading every tick, hold ${stockListEn} to the all-time high
And honesty, you promised me I'm never gonna find you faking it
No, no, no!

[Outro: Iconic Acoustic Guitar Strum & Sassy Spoken Ad-lib]
[Female Vocal]
Uh-huh, market's like this...
Keep it simple, diamond hands. Market closed!
[End]`;

  return {
    zh: {
      title: "別把看盤搞得太複雜・簡單抱緊就贏了 (Why'd You Make Trading So Complicated)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI千禧搖滾饒舌】《別把看盤搞得太複雜 Complicated》｜致敬艾薇兒 Avril Lavigne 經典神曲！吐槽假股神畫線名師 (Official Audio)`,
        `《別把看盤搞得太複雜 (Why'd You Make Trading So Complicated)》｜Y2K 木吉他龐克搖滾 × 雙倍速吐槽快嘴 Rap (${bpm} BPM)`,
        `畫了二十條指標結果還是賣飛砍在阿呆谷？聽完艾薇兒風《Complicated》秒懂「簡單抱緊台積電就贏了」🛹🎸`
      ],
      ytDesc: `🛹「Uh-huh, market's like this! Why'd you have to go and make trading so complicated? 幹嘛把看盤搞得這麼複雜，最後還不是砍在阿呆谷底！」
致敬千禧年搖滾小天后 Avril Lavigne（艾薇兒）全球破億傳奇出道神曲《Complicated》（參考網址：5NPBIwQyPWE），這首《別把看盤搞得太複雜・簡單抱緊就贏了 (Why'd You Make Trading So Complicated)》以 ${bpm} BPM 最經典的「Uh-huh, life's like this!」清脆木吉他刷弦與帶有 Hip-Hop 律動感的 Y2K 流行龐克搖滾鼓點揭開序幕！
用艾薇兒式酷帥叛逆、一針見血的吐槽女聲，搭配中段 156 BPM 雙倍速男聲快嘴 Rap，狠狠吐槽那些在螢幕上畫了二十條技術指標、在群組裝模作樣當少年股神、聽信投顧老師雷射筆蓋牌、結果一開盤就被五檔假單洗出去、把短線當沖做成傳家寶、刪 APP 調黑白模式、去溫蒂漢堡排班與公園搶紙箱的搞笑日常——其實只要放下複雜的雜訊，用鑽石手簡單抱緊 ${stockList} 主升段就贏了！

🎧 曲風與編曲亮點：
• ${bpm} BPM Y2K 千禧滑板流行搖滾 (Skate-Pop-Rock / Acoustic Pop-Punk)
• 經典木吉他刷弦主歌 ➔ 副歌爆發力失真電吉他大合唱：「Why'd you have to go and make trading so complicated?」
• 雙倍速（156 BPM）吐槽快嘴 Rap 濃縮滿滿股市地獄迷因

💬 你身邊也有那種「指標畫滿整個螢幕，結果一買就套、一賣就噴」的朋友嗎？快把這首歌傳給他：「別把看盤搞得太複雜 🛹🎸」！

#台股 #美股 #AvrilLavigne #Complicated #艾薇兒 #Y2K搖滾 #流行龐克 #股市迷因 #少年股神 #台積電 #輝達 #SunoAI #AI音樂 #股票饒舌`
    },
    en: {
      title: "別把看盤搞得太複雜・簡單抱緊就贏了 (Why'd You Make Trading So Complicated)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `別把看盤搞得太複雜 (Why'd You Make Trading So Complicated) | Avril Lavigne Style Y2K Pop-Rock × Stock Rap (${bpm} BPM)`,
        `"Why'd You Have to Go and Make Trading So Complicated?" 🛹🎸 Roasting Over-Indicator Traders (Official AI Audio)`,
        `20 Indicators on Your Screen Just to Sell the Bottom 😂 Y2K Pop-Punk Wall Street Anthem (NVDA, TSMC)`
      ],
      ytDesc: `🛹 "Uh-huh, market's like this! ${hookLineEn}!"
Inspired by Avril Lavigne's iconic 2002 Y2K pop-rock smash hit "Complicated", this ${bpm} BPM acoustic-to-pop-punk anthem and double-time satirical rap duet roasts traders who clutter their screens with twenty indicators, follow forum jinxes, and turn five-minute scalps into family heirlooms—when simply holding ${stockListEn} with diamond hands was all it took!

#StockMarketRap #AvrilLavigne #Complicated #Y2KPopRock #PopPunk #WallStreetMemes #DiamondHands #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildColdplayVivaPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "I hear Jerusalem bells a-ringin', 開盤的鐘聲在華爾街敲響，我的多軍鐵騎正在歌唱";
  const hookLineEn =
    currentState.customHook ||
    "I hear the opening bells a-ringin', Roman cavalry choirs are singin', be my mirror, my sword and shield!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Staccato Baroque Orchestral Violins & Cellos Ostinato, Booming Timpani Drum & Tolling Cathedral Bell!]
[Warm British-Rock Style Male Vocal & Rapper Intro]
(Strings & Timpani: Dum-dum-dum-dum!)
曾經，我在三萬點的牛市之巔俯瞰眾生……
直到那根重挫兩千點的黑色星期一敲響了王朝的喪鐘。
但真正的王者，總會在廢墟與阿呆谷底重建帝國！

[Verse 1: Warm Emotional British-Rock Male Vocal, Driving Staccato Strings & Timpani]
I used to rule the world
當我敲下市價買單，連五檔委賣都會為我讓路分開
那時候每天在股版曬出翻倍的對帳單，萬人崇拜
現在我卻在凌晨獨自睡在大安森林公園的紙箱裡
清晨一個人掃著溫蒂漢堡的地板，懷念曾經擁有的千萬部位

[Verse 2: Warm Rock Vocal, Building Orchestral Cello & Piano Chords]
I used to roll the dice
看著空頭眼裡的恐懼，聽著散戶跟單高喊我的名字
上一秒我還握著三倍槓桿與信貸質押的權杖
下一秒融資維持率一百三的追繳城牆就朝我轟然倒塌
而我發現我的交割城堡，原來只是建立在無本當沖的流沙之上

[Chorus: Majestic Orchestral Strings, Tolling Cathedral Bells & Soaring Male Vocal!]
${hookLineZh}
Be my mirror, my sword and shield
讓 ${stockList} 的護城河成為我的寶劍與盾牌
My missionaries in a foreign field
哪怕昨天暴跌到連阿公都從族譜裡跳出來，今天誰能解釋這場多頭的奇蹟歸來！

[Verse 3: Passionate Cinematic Storytelling Male Rapper, Rapid-Fire Multi-Syllable Flow Over Baroque Strings!]
（史詩巴洛克交響弦樂 × 激昂快嘴敘事 Rap Flow）
那是狂風暴雨最猛烈的一個夜盤，一筆五萬張的外資借券直接砸穿了城門
投顧老師蓋牌了四張跌停股還在電視上吹噓，股版冥燈反指標卻在山頂吹響了號角
我曾經以為只要刪掉看盤 APP 調成黑白模式，就能逃避一張不賣變成傳家寶的命運
直到我看見 ${stockList} 在底部爆出天量長下影線，在眾人恐慌砍倉的廢墟裡重新點燃星火
我丟掉了賭徒追高殺低的傲慢，用鋼鐵般的紀律與費波南希重鑄我的王冠
當限空令的戰鼓與教堂大鐘同時敲響，這位落難的少年股神將帶著鑽石手重返王座！

[Chorus: Full Stadium Orchestra, Timpani, Brass & Soaring Vocal!]
${hookLineZh}
Be my mirror, my sword and shield
讓 ${stockList} 的晶圓與算力成為我的寶劍與盾牌
For some reason I can't explain
曾經被洗出局的痛楚，如今化作主升段破頂封王的榮耀！

[Bridge: 50,000-Crowd Stadium Choir Sing-Along Anthem & Rapper Counterpoint!]
[50,000 Stadium Crowd Choir] Whoa-oh-oh-oh-oh-oh! Whoa-oh-oh-oh-oh!
([Rapper] 從關燈吃泡麵的谷底，一路軋穿空頭的防線！)
[50,000 Stadium Crowd Choir] Whoa-oh-oh-oh-oh-oh! Whoa-oh-oh-oh-oh!
([Rapper] 聽那九點整開盤的鐘聲敲響，我們的王朝正式重返榮耀！)

[Chorus: Final Maximum Majesty Stadium Climax, Bells, Strings & Choir Combined!]
${hookLineZh}
Be my mirror, my sword and shield
握緊 ${stockList} 的核心底牌，在這片華爾街與台股的戰場上
I know Saint Peter won't call my name
但歷史新高的里程碑上，終將刻下我們永不投降的對帳單！

[Outro: Fading Staccato Strings, Timpani & Stadium Choir Hum]
[Stadium Choir]
Mmm-mmm-mmm-mmm... Whoa-oh-oh-oh-oh...
Viva La Bull Market! 王朝重返，破頂收盤！
[End]`;

  const lyricsEn = `[Intro: Iconic Staccato Baroque Orchestral Violins & Cellos Ostinato, Booming Timpani Drum & Tolling Cathedral Bell!]
[Warm British-Rock Style Male Vocal & Rapper Intro]
(Strings & Timpani: Dum-dum-dum-dum!)
I used to rule the bull market from the thirty-thousand-point throne...
Until Black Monday rang the liquidation bell.
Now from the ashes of the margin call, the fallen king rises again!

[Verse 1: Warm Emotional British-Rock Male Vocal, Driving Staccato Strings & Timpani]
I used to rule the world
Order books would part when I gave the word
Now in the morning I sleep alone in a cardboard box
Sweep the Wendy's drive-thru floor I used to own

[Verse 2: Warm Rock Vocal, Building Orchestral Cello & Piano Chords]
I used to roll the dice
Feel the fear in my short-seller enemy's eyes
Listen as the forum crowd would sing
"Now the old guru's liquidated! Long live the king!"
One minute I held the triple-leveraged key
Next the margin-call walls were closed on me
And I discovered that my castles stand
Upon pillars of zero-day options and sand

[Chorus: Majestic Orchestral Strings, Tolling Cathedral Bells & Soaring Male Vocal!]
${hookLineEn}
My silicon missionaries in a foreign field
For some reason I can't explain
Once you go all-in at the top, there was never, never an honest word
And that was when I ruled the world!

[Verse 3: Passionate Cinematic Storytelling Male Rapper, Rapid-Fire Multi-Syllable Flow Over Baroque Strings!]
(Baroque Orchestral Strings × Cinematic Storytelling Fast Rap Flow)
It was a wicked and wild night-session wind, blew down the stop-loss doors to let the margin call in
Shattered monitors and the sound of timpani drums, people couldn't believe what I'd become
Forum jinxes calling the bottom while my grandpa jumped out of the family tree
Turned a five-minute scalp into a family heirloom, deleting the broker app so I wouldn't see
But when the blood washed over the floor, I saw ${stockListEn} holding the VWAP fort
Forged a new crown out of iron discipline, squeezing every greedy hedge-fund short
No longer a reckless gambler on a pillar of sand—the fallen king reclaims the promised land!

[Chorus: Full Stadium Orchestra, Timpani, Brass & Soaring Vocal!]
${hookLineEn}
Holding ${stockListEn} on the battlefield
For some reason I can't explain
I know the liquidation clerk won't call my name
Now that my diamond hands rule the world again!

[Bridge: 50,000-Crowd Stadium Choir Sing-Along Anthem & Rapper Counterpoint!]
[50,000 Stadium Crowd Choir] Whoa-oh-oh-oh-oh-oh! Whoa-oh-oh-oh-oh!
([Rapper] From eating ramen in the dark to the all-time high throne!)
[50,000 Stadium Crowd Choir] Whoa-oh-oh-oh-oh-oh! Whoa-oh-oh-oh-oh!
([Rapper] Hear the cathedral bells ring out at the opening bell—long live the bulls!)

[Outro: Fading Staccato Strings, Timpani & Stadium Choir Hum]
[Stadium Choir]
Mmm-mmm-mmm-mmm... Whoa-oh-oh-oh-oh...
Viva La Bull Market! Market conquered!
[End]`;

  return {
    zh: {
      title: "少年股神王朝・我曾統治這片盤面 (Viva La Bull Market)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI交響搖滾饒舌】《少年股神王朝 Viva La Bull Market》｜致敬 Coldplay 破十億神曲〈Viva La Vida〉！唱出股神殞落與浴火封王 (Official Audio)`,
        `《少年股神王朝 (Viva La Bull Market)》｜「I used to rule the world...」巴洛克弦樂 × 教堂鐘聲 × 萬人聖歌大合唱 (${bpm} BPM)`,
        `從千萬槓桿斷頭睡公園，到抱緊台積電與輝達重返王座！當 Coldplay《Viva La Vida》遇上台美股史詩 👑🎻`
      ],
      ytDesc: `👑「I used to rule the world... 當我敲下市價買單，連五檔委賣都會為我讓路分開；現在我卻在清晨一個人掃著溫蒂漢堡的地板，懷念曾經擁有的千萬部位……」
致敬英倫搖滾天團 Coldplay（酷玩樂團）葛萊美年度歌曲、全球破十億傳奇神作《Viva La Vida》（參考網址：dvgZkm1xWPE），這首《少年股神王朝・我曾統治這片盤面 (Viva La Bull Market)》以 ${bpm} BPM 最具標誌性的巴洛克斷奏小提琴/大提琴齊奏、磅礴定音鼓與教堂大鐘敲響揭開序幕！
以「落難國王」的史詩視角，唱出一位曾經靠著信貸質押與三倍槓桿不可一世的少年股神，在黑色星期一重挫兩千點中發現「交割城堡只是建立在無本當沖的流沙之上」（跌落公園紙箱、溫蒂漢堡排班、刪 APP、阿公從族譜跳出來）；最終在第三段激昂的交響快嘴 Rap 與五萬人體育館「Whoa-oh-oh-oh-oh!」聖歌大合唱中，以 ${stockList} 的晶圓與算力護城河為寶劍與盾牌（"Be my mirror, my sword and shield"），浴火重建多頭王朝！

🎧 曲風與編曲亮點：
• ${bpm} BPM 巴洛克交響流行搖滾 (Baroque Pop-Rock) × 史詩敘事說唱
• 標誌性斷奏交響弦樂 (Staccato Strings) + 磅礴定音鼓 (Timpani) 與開盤教堂大鐘
• 五萬人體育館聖歌級大合唱：「Whoa-oh-oh-oh-oh-oh! Be my mirror, my sword and shield!」

💬 你也曾在股海歷經起落、如今帶著更強的紀律重返榮耀嗎？在留言區刷一排「Whoa-oh-oh-oh-oh! 王朝重返 👑🎻」！

#台股 #美股 #Coldplay #VivaLaVida #酷玩樂團 #少年股神 #交響搖滾 #台積電 #輝達 #股市迷因 #SunoAI #AI音樂 #股票戰歌`
    },
    en: {
      title: "少年股神王朝・我曾統治這片盤面 (Viva La Bull Market)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `少年股神王朝 (Viva La Bull Market) | Coldplay "Viva La Vida" Style Baroque Pop-Rock × Wall Street Rap (${bpm} BPM)`,
        `"I Used to Rule the World... Upon Pillars of 0DTE Options and Sand!" 👑🎻 Fallen Trader King Anthem`,
        `Whoa-oh-oh-oh-oh! 🏟️ When Coldplay's "Viva La Vida" Meets Wall Street Memes & Diamond-Hand Comeback`
      ],
      ytDesc: `👑 "I used to rule the world, order books would part when I gave the word... And I discovered that my castles stand upon pillars of zero-day options and sand!"
Inspired by Coldplay's Grammy-winning baroque pop-rock masterpiece "Viva La Vida", this ${bpm} BPM orchestral stadium anthem and storytelling rap epic chronicles the rise, margin-call fall, and disciplined comeback of a retail trading king backed by ${stockListEn}—complete with staccato strings, timpani drums, cathedral bells, and the 50,000-strong "Whoa-oh-oh-oh-oh!" choir chant!

#StockMarketRap #Coldplay #VivaLaVida #BaroquePop #StadiumAnthem #WallStreetMemes #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildLinkinParkNumbPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "I've become so numb! 我對崩盤已經徹底麻木，連融資斷頭的痛都感覺不出";
  const hookLineEn =
    currentState.customHook ||
    "I've become so numb, I can't feel the drawdown there! Become so tired, so much more aware!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Haunting 2000s Electronic Synth-Pad Riff, Turntable Scratch & Crashing Drop-D Nu-Metal Distorted Guitar Wall!]
[Rapper - Mike Style, urgent rhythmic cadence over heavy synth & drums]
Yeah... 凌晨三點半，看著螢幕上一片綠油油的跌停燈
從心痛、發抖、補錢，到現在連眼皮都不眨一下……
當你被主力洗過千百回，最後只剩下徹底的麻木。

[Verse 1: Clean Emotional Male Rock Tenor - Chester Style, Restrained Piano & Bass Pulse]
我已經厭倦了照著投顧老師的劇本走
厭倦了聽股版冥燈反指標在那裡指點多空
每當我以為終於抄到底部、準備迎接反彈的時候
總有一根無情的天地針長下影線，把我的停損全部刺穿掏空
Can't you see that you're smothering my margin?
握得太緊的槓桿，害怕失去最後一筆交割款
因為分析師說的每一句利多，最後都在五檔抽單裡碎成一灘！

[Pre-Chorus: Building Distorted Guitar Chugs & Snare Crescendo]
（每一次跳空開低，都把我推向斷頭的懸崖邊）
每一步踏錯，都比昨天還痛——！

[Chorus: Explosive Nu-Metal Guitar Wall & Raw Raspy High-Note Scream Belt!]
${hookLineZh}
被洗盤洗到疲憊，卻比任何時候都還要清醒 (So much more aware!)
I'm becoming this, all I want to do
是不再當被你們收割的韭菜，我要拿回我自己 (${stockList}) 的主控權！

[Verse 2: Interlocked Dual Vocals — Mike-Style Rapid-Fire Rap & Chester-Style Melodic Tenor]
[Rapper] （千禧 Nu-Metal 雙主唱交錯快嘴 Flow）
看外資借券賣出幾萬張壓著盤面，高頻演算法在毫秒之間獵殺散戶的防線
口中唸著一張不賣奇蹟自來，短線當沖做成了傳家寶，連阿公都從族譜跳出來問我買了哪支妖股
昨天還在看信義區豪宅跟藍寶堅尼，今晚關起燈吃泡麵連茶葉蛋都不敢加
只要我不打開看盤 APP 就沒有賠錢，把軟體調成黑白模式假裝心如止水！
[Rock Tenor] Can't you see that you're liquidating me?
維持率跌破一百三的簡訊緊緊掐住我的呼吸
因為你們畫出的每一個本益比大餅，全在尾盤黑手倒貨裡瓦解殆盡！

[Pre-Chorus: Maximum Tension Build-Up]
（每一秒五檔跳動，都在考驗最後的信仰底線）
一秒鐘的猶豫，就會萬劫不復——！

[Chorus: Explosive Nu-Metal Guitar Wall & Raw Raspy High-Note Scream Belt!]
${hookLineZh}
被雙巴洗到疲憊，卻比任何時候都還要清醒 (So much more aware!)
I'm becoming this, all I want to do
是斬斷所有追高殺低的心魔，用鑽石手抱緊 ${stockList} 走我自己的路！

[Bridge: Stripped-Back Atmospheric Synth & Piano Building into Cathartic Dual-Vocal Scream Climax!]
[Rock Tenor, soaring agonizing high belt]
And I know—— 我也可能在半山腰再次被套牢
But I know—— 就算跌進處置五分盤，我也再也不會像以前那樣慌張逃跑！
[Rapper & Rock Tenor Overlapping Roar]
([Rapper] 把所有恐懼跟貪婪全部關掉！當我對短線的震盪徹底麻木，就是空頭惡夢的開始！)
[Rock Tenor, Maximum Fry-Scream High Note]
I've become so NUUUUUUUMB——!

[Chorus: Final Maximum Stadium Nu-Metal Climax, Dual Vocals Overlapping!]
${hookLineZh}
([Rapper] I'm tired of being what the market makers want me to be!)
不再為幾根黑Ｋ流眼淚，我看穿了莊家最大痛點的詭計
I'm becoming this, all I want to do
是站在破頂的歷史高點，做我自己交易的王 (Be more like me and be less like you!)

[Outro: Iconic Haunting Electronic Synth Riff Returns Over Heavy Guitar Chords]
[Rock Tenor & Rapper]
I've become so numb... 對洗盤徹底麻木……
握緊 ${stockList}，直上雲霄。收盤！
[End]`;

  const lyricsEn = `[Intro: Iconic Haunting 2000s Electronic Synth-Pad Riff, Turntable Scratch & Crashing Drop-D Nu-Metal Distorted Guitar Wall!]
[Rapper - Mike Style, urgent rhythmic cadence over heavy synth & drums]
Yeah... 3:30 AM staring at a screen bleeding forty percent red
From panic, to margin calls, to feeling nothing at all...
Once the market breaks you a thousand times, you become completely numb.

[Verse 1: Clean Emotional Male Rock Tenor - Chester Style, Restrained Piano & Bass Pulse]
I'm tired of trading what you want me to trade
Feeling so faithless, lost under the HFT spoofing cascade
I don't know what the Fed's expecting of me
Put under the pressure of walking in Warren Buffett's shoes
(Caught in the stop-hunt, just caught in the stop-hunt)
Every step that I take is another mistake to my brokerage account
(Caught in the stop-hunt, just caught in the stop-hunt)

[Pre-Chorus: Building Distorted Guitar Chugs & Snare Crescendo]
I've held my margin so tight, afraid to lose control
'Cause everything that the TV gurus thought I would be
Has fallen apart right in front of the opening bell—!

[Chorus: Explosive Nu-Metal Guitar Wall & Raw Raspy High-Note Scream Belt!]
${hookLineEn}
By this drawdown, all I want to do
Is be more like a disciplined sniper and be less like a retail fool!

[Verse 2: Interlocked Dual Vocals — Mike-Style Rapid-Fire Rap & Chester-Style Melodic Tenor]
[Rapper] (Meteora-Era Dual-Vocal Rap-Rock Interplay)
Foreign funds short-lending millions while the forum jinxes scream all-in at the top
Turned a five-minute scalp into a family heirloom watching the maintenance ratio drop
Yesterday configuring a Lamborghini, tonight eating instant noodles in the dark
Deleted the broker app in grayscale mode so the red candles can't leave a mark!
[Rock Tenor] Can't you see that you're liquidating me?
Holding too tight to the leverage, afraid to lose control
'Cause every target price that the analysts promised me
Has crashed through the floor at the closing bell!

[Chorus: Explosive Nu-Metal Guitar Wall & Raw Raspy High-Note Scream Belt!]
${hookLineEn}
By this whipsaw, all I want to do
Is lock onto ${stockListEn} and never fold for you!

[Bridge: Stripped-Back Atmospheric Synth & Piano Building into Cathartic Dual-Vocal Scream Climax!]
[Rock Tenor, soaring agonizing high belt]
And I know—— I may end up catching a falling knife too
But I know—— You were just like me with paper hands disappointed in you!
[Rock Tenor, Maximum Fry-Scream High Note]
I've become so NUUUUUUUMB——!

[Chorus: Final Maximum Stadium Nu-Metal Climax, Dual Vocals Overlapping!]
${hookLineEn}
([Rapper] I'm tired of trading what the market makers want me to trade!)
I'm becoming this, all I want to do
Is hold my diamond hands to the all-time high and be less like you!

[Outro: Iconic Haunting Electronic Synth Riff Returns Over Heavy Guitar Chords]
[Rock Tenor & Rapper]
I've become so numb... I can't feel the drawdown there...
(I'm tired of being what you want me to be...) Market closed!
[End]`;

  return {
    zh: {
      title: "跌到麻木・砍不下手的心痛 (I've Become So Numb)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI新金屬搖滾饒舌】《跌到麻木 I've Become So Numb》｜致敬 Linkin Park 破二十億傳奇神曲！唱出散戶被洗盤到麻木的覺醒 (Official Audio)`,
        `《跌到麻木 (I've Become So Numb)》｜「我對崩盤已經徹底麻木，連融資斷頭的痛都感覺不出！」Nu-Metal 音牆 × 雙主唱說唱 (${bpm} BPM)`,
        `當聯合公園 Linkin Park《Numb》遇上台股美股大洗盤！那聲撕裂嘶吼出來直接靈魂共振 🔥🎸`
      ],
      ytDesc: `🔥「I've become so numb! 我對崩盤已經徹底麻木，連融資斷頭的痛都感覺不出！被洗盤洗到疲憊，卻比任何時候都還要清醒 (So much more aware!)」
致敬搖滾傳奇天團 Linkin Park（聯合公園）全球破二十億點擊不朽神曲《Numb》（參考網址：kXYiU_JCYtU），這首《跌到麻木・砍不下手的心痛 (I've Become So Numb)》以 ${bpm} BPM 最具標誌性的空靈電子合成器前奏 Loop 與厚重 Drop-D 失真電吉他音牆揭開序幕！
完美重現 Chester Bennington 式從壓抑低吟到副歌撕心裂肺的靈魂嘶吼高音，以及 Mike Shinoda 式冷靜犀利的快嘴 Rap 雙主唱交錯對撞！把散戶從聽信投顧明牌、被天地針掃停損、刪 APP 調黑白模式、關燈吃泡麵到最終「對短線震盪徹底麻木、砍掉情緒握緊 ${stockList} 覺醒為冷血狙擊手」的心路歷程唱得熱血沸騰！

🎧 曲風與編曲亮點：
• ${bpm} BPM 千禧年經典 Nu-Metal / Alternative Rap-Rock（標誌性電子合成器 Riff + DJ 刷碟 + 炸裂重金屬電吉他音牆）
• 雙主唱靈魂配置：撕裂高音搖滾主唱（Chester 風）× 冷靜快嘴饒舌主唱（Mike 風）結尾雙軌交疊
• 融合熱門股市迷因：股版冥燈、阿公從族譜跳出來、一張不賣變傳家寶、刪 APP 黑白模式、處置五分盤

💬 你也曾經被大盤洗到「徹底麻木（So Numb）」最後反而練成鑽石手嗎？在留言區刷一排「I've Become So Numb! 🔥🎸」！

#台股 #美股 #LinkinPark #Numb #聯合公園 #NuMetal #搖滾饒舌 #RapRock #台積電 #輝達 #股市迷因 #融資斷頭 #SunoAI #AI音樂 #股票戰歌`
    },
    en: {
      title: "跌到麻木・砍不下手的心痛 (I've Become So Numb)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `跌到麻木 (I've Become So Numb) | Linkin Park "Numb" Style Nu-Metal × Wall Street Rap-Rock (${bpm} BPM)`,
        `"I've Become So Numb, I Can't Feel the Drawdown There!" 🔥🎸 Cathartic Stock Market Anthem (Official AI Audio)`,
        `When a 2000s Nu-Metal Classic Meets Margin-Call Pain & Diamond-Hand Awakening (NVDA, TSMC)`
      ],
      ytDesc: `🔥 "${hookLineEn}!"
Inspired by Linkin Park's legendary 2003 nu-metal masterpiece "Numb", this ${bpm} BPM alternative rap-rock anthem pairs the iconic haunting electronic synth melody and crushing distorted guitar wall with dual male vocals—trading razor-sharp rap verses about retail trading memes with raw, cathartic high-note screams about becoming numb to market shakeouts and holding ${stockListEn} to the top!

#StockMarketRap #LinkinPark #Numb #NuMetal #RapRock #WallStreetMemes #DiamondHands #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildGagaShallowPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "I'm off the deep end, watch as I dive in! 我跳進主升段的深淵，絕不再回到當沖的淺灘 (We're far from the shallow now!)";
  const hookLineEn =
    currentState.customHook ||
    "I'm off the deep end, watch as I dive in! I'll never meet the margin floor—we're far from the shallow now!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Intimate Fingerpicked Acoustic Guitar Arpeggios & Distant Live Stadium Crowd Murmur]
[Weathered Gravelly Male Vocal - Bradley Cooper Style, gentle and empathetic]
Tell me somethin', girl...
妳在這片紅綠閃爍的無情早盤裡，是不是也累了？
Tell me somethin', girl...
每天在無本當沖的淺灘裡搶那幾個 tick 的便當錢，妳真的快樂嗎？

[Verse 1: Gravelly Raspy Male Vocal, Warm Acoustic Guitar & Soft Piano Chords]
在所有暴漲暴跌的夜盤裡
我看見妳眼裡藏著被天地針洗出場的委屈
關起燈吃著泡麵，假裝只要不打開看盤 APP 就沒有輸過
在這個充滿投顧明牌與冥燈反指標的世界裡
還有沒有一檔核心信仰，值得妳用鑽石手死抱到底？

[Verse 2: Soulful Powerhouse Female Vocal - Lady Gaga Style, starting intimate and vulnerable]
Tell me somethin', boy...
你是不是也厭倦了在融資維持率一百三的邊緣拼命掙扎？
在每一個被外資借券砸盤的深夜裡
你明知道短線追高殺低只會去公園搶紙箱
卻還是渴望著一場能徹底翻身的破頂主升段？

[Pre-Chorus: Male storytelling Rapper & Female Vocalist Intertwining, Building Live Drums & Bass]
[Rapper] （深情走心敘事 Melodic Rap Flow）
我們都曾在阿呆谷底懷疑過人生，把短線當沖做成了傳家寶寫進遺囑
看別人貼對帳單看信義區豪宅，自己卻在 T加2 交割日前被營業員奪命連環叩
但當我越過那些五檔假單的泡沫，看清 ${stockList} 真正的晶圓與算力護城河
我決定不再在投機的淺水區裡溺水，牽起妳的手，我們直接縱身躍入趨勢的深海！

[Chorus: Powerhouse Female Diva Vocal & Raspy Male Harmony, Crashing Live Arena Rock Drums!]
${hookLineZh}
就算千點洗盤巨浪襲來，也撞不碎我們的底牌
Crash through the surface, where they can't hurt us
遠離隔日沖與散戶追高的淺灘，We're far from the shallow now!

[Post-Chorus Duet: Soaring Emotional Call & Response]
[Female & Male Duet]
In the sha-ha, sha-ha-llow (在追高殺低的韭菜淺灘裡)
In the sha-ha-sha-la-la-la-llow
In the sha-ha, sha-ha-llow
We're far from the shallow now! (我們已經航向破頂的深海！)

[Bridge: Stripped-Back Piano Building into Earth-Shattering Goosebump Female Vocal Scream Climax!]
[Female Diva Vocal, raw chest-voice building to maximum stadium roar]
Oh, ha-ah-ah-ah——
Ah-ah-ah-ah, ah-aaaaah——!
（撕裂雲霄的鐵肺女高音破頂吶喊 × Rapper 熱血疊句：衝破所有均線壓力天花板！把空頭全部軋上四萬點！）
Woo-aaaah——!

[Chorus: Final Maximum Voltage Stadium Rock Duet Climax, Full Orchestra, Electric Guitar & Choir!]
${hookLineZh}
抱緊 ${stockList} 的核心籌碼，迎著黃金交叉的曙光
Crash through the surface, where the bears can't hurt us
我們已經徹底告別韭菜的淺灘，We're far from the shallow now!

[Outro: Emotional Acoustic Guitar & Soaring Duet Harmonies with Crowd Applause]
[Female & Male Duet]
In the sha-ha, sha-ha-llow...
In the sha-ha-sha-la-la-la-llow...
We're far from the shallow now! (破頂封王，遠離淺灘！)
[End]`;

  const lyricsEn = `[Intro: Intimate Fingerpicked Acoustic Guitar Arpeggios & Distant Live Stadium Crowd Murmur]
[Weathered Gravelly Male Vocal - Bradley Cooper Style, gentle and empathetic]
Tell me somethin', girl...
Are you happy in this high-frequency day-trading world?
Or do you need more?
Is there somethin' else you're searchin' for on the trading floor?

[Verse 1: Gravelly Raspy Male Vocal, Warm Acoustic Guitar & Soft Piano Chords]
I'm fallin'...
In all the good times I find myself longin' for a real breakout trend
And in the bad times, when the stop-hunt lower wick sweeps my account clean, I fear myself

[Verse 2: Soulful Powerhouse Female Vocal - Lady Gaga Style, starting intimate and vulnerable]
Tell me somethin', boy...
Aren't you tired tryin' to fill that margin-call void?
Or do you need more?
Ain't it hard keepin' it so hardcore while eating ramen in the dark?

[Pre-Chorus: Male Storytelling Rapper & Female Vocalist Intertwining, Building Live Drums & Bass]
[Rapper] (Heartfelt Melodic Storytelling Rap Flow)
We both got burned in the shallow water, scalping ticks while paying commissions in fear
Watching the forum jinxes and fake TV gurus scream while our portfolios disappear
No more Wendy's night-shift applications, no more panic-selling at the exact valley floor
When we lock onto the real moat of ${stockListEn}, we leave the shallow noise behind and dive into the core!

[Chorus: Powerhouse Female Diva Vocal & Raspy Male Harmony, Crashing Live Arena Rock Drums!]
${hookLineEn}
Crash through the resistance, where the algos can't hurt us
We're far from the shallow now!

[Post-Chorus Duet: Soaring Emotional Call & Response]
[Female & Male Duet]
In the sha-ha, sha-ha-llow (Out of the paper-hand shallow water)
In the sha-ha-sha-la-la-la-llow
In the sha-ha, sha-ha-llow
We're far from the shallow now!

[Bridge: Stripped-Back Piano Building into Earth-Shattering Goosebump Female Vocal Scream Climax!]
[Female Diva Vocal, raw chest-voice building to maximum stadium roar]
Oh, ha-ah-ah-ah——
Ah-ah-ah-ah, ah-aaaaah——!
(Goosebump-Inducing Arena High-Note Belt × Rapper Counterpoint: Breaking through the Call Wall ceiling, riding the short squeeze to the sky!)
Woo-aaaah——!

[Chorus: Final Maximum Voltage Stadium Rock Duet Climax, Full Orchestra, Electric Guitar & Choir!]
${hookLineEn}
Holding ${stockListEn} with diamond hands through the volatility storm
Crash through the surface, where the bears can't hurt us
We're far from the shallow now!

[Outro: Emotional Acoustic Guitar & Soaring Duet Harmonies with Crowd Applause]
[Female & Male Duet]
In the sha-ha, sha-ha-llow...
In the sha-ha-sha-la-la-la-llow...
We're far from the shallow now! Market conquered!
[End]`;

  return {
    zh: {
      title: "遠離韭菜淺灘・跳進主升段的深淵 (Far From The Shallow Now)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI神級男女對唱】《遠離韭菜淺灘 Shallow》｜致敬 Lady Gaga & Bradley Cooper 奧斯卡神曲！核爆高音唱哭百萬股民 (Official Audio)`,
        `《遠離韭菜淺灘 (Far From The Shallow Now)》｜「我跳進主升段的深淵，絕不再回到當沖的淺灘！」木吉他對唱 × 走心說唱 (${bpm} BPM)`,
        `當《一個巨星的誕生 Shallow》遇上台股美股！那聲「Ah-ah-aaaah」高音出來直接破頂漲停 🌊🔥`
      ],
      ytDesc: `🌊「Tell me somethin', girl... 每天在無本當沖的淺灘裡搶那幾個 tick 的便當錢，妳真的快樂嗎？I'm off the deep end, watch as I dive in! 我們已經遠離韭菜的淺灘 (We're far from the shallow now!)」
致敬奧斯卡最佳原創歌曲、Lady Gaga 與 Bradley Cooper 全球破十億傳奇男女對唱神曲《Shallow》（電影《一個巨星的誕生 A Star Is Born》，參考網址：bo_efYhYU2A），這首《遠離韭菜淺灘・跳進主升段的深淵 (Far From The Shallow Now)》以 ${bpm} BPM 最經典的溫暖指彈木吉他與萬人演唱會氛圍揭開序幕！
前半段由粗獷滄桑的男聲與溫柔深情的女聲對話，訴說散戶在當沖淺灘、天地針洗盤、關燈吃麵與股版冥燈裡受盡折磨的心酸；中段融入走心敘事 Melodic Rap，並在 Bridge 迎來 Lady Gaga 最具靈魂穿透力的「Ah-ah-ah-ah, ah-aaaaah——！」核爆級女高音嘶吼，象徵徹底告別追高殺低的淺灘，抱緊核心護城河（${stockList}）縱身躍入波段主升段的深海！

🎧 曲風與編曲亮點：
• ${bpm} BPM 溫暖指彈木吉他 & 古典鋼琴開場 ➔ 後半段體育館搖滾真鼓與電吉他全面爆發
• 粗獷滄桑男聲 × 鐵肺靈魂女高音 × 走心敘事 Rap 三重情感堆疊
• 完美重現 Bridge 雞皮疙瘩級「Ah-ah-ah-aaaah!」破頂高音與「In the sha-ha, sha-ha-llow」大合唱

💬 你也決定離開「天天搶便當錢卻被洗出場的當沖淺灘」，航向波段主升段的深海了嗎？在留言區刷一排「We're far from the shallow now! 🌊🔥」！

#台股 #美股 #Shallow #LadyGaga #BradleyCooper #AStarIsBorn #一個巨星的誕生 #男女對唱 #台積電 #輝達 #股市迷因 #SunoAI #AI音樂 #股票情歌`
    },
    en: {
      title: "遠離韭菜淺灘・跳進主升段的深淵 (Far From The Shallow Now)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `遠離韭菜淺灘 (Far From The Shallow Now) | Lady Gaga & Bradley Cooper "Shallow" Style Trader Duet (${bpm} BPM)`,
        `"I'm Off the Deep End, Watch as I Dive In!" 🌊🔥 From Day-Trading Shallow Water to Diamond-Hand Conviction`,
        `When That "Ah-ah-aaaah!" High Note Hits the All-Time High Breakout 🎸 "Far From The Shallow Now" (Official AI Audio)`
      ],
      ytDesc: `🌊 "${hookLineEn}!"
Inspired by Lady Gaga and Bradley Cooper's Oscar-winning masterpiece "Shallow" (from A Star Is Born), this ${bpm} BPM acoustic-to-arena rock duet and melodic rap ballad tells the story of two retail traders leaving the toxic shallow waters of tick-scalping, margin calls, and forum jinxes to dive into deep, disciplined conviction on ${stockListEn}—complete with the goosebump-inducing "Ah-ah-ah-aaaah!" vocal climax!

#StockMarketRap #Shallow #LadyGaga #BradleyCooper #AStarIsBorn #ArenaRockDuet #DiamondHands #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildGagaBadRomancePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "I want your 漲停, I want your 跌停, 只要不賣我們就是天生一對 (Caught in a bad romance!)";
  const hookLineEn =
    currentState.customHook ||
    "I want your green candles, and I want your red crash, long as you're my ticker I'm caught in a bad romance!";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Operatic Baroque Synth-Choir Swell & Pounding Industrial Sawtooth Synth-Bass Drop!]
[Powerhouse Theatrical Female Diva Vocal]
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
陷入這場股市的壞浪漫！

[Post-Intro Hook: Hypnotic Stuttering Electro-Pop Chant & Heavy Club Kick]
Rah, rah-ah-ah-ah
拉，拉抬，拉到漲停板
Roma, roma-ma
融資，融券，軋，軋到天花板
Gaga, ooh-la-la
砍在阿呆谷，也捨不得放開這壞浪漫！

[Verse 1: Sultry Low-Register Theatrical Female Vocal, Gritty Industrial Synth-Bass Pulse]
我想要你那根天地針的醜陋，我想要你洗盤的假動作
我想要你在早盤九點鐘，用十萬張假委買把我徹底迷惑
我想要你高股息左配右的溫柔，我想要你跌破季線的冷漠
你知道我愛你愛到連看盤 APP 都不敢刪，甘願為你睡公園搶紙箱吹冷風！

[Pre-Chorus: Escalating Euro-Club Synth Risers & Snare Roll Build-Up!]
你知道我想要你的主升段，你知道我賭上全部的交割款
想要你那瘋狂的千點振幅，Can't read my poker face!
You know that I want you, and you know that I need you ('Cause I'm all-in, baby!)
我想要你的壞，你的壞浪漫——！

[Chorus: Explosive Stadium Electro-Pop Diva Belt & Full Choir Harmony!]
${hookLineZh}
I want your 軋空, and your 融資追繳令
You and me could write a bad romance! (Oh-oh-oh-oh-oh!)
我想要你的暴漲，還有你半夜閃崩的瘋狂
只要 ${stockList} 還在帳上，You and me could write a bad romance!
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!

[Post-Chorus Chant]
Rah, rah-ah-ah-ah
拉，拉抬，拉到漲停板
Roma, roma-ma
Gaga, ooh-la-la!
Want your bad, your bad romance!

[Verse 2: Aggressive Rapid-Fire Male Rapper Trading Bars with Diva Ad-libs, Heavy Sawtooth Bass!]
（男聲硬派電音快嘴 Rap × 女王高音交鋒）
[Rapper] Yo! 這是一場散戶跟主力之間最致命的斯德哥爾摩症候群
你早盤拉高五百點給我一顆糖，尾盤殺到跌停板卻讓我遍體鱗傷還不肯停
看著股版冥燈反指標高喊滿倉抄底，連阿公都從族譜跳出來問我到底買了什麼東西
嘴巴唸著一張不賣奇蹟自來，短線當沖做成長線存股最後變成傳家寶寫進遺囑裡
（雙倍速電音快嘴衝刺）
昨天看的是信義區豪宅跟藍寶堅尼，今晚關起燈默默吃泡麵連茶葉蛋都不敢加進去
可是只要 ${stockList} 明天跳空開高一根紅Ｋ，我馬上忘記所有追繳的痛又滿倉衝進去！
[Diva Vocal] Walk, walk, fashion baby! Work it, 就算跌進處置五分盤也越關越大尾！
Walk, walk, passion baby! Work it, I'm a free-margin freak, baby!

[Bridge: Stripped-Back Dramatic Synth Pad & Whispered French-Style Theatrical Monologue Building to a Scream!]
[Diva Vocal, sultry theatrical whisper]
I want your 籌碼, I don't wanna be friends
J'veux ton amour, et je veux ta revanche (我想要你的紅利，也想要你的報復軋空)
J'veux ton amour, 我不要只賺便當錢，我要陪你從阿呆谷一路軋上四萬點！
[Screaming Diva Belt + Rapper Hype]
No, I don't wanna be just a bagholder!
I want your liquidity, I want your short squeeze, I want your all-time high——!

[Chorus: Final Maximum Voltage Stadium Electro-Pop Climax, Key-Change High Notes!]
${hookLineZh}
I want your 軋空, and your 融資追繳令
You and me could write a bad romance! (Oh-oh-oh-oh-oh!)
就算被你多空雙巴洗到脫皮，我依然死抱不放我的鑽石手
只要 ${stockList} 鎖死漲停，You and me could write a bad romance!
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!

[Outro: Iconic Stuttering Chant & Industrial Synth Slam Finale]
Rah, rah-ah-ah-ah!
Roma, roma-ma!
Gaga, ooh-la-la!
Want your bad, your bad romance! 漲停鎖死，收盤！
[End]`;

  const lyricsEn = `[Intro: Iconic Operatic Baroque Synth-Choir Swell & Pounding Industrial Sawtooth Synth-Bass Drop!]
[Powerhouse Theatrical Female Diva Vocal]
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a Wall Street bad romance!

[Post-Intro Hook: Hypnotic Stuttering Electro-Pop Chant & Heavy Club Kick]
Rah, rah-ah-ah-ah
Rally, rally, rip it to the top
Roma, roma-ma
Roll the margin, gamma never stops
Gaga, ooh-la-la
Want your bad, your stock-market romance!

[Verse 1: Sultry Low-Register Theatrical Female Vocal, Gritty Industrial Synth-Bass Pulse]
I want your ugly, I want your stop-hunt lower wick
I want your Level-two spoofing everything as long as it clicks
I want your volatility, your three-thousand-point whipsaw ride
I want your midnight flash crash leaving paper hands nowhere to hide
You know that I love you so much I won't even delete the broker app!

[Pre-Chorus: Escalating Euro-Club Synth Risers & Snare Roll Build-Up!]
You know that I want your breakout, and you know that I wired my cash
I want it bad, your parabolic flash!
You know that I want you, and you know that I need you ('Cause I'm all-in, baby!)
I want it bad, your bad romance—!

[Chorus: Explosive Stadium Electro-Pop Diva Belt & Full Choir Harmony!]
${hookLineEn}
I want your drama, the touch of your margin call
You and me could write a bad romance! (Oh-oh-oh-oh-oh!)
I want your vertical pump, and your circuit-breaker scream
Long as ${stockListEn} lead the team, you and me could write a bad romance!
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!

[Post-Chorus Chant]
Rah, rah-ah-ah-ah
Roma, roma-ma
Gaga, ooh-la-la!
Want your bad, your bad romance!

[Verse 2: Aggressive Rapid-Fire Male Rapper Trading Bars with Diva Ad-libs, Heavy Sawtooth Bass!]
(Hard-Hitting Electro-Rap × Diva Counterpoint)
[Rapper] Yo! It's Stockholm syndrome on the trading floor, addicted to the pain
You pump five hundred at the open bell then dump two thousand in the afternoon rain
Watching the forum jinx call the bottom while my grandpa jumps out the family tree
Chanting "never sell a single share" till a five-minute scalp becomes a family heirloom to be
Yesterday configuring a Lamborghini, tonight eating instant noodles in the dark
Next morning ${stockListEn} gap up one percent and I'm all-in chasing the spark!
[Diva Vocal] Walk, walk, fashion baby! Work it, move that leverage crazy!
Walk, walk, passion baby! Work it, I'm a diamond-handed freak, baby!

[Bridge: Stripped-Back Dramatic Synth Pad & Whispered French-Style Theatrical Monologue Building to a Scream!]
[Diva Vocal, sultry theatrical whisper]
I want your alpha, I don't wanna be friends
J'veux ton amour, et je veux ta revanche (I want your green rally, and I want your short-squeeze revenge)
J'veux ton amour, I don't wanna be just a paper-trading tourist!
[Screaming Diva Belt + Rapper Hype]
No, I don't wanna be friends!
Want your liquidity, want your gamma squeeze, want your all-time high——!

[Chorus: Final Maximum Voltage Stadium Electro-Pop Climax, Key-Change High Notes!]
${hookLineEn}
I want your drama, the touch of your margin call
You and me could write a bad romance! (Oh-oh-oh-oh-oh!)
Oh-oh-oh-oh-oh, oh-oh-oh-oh, oh-oh-oh!
Caught in a bad romance!

[Outro: Iconic Stuttering Chant & Industrial Synth Slam Finale]
Rah, rah-ah-ah-ah!
Roma, roma-ma!
Gaga, ooh-la-la!
Want your bad, your bad romance! Market closed!
[End]`;

  return {
    zh: {
      title: "韭菜壞浪漫・被主力套牢的愛 (Caught in a Bad Romance)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI電音神曲】《韭菜壞浪漫 Caught in a Bad Romance》｜致敬 Lady Gaga 破十億神曲！「拉、拉抬、拉到漲停板！」(Official Audio)`,
        `《韭菜壞浪漫 (Caught in a Bad Romance)》｜「I want your 漲停, I want your 跌停！」暗黑歌劇電音 × 股市虐戀說唱 (${bpm} BPM)`,
        `被主力洗盤虐千百遍還是一開盤就初戀？當 Lady Gaga《Bad Romance》遇上台股美股地獄迷因 👑💔`
      ],
      ytDesc: `👑「Rah, rah-ah-ah-ah! 拉、拉抬、拉到漲停板！Roma, roma-ma! 融資、融券、軋、軋到天花板！Gaga, ooh-la-la! 砍在阿呆谷也捨不得放開這壞浪漫！」
致敬流行天后 Lady Gaga 全球破十億點擊傳奇神曲《Bad Romance》（參考網址：qrO4YZeyl0I），這首《韭菜壞浪漫・被主力套牢的愛 (Caught in a Bad Romance)》以 ${bpm} BPM 最具標誌性的巴洛克歌劇合成器前奏、狂暴工業鋸齒 Synth-Bass 與超洗腦「Rah-rah-ah-ah-ah」咒語，把散戶與主力莊家之間「虐我千百遍、待你如初戀」的股市斯德哥爾摩症候群唱到極致！
完美融合女王低沉戲劇唸唱、高亢 Diva 副歌、法語經典過門（"J'veux ton amour, et je veux ta revanche"）與硬派男聲電音快嘴 Rap（涵蓋股版冥燈、阿公從族譜跳出來、一張不賣變傳家寶、關燈吃麵 vs. 藍寶堅尼、處置股越關越大尾等爆笑迷因）！

🎧 曲風與編曲亮點：
• ${bpm} BPM 暗黑歌劇電音舞曲 (Dark Theatrical Synth-Pop / Electro-House) + 工業鋸齒重低音
• 超洗腦諧音開頭咒語：「Rah-rah（拉抬）、Roma-roma-ma（融資融券軋）、Gaga-ooh-la-la！」
• 女王戲劇高音副歌 × 男聲雙倍速電音快嘴 Rap × 經典法語唸白 Bridge 高潮

💬 你手上有哪一檔股票讓你陷入「被套牢卻捨不得砍的 Bad Romance」？在留言區貼出它的代號吧 👑💔！

#台股 #美股 #LadyGaga #BadRomance #股市迷因 #韭菜心聲 #電音饒舌 #台積電 #輝達 #鴻海 #漲停板 #SunoAI #AI音樂 #股票情歌`
    },
    en: {
      title: "韭菜壞浪漫・被主力套牢的愛 (Caught in a Bad Romance)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `韭菜壞浪漫 (Caught in a Bad Romance) | Lady Gaga Style Dark Synth-Pop × Wall Street Rap (${bpm} BPM)`,
        `"I Want Your Green Candles & I Want Your Red Crash!" 👑💔 Stock Market Bad Romance Anthem (Official AI Audio)`,
        `Rah-Rah-Rally to the Top! 🔥 When Lady Gaga's "Bad Romance" Meets Wall Street Degens (NVDA, TSMC)`
      ],
      ytDesc: `👑 "${hookLineEn}!"
Inspired by Lady Gaga's iconic electro-pop masterpiece "Bad Romance", this ${bpm} BPM dark theatrical synth-pop and hip-hop duet turns the toxic love-hate relationship between retail traders and market volatility (${stockListEn}) into a stadium club banger—complete with the "Rah-rah-ah-ah-ah" chant, industrial sawtooth bass, rapid-fire rap verses, and the dramatic French bridge!

#StockMarketRap #LadyGaga #BadRomance #SynthPop #WallStreetMemes #DiamondHands #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildMjThrillerPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "'Cause this is Thriller, Thriller night! 夜盤崩盤斷頭的午夜誰能逃得開";
  const hookLineEn =
    currentState.customHook ||
    "'Cause this is Thriller, Liquidation night! And no one's gonna save you from the margin beast about to strike";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Creaking Haunted Trading-Room Door, Midnight Wolf Howl, Heavy Footsteps & Iconic 118 BPM Minimoog Synth-Bass Groove Drops!]
[King-of-Pop Style High-Tenor Vocal & Rapper Ad-libs]
(Creak... Awooooo!)
Hee-hee! Ow!
凌晨十二點整，那斯達克與台指夜盤的鐘聲敲響……
你以為刪掉 APP 就能睡個好覺？今晚，斷頭怪獸要出來獵食了！
Let's groove!

[Verse 1: Sharp Percussive 80s Synth-Funk Male Vocal, Tight Funky Guitar Strums & LinnDrum Beat]
接近午夜十二點，某個邪惡的黑天鵝正潛伏在黑暗的Ｋ線裡
月光下，你看見那根閃崩三百點的長黑正讓你屏住呼吸
你想要按停損尖叫，但恐懼已經把你的手指徹底凍結在鍵盤上
你開始全身發抖，因為 ${stockList} 的五檔委買正一瞬間被主力抽光——
你把眼睛緊緊閉上，祈禱這只是一場假跌破的幻象！

[Pre-Chorus: Building 80s Brass Horn Stabs & Percussive Vocal Hiccups]
但身後傳來券商系統逼近的腳步聲 (Hee-hee!)
你的融資維持率正一步一步墜入深淵，時間已經來不及——！

[Chorus: Explosive 80s Synth-Funk Pop Anthem, Soaring High-Tenor + Zombie Choir Harmony!]
${hookLineZh}
沒有人能從莊家獵殺的怪獸爪下救你出來
You know it's Thriller, Margin-Call night!
你正在跟夜盤多空雙巴的死神正面對決，為了生存而戰
Inside a killer, Thriller tonight! (Ow!)

[Verse 2: Tight Rhythmic Funk-Rapper trading bars with King-of-Pop Ad-libs]
（80s 暗黑放克 Funk-Rap 疾速律動 Flow）
你聽見營業員奪命連環叩的電話門鈴在半夜作響
外資借券賣出的幽靈大軍正沿著破底的均線四處遊蕩
剛才還在股版跟著冥燈反指標高喊滿倉歐印、一張不賣奇蹟自來
下一秒大安森林公園的紙箱位與溫蒂漢堡的大夜班已經為你敞開
他們從阿呆谷底伸出冰冷的雙手，要把不設停損的散戶全部拉下水
唯有握緊鑽石般的交易紀律與對沖籌碼，才能在這場午夜驚魂裡全身而退！

[Chorus: Explosive 80s Synth-Funk Pop Anthem, Full Brass & Synth-Bass Drop!]
${hookLineZh}
沒有人能從莊家獵殺的怪獸爪下救你出來
You know it's Thriller, Margin-Call night!
你正在跟夜盤洗盤三千點的死神正面對決，為了翻身而戰
Ooh, Thriller, liquidation night!

[Bridge: Stripped-Back Creepy Synth Pad & Theatrical Deep Baritone "Vincent Price" Market-Maker Monologue]
[Sinister Deep Baritone Narrator - Vincent Price Style]
黑暗降臨在午夜的期貨交易室，倒數結算的午夜鐘聲已經逼近……
被套在山頂的水手與滿倉開槓桿的散戶四處逃竄，面對著無情的強制平倉令
凡是沒有風險底線的靈魂，都將在這根天地針下化為莊家的權利金……

[Rapper & Deep Narrator Call-and-Response]
[Narrator] 惡魔的空單正在逼近，要把你的維持率徹底吞噬
[Rapper] （反手鎖定 ${stockList} 底部爆量長紅，一舉軋穿空頭的墳墓！）
[Narrator] 今晚沒有人能替你補交割，除非你擁有看穿籌碼的靈魂
[Rapper] （在眾人恐懼顫慄的午夜，我們把空軍全數軋上外太空！）

[Chorus: Final Maximum Voltage 80s Funk-Pop Climax + High-Note Ad-libs!]
${hookLineZh}
因為今晚我能把任何暴跌危機化為抄底暴富的奇蹟
Girl, this is Thriller, Short-Squeeze night!
我會陪你殺穿這場最黑暗的夜盤風暴，直到漲停曙光升起！

[Outro: Iconic Vincent Price Sinister Spoken Word & Evil Laugh Finale]
[Sinister Deep Baritone Narrator]
當大盤冷卻、水銀燈熄滅，你以為自己終於逃過了今晚的洗盤……
但明早九點整集合競價開盤的鐘聲，將再次把你的心臟緊緊掐住……
Mwah-ha-ha-ha-ha! A-ha-ha-ha-ha-ha-ha!
[End]`;

  const lyricsEn = `[Intro: Creaking Haunted Trading-Room Door, Midnight Wolf Howl, Heavy Footsteps & Iconic 118 BPM Minimoog Synth-Bass Groove Drops!]
[King-of-Pop Style High-Tenor Vocal & Rapper Ad-libs]
(Creak... Awooooo!)
Hee-hee! Ow!
It's midnight on the futures desk, and the margin monster is prowling the chart...
You thought deleting the broker app would save you? Tonight is Liquidation Night!
Let's groove!

[Verse 1: Sharp Percussive 80s Synth-Funk Male Vocal, Tight Funky Guitar Strums & LinnDrum Beat]
It's close to midnight, and something evil's lurking on the futures screen
Under the moonlight, you see a flash-crash candle that almost stops your heart
You try to hit stop-loss, but terror takes the click before you make it
You start to freeze, as ${stockListEn} Level-two bids vanish right between your eyes
You're paralyzed!

[Pre-Chorus: Building 80s Brass Horn Stabs & Percussive Vocal Hiccups]
'Cause you hear the margin-call SMS slamming against your door (Hee-hee!)
And you realize there's nowhere left to hide on the trading floor—!

[Chorus: Explosive 80s Synth-Funk Pop Anthem, Soaring High-Tenor + Zombie Choir Harmony!]
${hookLineEn}
You know it's Thriller, Margin-Call night!
You're fighting for your portfolio inside a killer, whipsaw tonight! (Ow!)

[Verse 2: Tight Rhythmic Funk-Rapper trading bars with King-of-Pop Ad-libs]
(80s Dark Synth-Funk Rap Flow)
You hear the broker phone start to ring and know there's no more cash left to wire
You feel the HFT spoofing algos dragging your leveraged options into the fire
Yesterday you followed the forum jinx yelling "all-in YOLO, never sell a single share"
Now the Wendy's night-shift roster and the park cardboard box are waiting over there
They're out to hunt the paper hands closing in from every side
Only iron discipline and a gamma-squeeze hedge can keep your account alive!

[Chorus: Explosive 80s Synth-Funk Pop Anthem, Full Brass & Synth-Bass Drop!]
${hookLineEn}
You know it's Thriller, Margin-Call night!
You're fighting for your equity inside a killer, Thriller tonight!

[Bridge: Stripped-Back Creepy Synth Pad & Theatrical Deep Baritone "Vincent Price" Market-Maker Monologue]
[Sinister Deep Baritone Narrator - Vincent Price Style]
Darkness falls across the Wall Street floor; the midnight liquidation hour is close at hand...
Over-leveraged bagholders crawl in search of liquidity, to terrorize y'all's neighborhood
And whosoever shall be found without a stop-loss for getting down
Must stand and face the hounds of Margin Call—and rot inside a worthless 0DTE shell...

[Rapper & Deep Narrator Call-and-Response]
[Narrator] The foulest stench is in the air, the funk of forty thousand blown accounts
[Rapper] (Flipping the script on ${stockListEn} at the VWAP floor, squeezing the bears out the door!)
[Narrator] And grizzly short-sellers from every tomb are closing in to seal your doom
[Rapper] (While the zombies panic sell the bottom, we ride the short squeeze to the moon!)

[Chorus: Final Maximum Voltage 80s Funk-Pop Climax + High-Note Ad-libs!]
${hookLineEn}
'Cause I can squeeze the shorts harder than any ghoul would ever dare try
Thriller, Short-Squeeze night!
So let me hold your diamond hands and share a killer, parabolic ride tonight!

[Outro: Iconic Vincent Price Sinister Spoken Word & Evil Laugh Finale]
[Sinister Deep Baritone Narrator]
And though you fight to stay solvent, your maintenance ratio starts to shiver...
For no mere retail mortal can resist the evil of... the Midnight Margin Thriller!
Mwah-ha-ha-ha-ha! A-ha-ha-ha-ha-ha-ha!
[End]`;

  return {
    zh: {
      title: "顫慄夜盤・斷頭驚魂夜 (Margin-Call Thriller Night)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI神曲改編】《顫慄夜盤 Margin-Call Thriller Night》｜致敬 Michael Jackson 傳奇神曲！把午夜閃崩與融資斷頭唱成 80s 暗黑放克戰歌 (Official Audio)`,
        `《顫慄夜盤 (Margin-Call Thriller Night)》｜「'Cause this is Thriller, Margin-Call night!」Minimoog 放克 Bass × 莊家邪惡笑聲獨白 (${bpm} BPM)`,
        `半夜盯美股與台指夜盤必聽！當流行之王《Thriller 顫慄》遇上天地針洗盤與反手軋空 🧟🌕`
      ],
      ytDesc: `🧟「'Cause this is Thriller, Thriller night! 夜盤崩盤斷頭的午夜誰能逃得開！」
致敬流行之王 Michael Jackson 史上最暢銷傳奇神曲《Thriller (顫慄)》（參考網址：Thzt3Hi6ihM），這首《顫慄夜盤・斷頭驚魂夜 (Margin-Call Thriller Night)》完美還原了 ${bpm} BPM 最具標誌性的午夜狼嚎、木門嘎吱聲、傳奇 Minimoog 放克合成器 Bassline 與 80 年代爆發力銅管編曲！
將半夜十二點盯著美股與台指夜盤突遇黑天鵝閃崩、融資維持率逼近 130% 追繳令、股版冥燈反指標與刪 APP 睡公園的地獄迷因，化為張力十足的 80s Dark Synth-Funk × 饒舌舞台劇；結尾更重現了經典 Vincent Price 式「莊家低沉恐怖口白」與邪惡狂笑（Mwah-ha-ha-ha!）！

🎧 曲風與編曲亮點：
• ${bpm} BPM 經典 80s Minimoog 暗黑放克合成器 Bassline + LinnDrum 鼓機與銅管齊奏
• 流行之王高音律動唱腔（Hee-hee! Ow!）× 緊湊 Funk-Rap 雙軌交鋒
• 經典恐怖片旁白致敬：Vincent Price 式低音莊家午夜追繳獨白與邪惡狂笑 Outro

💬 你也曾在凌晨夜盤經歷過「顫慄之夜」嗎？在留言區分享你最驚險的一次夜盤操作吧 🌕🦇！

#台股 #美股 #MichaelJackson #Thriller #顫慄 #台指夜盤 #融資斷頭 #台積電 #輝達 #股市迷因 #80sFunk #SynthFunk #SunoAI #AI音樂`
    },
    en: {
      title: "顫慄夜盤 (Margin-Call Thriller Night)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Margin-Call Thriller Night | Michael Jackson "Thriller" Style 80s Synth-Funk × Wall Street Rap (${bpm} BPM)`,
        `"'Cause This Is Thriller, Liquidation Night!" 🧟🌕 Midnight Futures Flash-Crash Anthem (Official AI Audio)`,
        `When the Midnight Margin Monster Hunts Your Portfolio 🔥 80s Dark Synth-Funk Stock Market Parody`
      ],
      ytDesc: `🧟 "${hookLineEn}!"
Inspired by Michael Jackson's legendary 1982 masterpiece "Thriller", this ${bpm} BPM 1980s dark synth-funk and horror-rap crossover captures the midnight terror of watching futures flash-crash, Level-2 bids vanish, and margin-call alerts ring—complete with the iconic Minimoog bassline, brass stabs, and a sinister Vincent Price-style market-maker monologue and evil laugh finale!

#StockMarketRap #MichaelJackson #Thriller #80sSynthFunk #MarginCall #WallStreetMemes #NightSession #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildOneDBeautifulPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "Baby, you light up my account like nobody else! 那根漲停紅Ｋ讓我徹底淪陷";
  const hookLineEn =
    currentState.customHook ||
    "Baby, you light up my account like nobody else! The way you gap up gets me overwhelmed";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Bright Surf-Rock Electric Guitar Riff & Punchy Cowbell Beat, Sunny Beach Party Vibes!]
[Boyband Vocalist A & Rapper Hype]
One, two, three, four!
早盤九點鐘的陽光灑進交易室，今天不唱悲歌，我們只唱漲停板的多巴胺！
Let's go boys!

[Verse 1: Youthful Charismatic Male Vocal A & B trading lines, Palm-Muted Pop-Rock Guitar]
你總是低調在底部盤整，不知道自己有多迷人
每次看外資報告把你低估，我都忍不住笑出聲
你根本不需要投顧老師畫大餅，五日線一抬頭全場都目不轉睛
他們說你本益比太高別追，我卻看見你主升段最閃耀的靈魂！

[Pre-Chorus: Boyband Vocal C, Building Drums & Handclaps]
全市場都在盯著你的五檔委買跳動
只有你還安靜站在起漲點不為所動——

[Chorus: Full 5-Member Boyband Euphoric Harmony Explosion, Bright Power-Pop Guitars!]
${hookLineZh}
看你帶量突破頸線的那一瞬間
You don't know, oh-oh
You don't know you're parabolic!
如果只有散戶看得見你的護城河有多美
當你跳空鎖死一字線，空頭只能流眼淚
You don't know, oh-oh
You don't know you're beautiful!
That's what makes ${stockList} so beautiful!

[Verse 2: Playful Bouncy Boyband Pop-Rapper D & E trading rapid-fire bars]
（男團陽光活力雙人接力 Pop-Rap Flow）
Hey! 以前我也在無本當沖跟天地針長下影線裡被洗到頭暈
直到遇見了 ${stockList} 的黃金交叉，我的對帳單終於放晴
看那隔日沖分點在早盤九點半倒貨想要嚇退我的真心
我反手逢低加碼一張不賣，讓空軍在限空令下強制回補到懷疑人生
不用看聯準會臉色、不怕半夜關稅推文來敲門
當你亮起紅通通的漲停燈號，整個台北到那斯達克都為你沸騰！

[Chorus: Full 5-Member Boyband Euphoric Harmony Explosion!]
${hookLineZh}
看你帶量突破頸線的那一瞬間
You don't know, oh-oh
You don't know you're parabolic!
That's what makes ${stockList} so beautiful!

[Bridge: Sing-Along Handclap Breakdown & Boyband Rap Counterpoint]
[All Boys] Na-na-na-na-na-na, na-na-na! ([Rapper] 漲停鎖死十萬張排隊買單！)
[All Boys] Na-na-na-na-na-na! ([Rapper] 把空頭全部軋上陽光海灘！)
[Lead Tenor Solo, acoustic guitar strums]
Baby, 你點亮了我的交割帳戶，沒有任何一檔妖股能把你取代
回測月線不破的那個微笑，讓我決定滿倉抱緊你不放開——！

[Chorus: Final Maximum Dopamine Boyband Key-Change Climax, High-Note Ad-libs!]
${hookLineZh}
從阿呆谷底一路噴上歷史高點
You don't know, oh-oh
You don't know you're parabolic!
You don't know, oh-oh
That's what makes ${stockList} so beautiful!

[Outro: Iconic Surf-Rock Guitar Riff Finale & Cheering]
[All Boys]
Na-na-na-na-na-na!
You light up my account! 漲停漂亮收盤！
[End]`;

  const lyricsEn = `[Intro: Iconic Bright Surf-Rock Electric Guitar Riff & Punchy Cowbell Beat, Sunny Beach Party Vibes!]
[Boyband Vocalist A & Rapper Hype]
One, two, three, four!
Nine-thirty AM sunshine hitting the trading screens—no sad drawdown songs today, pure breakout dopamine!
Let's go boys!

[Verse 1: Youthful Charismatic Male Vocal A & B trading lines, Palm-Muted Pop-Rock Guitar]
You're consolidating quiet at the base, don't know what you're worth
Every time the Wall Street analysts downgrade you, it's the funniest thing on earth
You don't need no CNBC hype-man, one green candle and you steal the show
Everyone says you're overbought today, I can't wait to watch your multiple grow!

[Pre-Chorus: Boyband Vocal C, Building Drums & Handclaps]
Every whale in the room is staring at your Level-two order book glow
And you're just sitting at the breakout line ready to blow—

[Chorus: Full 5-Member Boyband Euphoric Harmony Explosion, Bright Power-Pop Guitars!]
${hookLineEn}
When you rip right through resistance at the opening bell
You don't know, oh-oh
You don't know you're parabolic!
If only you saw what the diamond hands can see
You'll understand why I'm all-in on this buying spree
Right now I'm looking at my screen and I can't believe
You don't know, oh-oh
You don't know you're beautiful!
That's what makes ${stockListEn} so beautiful!

[Verse 2: Playful Bouncy Boyband Pop-Rapper D & E trading rapid-fire bars]
(Bouncy Boyband Pop-Rap Relay Flow)
Yo! Used to get shaken out by stop-hunt lower wicks and zero-day chop
Until I locked onto ${stockListEn} golden cross heading straight to the top
Let the overnight whales dump at nine-thirty thinking we're gonna fold
We scoop the dip with a smile on our face, turning every share into gold
Don't care about the midnight tariff tweets or the hawkish Fed talk tonight
When your ticker flashes green across the board, everything feels so right!

[Chorus: Full 5-Member Boyband Euphoric Harmony Explosion!]
${hookLineEn}
When you rip right through resistance at the opening bell
You don't know, oh-oh
You don't know you're parabolic!
That's what makes ${stockListEn} so beautiful!

[Bridge: Sing-Along Handclap Breakdown & Boyband Rap Counterpoint]
[All Boys] Na-na-na-na-na-na, na-na-na! ([Rapper] Hundred-thousand buy orders queued at the top!)
[All Boys] Na-na-na-na-na-na! ([Rapper] Short squeeze summer party never gonna stop!)
[Lead Tenor Solo, stripped-back guitar]
Baby, you light up my brokerage account like nobody else in the game
That bounce off the Fibonacci support made me forget every margin-call pain—!

[Chorus: Final Maximum Dopamine Boyband Key-Change Climax, High-Note Ad-libs!]
${hookLineEn}
From the bottom of the valley to the all-time high bell
You don't know, oh-oh
You don't know you're parabolic!
You don't know, oh-oh
That's what makes ${stockListEn} so beautiful!

[Outro: Iconic Surf-Rock Guitar Riff Finale & Cheering]
[All Boys]
Na-na-na-na-na-na!
That's what makes my portfolio beautiful! Market closed!
[End]`;

  return {
    zh: {
      title: "那根漲停讓我淪陷 (What Makes My Portfolio Beautiful)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI多巴胺饒舌】《What Makes My Portfolio Beautiful》｜致敬 One Direction 破十億神曲！把漲停板唱成陽光男團情歌 (Official Audio)`,
        `《那根漲停讓我淪陷》｜「Baby, you light up my account like nobody else!」衝浪電吉他 × 男團接力 Pop-Rap (${bpm} BPM)`,
        `帳面收紅必聽的快樂神曲！當 One Direction《What Makes You Beautiful》遇上台積電與輝達噴出 🏖️✨`
      ],
      ytDesc: `🏖️「Baby, you light up my account like nobody else! 那根漲停紅Ｋ讓我徹底淪陷！You don't know you're parabolic!」
誰說股票歌一定要苦大仇深？致敬英國傳奇男團 One Direction 全球破十億點擊代表作《What Makes You Beautiful》，這首《What Makes My Portfolio Beautiful (那根漲停讓我淪陷)》以 ${bpm} BPM 最經典的陽光衝浪搖滾電吉他 Riff 與青春四四拍鼓點，把你手上的核心飆股（${stockList}）當成暗戀對象來告白！
結合五人男團輪流接力主唱、中段活力雙人 Pop-Rap 快嘴，以及超洗腦的「Na-na-na-na-na-na」漲停沙灘派對大合唱，一秒注入滿滿股市多巴胺！

🎧 曲風與編曲亮點：
• ${bpm} BPM 陽光衝浪電吉他 Riff (Surf-Rock Guitar) + 青春 Power-Pop 真鼓與拍手節奏
• 五人男團和聲 × 俏皮接力 Melodic Pop-Rap 主歌
• 超洗腦多巴胺副歌：「You light up my account like nobody else! You don't know you're parabolic!」

💬 今天哪一檔股票「點亮了你的帳戶」？在留言區對你的愛股大聲告白吧 ✨！

#台股 #美股 #OneDirection #WhatMakesYouBeautiful #多巴胺音樂 #男團饒舌 #PopRap #台積電 #輝達 #鴻海 #漲停板 #SunoAI #AI音樂 #股票情歌`
    },
    en: {
      title: "那根漲停讓我淪陷 (What Makes You Parabolic)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `What Makes You Parabolic (You Light Up My Account) | One Direction Style Boyband Pop-Rock × Stock Rap (${bpm} BPM)`,
        `"Baby, You Light Up My Account Like Nobody Else!" 🏖️✨ Feel-Good Bull Market Anthem (Official AI Audio)`,
        `When a 2010s Boyband Sings a Love Song to Their Breakout Stocks 🔥 "What Makes You Parabolic" (NVDA, TSMC)`
      ],
      ytDesc: `🏖️ "${hookLineEn}! You don't know, oh-oh, you don't know you're parabolic!"
Inspired by One Direction's iconic power-pop smash hit "What Makes You Beautiful", this ${bpm} BPM sunshine surf-rock and boyband pop-rap anthem turns a breakout bull run on ${stockListEn} into an irresistible feel-good love song complete with five-part harmonies, bouncy rap verses, and a "Na-na-na" short-squeeze beach party bridge!

#StockMarketRap #OneDirection #WhatMakesYouBeautiful #PowerPop #BoybandRap #BullMarket #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildBonJoviMyLifePackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "It's my life! 這是我的盤，It's now or never! 我絕不白活一場";
  const hookLineEn =
    currentState.customHook ||
    "It's my trade! And it's now or never! I ain't gonna hold forever";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Iconic Talk-Box Wah-Wah Distorted Electric Guitar Riff (Bow-wow-wow!), Massive Stadium Drums Drop!]
[Powerhouse Raspy Rock Vocal & Rapper Hype]
Yeah! Bow-wow-wow!
從台北早盤九點鐘，到華爾街那斯達克不眠夜！
我的籌碼我做主！Turn the amps up! Let's rock!

[Verse 1: Palm-Muted Chugging Rock Guitar & Driving Bass, Fierce Rap-Rock Male Vocal]
這不是投顧老師寫好的劇本，更不是給膽小鬼玩的練習題
螢幕上紅綠Ｋ線像心電圖狂跳，${stockList} 在盤面上呼風喚雨
Tommy 以前在融資斷頭裡押上全部身家，被天地針洗出局在公園嘆氣
Gina 在夜盤暴跌兩千點時咬緊牙關，守住維持率底線等黎明升起
（Rap-Rock 疾速連押加速）
外資借券賣出幾萬張想把散戶壓在地板摩擦
高頻演算法在五檔委買瞬間抽單玩弄真假
但我的手指按在買進鍵上從來不會發抖害怕
自己選的賽道、自己扛的槓桿，就算天塌下來我也要親手把空頭打垮！

[Pre-Chorus: Building Drum Roll & Distorted Guitar Chord Crescendo]
我的心像滿載運轉的 AI 算力機房
頂開所有均線壓力的高牆
堅守我的交易信仰，絕不退讓——！

[Chorus: Explosive Stadium Hard-Rock Anthem, Raspy Rock Tenor + 50,000 Crowd Gang Vocals!]
${hookLineZh}
我只想在破頂的主升段裡輝煌！
(It's my life!)
我的信念像 ${stockList} 的護城河一樣開闊堅強
像老船長掌舵穿越千點洗盤的巨浪
I just want to trade while I'm alive!
(It's my life!)

[Talk-Box Wah-Wah Guitar Riff Interlude: Bow-wow-wow!]

[Verse 2: Aggressive Rap-Rock Male Vocal, Tight Punchy Arena Rock Groove]
這首歌獻給每一個在暴跌三千點時依然沒砍在阿呆谷底的孤勇者
獻給那些自己畫趨勢線、自己算費波南希、不聽明牌不跟風的硬骨頭
當關稅黑天鵝半夜突襲、當聯準會鷹派發言讓全場發抖
你敢不敢在萬眾恐慌的時刻逆勢扣下扳機、跟主升段生死與共？

[Pre-Chorus: Maximum Stadium Build-Up]
不向莊家低頭，不對震盪求饒
要麼不進場，要麼就一路軋上雲霄——！

[Chorus: Explosive Stadium Hard-Rock Anthem, Full Arena Sing-Along!]
${hookLineZh}
我不在乎空頭設下多少圈套！
(It's my life!)
我的帳戶由我自己親手打造
迎著黃金交叉的長紅一路狂飆
I just want to win while I'm alive!

[Guitar Solo: Soaring Melodic Stadium Hard-Rock Electric Guitar Solo with Talk-Box Wah-Wah Climax!]

[Bridge: Stripped-Back Bass & Stadium Stomp-Clap Beat, Rapper & Rock Vocal Call-and-Response]
[Rapper] 你是要聽別人的明牌當一輩子韭菜，還是自己握緊方向盤？
[Rock Vocal] Better stand tall when they're calling you out!
[Rapper] 面對追繳、面對洗盤，不彎腰、不認輸、不折斷！
[Rock Vocal] Don't bend, don't break, baby, don't back down!

[Chorus: Final Maximum Adrenaline Stadium Explosion, Key Change High-Note Belt!]
${hookLineZh}
And I ain't gonna live forever!
我只要在破頂的歷史高點被銘記！
(It's my life!)
握緊 ${stockList} 的最後底牌
It's now or never!
I just want to trade while I'm alive!

[Outro: Iconic Talk-Box Guitar Riff & Crashed Cymbals Finale]
[Rock Vocal]
It's my life! 我的盤面我做主！
It's now or never! 破頂封王！
[End]`;

  const lyricsEn = `[Intro: Iconic Talk-Box Wah-Wah Distorted Electric Guitar Riff (Bow-wow-wow!), Massive Stadium Drums Drop!]
[Powerhouse Raspy Rock Vocal & Rapper Hype]
Yeah! Bow-wow-wow!
From the Taipei opening bell to the Wall Street midnight floor!
My capital, my conviction! Turn it up! Let's go!

[Verse 1: Palm-Muted Chugging Rock Guitar & Driving Bass, Fierce Rap-Rock Male Vocal]
This ain't a paper-trading demo account, this ain't no practice round
Candlesticks flashing like a heartbeat monitor while ${stockListEn} shake the ground
Tommy used to blow his paycheck chasing zero-day options in the dark
Gina held the line through a two-thousand-point crash waiting for the morning spark
(Rap-Rock Double-Time Surge)
Hedge funds short-lending millions tryna crush the retail dream
HFT algos spoofing Level-two bids inside the machine
But my finger on the trigger never trembles at the open bell
My own thesis, my own risk—I'll ride this breakout straight through hell!

[Pre-Chorus: Building Drum Roll & Distorted Guitar Chord Crescendo]
My heart is like an open highway of AI compute power
Breaking through the resistance wall in the darkest hour
Standing my ground, I will never back down—!

[Chorus: Explosive Stadium Hard-Rock Anthem, Raspy Rock Tenor + 50,000 Crowd Gang Vocals!]
${hookLineEn}
I just want to ride the breakout wave while I'm alive!
(It's my trade!)
My conviction is like the silicon shield beside the open highway
Like Frankie said, I did it my way
I just want to trade while I'm alive!
(It's my life!)

[Talk-Box Wah-Wah Guitar Riff Interlude: Bow-wow-wow!]

[Verse 2: Aggressive Rap-Rock Male Vocal, Tight Punchy Arena Rock Groove]
This is for the ones who stood their ground when the index dropped three grand
For the diamond-handed warriors who drew their own Fibonacci plan
When midnight tariff headlines hit and hawkish Fed speakers roar
Will you fold in the panic or buy the blood on the trading floor?

[Pre-Chorus: Maximum Stadium Build-Up]
No bowing to the market makers, no begging for a break
All-in on the golden cross, everything's at stake—!

[Chorus: Explosive Stadium Hard-Rock Anthem, Full Arena Sing-Along!]
${hookLineEn}
I ain't gonna fold under the short-seller pressure!
(It's my trade!)
My portfolio, my discipline, my way
Riding ${stockListEn} into the break of day
I just want to win while I'm alive!

[Guitar Solo: Soaring Melodic Stadium Hard-Rock Electric Guitar Solo with Talk-Box Wah-Wah Climax!]

[Bridge: Stripped-Back Bass & Stadium Stomp-Clap Beat, Rapper & Rock Vocal Call-and-Response]
[Rapper] Are you gonna follow fake gurus like a sheep, or captain your own ship tonight?
[Rock Vocal] Better stand tall when the margin calls bite!
[Rapper] Through the stop-hunt wicks and the volatility storm—never fold!
[Rock Vocal] Don't bend, don't break, baby, don't back down!

[Chorus: Final Maximum Adrenaline Stadium Explosion, Key Change High-Note Belt!]
${hookLineEn}
I just want to ride the all-time high while I'm alive!
(It's my life!)
Like Frankie said, I traded my way!
It's now or never!
I just want to trade while I'm alive!

[Outro: Iconic Talk-Box Guitar Riff & Crashed Cymbals Finale]
[Rock Vocal]
It's my life! It's my trade!
It's now or never! Market conquered!
[End]`;

  return {
    zh: {
      title: "It's My Life・我的盤面我做主 (Now or Never)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI搖滾饒舌】《It's My Life・我的盤面我做主》｜致敬 Bon Jovi 傳奇搖滾神曲！Talk-Box 電吉他 × 台美股破頂戰歌 (Official Audio)`,
        `《It's My Life (It's Now or Never!)》股市熱血版｜「這是我的盤，我絕不白活一場！」體育館硬式搖滾 × Rap-Rock (${bpm} BPM)`,
        `開盤前聽這首直接腎上腺素狂飆！當 Bon Jovi《It's My Life》遇上台積電與輝達主升段 🎸🔥`
      ],
      ytDesc: `🎸「It's my life! 這是我的盤，It's now or never! 我絕不白活一場！我只想在破頂的主升段裡輝煌！」
致敬搖滾傳奇天團 Bon Jovi 跨越世代的體育館聖歌《It's My Life》，這首《It's My Life・我的盤面我做主》以 ${bpm} BPM 最具標誌性的 Talk-Box 哇音失真電吉他 Riff（Bow-wow-wow!）與炸裂真鼓揭開序幕！
將原曲中傳奇人物 Tommy & Gina 的奮鬥故事，改編為散戶在融資追繳、天地針洗盤與千點震盪中浴火重生、不聽投顧明牌、自己掌握交易紀律與 ${stockList} 護城河的熱血 Rap-Rock 戰歌！

🎧 曲風與編曲亮點：
• ${bpm} BPM 2000 年代體育館硬式搖滾 (Stadium Hard Rock) × 硬派 Rap-Rock 節奏主歌
• 經典 Talk-Box 哇音電吉他 Riff + 悶音電吉他推進 (Palm-Muted Chugs)
• 萬人體育館嘶吼大合唱副歌：「It's my life! It's now or never! Don't bend, don't break, baby, don't back down!」

💬 你的帳戶由你自己做主！在留言區刷一排「It's My Life! It's Now or Never! 🎸🔥」！

#台股 #美股 #ItsMyLife #BonJovi #搖滾饒舌 #RapRock #交易員戰歌 #台積電 #輝達 #鴻海 #SunoAI #AI音樂 #股票音樂 #熱血搖滾`
    },
    en: {
      title: "It's My Life・我的盤面我做主 (It's My Trade)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `It's My Trade (It's Now or Never!) | Bon Jovi Style Stadium Hard-Rock × Wall Street Rap-Rock Anthem (${bpm} BPM)`,
        `"It's My Trade, And It's Now or Never!" 🎸 Talk-Box Guitar Riff × Trader Conviction Rock Anthem (Official AI Audio)`,
        `Don't Bend, Don't Break, Don't Back Down 🔥 "It's My Trade" | Arena Rock Stock Market Song (NVDA, TSMC)`
      ],
      ytDesc: `🎸 "${hookLineEn}! I just want to ride the breakout wave while I'm alive!"
Inspired by Bon Jovi's legendary 2000s stadium rock anthem "It's My Life", "It's My Trade (It's Now or Never)" packs a ${bpm} BPM talk-box wah-wah distorted guitar riff, palm-muted rap-rock verses about Tommy and Gina surviving market shakeouts, and an explosive arena chorus celebrating trader independence and conviction on ${stockListEn}.

#StockMarketRap #BonJovi #ItsMyLife #ArenaRock #RapRock #TraderAnthem #WallStreet #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildProdigalReturnPackage(p, bpm, flags) {
  const hookLineZh =
    currentState.customHook ||
    "菸一支一支一支地點，酒一杯一杯一杯地乾，單一張一張一張地敲，停損一筆一筆一筆地砍";
  const hookLineEn =
    currentState.customHook ||
    "Cigarettes lit one by one, whiskey shots downed one by one, margin orders clicked one by one";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Weeping Vintage Blues Electric Guitar Solo & Warm Hammond Organ Chords, Rain & Neon Izakaya Ambience]
[Raspy Weathered Taiwanese Rock Male Vocal (EggPlantEgg style), raw emotional gravelly voice]
${hookLineZh}
請你要體諒我，我酒量不好賣給我衝康
時間一天一天一天地走，汗一滴一滴一滴地流
有一天，咱都老，帶某子一起，浪子回頭……

[Verse 1: Raspy Blues Rock Vocal & Street-Poet Rapper, Taiwanese Hokkien & Mandarin blend]
親愛的，可愛的，英俊的，少年股神朋友
垃圾的，沒品的，沒路用的，追高殺低那個我
佇這個五檔跳動的無情早盤
看著 ${stockList} 開高走低，我的心肝一直抖
以前總以為滿倉當沖，就能翻身做大爺
結果一根天地針長下影線，把我的嫁妝本全部洗乾
營業員打電話來催交割，我躲在熱炒店的廁所不敢接
看著鏡子裡通紅的目睭，才知影什麼叫作散戶的悲哀

[Verse 2: Gritty Taiwanese Street Storytelling Male Rapper, raw emotional boom-bap rock flow]
（台式江湖浪子走心饒舌 — 國台語氣口交錯）
拎北以前在股版也是喊水會結凍，每天看那斯達克夜盤當作在逛夜市
聽投顧老師畫大餅、跟隔日沖分點搶帽子，以為財富自由只是幾根漲停板的事
${flags.hasWhipsaw ? "誰知影昨天暴漲三千點還在開香檳，今天關稅利空重挫兩千點直接送進加護病房" : "誰知影昨天跳空創高還在開香檳，今天外資借券倒貨直接把多軍送進加護病房"}
融資維持率跌破一百三的那封簡訊，比寒流半夜的冷風還要刺骨冰涼
看著某子熟睡的臉龐，我把當沖的槓桿一筆一筆關掉
浪子回頭不是離開這片市場，是學會不再把身家當作賭場的籌碼亂拋
鎖定 ${stockList} 的基本面護城河，守住五線合一與交易紀律的底線
這一次，我不做少年賭徒，我要做能帶家人平安上岸的掌舵手！

[Chorus: Maximum Raspy Rock Vocal & Tavern Gang-Vocal Sing-Along, Heavy Live Drums & Crying Guitar]
${hookLineZh}
請主力體諒我，我本金不多賣給我洗盤
Ｋ線一根一根一根地走，淚一滴一滴一滴地流
有一天，咱都老，抱緊核心持股，浪子回頭！

[Guitar Solo: Epic Weeping Twin-Electric-Guitar Blues Rock Solo with Screaming Bends & Hammond Organ Swell]

[Bridge: Raspy Vocal Screaming Belt & Rapper Overlapping Oath, Raw Live Stadium Emotion]
[Raspy Rock Vocal] 時間一天一天一天地走——汗一滴一滴一滴地流——！
[Rapper] （戒掉無本當沖的毒，戒掉追高殺低的狂！看MACD底背離亮起紅燈，時間的複利會還我們公道！）
[Raspy Rock Vocal] 有一天——咱都老——！
[Rapper] （走過阿呆谷底的滄桑，握緊 ${stockList} 的信仰，散戶浪子終究會破頂回頭！）

[Outro: Slow Acoustic Guitar Strums & Weeping Electric Guitar Fade Out]
[Raspy Rock Vocal]
菸一支一支一支地點…… 酒一杯一杯一杯地乾……
有一天，咱都老…… 浪子回頭……
[Rapper]
少年股神下台一鞠躬，價值投資浪子回頭。收盤。
[End]`;

  const lyricsEn = `[Intro: Weeping Vintage Blues Electric Guitar Solo & Warm Hammond Organ Chords, Late-Night Tavern Ambience]
[Raspy Weathered Blues-Rock Male Vocal, raw whisky-soaked gravelly voice]
${hookLineEn}
Stop-losses cut one by one, please have mercy on my fragile account tonight
Candles ticking day by day, cold sweat dripping drop by drop
Someday when we all grow old, taking our families home... the prodigal trader returns...

[Verse 1: Raspy Blues-Rock Vocal, intimate and weathered confession]
My dear, my reckless, my handsome young bull-market friend
And the foolish, greedy, broken gambler I became in the end
Under the merciless neon glow of the nine-AM opening bell
Watching ${stockListEn} gap up and fade into a red candle hell
Used to think full-margin scalping would buy me a mansion on the hill
Until one wicked stop-hunt lower wick drained the last dollar in my till
Hiding in the diner bathroom while the broker's margin-call phone rings loud
Staring at my bloodshot eyes in the mirror, far away from the cheering crowd

[Verse 2: Gritty Street-Poet Male Rapper, raw emotional blues-rock boom-bap flow]
(Heartland Blues-Rock Storytelling Rap — Raw Remorse & Redemption)
I used to talk big on the forums like I owned the Nasdaq night session floor
Chasing overnight whales at nine-thirty, begging the leverage gods for more
Three thousand points up yesterday popping champagne, two thousand down today in the pouring rain
130 percent maintenance liquidation text cutting deeper than a rusty chain
Looking at my family sleeping in the next room, I finally closed the reckless leverage tab
Being a prodigal trader returning doesn't mean quitting—it means burying the gambler's habit I had
Locking onto the real silicon moat of ${stockListEn}, respecting the moving averages and the trend
No longer a zero-day lotto addict—I'm building compounding wealth that lasts till the end!

[Chorus: Maximum Raspy Rock Vocal & Tavern Gang-Vocal Sing-Along, Heavy Live Drums & Crying Guitar]
${hookLineEn}
Market makers hear my plea, don't shake out the last conviction in me
Candles ticking day by day, tears falling drop by drop along the way
Someday when we all grow old, holding our core positions... back here again!

[Guitar Solo: Epic Weeping Twin-Electric-Guitar Blues Rock Solo with Screaming Bends & Hammond Organ Swell]

[Bridge: Raspy Vocal Screaming Belt & Rapper Overlapping Oath, Raw Live Stadium Emotion]
[Raspy Rock Vocal] Time keeps rolling day by day—sweat keeps falling drop by drop—!
[Rapper] (Burn the FOMO addiction, bury the reckless leverage! MACD divergence flashing green from the valley floor!)
[Raspy Rock Vocal] Someday—when we all grow old—!
[Rapper] (From the ashes of the margin call, holding ${stockListEn} to the all-time high, the prodigal trader returns!)

[Outro: Slow Guitar Strums & Weeping Blues Lead Fade Out]
[Raspy Rock Vocal]
Cigarettes lit one by one... whiskey shots downed one by one...
Someday when we all grow old... back here again...
[Rapper]
The gambler steps down, the disciplined trader returns. Market closed.
[End]`;

  return {
    zh: {
      title: "散戶回頭 (Back to the Charts Again)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI台式搖滾饒舌】《散戶回頭》｜致敬茄子蛋〈浪子回頭〉！「菸一支一支地點，單一張一張地敲…」唱哭全網當沖客 (Official Audio)`,
        `《散戶回頭（浪子回頭股市版）》｜「請主力體諒我，我本金不多賣給我洗盤！」沙啞菸酒嗓 × 台語走心說唱 (${bpm} BPM)`,
        `當沖輸到躲廁所不敢接營業員電話？聽完這首《散戶回頭》戒掉賭徒心態，抱緊台積電浪子回頭 🚬🍺`
      ],
      ytDesc: `🚬「菸一支一支一支地點，酒一杯一杯一杯地乾，單一張一張一張地敲，停損一筆一筆一筆地砍！請主力體諒我，我本金不多賣給我洗盤……」
致敬華語破億神曲、茄子蛋 EggPlantEgg 經典代表作《浪子回頭 (Back Here Again)》，這首《散戶回頭》以 ${bpm} BPM 催淚至極的藍調雙電吉他 Solo 與復古 Hammond 風琴揭開序幕！
結合阿斌式極致沙啞滄桑的菸酒嗓大合唱，與國台語交錯的台式江湖浪子走心 Rap，把一個曾經沉迷無本當沖、追高殺低、在暴漲暴跌與融資維持率 130% 追繳中遍體鱗傷的少年賭徒，最終為了家人（「帶某子一起，浪子回頭」）戒掉浮躁槓桿、回歸 ${stockList} 基本面與交易紀律的救贖故事唱得淋漓盡致！

🎧 曲風與編曲亮點：
• ${bpm} BPM 台式滄桑藍調搖滾 (Taiwanese Indie Blues Rock) × 走心敘事說唱
• 復古 Hammond B3 風琴 + 結尾靈魂雙電吉他哭腔 Solo
• 國台語氣口交錯：「親愛的、可愛的、英俊的少年股神朋友，垃圾的、沒品的、追高殺低那個我……」

💬 你也曾在股海裡衝動當沖、如今學會「浪子回頭」守住紀律了嗎？在留言區敬自己一杯：「有一天，咱都老，浪子回頭 🍺」！

#台股 #美股 #浪子回頭 #茄子蛋 #台語搖滾 #台式饒舌 #當沖 #散戶心聲 #台積電 #輝達 #鴻海 #SunoAI #AI音樂 #股票饒舌`
    },
    en: {
      title: "散戶回頭 (Back to the Charts Again)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Back to the Charts Again (Prodigal Trader) | Raspy Blues-Rock × Heartfelt Trader Redemption Rap (${bpm} BPM)`,
        `"Cigarettes Lit One by One, Margin Orders Clicked One by One..." 🚬🍺 Prodigal Trader Anthem (Official AI Audio)`,
        `When Weeping Blues Guitar Meets Wall Street Confession 🔥 "Back to the Charts Again" (TSMC, NVDA)`
      ],
      ytDesc: `🚬 "${hookLineEn}..."
Inspired by EggPlantEgg's iconic blues-rock anthem "Back Here Again (浪子回頭)", this ${bpm} BPM heartland blues-rock and storytelling rap crossover pairs weeping vintage Stratocaster guitar solos and warm Hammond organ chords with a whisky-soaked raspy chorus and a raw, redemptive rap verse about leaving reckless day-trading behind for disciplined conviction on ${stockListEn}.

#StockMarketRap #EggPlantEgg #BackHereAgain #BluesRockRap #TraderRedemption #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildYouTooRapperPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "他也少年股神，你也少年股神，怎麼打開股版全都是少年股神";
  const hookLineEn = currentState.customHook || "He's a trading guru, you're a trading guru, everybody online is a trading guru";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達、鴻海";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC, Nvidia, Foxconn";

  const lyricsZh = `[Intro: Quirky Bouncy Brass Horn Loop, Classic Boom-Bap Drums, Turntable DJ Scratches]
[Rapper A (Gem style), sarcastic theatrical conversational tone with comedic timing]
哎呀，現在這年頭啊，只要大盤漲個兩天
我身邊做美髮的、開計程車的、連樓下賣早餐的阿姨
拿著手機畫兩條斜線，都跟我說他是「全職操盤手」了！
來，音響師傅給點動靜，咱們好好聊一聊——Let's go!

[Verse 1: Rapper A (Gem style), witty humorous northern roast flow, bouncy brass boom-bap]
自從看了兩集財經網紅的短影音
你把K線圖當成了算命的紫微斗數經
學會了「黃金交叉」「費波南希」幾個專有名詞
就在同學會群組裡指點江山裝得像個大師
漲停板的時候你說「早跟你們講過我有內線」
跌停板的時候你說「這叫主力洗盤價值浮現」
曬出來的對帳單永遠只截圖賺錢的那一筆
被套在山頂的 ${stockList} 怎麼從來不見你提起？
開個付費訂閱群、取個英文名叫什麼 Alpha Trader
結果無本當沖虧掉三個月房租還在那裡裝 Winner
一聊就是巴菲特、索羅斯跟華爾街的宏觀大局
一看交割戶頭餘額，連T加2的零頭都湊不齊！

[Chorus: Catchy Sarcastic Sing-Along Gang Vocal Hook, Bouncy Horns & Crowd Laughter]
${hookLineZh}
只買了一百股零股，講話像控股幾百億的財閥大神
他也少年股神，你也少年股神
牛市裡人人都是巴菲特，退潮了才知誰在公園裸泳過冬！

[Beat Switch! Turntable Scratch Stop — Sudden Drop into Dark Heavy Hardcore 808 Boom-Bap!]
[Rapper B (PACT style), deep aggressive authoritative voice]
Hold up! 把那嬉皮笑臉的伴奏給我關了！
前面老舅給你們留點面子，現在換我派克特來講點真話（Real Talk）！Listen!

[Verse 2: Rapper B (PACT style), explosive double-time hardcore technical fast-flow, multi-syllable rhyme barrage]
（派克特式硬核重拍技術流快嘴 — 火力全開 Real Talk）
別再拿模擬倉的截圖出來騙那些剛入市的菜鳥散戶
真正的交易室裡沒有神話，只有白紙黑字的風險控管與殘酷
你們只看到別人滿倉翻倍的慶功酒，卻沒看過凌晨三點回測十年數據的孤獨
當高頻演算法在毫秒之間抽走五檔委買，你那套看圖說故事的指標拿什麼去堵？
我敬重每一個用真金白銀在盤面裡跌倒、自己爬起來寫交易日誌的戰士
而不是那些靠賣課割韭菜、在漲停板後面馬後炮的騙子
看看 ${stockList} 的基本面與供應鏈護城河，哪一個不是千錘百鍊的產業周期
真正的操盤手在暴跌兩千點時守住維持率底線，在萬眾恐慌時安靜扣下扳機
尊重市場、敬畏槓桿，把那些浮誇的頭銜全部給我摘掉
能在空頭與多頭的絞肉機裡活過十個年頭，那才叫真正的驕傲！

[Bridge: Rapper A & Rapper B Trading Rapid-Fire Bars Back-and-Forth]
[Rapper A] 老師老師，明天哪支會漲停？（[Rapper B] 先看懂你的停損點設在哪裡！）
[Rapper A] 大神大神，這根下影線是不是見底？（[Rapper B] 沒量沒籌碼的幻想只會害死你自己！）
[Rapper A] 哎呀，原來不是買了麥克風就叫 Rapper——
[Rapper B] 更不是開了證券戶，就叫少年股神！

[Chorus: Full Riot Live Crowd Chant, Brass Horns + Heavy 808 Sub-Bass Combined]
${hookLineZh}
收起你的馬後炮，市場只認實力不認人
他也少年股神，你也少年股神
真金白銀見真章，看誰能站到最後收盤時分！

[Outro: DJ Scratch Solo & Crowd Cheering]
[Rapper A]
哈哈，不好意思啊各位股神，今天沒傷著你們的維持率吧？
[Rapper B]
Respect the market. Keep it real. 收盤！
[End]`;

  const lyricsEn = `[Intro: Quirky Bouncy Brass Horn Loop, Classic Boom-Bap Drums, Turntable DJ Scratches]
[Rapper A, sarcastic theatrical conversational tone with comedic timing]
Man, these days the market goes up for two days straight
And suddenly my barber, my Uber driver, and my cousin who just downloaded a trading app yesterday
Are all putting "Full-Time Hedge Fund Genius" in their bio!
DJ, drop that beat—let's talk about it!

[Verse 1: Rapper A, witty humorous roast flow, bouncy brass boom-bap]
Watched two TikTok videos on candlestick charts last night
Now you're drawing random triangles like a Wall Street fortune-teller site
Learned the words "Fibonacci" and "Golden Cross" at noon
By 2 PM you're charging fifty bucks a month for a Discord room
When it pumps you say "I called the bottom, told y'all I had the play"
When it dumps you say "Just a healthy shakeout, institutional accumulation day"
Cropping your screenshot so we only see the one green trade you made
While your bagholding shares of ${stockListEn} slowly fade
Calling yourself an Alpha Whale with a rented Lamborghini pic
While a single tick of day-trade slippage makes your stomach sick
Talking macro-economics like you're dining with Jerome Powell tonight
While your T-plus-two settlement account doesn't have a dollar in sight!

[Chorus: Catchy Sarcastic Sing-Along Gang Vocal Hook, Bouncy Horns & Crowd Energy]
${hookLineEn}
Holding zero-point-one fractional shares, talking like a billionaire mogul crew
He's a trading guru, you're a trading guru
Everybody's Warren Buffett in a bull run till the tide goes out on you!

[Beat Switch! Turntable Scratch Stop — Sudden Drop into Dark Heavy Hardcore 808 Boom-Bap!]
[Rapper B, deep aggressive authoritative voice]
Hold up! Cut that circus horn loop right now!
We had our laughs in the first half, now let me spit some real trading truth! Listen!

[Verse 2: Rapper B, explosive double-time hardcore technical fast-flow, multi-syllable rhyme barrage]
(Hardcore Beat Switch — Breathless Technical Real Talk Flow)
Stop flexing paper-trading screenshots to bait the rookies in the game
On the real trading floor there are no miracles, only risk management and pain
You envy the ten-bagger victory wine, never saw the ten thousand hours studying the tape
When HFT algorithms pull the Level-two bids in a millisecond, there is no escape
I salute every real trader who took a loss, wrote the journal, and rebuilt from the floor
Not these hindsight clowns selling courses who never survived a bear-market war
Study the silicon moat of ${stockListEn}, respect the cycle and the cash-flow sheet
Real operators protect their margin through a two-thousand-point crash on the street
Strip away the fake titles, humble your ego before the opening bell
Surviving ten years in this volatility meat-grinder is the only story worth to tell!

[Bridge: Rapper A & Rapper B Trading Rapid-Fire Bars Back-and-Forth]
[Rapper A] Guru, guru, what's the ten-bagger tomorrow? ([Rapper B] Learn where to set your stop-loss before you borrow!)
[Rapper A] Master, master, is that lower wick the bottom sign? ([Rapper B] Trading on hopium puts your whole life on the line!)
[Rapper A] Buying a microphone doesn't make you an MC—
[Rapper B] And opening a brokerage app doesn't make you a Wall Street OG!

[Chorus: Full Riot Live Crowd Chant, Brass Horns + Heavy 808 Sub-Bass Combined]
${hookLineEn}
Put away the hindsight talk, the market tests everything you do
He's a trading guru, you're a trading guru
Only real discipline survives when the closing bell rings through!

[Outro: DJ Scratch Solo & Crowd Cheering]
[Rapper A]
Haha, hope we didn't hurt nobody's feelings in the Discord chat tonight!
[Rapper B]
Respect the market. Keep it real. Market closed!
[End]`;

  return {
    zh: {
      title: "你也是個少年股神 (You're a Trading Guru Too)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI辛辣饒舌】《你也是個少年股神》｜致敬派克特×寶石Gem〈你也是個Rapper〉！前半段群嘲假老師、後半段硬核變奏炸全場 (Official Audio)`,
        `《你也是個少年股神》｜「他也少年股神、你也少年股神！」全網最敢講的台美股嘴替神曲｜幽默群嘲 × Beat Switch 快嘴 (${bpm} BPM)`,
        `當股市上漲兩天，身邊突然全是巴菲特？這首《你也是個少年股神》把股版跟投顧網紅嘴到體無完膚 🤡🔥`
      ],
      ytDesc: `🤡「他也少年股神，你也少年股神，怎麼打開股版全都是少年股神？只買了一百股零股，講話像控股幾百億的財閥大神！」
致敬《中國說唱巔峰對決》PACT 派克特 & 寶石Gem 席捲後台的炸場神曲《你也是個Rapper》，這首《你也是個少年股神》完美復刻原曲最經典的「雙段式變奏（Beat Switch）」架構！
前半段由寶石老舅式幽默戲謔的銅管 Boom-Bap 領軍，化身全網股民嘴替，辛辣群嘲那些看兩部短影音就開群帶單、只截圖賺錢單、馬後炮畫線的「假少年股神」；中段刷碟急停後瞬間 Beat Switch 切換暗黑硬核 808 重拍，由派克特式窒息技術流快嘴火力全開（Real Talk），致敬真正守住紀律、鑽研 ${stockList} 護城河與風險控管的實戰交易者！

🎧 曲風與編曲亮點：
• ${bpm} BPM 雙段變奏設計：前半段戲謔銅管馬戲團感 Boom-Bap ➔ 後半段暗黑硬核 808 炸裂快嘴
• 超洗腦群嘲大合唱 Hook：「${hookLineZh}」
• 雙人一搭一唱相聲式嗆聲 + 派克特式硬核 Real Talk 技術流轟炸

💬 你身邊也有那種「漲停早知道、跌停洗盤中」的少年股神嗎？趕快把這首歌分享給他！

#台股 #美股 #你也是個Rapper #派克特 #寶石Gem #中國說唱巔峰對決 #少年股神 #中文饒舌 #BeatSwitch #台積電 #輝達 #SunoAI #AI音樂 #股票饒舌`
    },
    en: {
      title: "你也是個少年股神 (You're a Trading Guru Too)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `You're a Trading Guru Too | Satirical Stock Market Roast × Hardcore Beat-Switch Fast Rap (${bpm} BPM)`,
        `"He's a Trading Guru, You're a Trading Guru!" 🤡 Roasting Fake Discord FinTwit Gurus (Official AI Audio)`,
        `From Comedy Boom-Bap Roast to Hardcore Real Talk 🔥 "You're a Trading Guru Too" (NVDA, TSMC, Wall Street)`
      ],
      ytDesc: `🤡 "${hookLineEn}!"
Inspired by PACT & Gem's viral cypher hit "You're a Rapper Too (你也是個Rapper)", this ${bpm} BPM two-part hip-hop banger starts as a hilarious brass-driven boom-bap roast of fake screenshot gurus and hindsight Discord traders—before executing a sudden mid-song Beat Switch into a dark, hard-hitting 808 technical fast-rap verse about real risk management and discipline on ${stockListEn}.

#StockMarketRap #TradingGuru #BeatSwitch #BoomBap #FastRap #FinTwit #WallStreet #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildMoonNotComePackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "若是牛市還沒來，路燈也可照看盤的窗台";
  const hookLineEn = currentState.customHook || "If the bull market hasn't come tonight, the streetlight still shines upon my trading desk";

  const stockList =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.zh.split(" ")[0]).join("、")
      : "台積電、輝達";
  const stockListEn =
    currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0
      ? currentState.autoRandomStocks.map((s) => s.en.split(" ")[0]).join(", ")
      : "TSMC and Nvidia";

  const lyricsZh = `[Intro: Gentle Grand Piano & Warm Acoustic Guitar Arpeggios, Late-Night City Breeze Ambience]
[Soulful Tearful Male Vocalist (Yang Zongwei style), breathy emotional sobbing vibrato]
抬頭看，那斯達克夜盤閃爍的微光
在凌晨兩點半的書房，把影子拉得好長
我們都只是在紅綠Ｋ線裡，尋找一點點希望……

[Verse 1: Gentle Narrative Vocal, intimate and weary late-night confession]
下班的捷運穿過信義區的霓虹燈海
手機螢幕裡的自選股，還停在綠色的無奈
${flags.hasWhipsaw ? "昨天才暴漲三千點以為終於能夠苦盡甘來\n今天卻又重挫洗盤，把剛燃起的期待摔進塵埃" : "看著別人貼出翻倍的對帳單在股版喝采\n自己卻在追高與停損之間，一次次被震盪淘汰"}
買了一碗超商打折的便當，配著還沒冷掉的看盤軟體
其實我想要的並不多，只是想給家人好一點的風景

[Chorus: Warm Clear Healing Male Vocal & Tearful Balladeer Harmony, sweeping strings enter]
${hookLineZh}
照著六點半剛收盤的發呆，照著還沒解套的無奈
若是漲停還沒來，晨風也可吹散交割的陰霾
吹乾眼角那滴不甘心的淚，溫暖你獨自盯盤的現在

[Verse 2: Deep Resonant Storytelling Male Rapper (Gem style), warm empathetic northern conversational flow]
（寶石老舅式深夜走心敘事說唱，充滿煙火氣與共情力）
嘿，兄弟，我看見你在凌晨三點還亮著的那盞檯燈
螢幕上跳動著 ${stockList} 的分時走勢，你揉著通紅的眼睛不敢出聲
你說你不是貪心想當什麼華爾街之狼，你只是想讓父母看病時不用再看標價
你只是想在房貸扣款的隔天，能微笑著給孩子買她最愛的那盒積木玩具啊
可是這盤面太冷酷，${flags.hasTariff ? "一則半夜的關稅推文、一句聯準會的鷹派發言" : "一趟主力假跌破的洗盤、一根刺穿底部的天地針"}
就能讓你在辦公室廁所裡，看著融資維持率的簡訊偷偷紅了眼眶
我們都在Ｋ線的迷宮裡受過傷，都曾在砍在阿呆谷的午後懷疑過自己的信仰
但你看窗外那盞昏黃的路燈，就算烏雲遮住了滿天星斗與月亮
只要手裡的本金還在、心中的紀律不慌，這點微光也能陪你熬過最冷的寒霜！

[Chorus: Trio Harmony — Clear Healing Vocal + Tearful High Tenor + Resonant Rapper Backing]
${hookLineZh}
照著被洗盤後的空白，照著不肯認輸的胸懷
若是主升段還沒來，時間的複利會替你把花開
撫平每一道追高砍低的傷痕，陪你走過最漫長的等待

[Bridge: Overlapping Emotional Climax — Tearful High-Note Belt & Heartfelt Rap Monologue]
[Tearful Balladeer] 就算這世界偶爾對散戶太殘忍——
[Rapper] （別怕，擦乾眼淚！看五日線已經慢慢走平，MACD 在谷底亮起了第一根紅柱！）
[Tearful Balladeer] 就算風暴吹落了滿身的傷痕——
[Rapper] （我們不是天生被收割的韭菜，守住 ${stockList} 的護城河，黎明前的夜盤總是最黑！）
[Tearful Balladeer] 若是月亮還沒來——路燈也會為你而亮——！

[Outro: Lone Acoustic Guitar and Soft Piano Chords, gentle comforting hum]
[Rapper]
關上電腦吧，今晚好好睡一覺。
就算月亮還沒來，明天九點，太陽依然會升起。
[Tearful Balladeer]
路燈也可照窗台…… 照亮你破頂的未來……
[End]`;

  const lyricsEn = `[Intro: Gentle Grand Piano & Warm Acoustic Guitar Arpeggios, Late-Night City Breeze Ambience]
[Soulful Tearful Male Vocalist, breathy emotional vibrato]
Looking up at the glowing Nasdaq futures in the dark
Two-thirty AM in a quiet room, chasing a tiny spark
We're all just searching for a little peace inside the red and green...

[Verse 1: Gentle Narrative Vocal, intimate and weary late-night confession]
Evening subway rolling past the downtown neon lights
Staring at a portfolio bleeding through another sleepless night
Three thousand points up yesterday made us believe the storm had passed
Two thousand down today shattered the fragile dream so fast
Heating up a late-night dinner by the glowing monitor screen
All I ever wanted was a better life for the ones who count on me

[Chorus: Warm Clear Healing Male Vocal & Soulful Harmony, sweeping strings enter]
${hookLineEn}
Shining on the weary eyes at dawn, shining on the drawdowns we hold on
If the limit-up hasn't come today, the morning breeze will blow the margin clouds away
Drying the quiet tears upon your face, keeping you warm inside this lonely race

[Verse 2: Deep Resonant Storytelling Male Rapper, warm empathetic conversational flow]
(Heartfelt Late-Night Storytelling Rap — Raw Empathy & Warmth)
Hey brother, I see your desk lamp burning at three in the morning
Tickers of ${stockListEn} flashing while the quiet city's yawning
You never wanted to be a greedy Wall Street wolf in a tailored suit
You just wanted to pay the mortgage down and give your family a softer route
To buy your kid that birthday gift without checking the account balance twice
To let your parents rest without worrying about the hospital price
But this market can be merciless—one midnight tariff tweet or stop-hunt wick
Can leave you staring at a margin-call text feeling broken and sick
We've all been bruised inside this candlestick maze, sold the bottom in the rain
Questioned every ounce of our conviction while carrying the quiet pain
But look outside your window at that humble amber streetlight standing tall
Even when the clouds hide the moon and the index takes a fall
As long as your discipline is breathing, that little light will guide you through it all!

[Chorus: Full Trio Harmony — Clear Vocal + Soulful High Tenor + Resonant Rapper Backing]
${hookLineEn}
Shining on the scars of the shakeout, shining on the faith we never sold out
If the breakout wave hasn't arrived, compounding patience keeps the dream alive
Healing every wound from the volatility, walking with you till the morning sky

[Bridge: Overlapping Emotional Climax — Soaring Tearful High Note & Heartfelt Rap Monologue]
[Soulful Vocal] Even when the market feels too cold to bear—
[Rapper] (Hold on, wipe your eyes! The moving averages are curling up, MACD divergence flashing at the bottom!)
[Soulful Vocal] Even when the drawdown leaves you standing there—
[Rapper] (We're not born to be harvested! Holding ${stockListEn} through the darkest hour before the dawn!)
[Soulful Vocal] If the moon hasn't come tonight—the streetlight still shines for you—!

[Outro: Lone Acoustic Guitar and Soft Piano Chords, gentle comforting hum]
[Rapper]
Close the laptop now, get some rest tonight.
Even if the moon hasn't come yet, the opening bell will bring the morning sun.
[Soulful Vocal]
The streetlight still shines upon your desk... lighting up the dawn...
[End]`;

  return {
    zh: {
      title: "若牛市沒來 (If the Bull Market Hasn't Come)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI催淚饒舌】《若牛市沒來》｜致敬楊宗緯×寶石Gem×王宇宙〈若月亮沒來〉！獨特哭腔搭配走心說唱，聽哭百萬股民 (Official Audio)`,
        `《若牛市沒來（若是牛市還沒來，路燈也可照窗台）》｜獻給深夜還在盯美股夜盤的你｜治癒抒情 × 走心敘事 Rap (${bpm} BPM)`,
        `被洗盤、套牢、砍在阿呆谷的夜晚必聽…這首《若牛市沒來》把散戶的心酸與溫柔唱進骨子裡 🌙😭`
      ],
      ytDesc: `🌙「若是牛市還沒來，路燈也可照看盤的窗台；照著六點半剛收盤的發呆，照著還沒解套的無奈……」
致敬《天賜的聲音5》楊宗緯、寶石Gem（董寶石）與王宇宙神級催淚舞台《若月亮沒來》，這首《若牛市沒來 (路燈下的看盤人)》以 ${bpm} BPM 溫暖的鋼琴與木吉他 R&B 律動，結合楊宗緯式深情細膩的催淚哭腔、王宇宙式清澈治癒的副歌旋律，以及寶石老舅式充滿人間煙火氣的深夜走心 Rap！
沒有浮誇的炫富，只有每個普通散戶為了家人、為了房貸、為了生活，在台股早盤與美股夜盤（${stockList}）的震盪洗盤中默默咬牙堅持的真實縮影。

🎧 曲風與編曲亮點：
• ${bpm} BPM 溫暖木吉他 & 古典鋼琴 R&B 抒情 Hip-Hop 編曲
• 楊宗緯式細膩哭腔主歌 × 清亮治癒大合唱副歌：「${hookLineZh}」
• 寶石Gem式深夜走心敘事說唱：句句共情，獻給凌晨三點還亮著檯燈的看盤人

💬 今晚如果帳面還沒有月亮，願這首歌像窗外的路燈一樣陪你度過震盪。在留言區給自己和戰友留一句「明天太陽依然會升起 🌙」！

#台股 #美股 #若月亮沒來 #楊宗緯 #寶石Gem #王宇宙 #天賜的聲音 #催淚說唱 #治癒音樂 #台積電 #輝達 #SunoAI #AI音樂 #散戶心聲 #股票饒舌`
    },
    en: {
      title: "若牛市沒來 (If the Bull Market Hasn't Come)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `If the Bull Market Hasn't Come | Healing R&B Vocal × Heartfelt Late-Night Trader Storytelling Rap`,
        `"If the Bull Market Hasn't Come Tonight, the Streetlight Still Shines..." 🌙 Emotional Stock Trader Ballad (${bpm} BPM)`,
        `For Every Trader Holding Through a Sleepless Drawdown 😭 "If the Bull Market Hasn't Come" (Official AI Audio)`
      ],
      ytDesc: `🌙 "${hookLineEn}..."
Inspired by the viral live performance of "If the Moon Hasn't Come (若月亮沒來)" by Aska Yang (楊宗緯), Gem (寶石老舅), and Wang Yuzhou, this ${bpm} BPM healing R&B hip-hop ballad blends a tearful, soulful chorus with an empathetic late-night storytelling rap verse dedicated to everyday retail traders holding ${stockListEn} through market volatility.

#StockMarketRap #IfTheMoonHasntCome #HealingMusic #EmotionalRap #TraderLife #TSMC #NVDA #SunoAI #AIMusic`
    }
  };
}

function buildMissSimilarPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "差不多的韭菜，追著差不多的浪";
  const hookLineEn = currentState.customHook || "Almost the same retail traders, chasing almost the same wave";

  const lyricsZh = `[Intro: Melancholic Classical Piano Loop, Vinyl Crackle, Punchy Trap Boom-Bap Drums Fade In]
[Powerhouse Female Rapper & Vocalist, calm ironic spoken-word building into melodic rap]
我抽著差不多的孤單，盯著差不多的盤
喝著差不多的冰美式，熬著差不多的夜盤
他們說差不多的散戶，就該認命當差不多的韭菜
Wait... 誰跟你差不多？Let's go!

[Verse 1: Charismatic Female Rapper, sharp rhythmic satirical "Chabuduo" anaphora flow]
差不多的早上九點，打開差不多的軟體
聽著差不多的投顧老師，畫著差不多的大餅
買在差不多的山頂，吹著差不多的風
看著差不多的隔日沖分點，在九點半差不多的倒貨一空
差不多的無本當沖，搶著差不多的 tick 價差
差不多的撮合排隊，在差不多的滑價裡蒸發
差不多的五檔委買，掛著差不多的假單護盤
一根差不多的天地針長下影線，把差不多的停損全部掃完
${flags.hasWhipsaw ? "差不多的昨天暴漲三千點，全網都在差不多的狂歡\n差不多的今天重挫兩千點，股版又是差不多的哀嘆" : "差不多的昨天跳空創高，全網都在差不多的狂歡\n差不多的今天殺破月線，股版又是差不多的哀嘆"}
差不多的融資維持率，跌到差不多的一百三
差不多的清晨追繳簡訊，催著差不多的 T加2 交割款！

[Chorus: Powerhouse Female Diva Vocal, soaring emotional belt & lush harmonies]
${hookLineZh}
差不多的散戶，受著差不多的傷
都想在差不多的Ｋ線裡，抓到差不多的光
卻在差不多的阿呆谷底，繳出差不多的投降
差不多姑娘，不想再當差不多的羔羊！

[Verse 2: Fierce Female Rapper, shifting into breathless Double-Time Fast Flow awakening]
（節奏驟變！鄧紫棋式爆發力雙倍速女聲快嘴 Double-Time Awakening Flow）
夠了！把那些差不多的跟風明牌全部丟進垃圾桶裡燒掉
別再用差不多的藉口安慰自己只是運氣差了一點才被套牢
你看那外資借券賣出幾萬張、演算法在內外盤搓合裡設下圈套
如果還用差不多的心態隨波逐流，怎麼在華爾街的狼群裡站穩腳步微笑
我開始看懂每一根長下影線背後主力吸籌的訊號
我開始算準費波南希零點六一八回撤位與 MACD 底背離的轉折力道
${flags.hasTsmc ? "當別人恐慌拋售，我鎖定台積電 CoWoS 獨一無二的晶圓護城河道" : "當別人恐慌拋售，我鎖定核心龍頭獨一無二的護城河道"}
${flags.hasNvda ? "看皮衣男黃仁勳帶著輝達算力引爆下一個世代的風暴" : "看科技巨頭帶著 AI 算力引爆下一個世代的風暴"}
${flags.hasTariff ? "不管關稅消息怎麼干擾、聯準會嘴砲怎麼咆哮" : "不管黑天鵝消息怎麼干擾、聯準會嘴砲怎麼咆哮"}
我的交易紀律從此不再差不多，一分一毫我都要精準抓牢！

[Bridge: Stripped-back Piano & Sub-Bass, Soulful Female Vocal building to an Ultra-High G5 Belt]
曾經我也差一點就被洗出場
差一點就相信散戶注定只能陪葬
但從今天起，我撕掉「差不多」的標籤
看五線合一黃金交叉，限空令下把空頭全部軋上青天——！
（Woah-oh-oh-oh——！High Note Belt!）

[Chorus: Maximum Diva Climax, Powerhouse Female Vocal + Gospel Choir + Heavy 808 Drop]
不再做差不多的韭菜，我踏上破頂的浪！
每一筆買單都帶著信仰，不再迷失方向
從台北早盤到華爾街夜盤，綻放我獨一無二的光
這不是差不多姑娘，這是破頂的女王！

[Outro: Classical Piano Loop returns with confident Female Rapper ad-libs]
[Female Rapper]
差一點就砍在谷底，好險我沒差不多。
台積、輝達，破頂新高。
這一次，絕不差不多。
[End]`;

  const lyricsEn = `[Intro: Melancholic Classical Piano Loop, Vinyl Crackle, Punchy Trap Boom-Bap Drums Fade In]
[Powerhouse Female Rapper & Vocalist, calm ironic spoken-word building into melodic rap]
Staring at almost the same screen, nursing almost the same cold brew
Scrolling through almost the same panic, waiting for almost the same clue
They say retail traders are all the same, born to take almost the same loss
Wait... who said we're the same? Let's go!

[Verse 1: Charismatic Female Rapper, sharp rhythmic satirical anaphora flow]
Almost the same nine AM bell, opening almost the same app
Listening to almost the same gurus setting almost the same trap
Buying at almost the same peak, feeling almost the same breeze
Watching overnight whales dump at nine-thirty, bringing bagholders to their knees
Almost the same zero-capital scalpers fighting for almost the same tick
Almost the same slippage wiping out paychecks before the orders even click
Almost the same Level-two spoofed bids flashing on the screen
One nasty stop-hunt lower wick sweeps almost every stop-loss clean
Almost the same three-thousand-point rally had everyone cheering loud
Almost the same two-thousand-point tariff crash broke the whole crowd
Almost the same margin maintenance crashing under one-thirty again
Almost the same liquidation text message asking where the money went!

[Chorus: Powerhouse Female Diva Vocal, soaring emotional belt & lush harmonies]
${hookLineEn}
Almost the same dreamers, bleeding in almost the same cave
Looking for a little bit of light inside the candlestick storm
Capitulating at the exact bottom like it's the only norm
Miss Similar no more—I refuse to be a lamb on the trading floor!

[Verse 2: Fierce Female Rapper, shifting into breathless Double-Time Fast Flow awakening]
(Beat Switch! Explosive Double-Time Female Fast Flow Awakening)
Enough! Throw all those copycat stock tips straight into the fire
Stop making "almost" excuses while your drawdown climbs higher
Foreign funds short-lending millions while HFT algos rig the game
If you trade with an average mindset, you'll end up with the same shame
Now I read the institutional accumulation behind every lower wick
Fibonacci zero-six-one-eight and MACD divergence clicking quick
While the herd panic-sells, I lock onto TSMC's CoWoS silicon moat
Leather-jacket Jensen and Nvidia compute keeping the whole era afloat
No matter how loud the tariff rumors or hawkish Fed speakers roar
My trading discipline is razor-sharp—I don't do "almost" anymore!

[Bridge: Stripped-back Piano & Sub-Bass, Soulful Female Vocal building to an Ultra-High Belt]
I almost got shaken out before the dawn
Almost believed the lie that retail is just a pawn
But today I tear the "Miss Similar" label off my chest
Five moving averages golden-crossed, short-squeeze putting bears to rest—!
(Woah-oh-oh-oh—! Soaring High Note!)

[Chorus: Maximum Diva Climax, Powerhouse Female Vocal + Choir + Heavy 808 Drop]
No longer almost the same trader, I'm riding the breakout wave!
Every order backed by discipline, fearless and brave
From Taipei morning bell to Wall Street night, shining one of a kind
Queen of the all-time high, leaving "almost" far behind!

[Outro: Classical Piano Loop returns with confident Female Rapper ad-libs]
[Female Rapper]
Almost sold the bottom... glad I didn't settle for almost.
TSMC, NVDA, all-time high.
Never "almost" again.
[End]`;

  return {
    zh: {
      title: "差不多韭菜 (Miss Almost Bagholder)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI女聲饒舌】《差不多韭菜》｜致敬鄧紫棋〈差不多姑娘〉Real Talk版！犀利排比×炸裂女聲快嘴×鐵肺高音覺醒 (Official Audio)`,
        `《差不多韭菜（破頂女王覺醒版）》｜「差不多的散戶，追著差不多的浪…」聽完戒掉追高殺低！台積電×輝達逆襲神曲 (${bpm} BPM)`,
        `當鄧紫棋《差不多姑娘》遇上台股美股大洗盤！從「差不多的追繳斷頭」唱到「破頂女王」太燃了 👑🔥`
      ],
      ytDesc: `👑「差不多的韭菜，追著差不多的浪；差不多的散戶，在差不多的阿呆谷底繳出差不多的投降……」
致敬 G.E.M. 鄧紫棋經典 Real Talk 說唱代表作《差不多姑娘 (Miss Similar)》（取樣自 MC HotDog 熱狗〈差不多先生〉），這首《差不多韭菜 (破頂女王覺醒版)》以 ${bpm} BPM 經典憂鬱古典鋼琴迴圈融合現代重擊 Trap Boom-Bap 808 鼓點！
主歌第一段以連珠炮般的「差不多的…」排比句型，犀利嘲諷散戶聽明牌、無本當沖搶 tick、被天地針長下影線掃停損、暴漲三千點狂歡又在關稅重挫裡斷頭追繳的日常；主歌第二段與副歌則瞬間切換「鄧紫棋式雙倍速女聲快嘴 + G5 鐵肺高音」，撕掉差不多韭菜標籤，靠著紀律、台積電（2330）CoWoS 與輝達（NVIDIA）算力信仰覺醒為破頂女王！

🎧 曲風與編曲亮點：
• ${bpm} BPM 經典古典鋼琴 Loop × 現代 Trap 808 重低音鼓點
• 第一段高密度「差不多的…」排比反諷 Flow，句句戳中散戶痛點
• 第二段爆發力女聲雙倍速快嘴 + 鄧紫棋式穿透高音副歌覺醒反轉

💬 你決心撕掉「差不多韭菜」的標籤了嗎？在留言區刷一排「這一次，絕不差不多 👑」！

#台股 #美股 #差不多姑娘 #鄧紫棋 #GEM #差不多先生 #女聲饒舌 #台積電 #輝達 #NVIDIA #TSMC #SunoAI #AI音樂 #股票饒舌 #鐵肺高音`
    },
    en: {
      title: "差不多韭菜 (Miss Almost Bagholder)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Miss Almost Bagholder (Queen of the Breakout) | Powerhouse Female Rap × Soaring Diva High-Note Anthem`,
        `"Almost the Same Traders, Chasing Almost the Same Wave..." 👑 Miss Almost Bagholder (${bpm} BPM Stock Rap)`,
        `From Retail Traps to Diamond-Hand Awakening 🔥 "Miss Almost Bagholder" (NVDA, TSMC Official AI Audio)`
      ],
      ytDesc: `👑 "${hookLineEn}, almost the same dreamers bleeding in almost the same cave..."
Inspired by G.E.M.'s hit rap-pop anthem "Miss Similar (差不多姑娘)", "Miss Almost Bagholder (Queen of the Breakout)" pairs a ${bpm} BPM classical piano loop and punchy trap boom-bap 808s with sharp satirical anaphora verses, a breathless double-time female fast-rap awakening, and soaring diva belt vocals.

#StockMarketRap #MissSimilar #GEM #FemaleRap #TSMC #NVDA #WallStreet #SunoAI #AIMusic #TradingDiscipline`
    }
  };
}

function buildAsceticMonkPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "我想要從空軋到多，我還要從底抄到頂";
  const hookLineEn = currentState.customHook || "I wanna walk from Bear to Bull, I'll climb from bottom to the peak";

  const lyricsZh = `[Intro: Gritty Distorted Classic Rock Electric Guitar Riff, Weathered Guqin Plucks & Lonely Bamboo Flute]
[Raspy Soulful Rock Male Vocal, weathered and resonant]
${hookLineZh}
我要這市場都看我，但不知道我是誰
要是你看我就交出籌碼，我給你留條活路走
要是你敢攔我破頂的路，我立刻把你軋上天！

[Heavy Trap 808 Bass & War Drums Drop!]
[Rapper: Raspy Aggressive Jianghu Male Rapper, bold outlaw swagger]
勒是霧都！台北到華爾街！開盤！

[Verse 1: Raspy Aggressive Jianghu Male Rapper, heavy rhythmic bounce and swagger]
腳踏開盤風火輪，老子滿倉就是神
不管外資怎麼洗，生死有命富貴在天門
彎弓射下那黑天鵝，帳戶紅得像火盆
小散戶還在看新聞，老子早鎖定護國神山魂
開路先鋒誰敢擋，五檔委買直接掃光
他們在股版哭爹喊娘，我在夜盤裡大口喝湯
那些沒膽的牆頭草，追高殺低往死裡跑
一根天地針長下影線，就把你嚇得把手裡籌碼倒
${flags.hasTsmc ? "台積電的護城河，CoWoS 晶圓煉真金\n任憑空軍借券幾萬張，也撼動不了老子的定力心" : "龍頭股的護城河，主升段裡煉真金\n任憑空軍借券幾萬張，也撼動不了老子的定力心"}
無本當沖的小嘍囉，為幾個 tick 在泥巴裡摸
老子是股市的苦行僧，抱緊趨勢單從不哆嗦！

[Chorus: Raspy Weathered Rock Male Vocal & Gang Vocals, Heavy Guitar Riff + 808 Sub-Bass]
${hookLineZh}
我要這主力都看我，但不知道我是誰
我只看Ｋ線不看人，我只認籌碼不認神
我也曾砍在阿呆谷，從不稀罕誰來施捨同情！

[Verse 2: Raspy Aggressive Jianghu Male Rapper, fiery explosive delivery]
一雙布鞋踏過股災，兩手抓緊我的底牌
${flags.hasWhipsaw ? "昨天暴漲三千三百點，今天重挫兩千點又怎樣\n大風大浪老子見得多，你這點洗盤算什麼名堂" : "昨天跳空創下新高點，今天回測月線又怎樣\n大風大浪老子見得多，你這點洗盤算什麼名堂"}
${flags.hasNvda ? "看皮衣男黃仁勳揮起大刀，輝達算力把天空燒\n華爾街空頭還在發抖，老子的多單已經在山腰" : "看科技巨頭揮起大刀，AI 算力把天空燒\n華爾街空頭還在發抖，老子的多單已經在山腰"}
${flags.hasTariff ? "關稅大棒隨便你敲，聯準會降息隨便你聊" : "利空消息隨便你敲，聯準會降息隨便你聊"}
融資維持率一百三的追繳，嚇不倒真正走江湖的豪傑英豪
莫問老子從哪裡來，對帳單翻開全是紅牌
限空令下融券強制回補，空頭的棺材板老子親自來抬
五線合一黃金交叉，這波主升段直衝雲霄
一命二運三風水，四積陰德五看盤，誰敢跟老子比高低！

[Bridge: Traditional Chinese Opera Gongs, Bamboo Flute Solo & Stripped-Back War Drums]
[Rapper, deep menacing whisper building to a roar]
世人笑我太瘋癲，我笑他人看不穿
漲停鎖死一字線，跌停關門吃碗麵
你在K線裡找神仙，老子在恐慌裡撿銅錢
天乾物燥，小心軋空！

[Chorus: Maximum Arena Climax, Distorted Rock Guitar + Suona Horn + Full 808 Drop]
${hookLineZh}
我要這華爾街都看我，但不知道我是誰
要是你看我就交出空單，我給你留條活路走
要是你敢擋我破頂的路，老子把你軋到外太空！

[Outro: Vintage Rock Guitar Solo & Guqin fade out]
[Vocal]
我想要從空軋到多…… 我還要從底抄到頂……
[Rapper]
苦行僧修成正果，破頂封王！收盤！
[End]`;

  const lyricsEn = `[Intro: Gritty Distorted Classic Rock Electric Guitar Riff, Weathered Guqin Plucks & Lonely Bamboo Flute]
[Raspy Soulful Rock Male Vocal, weathered and resonant]
${hookLineEn}
I want Wall Street staring at my orders, never knowing who I am
If you cross my path then cover your shorts, I'll leave you a way out alive
If you block my breakout to the top, I'll squeeze your margin to the sky!

[Heavy Trap 808 Bass & War Drums Drop!]
[Rapper: Raspy Aggressive Outlaw Male Rapper, bold street-warrior swagger]
From Taipei to New York! Opening bell! Let's ride!

[Verse 1: Raspy Aggressive Outlaw Male Rapper, heavy rhythmic bounce and swagger]
Stepping on the trading floor with fire beneath my feet
All-in leverage on the table, never tasting defeat
Shoot the black swan out the sky, account burning bright and red
While retail sheep read the headlines, I'm ten steps ahead
Vanguard of the breakout, sweeping Level-two order books clean
Crying bagholders on the forum while I feast upon the green
Paper-handed cowards chasing tops and panic-selling lows
One stop-hunt lower wick and their whole portfolio folds
TSMC silicon fortress, CoWoS wafers forged in gold
Let the hedge funds short a million shares, my conviction never sold
Zero-capital scalpers fighting for pennies in the dirt
I'm the ascetic monk of the market, holding trends until it hurts!

[Chorus: Raspy Weathered Rock Male Vocal & Gang Vocals, Heavy Guitar Riff + 808 Sub-Bass]
${hookLineEn}
I want the market makers watching me, never knowing who I am
I only trust the candlesticks, I bow to no Wall Street king
I survived the darkest margin calls, never begged for anything!

[Verse 2: Raspy Aggressive Outlaw Male Rapper, fiery explosive delivery]
Worn-out boots walking through the crash, two hands gripping my ace
Three thousand points up yesterday, two thousand down in your face
I've seen hurricanes on the chart, your little shakeout is a joke
Leather-jacket Jensen swinging the blade, Nvidia turning shorts to smoke
Tariff hammers slamming down, Fed speakers talking tough
130 percent maintenance warnings ain't nearly scary enough
Don't ask me where I came from, my brokerage statement bleeds green
Forced short-covering sirens ringing, cleanest squeeze you've ever seen
Five moving averages golden-crossed, riding the third wave high
Fortune favors the disciplined warrior under the neon sky!

[Bridge: Traditional Chinese Opera Gongs, Bamboo Flute Solo & Stripped-Back War Drums]
[Rapper, deep menacing whisper building to a roar]
The world laughs and calls me crazy, I laugh 'cause they cannot see
Limit-up locked at the open bell, blood on the street sets me free
Watch your shorts, the squeeze is coming!

[Chorus: Maximum Arena Climax, Distorted Rock Guitar + Suona Horn + Full 808 Drop]
${hookLineEn}
I want all of Wall Street watching me, never knowing who I am
If you see my bid then cover your shorts, I'll leave you a way out alive
If you block my breakout to the top, we squeeze you past the sky!

[Outro: Vintage Rock Guitar Solo & Guqin fade out]
[Vocal]
From Bear to Bull... from bottom to the peak...
[Rapper]
The ascetic monk claims the crown. Market closed!
[End]`;

  return {
    zh: {
      title: "股市苦行僧 (Market Ascetic Monk)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI江湖饒舌】《股市苦行僧》｜致敬 GAI 周延〈苦行僧〉搖滾國風 Trap！「我想要從空軋到多，我還要從底抄到頂！」(Official Audio)`,
        `《股市苦行僧（從空軋到多）》｜台積電、輝達大洗盤下的散戶俠客戰歌｜霸氣江湖說唱 × 滄桑搖滾副歌 (${bpm} BPM)`,
        `「世人笑我太瘋癲，我笑他人看不穿！」這首《股市苦行僧》把台股美股唱出江湖草莽霸氣 🐉🔥`
      ],
      ytDesc: `🐉「我想要從空軋到多，我還要從底抄到頂！我要這主力都看我，但不知道我是誰！」
當崔健搖滾經典與 GAI 周延封神舞台《苦行僧》的江湖草莽國風 Trap，遇上台股與美股的史詩級多空博弈！
這首《股市苦行僧 (從空軋到多)》以 ${bpm} BPM 粗獷失真的搖滾電吉他 Riff 與古琴、竹笛開場，融合炸裂的現代 Trap 808 重低音與戰鼓，用 GAI 式霸氣十足、咬字鏗鏘的江湖唱腔，把台積電（2330）CoWoS 護城河、輝達（NVIDIA）皮衣刀客、單日三千點暴漲暴跌洗盤、天地針長下影線與限空令軋空，唱成一首行走金融江湖的散戶俠客戰歌！

🎧 曲風與編曲亮點：
• ${bpm} BPM 經典搖滾失真電吉他 Riff × 古琴/竹笛/嗩吶 × 沉重 Trap 808 戰鼓
• 蒼涼豪邁搖滾大合唱副歌：「${hookLineZh}，我要這市場都看我，但不知道我是誰！」
• GAI 式江湖草莽霸氣主歌：「一命二運三風水，四積陰德五看盤，天乾物燥，小心軋空！」

💬 你也是在震盪洗盤中堅守紀律的「股市苦行僧」嗎？在留言區刷一排「天乾物燥，小心軋空 🐉」！

#台股 #美股 #苦行僧 #GAI周延 #中國新說唱 #中國說唱巔峰對決 #中國風說唱 #江湖說唱 #台積電 #輝達 #NVIDIA #TSMC #SunoAI #AI音樂 #股票饒舌 #軋空`
    },
    en: {
      title: "股市苦行僧 (Market Ascetic Monk)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Market Ascetic Monk (From Bear to Bull) | Wuxia Outlaw Rock-Trap Stock Market Anthem (NVDA, TSMC)`,
        `"I Wanna Walk From Bear to Bull!" 🐉 Market Ascetic Monk | Gritty Guitar Riff × Heavy 808 Jianghu Rap (${bpm} BPM)`,
        `When Classic Chinese Rock Meets Wall Street Trap 🔥 "Market Ascetic Monk" (Official AI Audio)`
      ],
      ytDesc: `🐉 "${hookLineEn}, I want Wall Street staring at my orders, never knowing who I am!"
Inspired by GAI's legendary wuxia rock-trap anthem "Ascetic Monk (苦行僧)", "Market Ascetic Monk (From Bear to Bull)" fuses a gritty vintage rock electric guitar riff, traditional Chinese guqin and bamboo flute with booming ${bpm} BPM 808 sub-bass and outlaw street-warrior rap delivery.

#StockMarketRap #AsceticMonk #GAI #ChineseTrap #RockRap #TSMC #NVDA #WallStreet #ShortSqueeze #SunoAI #AIMusic`
    }
  };
}

function buildDriftNorthPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "我飄向北方，別問我帳面多淒涼";
  const hookLineEn = currentState.customHook || "Drifting to Wall Street, don't ask me where my margin's gone";

  const lyricsZh = `[Intro: Melancholic Grand Piano Solo and Sweeping Strings, Cold Wind & Stock Ticker Ambience]
[Soaring Crystal-Clear High-Tenor Male Vocal, emotional and piercing]
${hookLineZh}
肩上沉重的槓桿，晃呀晃
回不去的起漲遠方
在夜盤裡遊蕩……

[Verse 1: Explosive Male Rapper, building from gritty narrative into rapid-fire multi-syllable flow]
有人說台北到紐約不過是十二個小時的時差
卻裝不下一個散戶想要財富自由的夢啊
看著螢幕上一排排紅綠閃爍冰冷的報價
五檔委買委賣的跳動像是命運無情的拷打
我懷裡揣著最後一筆東拼西湊來的本金
踏進這座被外資與高頻演算法統治的叢林
${flags.hasTsmc ? "仰望著台積電高聳入雲像不可攀越的城牆\n每一片 CoWoS 晶圓都折射著令人目眩的光芒" : "仰望著權值股高聳入雲像不可攀越的城牆\n每一根跳空的紅Ｋ都折射著令人目眩的光芒"}
他們說這裡遍地黃金只要敢滿倉就能翻身
卻沒人告訴你跌停鎖死時連呼吸都會發冷
無本當沖在九點零一分排隊撮合裡廝殺
一個 tick 的滑價就能讓整個月的薪水蒸發
那根天地針長下影線精準刺穿了我的停損點
剛砍在阿呆谷底它卻又旱地拔蔥拉上天際線
站在信義區的街頭看著一零一大樓的燈火輝煌
怎麼容不下我這一張被追繳斷頭的對帳單！

[Chorus: Soaring High-Tenor Male Vocal, full orchestral strings and heavy live rock drums drop]
${hookLineZh}
肩上沉重的槓桿，晃呀晃
也許這根長紅能撫平我遍體鱗傷
我飄向北方，別問我停損在哪方
抬頭看那Ｋ線的星光
微弱卻依然滾燙，照亮這破頂的戰場

[Verse 2: Explosive Double-Time Machine-Gun Fast-Flow Male Rapper, breathless technical speed]
（雙倍速機關槍快嘴 Double-Time Chop Flow）
凌晨兩點半的房間只剩下主機風扇在轟鳴
聯準會的記者會每一句鷹派發言都讓人神經緊繃得不能呼吸
${flags.hasWhipsaw ? "昨天才暴漲三千三百點全市場都在高喊牛市回歸的奇蹟\n今天卻因為一則關稅推文直接重挫兩千點把多軍洗到脫皮" : "昨天才跳空創下歷史新高全市場都在高喊牛市回歸的奇蹟\n今天卻因為一則黑天鵝推文直接跳水殺破月線把多軍洗到脫皮"}
融資維持率跌破一百三的簡訊在清晨六點準時響起
營業員奪命連環叩問你 T加2 的交割款到底在哪裡
外資借券賣出幾萬張、投信季底結帳、隔日沖分點在早盤九點半無情倒貨
散戶在股版排隊取暖、問著零零九四零何時才能回到十塊錢的寄託
我不甘心就這樣淪為華爾街財報季裡一顆被收割的韭菜
擦乾眼角把破碎的交易紀律重新一筆一劃拼湊起來
${flags.hasNvda ? "看皮衣男黃仁勳帶著輝達算力重新站上世界之巔的舞台" : "看科技巨頭帶著 AI 算力重新站上世界之巔的舞台"}
五線合一均線糾結了一整季，MACD 底背離的訊號已經徹底展開
限空令下融券強制回補的號角吹響，這一次我絕不再置身事外！

[Bridge: Overlapping Dual Climax — Soaring High-Note Vocal & Machine-Gun Rap Counterpoint]
[High-Tenor Vocal] ${hookLineZh}——（[Rapper] 就算曾被斷頭追繳壓得喘不過氣！）
[High-Tenor Vocal] 肩上沉重的槓桿，晃呀晃——（[Rapper] 看破了假跌破真穿頭的把戲，握緊手中台積與輝達的底氣！）
[High-Tenor Vocal] 就算K線再動盪，阻擋不了我的信仰——（[Rapper] 從台北早盤一路殺到那斯達克夜盤，把空軍全部軋上天際！）
[High-Tenor Vocal] 迎著狂風巨浪，飛向那破頂的北方——！（[Rapper] 這場翻身仗我們絕不投降！Let's go!）

[Chorus: Maximum Stadium Climax, Ultra-High Belt Note + Full Orchestra & Distorted Guitar]
${hookLineZh}
握緊最後的籌碼，放手一搏去闖
那萬點之上的光芒
終究會把我的帳戶照亮！

[Outro: Lone Grand Piano echoing in the hall, Rapper breathing heavily]
[Rapper]
從阿呆谷底，一路飄向北方……
只要還沒下桌，我們終究會破頂封王。
[High-Tenor Vocal]
飄向北方…… 迎著那道曙光……
[End]`;

  const lyricsEn = `[Intro: Melancholic Grand Piano Solo and Sweeping Strings, Cold Wind & Trading Floor Ambience]
[Soaring Crystal-Clear High-Tenor Male Vocal, emotional and piercing]
${hookLineEn}
Heavy leverage on my shoulders, swaying til the dawn
No way back to where we started from
Wandering through the night session alone...

[Verse 1: Explosive Male Rapper, building from gritty narrative into rapid-fire multi-syllable flow]
They say Taipei to New York is just twelve hours on the clock
But it's too small to hold a retail dreamer chasing one big stock
Staring at the glowing monitors of red and green all night
Level-two order book flashing like a merciless street fight
Holding onto the last savings that I scraped up from the floor
Stepping into a concrete jungle where the HFT algos roar
Looking up at TSMC towering like a fortress in the sky
Every CoWoS silicon wafer blinding to the naked eye
They said the streets were paved with gold if you just go all-in bold
Nobody warned you how a limit-down lock makes your blood run cold
Zero-capital day traders clashing at the nine-oh-one bell
One tick of slippage sends a whole month's paycheck straight to hell
That wicked stop-hunt lower wick pierced right through my exit line
Sold the exact rock bottom right before it went vertical prime
Standing under the neon skyline watching billionaire towers shine
Why is there no room in this bull market for a brokerage account like mine!

[Chorus: Soaring High-Tenor Male Vocal, full orchestral strings and heavy live rock drums drop]
${hookLineEn}
Heavy leverage on my shoulders, swaying til the dawn
Maybe this breakout candle heals the scars I've carried on
Drifting to Wall Street, don't ask me where my stop-loss lies
Looking up at the candlestick skies
Faint but burning bright, lighting up this battlefield tonight

[Verse 2: Explosive Double-Time Machine-Gun Fast-Flow Male Rapper, breathless technical speed]
(Double-Time Chop Flow — Breathless Rapid Delivery)
Two-thirty in the morning and the PC fans are screaming loud
Jerome Powell on the podium dropping hawkish thunderclouds
Three thousand points up yesterday, everybody screaming bull market miracle
Then one tariff headline drops two thousand points, retail panic critical
Margin maintenance falling under one-thirty, liquidation SMS at six AM
Broker calling nonstop asking where the T-plus-two settlement went
Foreign funds short-lending millions while overnight whales dump at nine-thirty sharp
Bagholders crying on the forums praying their ETFs get out of the dark
I refuse to be another statistic harvested in earnings season's game
Wipe the blood off my keyboard, rebuild my trading discipline from the flame
Watch leather-jacket Jensen and Nvidia compute reclaim the global throne
Five moving averages coiled tight, MACD bullish divergence fully shown
Short-squeeze forced-covering sirens ringing out, I'm taking back what's my own!

[Bridge: Overlapping Dual Climax — Soaring High-Note Vocal & Machine-Gun Rap Counterpoint]
[High-Tenor Vocal] ${hookLineEn}— ([Rapper] Even when the margin calls had me down upon my knees!)
[High-Tenor Vocal] Heavy leverage on my shoulders, swaying til the dawn— ([Rapper] Saw right through the fake breakdown, holding TSMC and NVDA keys!)
[High-Tenor Vocal] No matter how the market shakes, my conviction won't break— ([Rapper] From Taipei morning bell to Nasdaq futures, riding the gamma squeeze!)
[High-Tenor Vocal] Rising through the hurricane toward the northern peak—! ([Rapper] We never surrender until we hit the all-time high! Let's go!)

[Chorus: Maximum Stadium Climax, Ultra-High Belt Note + Full Orchestra & Distorted Guitar]
${hookLineEn}
Gripping my final chips, rising up against the storm
The light above the all-time high
Will finally bring our portfolio home!

[Outro: Lone Grand Piano echoing in the hall, Rapper breathing heavily]
[Rapper]
From the bottom of the valley, drifting to the northern peak...
As long as we're still at the table, we'll claim the crown we seek.
[High-Tenor Vocal]
Drifting to Wall Street... into the morning light...
[End]`;

  return {
    zh: {
      title: "飄向北方・破頂之戰 (Drifting to Wall Street)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI史詩饒舌】《飄向北方・破頂之戰》｜致敬那吾克熱×尤長靖〈飄向北方〉！高音副歌×炸裂快嘴唱盡台美股散戶逆襲 (Official Audio)`,
        `《飄向北方（別問我帳面多淒涼）》｜台積電、輝達大洗盤下的散戶心聲｜史詩高音 × 雙倍速機關槍快嘴 (${bpm} BPM)`,
        `砍在阿呆谷、熬過融資斷頭必聽！這首《飄向北方・破頂之戰》最後高音與快嘴交疊直接聽哭全網股民 🔥`
      ],
      ytDesc: `🌪️「我飄向北方，別問我帳面多淒涼，肩上沉重的槓桿晃呀晃……」
當台股與美股的散戶北漂華爾街、熬夜盯著台指夜盤與那斯達克，遇上《中國新說唱》那吾克熱 & 尤長靖經典神級現場《飄向北方》曲風基因！
這首《飄向北方・破頂之戰》以 ${bpm} BPM 淒美磅礴的古典鋼琴與管弦搖滾揭開序幕，融合尤長靖式清澈穿透天靈蓋的抒情高音副歌，以及那吾克熱式令人窒息的雙倍速機關槍快嘴（Double-Time Chop Flow），並在 Bridge 迎來「高音長嘯 × 疾速快嘴」雙軌交疊的史詩級燃炸高潮！

🎧 曲風與編曲亮點：
• ${bpm} BPM 史詩鋼琴 × 交響弦樂 × 重擊搖滾真鼓 (Cinematic Orchestral Hip-Hop Rock)
• 尤長靖式穿透高音副歌：「${hookLineZh}，肩上沉重的槓桿晃呀晃」
• 那吾克熱式雙倍速機關槍快嘴：把無本當沖、天地針長下影線、融資維持率 130% 追繳、關稅暴跌洗盤到台積電 CoWoS 與輝達算力逆襲一氣呵成！
• Bridge 靈魂雙軌對位：高音主唱與機關槍 Rapper 同步炸裂交疊，情緒張力直接拉滿！

💬 你也曾「砍在阿呆谷、在夜盤裡遊蕩」嗎？在留言區寫下你的逆襲目標，我們一起破頂封王！

#台股 #美股 #飄向北方 #那吾克熱 #尤長靖 #中國新說唱 #中國說唱巔峰對決 #台積電 #輝達 #NVIDIA #TSMC #快嘴饒舌 #高音副歌 #SunoAI #AI音樂 #股票饒舌`
    },
    en: {
      title: "飄向北方・破頂之戰 (Drifting to Wall Street)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Drifting to Wall Street (Stranger in the Market) | Soaring High-Tenor Vocal × Machine-Gun Fast Rap Duet`,
        `"Don't Ask Me Where My Margin's Gone..." 🌪️ Drifting to Wall Street | Epic Orchestral Stock Market Rap (${bpm} BPM)`,
        `When Breathless Double-Time Chop Flow Meets Powerhouse High Notes 🔥 "Drifting to Wall Street" (NVDA, TSMC)`
      ],
      ytDesc: `🌪️ "${hookLineEn}, heavy leverage on my shoulders, swaying til the dawn..."
Inspired by the legendary live duet performance of "Stranger in the North (飄向北方)" by Nawukere & Azora Chin, "Drifting to Wall Street" fuses a ${bpm} BPM melancholic grand piano and sweeping orchestral rock arrangement with a soaring high-tenor vocal chorus and breathless double-time machine-gun rap verses—culminating in an overlapping vocal-and-rap stadium climax!

#StockMarketRap #StrangerInTheNorth #FastRap #OrchestralHipHop #TSMC #NVDA #WallStreet #SunoAI #AIMusic #TraderAnthem`
    }
  };
}

function buildGunfirePackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "在盤中得我一個";
  const hookLineEn = currentState.customHook || "Standing alone in the storm tonight";

  const lyricsZh = `[Intro]
[Cinematic 90s Hong Kong thriller string tension, metallic gun-cocking sound effect, heavy boom bap drums drop]
[Rapper]
Yeah... 九點鐘開盤鈴聲一響，這條街沒有人講情面
外資、主力、散戶，籌碼上膛
開盤那就針鋒相對！Let's go!

[Verse 1: Aggressive Male Rapper, tight rapid-fire quadruple rhyme scheme, gritty street delivery]
對決那就針鋒相對
台北華爾街夜盤相會
所有籌碼就一步到位
我敲下買單讓成交清脆
這盤面難免人心向背
空頭當道有大戶作祟
那嗜血禿鷹的他們都想洗退
就集中火力我將空單報廢

這喋血盤面在滋養慣犯
在開盤瞬間也會遭到暗算
我逢低地加碼讓空軍癱瘓
就算滿倉槓桿也把他軋爆
你看跌停板都拉不住我
筆筆抄底我滿腔怒火
${flags.hasTsmc ? "讓台積電打開漲停鎖" : "讓主力鎖碼打開漲停鎖"}
看這漫天的銀彈都無處躲

[Chorus: Anthemic Retro Hong Kong Cinema Vocal, dramatic and heroic melody]
${hookLineZh}
紅Ｋ一片穿過
任震盪激發璀璨真我
就不應得過且過
把空單頂起撕破
用雙手打拚一世槍火

[Verse 2: Aggressive Male Rapper, bouncy confident gangster flow]
${flags.hasNvda ? "當我高喊皮衣男回歸會有大事發生\n先把輝達加上兩倉再配幾杯美式" : "當我高喊突破頸線會有大事發生\n先把槓桿加上兩倍再配幾杯美式"}
${flags.hasWhipsaw ? "趁著跳空就發瘋準備軋空\n看我暴拉三千點教訓這些空頭" : "趁著拉回就發瘋準備搶攻\n看我旱地拔蔥教訓這些空頭"}
穿上防彈衣哥們準備狙你
不得猶豫從來不得虛你
華爾街算老幾想跟我再洗一局
我們必須和韭菜保持距離

Yeah 四線合一隨時出發
${flags.hasTariff ? "關稅利空是隨機觸發" : "黑天鵝利空是隨機觸發"}
我停利按下是零點三八
把做空渣滓就地正法
你是真多是假多拉出來遛遛
惹誰不好你惹到護國神山
跪下來求求我別對你軋空
給你回補也不中用啊都不用在意

[Chorus: Anthemic Retro Hong Kong Cinema Vocal, full orchestral brass & electric guitar]
${hookLineZh}
紅Ｋ一片穿過
任震盪激發璀璨真我
就不應得過且過
把空單頂起撕破
用雙手打拚一世槍火

[Bridge: Intense rapid-fire rap over stripped-down heavy drums]
[Rapper]
昨天暴漲三千三，今天重挫一千九
這場槍火沒有退路，只有贏家能出走
CoWoS 產能全開，AI 算力是我的左輪手槍
限空令的街頭，看誰能站到最後收盤！

[Outro: Vintage HK movie guitar solo fades out with echo]
[Vocal]
${hookLineZh}……
用雙手打拚一世槍火……
[Rapper]
開盤那就針鋒相對。收盤！
[End]`;

  const lyricsEn = `[Intro]
[Cinematic 90s crime thriller string tension, metallic click sound, heavy boom bap drums drop]
[Rapper]
Yeah... Opening bell rings out, no mercy on this street
Wall Street to Taipei, liquidity locked and loaded
Eye for an eye, tick for tick! Let's go!

[Verse 1: Aggressive Male Rapper, tight rapid-fire rhyme scheme, gritty street delivery]
Face to face, we go tick for tick
Taipei and Wall Street orders click
All my margin deployed so quick
I pull the trigger and the candle sticks
This market turns on a dime so cold
Hedge fund vultures tryna shake the hold
All those greedy bears acting way too bold
Concentrate the fire till their shorts all fold

Blood on the trading floor breeds the crime
Ambush waiting at the opening chime
Reloading my bids every single time
Squeeze 'em to the top while the tickers climb
Ten circuit breakers couldn't hold me back
Headshot precision on the counter-attack
TSMC breaking through the ceiling track
Bullets in the order book, fading to black

[Chorus: Anthemic Cinematic Rock-Soul Vocal, dramatic and heroic melody]
${hookLineEn}
Green candles blazing through the firelight
Let the volatility ignite my soul
Never backing down, taking full control
Rip through the shorts, break the resistance line
Fighting with my hands in this crossfire grind

[Verse 2: Aggressive Male Rapper, bouncy confident gangster flow]
When the leather jacket walks back in, you know it's going down
Load up on Nvidia shares before we run the town
Gap up in the morning, watch the short sellers drown
Three thousand points rally, yeah we wearing the crown
Put the trench coat on, I'm sniping the dip
Never hesitate, never let the leverage slip
Who do Wall Street suits think they playing today
Keep the paper hands a hundred miles away

Yeah, four screens glowing, ready to ride
Tariff headlines hitting from the blindside
Fibonacci locked at zero-three-eight
Liquidating bears at the Pearly Gate
Show me your conviction, put your cards on the table
Messing with the silicon king, you ain't able
Begging for a pullback while the rockets ignite
Too late to cover now, kiss your margin goodnight

[Chorus: Anthemic Cinematic Rock-Soul Vocal, full orchestral brass & electric guitar]
${hookLineEn}
Green candles blazing through the firelight
Let the volatility ignite my soul
Never backing down, taking full control
Rip through the shorts, break the resistance line
Fighting with my hands in this crossfire grind

[Outro: Vintage crime movie guitar solo fades out]
[Vocal]
${hookLineEn}...
Fighting with my hands in this crossfire grind...
[Rapper]
Tick for tick. Market closed.
[End]`;

  return {
    zh: {
      title: "籌碼槍火 (Margin Crossfire)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI饒舌】《籌碼槍火》｜開盤那就針鋒相對！致敬寶石Gem〈槍火〉港片江湖風 × 台股美股極致大洗盤 (Official Audio)`,
        `《籌碼槍火（開盤那就針鋒相對）》｜台積電、輝達多空喋血街頭｜港風江湖硬派說唱 (${bpm} BPM)`,
        `台股暴漲3300點又重挫？這首《籌碼槍火》把股市唱成港產警匪大片！「讓台積電打開漲停鎖！」🔥`
      ],
      ytDesc: `🔫「對決那就針鋒相對，台北華爾街夜盤相會！所有籌碼就一步到位，我敲下買單讓成交清脆！」
當台股與美股的史詩級多空洗盤，遇上 90 年代港產警匪電影《槍火》的江湖硬派說唱！
這首《籌碼槍火》以 ${bpm} BPM 緊湊的八連押韻機關槍 Flow 搭配熱血滄桑的港風副歌，把輝達（NVIDIA）黃仁勳回歸、台積電（2330）護國神山、外資禿鷹洗盤、關稅利空突襲與限空令軋空大戰，譜成一場喋血街頭的金融江湖大片。

🎧 曲風與編曲亮點：
• 90 年代港片黑幫電影配樂感 (${bpm} BPM) + 硬派 Boom Bap 重鼓點與復古銅管
• 機關槍式密集押韻主歌 (相對 / 相會 / 到位 / 清脆 / 向背 / 作祟 / 洗退 / 報廢)
• 熱血港風旋律副歌：「${hookLineZh}，紅Ｋ一片穿過！」

💬 這場台美股槍火大戰，你手上的籌碼還握得住嗎？留言刷一排「開盤那就針鋒相對」！

#台股 #美股 #槍火 #寶石Gem #中文饒舌 #台積電 #輝達 #NVIDIA #SunoAI #AI音樂 #港風說唱 #股票饒舌 #軋空 #多空對決`
    },
    en: {
      title: "籌碼槍火 (Margin Crossfire)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Margin Crossfire (Tick for Tick) | Cinematic Crime-Thriller Stock Market Rap (NVDA, TSMC, Wall Street)`,
        `When Trading Feels Like a 90s Action Movie 🔫 "Margin Crossfire" | Gritty Boom Bap × Anthemic Hook`,
        `"Tick for Tick!" The Ultimate Short-Squeeze Anthem | Margin Crossfire (${bpm} BPM Official AI Audio)`
      ],
      ytDesc: `🔫 "Face to face, we go tick for tick! Taipei and Wall Street orders click!"
Inspired by 90s Hong Kong action cinema and gritty East Coast boom-bap, "Margin Crossfire (Tick for Tick)" turns the high-stakes volatility of NVDA, TSMC, tariff whipsaws, and short squeezes into a ${bpm} BPM cinematic street-battle anthem.

🎧 Track Highlights:
• ${bpm} BPM cinematic crime-thriller boom-bap production with brass stabs & vintage guitar
• Rapid-fire multi-syllable rhyme schemes in the verses
• Heroic, anthemic chorus built for traders holding through the storm

#StockMarketRap #WallStreet #TSMC #NVDA #BoomBap #CinematicRap #SunoAI #AIMusic #ShortSqueeze #TradingAnthem`
    }
  };
}

function buildClimbPackage(p, bpm, flags) {
  const hookChant = currentState.customHook || "Oh AI, oh AI, oh AI";

  const lyricsZh = `[Intro: Grand Piano Chords and Atmospheric Strings, Stadium Crowd Ambience]
[Powerhouse Female Vocal, soulful and soaring]
有時候我會問自己，到底為了什麼盯緊
翻過幾座山才叫贏，你曾否問自己
我們明白每次震盪，當你醒來渴望破浪
但盤面總變幻，並不是你想像的模樣

[Verse 1: Male Rapper A, melodic high-density internal rhyme flow]
有人在暴跌中蛻變，想在反彈中兌現
畫過的趨勢線，更多的時候，都被洗盤成碎片
是因為信仰要繼續，想在恐慌裡獲得驚喜
要更多要定力，更精細更盡力
讓籌碼跟算力，更親密更凝聚
這就是我想要的，在歷史高點被銘記
想忘記那些，華爾街浮誇的看空預言
滑稽的利空裡，藏著洗盤卻又很莊嚴

[Pre-Chorus: Male Rapper A, building intensity]
Do what I do，是因為不想停止邁步
不是不在乎，而是我看穿主力的意圖
回檔的幅度，可能大到讓人牴觸
但時間的複利，就是你最大的禮物
別畏懼，${flags.hasTariff ? "哪怕關稅風暴再次密佈" : "哪怕黑天鵝烏雲再次密佈"}
讓紅Ｋ徹底照亮你，每一寸帳戶

[Chorus: Powerhouse Female Vocal, explosive stadium anthem with choir backing]
${hookChant}
Got the market flying high
So high, so high
${hookChant}
From Taipei to New York sky
So high, so high

[Verse 2: Male Rapper B, powerful old-school stadium flow]
I trade for myself, I hold for my hood
價值藏在晶片裡，Keep real for my world
我為我自己買單，不會砍在阿呆谷底
我自己對抗震盪，哪怕跌破所有均線壓力
我曾經如此隨和，跟著散戶的規則
新聞說什麼就信什麼，看著帳面卻是綠色，沉睡著
多努力追上，市場太看重的短線訊號
我逐一對抗，空頭在煽動的做空報告，根本都不重要
${flags.hasNvda && flags.hasTsmc ? "皮衣男再登高，每當我動搖，撐著我是台積的護城河道" : "基本面再登高，每當我動搖，撐著我是核心的護城河道"}
我的忠告別追高殺低覆轍重蹈
一切的回報，來自${flags.hasWhipsaw ? "暴跌三千點時" : "恐慌殺盤那刻"}依然沒放手的驕傲

[Verse 3: Female Rapper & Male Rappers trading bars, fiery fast flow]
Yo shout out to Jensen, shout out to TSMC
Put your hands up, so just bounce if you feel me
不要放肆，學著紀律像個戰士，勇往向前去
回撤再痛不要放棄，CoWoS 的時代才剛開始而已
為了什麼意義，不就是為了見證新高破頂的奇蹟
We spit fire on the chart，帶整個世代飛向 higher
證明晶圓代工跟 AI 算力本身就是個傳奇
現在可以好好入睡，因為世界都是算力的詞彙

[Chorus: Powerhouse Female Vocal & All Rappers, maximum stadium climax]
有時候我會問自己，到底為了什麼努力
穿過多少黑夜才見黎明，現在我能告訴你
${hookChant}
Got the market flying high
So high, so high
${hookChant}
From Taipei to New York sky
So high, so high

[Outro: Soaring Female High Note Ad-libs, Grand Piano and Live Drums Finale]
So high... 破頂攀登，創下歷史新高！
So high, so high!
[End]`;

  const lyricsEn = `[Intro: Grand Piano Chords and Atmospheric Strings, Stadium Crowd Ambience]
[Powerhouse Female Vocal, soulful and soaring]
Sometimes I ask myself at night, what are we fighting for
How many crashes must we climb before we reach the shore
We know the market breaks our hearts when morning bells collide
When reality turns red and leaves us nowhere left to hide

[Verse 1: Male Rapper A, melodic high-density internal rhyme flow]
Some people transform in the crash, waiting to cash the rebound flash
Every trendline that we drew got shattered into ashes fast
Gotta keep the vision alive, looking for light inside the dive
Need more patience, need more grit, refining every single bit
Let the silicon and the code come together and explode
That's the legacy I want when we hit the all-time high road
Forget the Wall Street pundits preaching doom on TV screens
Behind their solemn warnings lies a shakeout machine

[Pre-Chorus: Male Rapper A, building intensity]
Do what I do, 'cause I refuse to stop the climb
Not that I'm blind, I see the market maker's mind
The drawdown depth might feel too heavy to endure
But compounding through the storm is the only proven cure
Don't be afraid when tariff clouds block out the view
Let the green breakout candles shine right through to you

[Chorus: Powerhouse Female Vocal, explosive stadium anthem with choir backing]
${hookChant}
Got the market flying high
So high, so high
${hookChant}
From Taipei to New York sky
So high, so high

[Verse 2: Male Rapper B, powerful old-school stadium flow]
I trade for myself, I hold for my hood
Value etched in wafers, keep it real for my world
I pay my own dues, never panic at the bottom floor
Standing tall against the margin call when bears begin to roar
I used to follow every headline, trading by the herd's design
Watching portfolios turn grey while waiting for a sign
Chasing every noisy rumor that the algos amplify
Fighting short-seller reports that were built upon a lie
When my conviction starts to shake, the silicon shield holds me tight
Learn from the past, never sell the bottom in the night
Every reward comes from the courage when the index dropped three grand

[Verse 3: Female Rapper & Male Rappers trading bars, fiery fast flow]
Yo shout out to Jensen, shout out to TSMC
Put your hands up, so just bounce if you feel me
Stay disciplined like a warrior marching through the fire
No matter how deep the pullback, CoWoS takes us higher
What are we doing this for? To witness history on the chart
Spitting fire on the floor, taking this era to the stars
Now we can finally sleep tonight, the future's written in the light

[Chorus: Powerhouse Female Vocal & All Rappers, maximum stadium climax]
Sometimes I ask myself at night, what are we fighting for
Through every dark correction, now we're knocking on heaven's door
${hookChant}
Got the market flying high
So high, so high
${hookChant}
From Taipei to New York sky
So high, so high

[Outro: Soaring Female High Note Ad-libs, Grand Piano and Live Drums Finale]
So high... Scaling the peak, all-time high!
So high, so high!
[End]`;

  return {
    zh: {
      title: "破頂攀登 (Scaling the Peak)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI饒舌】《破頂攀登》｜致敬《攀登》潘瑋柏×鄧紫棋×艾熱曲風！獻給在台股美股暴跌洗盤中依然堅定的你 (Official Audio)`,
        `《破頂攀登》Scaling the Peak｜Oh AI, Got the Market Flying High!｜台積電×輝達史詩級勵志說唱 (${bpm} BPM)`,
        `被洗盤到懷疑人生？聽完這首《破頂攀登》重燃信仰！高音女聲 Hook × 雙男聲燃炸饒舌 🔥`
      ],
      ytDesc: `🏔️「有人在暴跌中蛻變，想在反彈中兌現；畫過的趨勢線，更多的時候都被洗盤成碎片……」
當台股與美股歷經單日三千點的史詩級暴漲暴跌，你是否也曾在凌晨夜盤問自己：到底為了什麼努力？
這首《破頂攀登 (Scaling the Peak)》致敬經典舞台《攀登》的宏大格局，以 ${bpm} BPM 莊嚴的鋼琴與管弦樂鋪陳，結合穿透力十足的女高音副歌（"${hookChant}, got the market flying high, so high!"）與高密度雙押熱血饒舌，獻給每一位在輝達（NVIDIA）、台積電（2330）與 AI 浪潮中穿越震盪、堅持到底的投資人！

🎧 曲風與編曲亮點：
• ${bpm} BPM 體育館聖歌級 Hip-Hop Pop-Rock（宏大鋼琴 + 管弦銅管 + 炸裂真鼓）
• 高亢穿透力女聲 Diva 副歌 × 雙男聲高密度連珠炮勵志饒舌
• 結尾三人交錯飆詞 + 萬人大合唱高音收尾

💬 哪一句歌詞最戳中你的看盤心聲？在留言區寫下你的信仰標的，我們山頂見！

#台股 #美股 #攀登 #鄧紫棋 #潘瑋柏 #艾熱 #台積電 #輝達 #NVIDIA #TSMC #AI音樂 #SunoAI #中文饒舌 #勵志說唱 #投資信仰`
    },
    en: {
      title: "破頂攀登 (Scaling the Peak)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Scaling the Peak (So High) | Epic Stadium Rap × Powerhouse Female Vocal Anthem (NVDA, TSMC, AI Bull Run)`,
        `"Oh AI, Got the Market Flying High!" 🏔️ Scaling the Peak | Uplifting Wall Street & Taipei Trader Anthem`,
        `Hold Through the Storm: "Scaling the Peak" (${bpm} BPM Official AI Audio) | Hip-Hop Pop-Rock Stadium Duet`
      ],
      ytDesc: `🏔️ "Some people transform in the crash, waiting to cash the rebound flash..."
Inspired by stadium hip-hop anthems and Coldplay-style piano-rock hooks, "Scaling the Peak (So High)" combines a powerhouse female chorus with passionate, multi-syllable rap verses about surviving market shakeouts, tariff volatility, and riding the NVDA & TSMC AI revolution to all-time highs.

🎧 Track Highlights:
• ${bpm} BPM grand piano, orchestral strings & stadium live drums
• Soaring female diva hook ("${hookChant}, got the market flying high, so high!")
• Dual male & female rap verses packed with internal rhymes and trader conviction

#StockMarketRap #WallStreet #TSMC #NVDA #StadiumAnthem #AIMusic #SunoAI #HipHopRock #TradingMotivation #AllTimeHigh`
    }
  };
}

function buildHotdogPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "除了看盤我什麼都不會";
  const hookLineEn = currentState.customHook || "I don't know nothing but the charts all day";

  const lyricsZh = `[Intro: Classic 90s Vinyl Crackle, Jazzy Piano Loop, Turntable DJ Scratching]
[Rapper, laid-back witty OG conversational tone]
Let's back to the old school
那些看財報只看本益比的，別來吃我豆腐
Yeah... 早上九點台股，晚上九點半美股
女友問我除了盯著紅紅綠綠的Ｋ線，你還會幹嘛？
我想了想…… 欸，還真的不會。Let's go!

[Verse 1: Charismatic OG Male Rapper, witty punchlines, classic boom bap bounce]
Let's back to the old school
我不聽投顧老師畫大餅也不吃主力的豆腐
Only you，也只有我能抓到起漲的 punchline
${flags.hasTsmc ? "在我心中台積電永遠不會被別的晶圓廠取代" : "在我心中龍頭股永遠不會被雜毛股取代"}
我從來沒有自己煮過一頓飯，連微波爐都不會按
我連出門搭捷運都會迷路，像活在侏儸紀公園裡打轉
但只要打開五檔報價，連外資操盤手都去 Google me
都說十個散戶九個賠，偏偏我就是留著那一口氣
我不懂怎麼談戀愛，不懂怎麼哄妳睡
妳問我紀念日是哪天，我只記得聯準會哪天開會
${flags.hasWhipsaw ? "昨天台股暴漲三千點，今天又重挫一千九百點" : "昨天大盤跳空創高點，今天又殺破月線支撐點"}
別人嚇到把軟體刪掉，我一邊剔牙一邊逢低撿

[Chorus: Catchy Sing-along Hook with Crowd Gang Vocals, bouncy jazz horns]
${hookLineZh}
已經三天沒睡我怎麼都不累
這頭老牛的部位怎麼還不退
都說追高會跪，你看我廢不廢，廢不廢
${hookLineZh}
從台北盯到美股我怎麼都不累
${flags.hasTariff ? "不管關稅怎麼吹，看我會不會，會不會" : "不管利空怎麼吹，看我會不會，會不會"}

[Verse 2: Charismatic OG Male Rapper, humorous self-deprecating yet confident flow]
他們笑我是個生活白癡，連水電費都會忘記繳
但我一眼就能看出那根長下影線是主力在洗盤還是逃跑
${flags.hasNvda ? "看那穿皮衣的男人閃電回歸，輝達單日暴衝三十個百分點\n當全世界還在懷疑 AI 是不是泡沫，我的買單早就已經成交在起點" : "看那算力狂潮席捲華爾街，科技股單日暴衝幾十個百分點\n當全世界還在懷疑行情是不是泡沫，我的買單早就已經成交在起點"}
我不會修電腦，不會換燈泡，不會拼 IKEA 的衣櫃
但我算得出 CoWoS 的產能，算得出選擇權莊家的最大痛點位
那些西裝筆挺的華爾街分析師，講話像在唸經文
不如聽我這首 Old School，一針見血直接幫你開天門
把一件事做到極致，就算生活廢到笑也無所謂
當收盤鐘聲敲響，看著對帳單上的微笑曲線，這杯冰美式才夠味

[Chorus: Catchy Sing-along Hook with Crowd Gang Vocals, full brass & DJ scratches]
${hookLineZh}
已經三天沒睡我怎麼都不累
這頭老牛的部位怎麼還不退
都說追高會跪，你看我廢不廢，廢不廢
${hookLineZh}
從台北盯到美股我怎麼都不累
不管關稅怎麼吹，看我會不會，會不會

[Bridge: Stripped back jazzy bassline and crisp snare, OG talking style]
[Rapper]
有人會煮飯，有人會修車，有人會講甜言蜜語
我什麼都不會，我只會在暴跌三千點的時候，把別人的恐慌撿起來放進口袋裡
Keep it old school, keep it real.
Put your hands up!

[Outro: Turntable DJ Scratch Solo, Jazzy Saxophone riff fades out]
[Rapper]
${hookLineZh}……
明天早上九點，我們盤中見。Peace!
[End]`;

  const lyricsEn = `[Intro: Classic 90s Vinyl Crackle, Jazzy Piano Loop, Turntable DJ Scratching]
[Rapper, laid-back witty OG conversational tone]
Let's take it back to the old school
All those TV gurus drawing lines on a whiteboard, man, quit playing
Yeah... 9 AM in Taipei, 9:30 PM Wall Street open
My girl asked me: "Besides staring at red and green candles all day, what else do you even know how to do?"
I thought about it... and honestly? Nothing at all. Let's go!

[Verse 1: Charismatic OG Male Rapper, witty punchlines, classic boom bap bounce]
Let's back to the old school
I don't buy the hedge fund hype or play the market maker's fool
Only you get the real alpha in my punchline
In my book, TSMC will never be replaced on the silicon frontline
I've never cooked a real meal, barely know how the microwave works
I get lost taking the subway like a dinosaur wandering in the dark
But when the level-two order book lights up, even Wall Street quants Google me
They say nine out of ten retail traders go broke, guess I'm the one anomaly
I don't know how to be romantic, don't know how to buy a bouquet
Ask me when our anniversary is, I only know FOMC meeting day
Three thousand points rally yesterday, two thousand points crash today
While everybody's panic-deleting their apps, I'm picking up shares on the dip, okay

[Chorus: Catchy Sing-along Hook with Crowd Gang Vocals, bouncy jazz horns]
${hookLineEn}
Three days no sleep and I'm still wide awake
This old bull's conviction never fades away
They say chasing tops will break you, look at me making plays
${hookLineEn}
From Taipei to Nasdaq I'm still wide awake
No matter what the tariff headlines say, watch me make it pay

[Verse 2: Charismatic OG Male Rapper, humorous self-deprecating yet confident flow]
They call me hopeless at life, forgetting to pay the electric bill
But I can spot a liquidity sweep on a five-minute wick before the orders fill
Watch the leather jacket walk back on stage, Nvidia surging thirty percent in a day
While the pundits debate if AI is a bubble, my limit orders already locked in the play
I can't fix a leaky faucet, can't assemble an IKEA shelf
But I can model CoWoS capacity and max-pain gamma all by myself
All those suits on CNBC talking fancy macro jargon on the screen
Need a dose of this old school boom-bap just to keep their portfolio green
Master one thing to the limit, who cares if the rest is a mess
When the closing bell rings and the equity curve smiles, that iced coffee tastes the best

[Chorus: Catchy Sing-along Hook with Crowd Gang Vocals, full brass & DJ scratches]
${hookLineEn}
Three days no sleep and I'm still wide awake
This old bull's conviction never fades away
They say chasing tops will break you, look at me making plays
${hookLineEn}
From Taipei to Nasdaq I'm still wide awake
No matter what the tariff headlines say, watch me make it pay

[Outro: Turntable DJ Scratch Solo, Jazzy Saxophone riff fades out]
[Rapper]
Nothing but the charts...
See you at the opening bell tomorrow. Peace!
[End]`;

  return {
    zh: {
      title: "除了看盤我什麼都不會 (Nothing But The Charts)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI饒舌】《除了看盤我什麼都不會》｜致敬熱狗 MC HotDog 曲風！把台股美股當老學校 Boom Bap 唱 (Official Audio)`,
        `《除了看盤我什麼都不會》｜已經三天沒睡我怎麼都不累！台積電、輝達老司機自嘲神曲 (${bpm} BPM Old School Jazz Hip-Hop)`,
        `女友問我除了看股票還會幹嘛？聽完這首《除了看盤我什麼都不會》全網股民笑著流淚！🔥`
      ],
      ytDesc: `🐕「我不會修電腦、不會換燈泡、連紀念日都忘記，但只要打開五檔報價與Ｋ線圖，我三天沒睡怎麼都不累！」
致敬華語嘻哈 OG 熱狗 MC HotDog 與蛋堡 Soft Lipa 的經典老學校爵士說唱曲風（Old School Jazz Boom Bap），這首《除了看盤我什麼都不會》以 ${bpm} BPM 用最幽默自嘲卻又霸氣滿滿的 Punchline，唱出全職投資人與股市老司機的日常：生活上可以像個侏儸紀白癡，但在台股暴漲暴跌三千點、輝達（NVIDIA）皮衣男回歸、台積電（2330）CoWoS 與美股夜盤的戰場上，我們把「看盤」這件事做到極致！

🎧 曲風與編曲亮點：
• ${bpm} BPM 黃金 90 年代 Old School Jazz Boom Bap（微醺爵士鋼琴 + 薩克斯風銅管 + 經典 DJ 刷碟）
• 幽默自嘲又句句暴擊的 OG 敘事 Flow（「妳問我紀念日是哪天，我只記得聯準會哪天開會」）
• 超洗腦全場大合唱副歌：「${hookLineZh}，已經三天沒睡我怎麼都不累！」

💬 你身邊也有這種「生活白癡、看盤天才」的朋友嗎？快把這首歌分享給他！

#台股 #美股 #熱狗 #MCHotDog #除了說唱我什麼都不會 #OldSchool #爵士嘻哈 #台積電 #輝達 #NVIDIA #SunoAI #AI音樂 #股票饒舌 #投資日常 #中文饒舌`
    },
    en: {
      title: "除了看盤我什麼都不會 (Nothing But The Charts)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Nothing But The Charts | 90s Old School Jazz Hip-Hop Trader Anthem (NVDA, TSMC, Wall Street Boom Bap)`,
        `"Three Days No Sleep & I'm Still Wide Awake!" 🐕 Nothing But The Charts | Witty Stock Market Rap`,
        `When Your Girlfriend Asks What You Do Besides Trading Stocks 😂 "Nothing But The Charts" (${bpm} BPM Official Audio)`
      ],
      ytDesc: `🐕 "Ask me when our anniversary is, I only know FOMC meeting day!"
Bringing back the golden-era 90s Jazz Boom-Bap vibe (${bpm} BPM) with turntable scratches, warm Rhodes piano, and witty OG punchlines, "Nothing But The Charts" is the ultimate self-deprecating yet ultra-confident anthem for dedicated Taipei & Wall Street traders.

🎧 Track Highlights:
• ${bpm} BPM classic Old School Jazz Hip-Hop beat with saxophone horns & DJ scratches
• Hilarious, relatable trader punchlines meeting sharp market alpha (NVDA, TSMC CoWoS, Fed days, tariff dips)
• Catchy crowd-chant chorus: "${hookLineEn}!"

#StockMarketRap #OldSchoolHipHop #JazzHop #BoomBap #WallStreet #TSMC #NVDA #SunoAI #AIMusic #DayTraderLife #TradingHumor`
    }
  };
}

function buildLeavePackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "離開我的盤面，離開我的世界";
  const hookLineEn = currentState.customHook || "Walk away from the market, walk away from the game";

  const lyricsZh = `[Intro: Melancholic Acoustic Guitar Strumming, Distant City Traffic and Notification Pings, Heavy Boom Bap Rock Drums Enter]
[Raspy Rock Male Vocal, emotional and raw]
${hookLineZh}
離開我的槓桿，離開我的貪婪，離開我的自己……

[Verse 1: Gritty Storytelling Male Rapper, realistic and piercing delivery]
我忘了怎麼生活，甚至忘了怎麼睡覺
如果沒有Ｋ線跳動，我連呼吸都找不到訊號
在真實世界我對家人說我投資都很穩健
在股版裡面我用匿名帳號問天台還有沒有空位
沒有人要抬頭看風景，大家都在滑手機
紅的綠的數字閃爍，無聊的散戶擠爆了討論區
${flags.hasNvda ? "看那皮衣男人閃電回歸，輝達昨晚又噴了三十個百分點" : "看那科技巨頭財報開出，美股昨晚又噴了十幾個百分點"}
你的多單早就洗出場，只能在螢幕前面流著悔恨的眼淚
${flags.hasTsmc ? "我被關在五吋的螢幕裡，看著台積電的 ADR 決定今天的心情" : "我被關在五吋的螢幕裡，看著期貨夜盤的點數決定今天的心情"}
以為掌握了全世界的算力，其實只是演算法手裡的一枚棋

[Chorus: Raspy Rock Male Vocal, soaring emotional rock guitar and crashing drums]
我永遠不知道，明天開盤會發生什麼事
結果到底會如何，要怎麼去面對
我是個散戶，我不堅強，我沒有內線
偶爾夜盤跳水，會流下莫名的淚水
住在擁擠的Ｋ線裡，卻迷失在籌碼堆
而我愛的人愛我的人，卻被我冷落在電腦後面
${hookLineZh}
離開我的融資，離開我的執念，離開我的虧損
現在就要離開，現在就要離開

[Verse 2: Gritty Storytelling Male Rapper, building urgency and frustration]
${flags.hasWhipsaw ? "昨天暴漲三千三百點，每個人都覺得自己是股神轉世\n今天關稅新聞一出來，重挫一千九百點像世界末日" : "昨天跳空大漲創高，每個人都覺得自己是股神轉世\n今天利空新聞一出來，長黑灌破月線像世界末日"}
我們活在聯準會的嘴裡，活在鮑爾每一個字句的標點符號
為了零點幾趴的殖利率，把大好青春全部拿去抵押燃燒
到底是多少的未平倉，才能填滿心裡的空虛
到底要設幾條均線，才不會在震盪裡面失去自己
你笑別人追高殺低是韭菜，卻沒發現自己也離不開這座賭場
${flags.hasSqueeze ? "當限空令的紅燈亮起，誰還記得當初進場只是想過更好的日常" : "當維持率的警鈴響起，誰還記得當初進場只是想過更好的日常"}

[Chorus: Raspy Rock Male Vocal, maximum rock band explosion with emotional grit]
我永遠不知道，明天開盤會發生什麼事
結果到底會如何，要怎麼去面對
我是個散戶，我不堅強，我沒有內線
偶爾夜盤跳水，會流下莫名的淚水
住在擁擠的Ｋ線裡，卻迷失在籌碼堆
而我愛的人愛我的人，卻被我冷落在電腦後面
${hookLineZh}
離開我的融資，離開我的執念，離開我的自己
現在就要離開，現在就要離開

[Bridge: Robotic rhythmic chant with glitching synth and heavy bass]
[Rapper]
開盤、收盤、夜盤、洗盤
追高、殺低、滿倉、斷頭
開機、關機、待機、當機
開盤、收盤、夜盤、當機……
我們都被關在這個框框裡，出不去，也捨不得出去。

[Outro: Emotional Electric Guitar Solo, Raspy Rock Vocal fading out]
[Raspy Rock Vocal]
${hookLineZh}……
關掉螢幕吧，就算只是一天也好……
[End]`;

  const lyricsEn = `[Intro: Melancholic Acoustic Guitar Strumming, Notification Pings, Heavy Rock Drums Enter]
[Raspy Rock Male Vocal, emotional and raw]
${hookLineEn}
Walk away from the leverage, walk away from the greed, walk away from myself...

[Verse 1: Gritty Storytelling Male Rapper, realistic and piercing delivery]
I forgot how to live my life, I even forgot how to sleep
Without the candlesticks flashing red and green, my pulse doesn't even beat
In the real world I tell my family my portfolio is safe and sound
On anonymous forums I'm asking strangers why my margin just hit the ground
Nobody looks up at the sky anymore, everybody's glued to the glass
Refreshing pre-market tickers while the best years of our lives just pass
Watch the leather jacket walk back on stage, Nvidia up thirty percent overnight
Your stop-loss got wicked out yesterday, now you're staring at the screen in spite
Trapped inside a six-inch display, letting TSMC ADR decide my mood
Thinking we control the AI revolution, while the algos eat us for food

[Chorus: Raspy Rock Male Vocal, soaring emotional rock guitar and crashing drums]
I never know what the opening bell is gonna bring tomorrow
How the candles will close, or how to face the sorrow
I'm just a retail trader, I'm not that strong, I got no inside line
Sometimes when the futures crash at midnight, tears fall down without a sign
Living in a crowded order book, yet lost inside the ticker stream
Leaving the ones who truly love me behind a glowing monitor screen
${hookLineEn}
Walk away from the margin call, walk away from the shame
I gotta walk away right now, gotta walk away right now

[Verse 2: Gritty Storytelling Male Rapper, building urgency and frustration]
Three thousand points rally yesterday, everybody felt like a genius king
Two thousand points tariff crash today, now the margin bells begin to ring
We live inside the Federal Reserve's mouth, hanging onto Powell's every word
Trading away our peace of mind for a volatility dream that's absurd
How much open interest does it take to fill the emptiness inside
How many moving averages must we draw before we got nowhere left to hide
You laugh at the crowd for chasing the top, yet you're chained to the very same chair
When the circuit breaker flashes red, do you remember why you even went there

[Chorus: Raspy Rock Male Vocal, maximum rock band explosion with emotional grit]
I never know what the opening bell is gonna bring tomorrow
How the candles will close, or how to face the sorrow
I'm just a retail trader, I'm not that strong, I got no inside line
Sometimes when the futures crash at midnight, tears fall down without a sign
Living in a crowded order book, yet lost inside the ticker stream
Leaving the ones who truly love me behind a glowing monitor screen
${hookLineEn}
Walk away from the margin call, walk away from the shame
I gotta walk away right now, gotta walk away right now

[Bridge: Robotic rhythmic chant with glitching synth and heavy bass]
[Rapper]
Open, close, pre-market, shakeout
Buy the top, sell the drop, full margin, wipeout
Power on, power off, standby, system crash
Open, close, night session, system crash...
We're all locked inside this glowing box.

[Outro: Emotional Electric Guitar Solo, Raspy Rock Vocal fading out]
[Raspy Rock Vocal]
${hookLineEn}...
Turn off the monitors tonight...
[End]`;

  return {
    zh: {
      title: "離開盤面 (Log Off The Market)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI饒舌搖滾】《離開盤面》｜致敬張震嶽&熱狗〈離開〉！獻給每個被台股美股夜盤綁架的靈魂 (Official Audio)`,
        `《離開盤面》Log Off The Market｜「我是個散戶我不堅強我沒有內線…」聽哭全網股民的搖滾說唱神曲 (${bpm} BPM)`,
        `每天滑手機看台積電ADR、輝達夜盤到失眠？這首《離開盤面》唱出股民最深沉的吶喊！🎸`
      ],
      ytDesc: `🎸「在真實世界我對家人說我投資都很穩健，在股版裡面我用匿名帳號問天台還有沒有空位……」
致敬張震嶽與熱狗 MC HotDog 的經典搖滾說唱神曲〈離開〉，這首《離開盤面 (Log Off The Market)》以 ${bpm} BPM 滄桑的木吉他與破音電吉他，搭配直白犀利的社會觀察饒舌，深刻剖析當代投資人被看盤軟體、台股暴漲暴跌三千點、輝達（NVIDIA）與台積電（2330）夜盤跳動、以及聯準會與關稅推播通知徹底綁架的焦慮與掙扎。

🎧 曲風與編曲亮點：
• ${bpm} BPM 華語搖滾說唱（Melodic Rap Rock / Alternative Hip-Hop）
• 熱狗式犀利寫實主歌 × 張震嶽式滄桑搖滾吶喊副歌（「我永遠不知道，明天開盤會發生什麼事…」）
• 結尾經典機械式迷失呢喃：「開盤、收盤、夜盤、洗盤；開機、關機、待機、當機…」

💬 今晚收盤後，給自己一點時間關掉螢幕、陪陪身邊重要的人吧。哪一句歌詞最戳中你？歡迎留言分享。

#台股 #美股 #離開 #張震嶽 #熱狗 #MCHotDog #搖滾說唱 #台積電 #輝達 #NVIDIA #SunoAI #AI音樂 #股票音樂 #投資心聲 #散戶日常`
    },
    en: {
      title: "離開盤面 (Log Off The Market)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Log Off The Market (Walk Away) | Emotional Rap Rock Trader Anthem (NVDA, TSMC, Wall Street Burnout)`,
        `"I'm Just a Retail Trader, I Got No Inside Line..." 🎸 Log Off The Market | Alternative Rap Rock Duet`,
        `Trapped in the Candlesticks: "Log Off The Market" (${bpm} BPM Official AI Audio) | Gritty Hip-Hop × Rock Ballad`
      ],
      ytDesc: `🎸 "In the real world I tell my family my portfolio is safe and sound; on anonymous forums I'm asking why my margin hit the ground..."
Blending raw, observational hip-hop verses with a soaring, raspy rock chorus (${bpm} BPM), "Log Off The Market (Walk Away)" captures the emotional toll of 24/7 stock trading, late-night Nasdaq & TSMC futures, NVDA FOMO, and tariff whipsaws.

🎧 Track Highlights:
• ${bpm} BPM Alternative Rap-Rock production (acoustic guitar intro building into heavy distorted rock guitars)
• Piercing storytelling rap verses × emotional rock vocal chorus
• Haunting glitch-chant bridge: "Open, close, pre-market, shakeout / Power on, power off, standby, system crash"

#StockMarketRap #RapRock #WallStreet #TraderLife #TSMC #NVDA #SunoAI #AIMusic #AlternativeHipHop #RetailTrader`
    }
  };
}

function buildCypherPackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "在盤中 Cypher 裏，我們籌碼從不見底";
  const hookLineEn = currentState.customHook || "In the trading cypher, our liquidity never runs dry";

  const lyricsZh = `[Intro: Heavy West Coast Brass Hits, Crisp Boom-Bap Snare and Deep 808 Bass Drop]
[All Rappers]
Yeah! 小跑豬主力聯盟 in the building!
從台北早盤殺到華爾街夜盤，歡迎來到我們的 Cypher！Let's go!

[Verse 1: Bilingual OG Male Rapper (MC Jin style), playful bilingual English-Mandarin switch, sharp rhythm]
The legend from the Wall Street floor is back
Buying up the dip while the bears all crack
For example, 看我怎麼切換美股跟台股的節奏
我知道你知道誰是大戶，我敲下鍵盤買單就等於梅西準備踢球
${flags.hasNvda ? "皮衣男閃電回歸，Nvidia back inside the game\n三十趴的單日漲幅，讓空軍全部記住我的 name" : "科技巨頭滿血回歸，Nasdaq back inside the game\n史詩級的單日漲幅，讓空軍全部記住我的 name"}
就算偶爾被洗出場，我都停損得比你更帥
在這個盤中 Cypher 裏，傳奇永遠不會被淘汰

[Verse 2: Gritty Street Male Rapper (Kenzy style), fierce Taiwanese street attitude, aggressive punchy flow]
沒在吃你這套，別把我當韭菜
全部都來比籌碼，試試看我的能耐
外資禿鷹想要洗盤，看我怎麼把你反手買回來
一步一腳印打拚，主力兄弟結拜
別想踩在我的均線頭頂，我直接掀掉莊家的底牌
我出生就打赤腳，沒在怕華爾街穿皮鞋的
${flags.hasWhipsaw ? "昨天暴跌一千九，今天暴拉三千三，這局我們拿定了！" : "任你盤中上下洗，尾盤照樣拉漲停，這局我們拿定了！"}

[Chorus: All Rappers Gang Vocal Chant, heavy bass and brass]
${hookLineZh}
從台積電到輝達，看多軍插旗到底
在盤中 Cypher 裏，把空單全部清理
${flags.hasTariff ? "不管關稅怎麼洗，這場遊戲我們主宰自己" : "不管利空怎麼洗，這場遊戲我們主宰自己"}

[Verse 3: Melodic Fast-Flow Male Rapper (JelloRio style), stylized autotune melodic bounce and rapid triplets]
我只需要打開螢幕，綠色的買單掉落就像雨滴
${flags.hasTsmc ? "別的晶圓廠還在 T1，但是台積電的 CoWoS 排行 T0" : "別的標的還在 T1，但是我們手裡的核心持股排行 T0"}
看盤看得太累，把空頭結束再會
你會的技術分析我大概會，你不敢抄的底部由我帶隊
拉高了尾盤的斜率，軋空像呼吸一樣隨意
聯準會的鷹派發言，在我耳裡只是背景的旋律

[Verse 4: Deep-Voice Charismatic Boss Male Rapper (E.SO style), laid-back low baritone, lethal punchlines, beat switches to heavy sub-bass]
Young OG Trader, let's go，讓我打醒那些放空的山寨
你後悔進場參賽，當代的操盤手都知道我的能耐
看你拿著做空報告想要登上巔峰參拜，我是你山難
暴漲三千點軋到你斷頭，你最好待在原地等著搜救隊來
不要跟我談什麼本益比，在 AI 的時代算力就是真理
${flags.hasSqueeze ? "限空令的大門已經關上，這根長紅Ｋ線直接送給不信邪的你" : "軋空令的號角已經吹響，這根長紅Ｋ線直接送給不信邪的你"}

[Chorus: All Rappers Gang Vocal Chant, maximum stadium cypher energy]
${hookLineZh}
從台積電到輝達，看多軍插旗到底
在盤中 Cypher 裏，把空單全部清理
不管關稅怎麼洗，這場遊戲我們主宰自己

[Outro: Heavy 808 Beat Ride Out, Rappers Ad-libbing]
[Boss Rapper]
你最好待在原地等著搜救隊……
在盤中 Cypher 裏，收盤！Peace!
[End]`;

  const lyricsEn = `[Intro: Heavy West Coast Brass Hits, Crisp Boom-Bap Snare and Deep 808 Bass Drop]
[All Rappers]
Yeah! Four Kings Trading Alliance in the building!
From Taipei morning session to Wall Street closing bell, step into the cypher! Let's go!

[Verse 1: Witty OG Male Rapper, sharp rhythmic bounce and veteran swagger]
The legend from the first bull run is back
I'm the reason your portfolio's on the track
For example, watch how I switch it from Nasdaq to Taipei
You know who the big whale is when I step inside the play
Me clicking the buy button is like Messi stepping to the penalty spot
Leather jacket back at Nvidia, thirty percent rally on the dot
Even if I hit a stop-loss, I take the exit cleaner than your crew
In this trading cypher, old school alpha always comes through

[Verse 2: Gritty Street Male Rapper, fierce aggressive delivery]
I ain't buying your fake news, don't treat me like a fool
Put your liquidity on the table, let's see who runs the pool
Wall Street vultures tryna shake the tree, I sweep their orders off the floor
Step by step with my trading brotherhood, kicking down the door
Don't try to short above my moving average, I'll flip your whole deck
Grew up trading barefoot, never feared a suit with a blank check!

[Chorus: All Rappers Gang Vocal Chant, heavy bass and brass]
${hookLineEn}
From TSMC to Nvidia, watch the bull flag fly
In the trading cypher, squeezing every short goodbye
No matter how the tariffs hit, we own the market sky

[Verse 3: Melodic Fast-Flow Male Rapper, stylized autotune bounce and rapid triplets]
All I gotta do is tap the keys, green limit orders falling like the rain
Other foundries stuck in Tier-1, TSMC CoWoS sitting on the Tier-0 throne
Watching tickers got me tired, wave the bears goodbye
What you chart I already know, where you fear to buy I lead the tribe
Steepening the breakout angle, short squeeze flowing like a breeze
Hawkish Fed speeches sounding like background melodies

[Verse 4: Deep-Voice Charismatic Boss Male Rapper, laid-back low baritone, lethal punchlines]
Young OG Trader, let's go, waking up the copycat bears today
You regret stepping in the arena, every market maker knows my play
You brought a short report tryna climb the mountain peak? I'm your avalanche
Three thousand points gap-up, better stay right there and wait for the rescue ambulance
Don't lecture me on P/E ratios when AI compute is the only law
Margin call bells ringing loud, that giant green candle is the final straw

[Chorus: All Rappers Gang Vocal Chant, maximum stadium cypher energy]
${hookLineEn}
From TSMC to Nvidia, watch the bull flag fly
In the trading cypher, squeezing every short goodbye
No matter how the tariffs hit, we own the market sky

[Outro: Heavy 808 Beat Ride Out, Rappers Ad-libbing]
[Boss Rapper]
Better stay right there and wait for the rescue team...
In the trading cypher. Market closed!
[End]`;

  return {
    zh: {
      title: "在盤中Cypher裏 (In The Trading Cypher)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI饒舌Cypher】《在盤中Cypher裏》｜致敬瘦子E.SO×歐陽靖×李佳隆×小春！台股美股四大主力接力炸場 (Official Audio)`,
        `《在盤中Cypher裏》｜「你想抄底參拜，我是你山難！」台積電T0、輝達回歸最強四人接力說唱 (${bpm} BPM)`,
        `當股市四大高手圍圈開唱！《在盤中Cypher裏》雙語OG×台式江湖×旋律快嘴×低音男神一次聽爽 🔥`
      ],
      ytDesc: `🔥「別的晶圓廠還在 T1，但是台積電的 CoWoS 排行 T0！」
🔥「你想放空登上巔峰參拜，我是你山難，你最好待在原地等著搜救隊來！」
致敬《中國說唱巔峰對決2023》最炸裂的四人神曲《在Cypher裏》（瘦子 E.SO、歐陽靖 MC Jin、李佳隆 JelloRio、小春 Kenzy），這首《在盤中Cypher裏》以 ${bpm} BPM 的重拍西岸 Boom-Bap 結合 Trap 808，讓四位風格截然不同的操盤 Rapper 輪番接力，把輝達（NVIDIA）黃仁勳回歸、台積電（2330）T0 霸主地位、台股單日三千點暴漲暴跌與限空令軋空大戰一次唱到炸裂！

🎧 四大段落亮點：
• Verse 1 (雙語傳奇 OG 風)：中英流利切換，「我敲下鍵盤買單就等於梅西準備踢球」
• Verse 2 (台式江湖街頭風)：硬派氣口，「我出生就打赤腳，沒在怕華爾街穿皮鞋的」
• Verse 3 (旋律快嘴 Melodic 風)：「別的晶圓廠在 T1，但台積電 CoWoS 排行 T0」
• Verse 4 (低音壓軸神主牌 E.SO 風)：「你想登上巔峰參拜，我是你山難，你最好待在原地等著搜救隊」

💬 四段 Verse 你最愛哪一棒的 Flow？在留言區投出你的 MVP！

#台股 #美股 #在Cypher裏 #瘦子ESO #歐陽靖 #小春 #李佳隆 #台積電 #輝達 #NVIDIA #TSMC #SunoAI #AI音樂 #中文饒舌 #Cypher #股票饒舌`
    },
    en: {
      title: "在盤中Cypher裏 (In The Trading Cypher)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `In The Trading Cypher (Four Kings) | Epic 4-Rapper Stock Market Posse Cut (NVDA, TSMC Tier-0, Wall Street)`,
        `"You Tryna Short the Peak? I'm Your Avalanche!" 🔥 In The Trading Cypher | Hardcore Hip-Hop Cypher`,
        `4 Distinct Flows, 1 Massive Bull Run: "In The Trading Cypher" (${bpm} BPM Official AI Audio) | Boom-Bap × Trap`
      ],
      ytDesc: `🔥 "Other foundries stuck in Tier-1, TSMC CoWoS sitting on the Tier-0 throne!"
🔥 "You brought a short report tryna climb the peak? I'm your avalanche—wait for the rescue team!"
"In The Trading Cypher (Four Kings)" brings a heavyweight ${bpm} BPM posse-cut cypher where four distinct rap styles—the witty OG, the street brawler, the melodic triplet speedster, and the deep-voice final boss—trade bars over a West Coast Boom-Bap & Trap beat about NVDA, TSMC, and crushing short sellers.

#StockMarketRap #HipHopCypher #TSMC #NVDA #WallStreet #PosseCut #SunoAI #AIMusic #BoomBapTrap #TradingAnthem`
    }
  };
}

function buildGhostfacePackage(p, bpm, flags) {
  const hookEndZh = currentState.customHook || "Just no way, no way，直到我戴上了 Ghost Face!";
  const hookEndEn = currentState.customHook || "Just no way, no way, until I put on the Ghost Face!";

  const lyricsZh = `[Intro: Melancholic Classical Piano Loop, Vinyl Crackle, Heavy Boom-Bap Drums Slowly Drop]
[Rapper, calm, deep, reflective storytelling tone]
從我開戶那天，我就想要戰勝這市場
因為我租屋處的桌上，擺著幾本泛黃的波浪理論與Ｋ線圖表
一部財經紀錄片，關於華爾街之狼，關於矽谷與信義區的霓虹燈光
我慢慢地走入了自己佈的槓桿，開始相信天上真的會掉下財富自由的聖杯……

[Verse 1: Emotional Storytelling Male Rapper, steady gritty boom-bap cadence, dense rhymes]
一張交割單帶我駛向夢想中的聖地
開始在紅綠跳動中維持我的生計
冷風吹進凌晨三點盯著夜盤的衛衣
融資維持率的警訊刺骨般的鋒利
想過銷戶，但卻滿身骨氣
表面看似隨意，實則背地悲寂
老媽問我今年賺沒，Yeah maybe, maybe
一個散戶挺直背脊，與外資巨鱷對立

[Verse 2: Hardcore Male Rapper, aggressive tone, accelerating into technical rapid-fire double-time flow]
所以那些曬假對帳單的老師別來和我比慘
老子的交割紀錄他媽的滿是遺憾
沒有內線的籍貫，滿倉操作極端
眼看停損被掃穿，但卻無法阻攔
你們只懂在股版裡面鍵盤避難
討論區裡你可以是一個少年股神
可以是巴菲特，可以沒有負擔
可以走上神壇，也可以在隔天徹底輸慘
${flags.hasWhipsaw ? "昨天台股暴漲三千三百點你高喊財富自由\n今天關稅重挫一千九百點你連呼吸都在發抖" : "昨天跳空創高你高喊財富自由\n今天長黑殺破支撐你連呼吸都在發抖"}
我在斷頭的邊緣把每一根分時Ｋ線刻進骨頭
${flags.hasNvda ? "看皮衣男人閃電回歸，輝達的算力刺穿空頭的胸口" : "看科技龍頭強勢回歸，多頭的算力刺穿空頭的胸口"}

[Chorus: Intense Emotional Male Rapper, explosive rapid-fire climax with haunting piano]
你是否想過跌停板可以鎖死你的退路呢？
你是否想過超商便當可以配著夜盤微波爐熱？
你是否見過男人因為一根長下影線在深夜裡哭了？
當三次斷頭一個人在承受，他還怎麼輸呢？
不過 No way, no way, no way, no way, know?
當你沒有主力籌碼一切就 No way, no way, know?
${flags.hasTsmc ? "除了握緊你的台積電跟信仰你 No way, no way, no" : "除了握緊你的核心部位跟紀律你 No way, no way, no"}
${hookEndZh}

[Verse 3: Technical Fast-Flow Male Rapper, breathless machine-gun rhyme density, triumphant grit]
一個小散戶生活在全自動演算法的城市
嘗試用鋼鐵般的紀律去對抗資本的物質
我受夠了洗盤，受夠了踏空
受夠了追高被套在山頂吹著冷風
受夠了禿鷹的做空報告，你不懂
我受夠了做夠了功課算盡了 CoWoS 產能的一切
卻在聯準會一句話後換來帳戶的撕裂
所以我戴上面具，把情緒全部抽離
像個沒有感情的幽靈在恐慌殺盤裡逢低扣扳機
直到我又默默站上績效榜單的第一
打敗心裡的貪婪與恐懼，才是我賦予這場交易的意義！

[Outro: Piano Loop Solo Fades Out with Distant Rain and Heartbeat]
[Rapper, quiet resolute whisper]
一個小散戶，在巨鱷的城市……
戴上 Ghost Face，砍掉情緒，我們盤中見。
[End]`;

  const lyricsEn = `[Intro: Melancholic Classical Piano Loop, Vinyl Crackle, Heavy Boom-Bap Drums Slowly Drop]
[Rapper, calm, deep, reflective storytelling tone]
From the day I funded my first account, I wanted to conquer Wall Street
Because on the desk of my tiny studio apartment sat a stack of worn-out candlestick charts
A documentary playing about the trading floor, neon lights reflecting off the glass
I slowly walked into the leverage trap I built myself, believing the market owed me a miracle...

[Verse 1: Emotional Storytelling Male Rapper, steady gritty boom-bap cadence, dense rhymes]
One wire transfer took me to the promised land of greed
Trying to survive inside the red and green ticker feed
Cold wind blowing through my hoodie at three AM watching futures bleed
Margin maintenance warnings cutting deeper than a blade indeed
Thought about quitting, but my pride wouldn't let me fold
Acting calm on the outside, fighting a lonely war untold
Mom asks if I made money this year, yeah maybe, maybe
One retail kid standing tall against the hedge fund navy

[Verse 2: Hardcore Male Rapper, aggressive tone, accelerating into technical rapid-fire double-time flow]
So all those fake gurus flexing paper accounts don't talk to me about pain
My brokerage statements are written in blood and pouring rain
No insider pedigree, trading on the ragged edge
Watching my stop-loss get hunted right off the cliff's ledge
You only know how to hide behind a keyboard on Reddit threads
Online you can pretend to be a billionaire oracle in your head
Can be a legend, can trade without a single scar
Can climb the altar or lose everything inside a single bar
Three thousand points rally yesterday, everybody screaming we made it
Two thousand points tariff crash today, now your conviction faded
Carving every five-minute wick into my bones on the brink of ruin
Leather jacket returns to Nvidia, AI compute is the storm we're brewing

[Chorus: Intense Emotional Male Rapper, explosive rapid-fire climax with haunting piano]
Have you ever seen a limit-down lock every exit door in sight?
Have you ever heated up cheap instant noodles watching Nasdaq at midnight?
Have you ever seen a grown man cry over a long lower wick in the dark?
When a man survives three wipeouts alone, how can he lose his spark?
But it's no way, no way, no way, no way, you know?
When you ain't got institutional money it's no way, no way, you know?
Except holding onto TSMC and your iron discipline, no way, no way, no
${hookEndEn}

[Verse 3: Technical Fast-Flow Male Rapper, breathless machine-gun rhyme density, triumphant grit]
A broke kid living in a city ruled by high-frequency machines
Trying to use spiritual discipline to fight a billion-dollar regime
I'm sick of the shakeouts, sick of missing the run
Sick of buying the top and freezing when the dump has begun
Sick of the short-seller hit pieces, you don't understand the grind
I did all the CoWoS research, left every retail excuse behind
Only to watch a single Fed sentence tear my equity curve apart
So I put on the Ghost Face, drained every drop of emotion from my heart
Moving like a phantom sniper buying the blood when the panic peaks
Until I quietly climbed to the top of the leaderboard after all those weeks
Defeating my own fear and greed is the only meaning I seek!

[Outro: Piano Loop Solo Fades Out with Distant Rain]
[Rapper, quiet resolute whisper]
A retail kid in a city of Wall Street giants...
Put on the Ghost Face. Kill the emotion. See you at the bell.
[End]`;

  return {
    zh: {
      title: "操盤假面 (Ghost Face Trader)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI硬核饒舌】《操盤假面 Ghost Face》｜致敬法老PHARAOH快嘴神作！講述散戶底層逆襲台股美股的催淚史詩 (Official Audio)`,
        `《操盤假面 Ghost Face》｜「你是否見過男人因為一根下影線哭了？當一切一個人在承受他還怎麼輸呢！」(${bpm} BPM 技術流說唱)`,
        `一個小散戶在巨鱷的城市，用信仰對抗資本！聽完這首《操盤假面》技術流快嘴直接起雞皮疙瘩 🔥`
      ],
      ytDesc: `🎭「你是否想過超商便當可以配著夜盤微波爐熱？你是否見過男人因為一根長下影線在深夜裡哭了？當一切一個人在承受，他還怎麼輸呢！」
致敬華語硬核敘事說唱神作——法老 PHARAOH《Ghost Face》，這首《操盤假面 (Ghost Face Trader)》以 ${bpm} BPM 憂鬱深沉的古典鋼琴採樣與厚重 Boom-Bap 鼓點，講述一個沒有內線、沒有背景的普通散戶，在經歷融資斷頭、台股單日三千點暴漲暴跌洗盤、外資演算法獵殺後，決定戴上沒有情緒的「操盤假面（Ghost Face）」，緊握台積電（2330）與輝達（NVIDIA）核心信仰，從底層完成絕地逆襲的技術流快嘴詩篇。

🎧 曲風與技術流亮點：
• ${bpm} BPM 意識敘事說唱 (Conscious Storytelling Boom-Bap)
• 從壓抑低語層層推進至中後段窒息感十足的「超高密度連珠炮快嘴」
• 直擊靈魂的催淚排比高潮：「No way, no way... 直到我戴上了 Ghost Face！」

💬 這首歌獻給每一個在深夜獨自扛下虧損、卻依然沒有放棄精進自己的交易者。哪一句最觸動你？留言告訴我們。

#台股 #美股 #法老 #GhostFace #硬核說唱 #技術流快嘴 #台積電 #輝達 #NVIDIA #SunoAI #AI音樂 #中文饒舌 #散戶逆襲 #股票饒舌`
    },
    en: {
      title: "操盤假面 (Ghost Face Trader)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Ghost Face Trader (Against The Algos) | Technical Fast-Flow Storytelling Stock Market Rap (NVDA, TSMC)`,
        `"When a Man Survives Three Wipeouts Alone, How Can He Lose?" 🎭 Ghost Face Trader | Hardcore Boom-Bap`,
        `A Retail Trader in a City of Wall Street Giants | "Ghost Face Trader" (${bpm} BPM Official AI Audio)`
      ],
      ytDesc: `🎭 "Have you ever heated up cheap instant noodles watching Nasdaq at midnight? Have you ever seen a grown man cry over a long lower wick in the dark?"
"Ghost Face Trader (Against The Algos)" is a ${bpm} BPM conscious storytelling boom-bap epic. Over a haunting classical piano loop, it builds from a raw, autobiographical narrative of retail trading struggle into a breathless, double-time technical fast flow about killing emotion, putting on the "Ghost Face," and riding TSMC & NVDA conviction against Wall Street algorithms.

#StockMarketRap #StorytellingRap #FastFlow #BoomBap #TSMC #NVDA #WallStreet #RetailTrader #SunoAI #AIMusic #ConsciousHipHop`
    }
  };
}

function buildVictoryWinePackage(p, bpm, flags) {
  const hookLineZh = currentState.customHook || "舉杯痛飲這碗慶功酒";
  const hookLineEn = currentState.customHook || "Raise the glass and drink this bowl of victory wine";

  const lyricsZh = `[Intro: Vintage Peking Opera Laosheng High-Pitched Vocal Sample, Guzheng Plucks and Dizi Flute, Heavy Trap 808 Bass Drops]
[Traditional Opera Vocal]
今日痛飲慶功酒，壯志未酬誓不休！
來日方長顯身手，甘灑熱血寫春秋——！
[Rapper]
Yeah! 漲停鎖死！開香檳、倒滿這碗慶功酒！Turn it up! Let's go!

[Verse 1: Heroic Chivalrous Male Rapper, crisp theatrical articulation, bouncy wuxia trap flow]
我舉杯喝下這碗漲停慶功酒
瀟灑地滿倉跨上多頭向四萬點大路走
君子在此立誓，主升段絕不回頭
直到空軍彈盡糧絕，也絕不會輕易收手
我曾在股版面前斷言
這世間身懷信仰的人都值得被時刻關注
我們抄底在別人不敢進場的阿呆谷路
懷揣著翻倍的目標，台北與華爾街共同呼吸
卻擁有不可一世的定力，從不畏懼洗盤躲避
度過每一個早盤與夜盤的更替
這盤面沒你想的那麼完美
被融資維持率追繳壓住，也沒機會還嘴
但它未曾讓我害怕，熬過了外資陰險狡詐的假跌破
也看破了天地針長下影線背後被掩蓋住的贏家
${flags.hasTsmc ? "我是單槍匹馬鎖定台積電的孤勇者" : "我是單槍匹馬鎖定龍頭股的孤勇者"}
${flags.hasNvda ? "看皮衣男黃仁勳橫刀向天笑，輝達算力震蒼穹" : "看科技巨頭橫刀向天笑，AI 算力震蒼穹"}
${flags.hasTariff ? "不畏懼任何關稅風暴，買單握緊在手中" : "不畏懼任何利空風暴，買單握緊在手中"}
笑我衝動、笑我滿倉做著財富自由的白日夢
五線合一黃金交叉，伴我同行生死與共！

[Chorus: Anthemic Heroic Melodic Male Vocal, Guzheng and 808 Bass Full Drop]
${hookLineZh}
不扶牆再邁開大步，迎著紅Ｋ向前走
Turn it up!
你我共飲這杯慶功酒
軋空之際看我如何為你顯身手
Drink up!
${hookLineZh}
不扶牆再邁開大步，迎著紅Ｋ向前走
Turn it up!
你我共飲這杯慶功酒
破頂之際看我如何為你顯身手

[Verse 2: Heroic Chivalrous Male Rapper, rapid-fire internal rhymes with Peking opera cadence]
能結出複利的果，摩擦出軋空的花火
驀然回首，那些看空的過客早已斷頭斑駁
而我依然是鎮住空妖的護國神山寶塔
與莊家鬥、與演算法鬥、與時間價值奮力去爭奪
擦亮我手中的鍵盤，上一炷開盤的清香
風蕭蕭兮易水寒，我帶著京劇的腔
嘆空軍無際的荒涼，融券回補的傷
${flags.hasWhipsaw ? "風水輪流轉，一天暴漲三千三百點斷了多少空頭念想" : "風水輪流轉，一根旱地拔蔥長紅斷了多少空頭念想"}
震盪未免惆悵跌宕，但你不可失去信仰
就像是 CoWoS 產能流暢、獨特有樣才越拉越爽
我們用多頭正能量，擊潰做空負能量
懂行的戰友都能跟著加碼、跟著上，掃平那些隔日沖蝦兵蟹將
我身居散戶之群，卻心懷主力之志
這一張張紅通通的對帳單，全部發自內心來源於真實
華爾街操盤手看後，都會敬我是條漢子
誰上岸、誰期盼，週三結算背水一戰，我樂意之至！

[Chorus: Anthemic Heroic Melodic Male Vocal, Maximum Banquet Celebration Energy]
${hookLineZh}
不扶牆再邁開大步，迎著紅Ｋ向前走
Turn it up!
你我共飲這杯慶功酒
軋空之際看我如何為你顯身手
Drink up!

[Outro: Peking Opera String & Guzheng Finale with 808 Sub-Bass]
[Traditional Opera Vocal]
甘灑熱血寫春秋——！
[Rapper]
漲停鎖死！乾了這碗慶功酒！Turn it up!
[End]`;

  const lyricsEn = `[Intro: Vintage Chinese Opera High-Pitched Vocal Sample, Guzheng Plucks and Bamboo Flute, Heavy Trap 808 Bass Drops]
[Traditional Opera Vocal]
Raise the cup of victory wine tonight, our ambition burns through the sky!
[Rapper]
Yeah! Limit-up locked! Pop the bottles, pour the victory wine! Turn it up! Let's go!

[Verse 1: Heroic Charismatic Male Rapper, crisp theatrical articulation, bouncy wuxia trap flow]
I raise my cup and drink this bowl of limit-up victory wine
Riding the bull trend saddle straight past the all-time high line
A warrior takes an oath right here, never looking back in the run
Until the short-sellers run out of ammo, my mission isn't done
I called the bottom in front of the crowd when everyone was shaking
True conviction traders deserve the history we're making
We bought the blood on the streets where nobody dared to tread
Breathing the same volatility from Taipei to Wall Street's fed
Unstoppable courage in our chest, never hiding from the storm
Watching day session turn to night session as the breakout starts to form
This market ain't as gentle as a fairytale dream
Crushed by 130 percent margin maintenance, couldn't even scream
But I never flinched, survived the hedge fund stop-hunt wicked traps
Saw right through the fake breakdowns on the candlestick maps
Riding solo like a kung-fu master holding TSMC to the core
While leather-jacket Jensen laughs at the sky, Nvidia compute begins to roar
Fists clenched tight against the tariff winds blowing in the night
Five moving averages golden-crossed, we ride together in this fight!

[Chorus: Anthemic Heroic Melodic Male Vocal, Guzheng and 808 Bass Full Drop]
${hookLineEn}
Marching forward into the green candles, leaving the bears behind
Turn it up!
You and I toast this cup of victory wine
Watch me show my kung-fu when the short squeeze crosses the line
Drink up!
${hookLineEn}
Marching forward into the green candles, leaving the bears behind
Turn it up!
You and I toast this cup of victory wine
At the moment of breakout, watch the diamond hands shine

[Verse 2: Heroic Charismatic Male Rapper, rapid-fire internal rhymes with theatrical cadence]
Compounding bears the fruit, friction sparks the gamma flame
Looking back, all the bearish doubters got liquidated out the game
And I still stand tall like the Silicon Shield tower on the hill
Fighting the algos, fighting the theta decay with an iron will
Polish my mechanical keyboard, light an incense for the opening bell
Cold wind blowing across the floor, I bring that opera swell
Mourning the barren wasteland of the short-sellers' margin call
Three thousand points in a single day, watch their empire fall
A retail warrior walking among the crowd with an institutional mind
Every green brokerage statement earned from the realest grind
Even Wall Street hedge fund bosses salute the way I hold the line
Wednesday 0DTE final battle, pour another cup of victory wine!

[Chorus: Anthemic Heroic Melodic Male Vocal, Maximum Banquet Celebration Energy]
${hookLineEn}
Marching forward into the green candles, leaving the bears behind
Turn it up!
You and I toast this cup of victory wine
Watch me show my kung-fu when the short squeeze crosses the line
Drink up!

[Outro: Guzheng & Flute Finale with 808 Sub-Bass]
[Rapper]
Limit-up locked! Drink up the victory wine! Turn it up!
[End]`;

  return {
    zh: {
      title: "漲停慶功酒 (Limit-Up Victory Wine)",
      sunoStyle: p.sunoStyleZh.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: [
        `【AI國風饒舌】《漲停慶功酒》｜致敬福克斯〈慶功酒〉京劇戲腔×江湖說唱！台股美股軋空破頂必聽神曲 (Official Audio)`,
        `《漲停慶功酒》Limit-Up Victory Wine｜「舉杯痛飲這碗慶功酒，迎著紅Ｋ向前走！」台積電×輝達多軍戰歌 (${bpm} BPM)`,
        `熬過暴跌洗盤、迎來暴漲三千點！開盤播放這首《漲停慶功酒》直接氣勢拉滿！🍶🔥`
      ],
      ytDesc: `🍶「今日痛飲慶功酒，壯志未酬誓不休！我舉杯喝下這碗漲停慶功酒，瀟灑地滿倉跨上多頭向四萬點大路走！」
致敬福克斯 FOX 經典國風江湖說唱神曲〈慶功酒 (Jungle Juice)〉，這首《漲停慶功酒》以 ${bpm} BPM 將高亢激昂的京劇老生戲腔、古箏與竹笛民樂，完美融合現代重低音 Trap 808 節拍！
獻給每一位熬過融資維持率追繳、天地針長下影線假跌破、外資借券洗盤與關稅黑天鵝，最終在台積電（2330）CoWoS 與輝達（NVIDIA）AI 算力狂潮中迎來史詩級長紅漲停的股市俠客！

🎧 曲風與編曲亮點：
• ${bpm} BPM 國風戲曲江湖 Trap（京劇老生《智取威虎山》戲腔開場 + 古箏/竹笛 + 炸裂 808）
• 武俠豪傑敘事主歌：「我是單槍匹馬鎖定台積電的孤勇者，五線合一黃金交叉伴我同行生死與共！」
• 豪氣干雲慶功副歌：「${hookLineZh}，不扶牆再邁開大步迎著紅Ｋ向前走！Turn it up! Drink up!」

💬 今天帳面收紅的戰友們，在留言區刷一排「乾了這碗漲停慶功酒 🍶」！

#台股 #美股 #慶功酒 #福克斯 #中國風說唱 #戲腔 #台積電 #輝達 #NVIDIA #TSMC #漲停 #軋空 #SunoAI #AI音樂 #中文饒舌 #股票戰歌`
    },
    en: {
      title: "漲停慶功酒 (Limit-Up Victory Wine)",
      sunoStyle: p.sunoStyleEn.replace("{BPM}", bpm),
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: [
        `Limit-Up Victory Wine (Jungle Juice) | Chinese Opera × Wuxia Trap Stock Market Anthem (NVDA, TSMC)`,
        `"Raise the Glass & Drink This Victory Wine!" 🍶 Limit-Up Victory Wine | Epic Bull Run Celebration Rap`,
        `When Guzheng & Peking Opera Meet Wall Street Short Squeeze 🔥 "Limit-Up Victory Wine" (${bpm} BPM Official Audio)`
      ],
      ytDesc: `🍶 "I raise my cup and drink this bowl of limit-up victory wine, riding the bull trend saddle straight past the all-time high line!"
Fusing a traditional Peking Opera vocal sample, ancient guzheng & bamboo flute melodies with hard-hitting ${bpm} BPM modern trap 808s, "Limit-Up Victory Wine (Jungle Juice)" is a wuxia-style celebration anthem for traders who survived the stop-hunt wicks and margin calls to ride the TSMC & NVDA bull run.

#StockMarketRap #ChineseTrap #WuxiaRap #TSMC #NVDA #WallStreet #ShortSqueeze #SunoAI #AIMusic #VictoryAnthem`
    }
  };
}

function buildSongPackage() {
  const p = STYLE_PRESETS[currentState.preset];
  const bpm = currentState.bpm;
  const hasNvda = currentState.topics.has("nvda");
  const hasTsmc = currentState.topics.has("tsmc");
  const hasWhipsaw = currentState.topics.has("whipsaw");
  const hasTariff = currentState.topics.has("tariff");
  const hasSqueeze = currentState.topics.has("squeeze");
  const hasOptions = currentState.topics.has("options");

  if (currentState.preset === "darin-bewhatyouwanna") {
    return buildDarinBeWhatYouWannaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "timbaland-apologize") {
    return buildTimbalandApologizePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "maroon5-sugar") {
    return buildMaroon5SugarPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "owlcity-goodtime") {
    return buildOwlCityGoodTimePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "alec-letmedown") {
    return buildAlecLetMeDownPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "sasha-dancingghost") {
    return buildSashaDancingGhostPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "charlie-wedonttalk") {
    return buildCharlieWeDontTalkPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "naughtyboy-lalala") {
    return buildNaughtyBoyLaLaLaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "asher-herewithyou") {
    return buildAsherHereWithYouPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avicii-waitingforlove") {
    return buildAviciiWaitingForLovePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "dragons-believer") {
    return buildDragonsBelieverPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "hawknelson-soldout") {
    return buildHawkNelsonSoldOutPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bruno-talkingmoon") {
    return buildBrunoTalkingMoonPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "coldplay-hymnweekend") {
    return buildColdplayHymnWeekendPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "florida-whistle") {
    return buildFloRidaWhistlePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "usher-djgotusfallin") {
    return buildUsherDjGotUsFallinPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "sia-moveyourbody") {
    return buildSiaMoveYourBodyPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "delacey-dreamitpossible") {
    return buildDelaceyDreamItPossiblePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "adele-rollingdeep") {
    return buildAdeleRollingDeepPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avamax-salt") {
    return buildAvaMaxSaltPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "chainsmokers-justlikethis") {
    return buildChainsmokersJustLikeThisPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "script-halloffame") {
    return buildScriptHallOfFamePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "olly-thatgirl") {
    return buildOllyThatGirlPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "cascada-everytimewetouch") {
    return buildCascadaEverytimeWeTouchPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "tones-dancemonkey") {
    return buildTonesDanceMonkeyPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "ricky-cupoflife") {
    return buildRickyCupOfLifePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "shakira-daidai") {
    return buildShakiraDaiDaiPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "fonsi-despacito") {
    return buildFonsiDespacitoPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bruno-uptownfunk") {
    return buildBrunoUptownFunkPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "shakira-wakawaka") {
    return buildShakiraWakaWakaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "calvin-whatyoucamefor") {
    return buildCalvinWhatYouCameForPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "camila-havana") {
    return buildCamilaHavanaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "onerepublic-countingstars") {
    return buildOneRepublicCountingStarsPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bieber-loveyourself") {
    return buildBieberLoveYourselfPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "pharrell-happy") {
    return buildPharrellHappyPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "passenger-lethergo") {
    return buildPassengerLetHerGoPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "maroon5-girlslikeyou") {
    return buildMaroon5GirlsLikeYouPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "katy-firework") {
    return buildKatyFireworkPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bonjovi-becausewecan") {
    return buildBonJoviBecauseWeCanPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "katy-teenagedream") {
    return buildKatyTeenageDreamPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "katy-roar") {
    return buildKatyRoarPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "oned-midnight") {
    return buildOneDMidnightPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "christina-fighter") {
    return buildChristinaFighterPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bastille-pompeii") {
    return buildBastillePompeiiPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bruno-lazysong") {
    return buildBrunoLazySongPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bruno-justtheway") {
    return buildBrunoJustTheWayPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "adele-someonelikeyou") {
    return buildAdeleSomeoneLikeYouPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "kelly-stronger") {
    return buildKellyStrongerPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "adela-aintinla") {
    return buildAdelaAintInLaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "beberexha-newreligion") {
    return buildBebeRexhaNewReligionPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "alexwarren-passenger") {
    return buildAlexWarrenPassengerPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "ashe-stopthewedding") {
    return buildAsheStopTheWeddingPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "sabrina-manchild") {
    return buildSabrinaManchildPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "benson-mystical") {
    return buildBensonMysticalPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "billie-birds") {
    return buildBillieBirdsPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "taylor-ophelia") {
    return buildTaylorOpheliaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "ariana-hatethatimadeyouloveme") {
    return buildArianaHateThatIMadeYouLoveMePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "wizh-rap101") {
    return buildWizHRap101Package(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avril-happyending") {
    return buildAvrilHappyEndingPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avril-whenyouregone") {
    return buildAvrilWhenYoureGonePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avril-wishyouwerehere") {
    return buildAvrilWishYouWereHerePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "kafehu-economycabin") {
    return buildKafehuEconomyCabinPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "dragons-radioactive") {
    return buildDragonsRadioactivePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "avril-complicated") {
    return buildAvrilComplicatedPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "coldplay-viva") {
    return buildColdplayVivaPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "lp-numb") {
    return buildLinkinParkNumbPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "gaga-shallow") {
    return buildGagaShallowPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "gaga-badromance") {
    return buildGagaBadRomancePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "mj-thriller") {
    return buildMjThrillerPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "oned-beautiful") {
    return buildOneDBeautifulPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "bonjovi-mylife") {
    return buildBonJoviMyLifePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "prodigal-return") {
    return buildProdigalReturnPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "you-too-rapper") {
    return buildYouTooRapperPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "moon-notcome") {
    return buildMoonNotComePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "gem-misssimilar") {
    return buildMissSimilarPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "gai-ascetic") {
    return buildAsceticMonkPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "drift-north") {
    return buildDriftNorthPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "fox-victorywine") {
    return buildVictoryWinePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "pharaoh-ghostface") {
    return buildGhostfacePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "cypher-fourkings") {
    return buildCypherPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "leave-raprock") {
    return buildLeavePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "hotdog-oldschool") {
    return buildHotdogPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "climb-anthem") {
    return buildClimbPackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  if (currentState.preset === "gunfire-hk") {
    return buildGunfirePackage(p, bpm, {
      hasNvda,
      hasTsmc,
      hasWhipsaw,
      hasTariff,
      hasSqueeze,
      hasOptions
    });
  }

  const hookWordZh = currentState.customHook || "就是冤家";
  const hookWordEn = currentState.customHook || "We're born rivals";

  // 動態組合 Verse 1 (台美股亮點)
  const verse1LinesZh = [
    "別再用那種眼神看盤，像要把莊家拆穿",
    "承認吧你的停損，在跳空面前早就癱瘓",
    "我的直覺從不轉彎，逢低抄底從不手軟",
    "那些恐慌的賣單，全被我一筆勾銷買斷"
  ];
  if (hasNvda) {
    verse1LinesZh.push("看那皮衣男人閃電回歸，輝達算力再次點燃");
  }
  if (hasTsmc) {
    verse1LinesZh.push("台積電的晶圓護城河，CoWoS 產能排到爆滿");
  }
  if (hasWhipsaw || hasTariff) {
    verse1LinesZh.push("我不是要跟你講基本面，消息在盤裡太善變");
    verse1LinesZh.push("昨天暴漲三千三百點，今天關稅又讓你失眠");
  }
  if (hasOptions) {
    verse1LinesZh.push("夜盤選擇權買方賣方，莊家精算著最大痛點");
  }

  const verse1LinesEn = [
    "Stop staring at the ticker like you got the market figured out",
    "Your stop-loss got triggered before you even heard the shout",
    "My conviction never bends, buying dips until the end",
    "All those panic selling orders, watch me sweep 'em round the bend"
  ];
  if (hasNvda) {
    verse1LinesEn.push("Leather jacket back on stage, Nvidia lighting up the flame");
  }
  if (hasTsmc) {
    verse1LinesEn.push("TSMC silicon shield, CoWoS running up the game");
  }
  if (hasWhipsaw || hasTariff) {
    verse1LinesEn.push("I ain't talking fundamentals when the headlines shift the tide");
    verse1LinesEn.push("Three thousand points up yesterday, tariff rumors killed the ride");
  }
  if (hasOptions) {
    verse1LinesEn.push("Zero-day options on the screen, market makers pricing in the pain");
  }

  const verse3StartZh = hasSqueeze
    ? "Yeah，收起你的空單，限空令下我才是行情的解藥\n每次洗盤後的拉抬，比軋空情節還要高調"
    : "Yeah，收起你的猶豫，動能突破才是唯一的解藥\n每次拉回後的創高，比電影情節還要高調";

  const verse3StartEn = hasSqueeze
    ? "Yeah, cover up your shorts, short-squeeze rally is the only cure\nEvery shakeout before the breakout hits harder than before"
    : "Yeah, drop the hesitation, momentum breakout is the only cure\nEvery pullback before the rally hits harder than before";

  const lyricsZh = `[Intro]
[Funky electric guitar riff, groovy slap bass and live drums kick in]
[Rapper]
Yeah... 台北時間九點整，紐約那邊剛收盤
你把Ｋ線當作信仰，我把籌碼當作子彈
Listen up, traders... Let's go.

[Verse 1: Male Rapper, sharp rhythmic melodic trap flow]
${verse1LinesZh.join("\n")}

[Pre-Chorus: Male Rapper, melodic flow]
Oh baby, baby, baby，別再問底部在哪裡
這場博弈沒有結局，從我滿倉鎖定你

[Verse 2: Soulful Male Singer, lazy R&B narrative vocal]
美式咖啡加了冰塊慢慢融化
像聯準會嘴硬說的反話，最後都變成笑話
如果說刪掉看盤軟體就能瀟灑
那為何夜盤一跳動，心跳還是會不聽話

[Chorus: Soulful Male Singer, full live band rock R&B explosion]
${hookWordZh}，認了吧認了認了唄
我們多空相隨，殺過台股美股
${hookWordZh}，認了吧認了認了唄
我們多空相隨，總會有人被軋

[Verse 3: Male Rapper, aggressive double-time flow]
${verse3StartZh}
華爾街不懂這種節奏，覺得散戶太過瘋狂
像熱錢碰上了 AI，燒光所有壓力的城牆
不用去猜誰贏誰輸，反正最後同個歸宿
你的留倉我來包覆，我的槓桿向趨勢臣服
把螢幕關掉，呼吸停住，這根尾盤我們都不認輸

[Bridge: Duet Call and Response, stripped back drums and bass]
[Rapper] 盤整太久沒什麼動靜 (認了吧認了認了唄)
[Rapper] 讓籌碼變得太過擁擠 (我承認我追高)
[Rapper] 剩下是無盡的恐懼 (你承認你砍低)
[Rapper] 韭菜有小小的憧憬 (${hookWordZh})
[Rapper] 這Ｋ線太過的鋒利 (就算斷頭出場)
[Rapper] 是誰又吹起了行情 (明天還是一對)

[Guitar Solo: Soulful electric guitar solo with heavy live drum fills]

[Outro]
[Singer]
${hookWordZh}…… 認了吧認了認了唄……
[Rapper]
1, 2, 3, 4, 5, 6, 7, 8, 9
我們${hookWordZh}。
[End]`;

  const lyricsEn = `[Intro]
[Funky electric guitar riff, groovy slap bass and live drums kick in]
[Rapper]
Yeah... 9:30 AM Eastern time, Taipei just closed the bell
You treat the charts like religion, I ride the volatility wave
Listen up, Wall Street... Let's go.

[Verse 1: Male Rapper, sharp rhythmic melodic trap flow]
${verse1LinesEn.join("\n")}

[Pre-Chorus: Male Rapper, melodic flow]
Oh baby, baby, baby, don't ask me where the bottom lies
This casino never closes from the moment our margin collides

[Verse 2: Soulful Male Singer, lazy R&B narrative vocal]
Whiskey on the rocks melting slow inside the glass
Like the Fed's hawkish promises that never seem to last
If deleting trading apps could really set us free
Why does every pre-market alert still get the best of me

[Chorus: Soulful Male Singer, full live band rock R&B explosion]
${hookWordEn}, let it go, just let it fade away
Bull and bear until the end, from Taipei to Broadway
${hookWordEn}, let it go, just let it fade away
Bull and bear until the end, somebody's gotta pay

[Verse 3: Male Rapper, aggressive double-time flow]
${verse3StartEn}
Wall Street suits don't get the rhythm, call the retail crazy fools
Like hot money meeting AI, burning down the old-school rules
No need to guess who wins or loses, we end up in the same place
I'll hedge your wild temper while my leverage sets the pace
Turn the monitors off, hold your breath, we ain't folding at the close

[Bridge: Duet Call and Response, stripped back drums and bass]
[Rapper] Sideways chop for way too long (Let it go, just let it fade away)
[Rapper] Order books are getting crowded (I admit I chased the top)
[Rapper] Nothing left but FOMO fear (You admit you sold the drop)
[Rapper] Retail dreamers holding on (${hookWordEn})
[Rapper] Candlesticks are cutting deep (Even if we get margin called)
[Rapper] Who just sparked another rally (We're back at it tomorrow)

[Guitar Solo: Soulful electric guitar solo with heavy live drum fills]

[Outro]
[Singer]
${hookWordEn}... let it go, just let it fade away...
[Rapper]
1, 2, 3, 4, 5, 6, 7, 8, 9
${hookWordEn}.
[End]`;

  const sunoStyleZh = p.sunoStyleZh.replace("{BPM}", bpm);
  const sunoStyleEn = p.sunoStyleEn.replace("{BPM}", bpm);

  const ytTitlesZh = [
    `【AI饒舌】《多空冤家》｜當台股美股遇上《王牌冤家》曲風！致敬輝達、台積電與每天被洗盤的我們 (Official Audio)`,
    `《多空冤家》Bull & Bear Rivals｜台股美股極致洗盤神曲｜Melodic Rap × 慵懶都會 R&B (${bpm} BPM)`,
    `昨天暴漲三千點、今天重挫洗盤？聽完這首《多空冤家》瞬間釋懷！台積電 ADR、輝達 AI 行情真實寫照 🎵`
  ];

  const ytTitlesEn = [
    `Wall Street Rivals (Bull & Bear) | AI Stock Market Rap × Soulful R&B Duet (NVDA, TSMC, Nasdaq)`,
    `When Bulls & Bears Collide: "Wall Street Rivals" (Official Audio) | Melodic Hip-Hop & Live Band R&B`,
    `From Taipei to Wall Street: The Ultimate Stock Trader Anthem 🎵 "Wall Street Rivals" (${bpm} BPM)`
  ];

  const ytDescZh = `📈 每天盯著台股開盤、熬夜看美股那斯達克與台積電 ADR，我們與股市就像一對相愛相殺的「王牌冤家」！
這首《多空冤家 (Bull & Bear Rivals)》以 ${bpm} BPM 的慵懶都會 R&B 融合強勢俐落的 Melodic Trap 說唱，把近期台股與美股的史詩級大洗盤、AI 算力狂潮、輝達（NVIDIA）與台積電（2330）CoWoS 的護城河、以及聯準會與關稅消息面的雲霄飛車寫進歌裡。

🎧 曲風與編曲亮點：
• 復古 Funky 電吉他 Riff + 現場感爵士真鼓與 Slap Bass
• 雙男聲魅力對唱：強勢節奏饒舌 (Rapper) × 慵懶深情 R&B 副歌 (Vocal)
• 結尾高張力「多空交錯對唱 (Call & Response)」，完美還原追高砍低的真實心境

⏱️ 章節時間軸 (Chapters)：
00:00 Intro - 台北收盤、美股開盤的電吉他 Riff
00:18 Verse 1 - 輝達皮衣男回歸 × 台積電 CoWoS × 暴漲暴跌洗盤
00:52 Pre-Chorus & Verse 2 - 冰美式與聯準會的反話
01:18 Chorus - 就是冤家！多空相隨殺過台股美股
01:48 Verse 3 - 熱錢碰上 AI × 軋空與留倉的對決
02:18 Bridge - 高潮雙人交錯對唱（我承認我追高 / 你承認你砍低）
02:48 Guitar Solo & Outro - 123456789 我們就是冤家

💬 聽完你在哪一邊？留言告訴我們你是「堅定多軍 📈」還是「無情空軍 📉」！
喜歡這首歌曲請按讚、訂閱並分享給身邊一起看盤的朋友！

#台股 #美股 #饒舌 #台積電 #輝達 #NVIDIA #TSMC #AI音樂 #SunoAI #多空冤家 #王牌冤家 #股票音樂 #投資日常 #中文饒舌 #MelodicRap`;

  const ytDescEn = `📈 From late-night Nasdaq futures and NVDA rallies to TSMC's CoWoS dominance and sudden tariff whip-saws—every trader knows the love-hate relationship between Bulls and Bears.
"Wall Street Rivals (Bull & Bear)" blends a ${bpm} BPM groovy live-band R&B/Pop-Rock hook with sharp melodic trap verses and an explosive call-and-response bridge.

🎧 Track Highlights:
• Vintage funky electric guitar riff + live acoustic drums & slap bass
• Dynamic vocal duo: Sharp melodic rap verses × lazy, soulful R&B chorus
• High-voltage Call & Response bridge capturing the thrill of market volatility

⏱️ Chapters:
00:00 Intro - Taipei Close to Wall Street Open (Funky Guitar Riff)
00:18 Verse 1 - NVDA Leather Jacket Return, TSMC Silicon Shield & Tariff Whipsaws
00:52 Pre-Chorus & Verse 2 - Whiskey on the Rocks & Hawkish Fed Talk
01:18 Chorus - We're Born Rivals (Bull & Bear Until the End)
01:48 Verse 3 - Short Squeeze vs. Retail FOMO
02:18 Bridge - Call & Response Duet (Chased the Top / Sold the Drop)
02:48 Guitar Solo & Outro - 1 to 9 We're Born Rivals

💬 Are you riding with the Bulls 📈 or shorting with the Bears 📉? Drop a comment below!
Don't forget to Like, Subscribe, and share this with your trading squad.

#StockMarketRap #WallStreet #NVDA #TSMC #AIMusic #SunoAI #MelodicRap #RnB #TradingLife #BullAndBear #Taiex #Nasdaq`;

  return {
    zh: {
      title: `多空冤家 (Bull & Bear Rivals)`,
      sunoStyle: sunoStyleZh,
      sunoExclude: p.sunoExclude,
      lyrics: lyricsZh,
      ytTitles: ytTitlesZh,
      ytDesc: ytDescZh
    },
    en: {
      title: `多空冤家 (Wall Street Rivals: Bull & Bear)`,
      sunoStyle: sunoStyleEn,
      sunoExclude: p.sunoExclude,
      lyrics: lyricsEn,
      ytTitles: ytTitlesEn,
      ytDesc: ytDescEn
    }
  };
}

function formatLyricsHtml(text) {
  return text
    .split("\n")
    .map((line) => {
      const escaped = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      if (escaped.trim().startsWith("[") && escaped.trim().endsWith("]")) {
        return `<span class="lyric-tag">${escaped}</span>`;
      }
      if (escaped.includes("[Rapper]") && escaped.includes("(")) {
        return escaped
          .replace("[Rapper]", '<span class="lyric-call">[Rapper]</span>')
          .replace(/\(([^)]+)\)/g, '<span class="lyric-response">($1)</span>');
      }
      return escaped;
    })
    .join("\n");
}

const PRESET_VIBE_MAP = {
  "darin-bewhatyouwanna": "epic-anthem",
  "timbaland-apologize": "epic-anthem",
  "maroon5-sugar": "dark-club",
  "owlcity-goodtime": "dark-club",
  "alec-letmedown": "jazz-chill",
  "sasha-dancingghost": "ballad-emo",
  "charlie-wedonttalk": "jazz-chill",
  "naughtyboy-lalala": "dark-club",
  "asher-herewithyou": "dark-club",
  "avicii-waitingforlove": "dark-club",
  "dragons-believer": "epic-anthem",
  "hawknelson-soldout": "punk-rock",
  "bruno-talkingmoon": "ballad-emo",
  "coldplay-hymnweekend": "epic-anthem",
  "florida-whistle": "jazz-chill",
  "usher-djgotusfallin": "dark-club",
  "sia-moveyourbody": "dark-club",
  "delacey-dreamitpossible": "epic-anthem",
  "adele-rollingdeep": "epic-anthem",
  "avamax-salt": "dark-club",
  "chainsmokers-justlikethis": "epic-anthem",
  "script-halloffame": "epic-anthem",
  "olly-thatgirl": "jazz-chill",
  "cascada-everytimewetouch": "dark-club",
  "tones-dancemonkey": "dark-club",
  "ricky-cupoflife": "epic-anthem",
  "shakira-daidai": "epic-anthem",
  "fonsi-despacito": "jazz-chill",
  "bruno-uptownfunk": "epic-anthem",
  "shakira-wakawaka": "epic-anthem",
  "calvin-whatyoucamefor": "dark-club",
  "camila-havana": "jazz-chill",
  "onerepublic-countingstars": "epic-anthem",
  "bieber-loveyourself": "jazz-chill",
  "pharrell-happy": "epic-anthem",
  "passenger-lethergo": "ballad-emo",
  "maroon5-girlslikeyou": "epic-anthem",
  "katy-firework": "epic-anthem",
  "bonjovi-becausewecan": "punk-rock",
  "katy-teenagedream": "epic-anthem",
  "katy-roar": "epic-anthem",
  "oned-midnight": "punk-rock",
  "christina-fighter": "punk-rock",
  "bastille-pompeii": "epic-anthem",
  "bruno-lazysong": "jazz-chill",
  "bruno-justtheway": "epic-anthem",
  "adele-someonelikeyou": "ballad-emo",
  "kelly-stronger": "epic-anthem",
  "adela-aintinla": "dark-club",
  "beberexha-newreligion": "dark-club",
  "alexwarren-passenger": "epic-anthem",
  "ashe-stopthewedding": "epic-anthem",
  "sabrina-manchild": "epic-anthem",
  "benson-mystical": "epic-anthem",
  "billie-birds": "ballad-emo",
  "taylor-ophelia": "epic-anthem",
  "ariana-hatethatimadeyouloveme": "dark-club",
  "wizh-rap101": "street-cypher",
  "avril-happyending": "punk-rock",
  "avril-complicated": "punk-rock",
  "avril-wishyouwerehere": "punk-rock",
  "bonjovi-mylife": "punk-rock",
  "lp-numb": "punk-rock",
  "leave-raprock": "punk-rock",
  "avril-whenyouregone": "ballad-emo",
  "gaga-shallow": "ballad-emo",
  "moon-notcome": "ballad-emo",
  "prodigal-return": "ballad-emo",
  "kafehu-economycabin": "jazz-chill",
  "lofi-chill-rap": "jazz-chill",
  "ace-rivals": "jazz-chill",
  "coldplay-viva": "epic-anthem",
  "dragons-radioactive": "epic-anthem",
  "climb-anthem": "epic-anthem",
  "drift-north": "epic-anthem",
  "oned-beautiful": "epic-anthem",
  "gaga-badromance": "dark-club",
  "mj-thriller": "dark-club",
  "cyber-phonk": "dark-club",
  "wallstreet-drill": "dark-club",
  "you-too-rapper": "street-cypher",
  "gem-misssimilar": "street-cypher",
  "gai-ascetic": "street-cypher",
  "fox-victorywine": "street-cypher",
  "pharaoh-ghostface": "street-cypher",
  "cypher-fourkings": "street-cypher",
  "hotdog-oldschool": "street-cypher",
  "gunfire-hk": "street-cypher"
};

const VIBE_PROFILES = {
  "punk-rock": {
    breakdownTagZh: "[Guitar-Driven Rap-Rock Breakdown: Driving Distorted Chords & Snare Build]",
    breakdownTagEn: "[Guitar-Driven Rap-Rock Breakdown: Driving Distorted Chords & Snare Build]",
    verseLeadZh: ["你看清了沒，", "別再裝傻了，", "說穿了其實，", "仔細盯緊看，"],
    verseLeadEn: ["Look closer now, ", "Face the noise, ", "Let's be honest, ", "Turn it up loud, "],
    tailAdlibZh: [" (Oh-oh!)", " (Wake up!)", " ——這就是現實！", " (No turning back!)"],
    tailAdlibEn: [" (Oh-oh!)", " (Wake up!)", " — yeah, feel that!", " (No turning back!)"],
    stockTemplatesZh: [
      (s) => `別再被假題材牽著鼻子走，把子彈鎖緊在 ${s} 才算真正看懂這局`,
      (s) => `喧囂散去後只剩真金不怕火煉，${s} 才是我們不肯低頭的硬核底牌`,
      (s) => `雜訊再吵也蓋不住趨勢節奏，這波目光直接釘死 ${s} 改寫結局`,
      (s) => `甩開那些畫大餅的空氣神話，把籌碼重壓回 ${s} 才配得上這場反擊`
    ],
    stockTemplatesEn: [
      (s) => `Done chasing fake hype—locking conviction straight onto ${s} to flip the script`,
      (s) => `When the smoke clears only real leaders stand, riding ${s} with unshaken grit`,
      (s) => `Turn the noise down and crank the guitars up, spotlight locked on ${s} right now`,
      (s) => `No more empty promises on the tape—backing ${s} to write our own ending loud`
    ],
    customKwTemplatesZh: [
      (k) => `盯緊 ${k} 的關鍵防線，誰也別想再用假動作把我洗出場`,
      (k) => `耳機裡電吉他轟鳴，心裡只鎖定 ${k} 這幾個硬核訊號`,
      (k) => `這回合不聽雜音只看 ${k}，用自己的紀律打出最爽的一仗`
    ],
    customKwTemplatesEn: [
      (k) => `Eyes locked on ${k} at the pivot line—nobody shakes me out this time`,
      (k) => `Guitars roaring loud while I zero in on ${k} with iron discipline`,
      (k) => `Blocking out the static, trading ${k} on my own terms tonight`
    ]
  },
  "ballad-emo": {
    breakdownTagZh: "[Stripped-Back Late-Night Confessional Interlude: Soft Piano & Emotional Flow]",
    breakdownTagEn: "[Stripped-Back Late-Night Confessional Interlude: Soft Piano & Emotional Flow]",
    verseLeadZh: ["回頭細細看，", "靜下心才發現，", "誰都曾經歷過，", "關掉雜訊之後，"],
    verseLeadEn: ["Looking back right now, ", "Quietly inside, ", "If you've ever felt it, ", "When the noise fades out, "],
    tailAdlibZh: ["……", " (Still holding on...)", "，這課學費刻進心底", " (Yeah...)"],
    tailAdlibEn: ["...", " (Still holding on...)", " — every scar remembers", " (Yeah...)"],
    stockTemplatesZh: [
      (s) => `走過幾回大起大落才明白，把時間留給 ${s} 才能陪自己走出低谷`,
      (s) => `夜深人靜翻開對帳單，還好手裡留著 ${s} 替明天點亮一點微光`,
      (s) => `擦乾眼淚重新校準方向，這次只把耐心交給真正值得的 ${s}`,
      (s) => `從傷痕裡長出冷靜的羽翼，守著 ${s} 等下一道晨曦照進窗台`
    ],
    stockTemplatesEn: [
      (s) => `After all the storms I finally see—giving time to ${s} is how I heal and grow`,
      (s) => `Late-night statements glowing soft, holding onto ${s} for tomorrow's quiet dawn`,
      (s) => `Wiping the dust off every bruise, placing patient faith in ${s} this time`,
      (s) => `From every heartbreak comes a calmer heart, watching ${s} light the road ahead`
    ],
    customKwTemplatesZh: [
      (k) => `心裡默默記住 ${k} 教會我的事，慢一點反而走得更遠`,
      (k) => `把 ${k} 寫進交易日記裡，提醒自己不再重蹈覆轍`,
      (k) => `看著螢幕上的 ${k}，這次學會用平靜接住每一陣風浪`
    ],
    customKwTemplatesEn: [
      (k) => `Holding onto the lesson of ${k}, learning to breathe through every wave`,
      (k) => `Writing ${k} down in the midnight journal so I never lose my way`,
      (k) => `Watching ${k} unfold slowly, meeting the storm with a steadier pulse`
    ]
  },
  "jazz-chill": {
    breakdownTagZh: "[Smooth Midnight Jazz-Rap Pocket: Warm Rhodes Chords & Laid-Back Groove]",
    breakdownTagEn: "[Smooth Midnight Jazz-Rap Pocket: Warm Rhodes Chords & Laid-Back Groove]",
    verseLeadZh: ["微醺之間看懂，", "慢半拍回過神，", "倒杯咖啡盯著，", "換個角度看盤，"],
    verseLeadEn: ["Sip it slow and watch, ", "In the midnight pocket, ", "Zooming out a beat, ", "Smooth on the tape, "],
    tailAdlibZh: [" (Smooth)", " (Uh-huh)", "，節奏別亂", " (Keep it cool)"],
    tailAdlibEn: [" (Smooth)", " (Uh-huh)", " — keep the groove", " (Stay cool)"],
    stockTemplatesZh: [
      (s) => `不急著跟人群搶跑道，泡杯手沖把目光輕輕放在 ${s} 的長線節奏上`,
      (s) => `窗外霓虹閃爍、爵士鼓點慢敲，這局我只優雅鎖定 ${s} 的籌碼脈絡`,
      (s) => `把焦慮交給盤中雜訊，我在三萬英尺雲層上靜靜欣賞 ${s} 的曲線`,
      (s) => `微醺卻清醒地翻看自選清單，${s} 正隨著節拍走出自己的韻味`
    ],
    stockTemplatesEn: [
      (s) => `No rush in the crowd—sipping slow while tracking ${s} in the pocket`,
      (s) => `City neon humming with the Rhodes, keeping smooth focus on ${s} tonight`,
      (s) => `Leave the panic to the noisy tape, cruising calm above ${s} on the chart`,
      (s) => `Half-asleep city, wide-awake mind—watching ${s} move right on the beat`
    ],
    customKwTemplatesZh: [
      (k) => `輕輕圈出 ${k} 的節奏點，不慌不忙照著拍子進退`,
      (k) => `把 ${k} 融進今晚的爵士拍點，看盤也能像聽黑膠一樣從容`,
      (k) => `盯著 ${k} 的量價呼吸，慢一拍出手反而最精準`
    ],
    customKwTemplatesEn: [
      (k) => `Letting ${k} breathe in the pocket, entering smooth right on the one`,
      (k) => `Blending ${k} into this midnight groove, calm hands win the long game`,
      (k) => `Reading ${k} like a classic vinyl spin, zero rush and pure timing`
    ]
  },
  "epic-anthem": {
    breakdownTagZh: "[Anthemic Stadium Breakdown: Thundering War Drums & Rising Strings]",
    breakdownTagEn: "[Anthemic Stadium Breakdown: Thundering War Drums & Rising Strings]",
    verseLeadZh: ["號角已經吹響，", "站在風口浪尖，", "時代正在翻頁，", "迎著狂風抬頭，"],
    verseLeadEn: ["Hear the war drums roll, ", "Standing at the edge, ", "History turns the page, ", "Rising through the storm, "],
    tailAdlibZh: [" (Whoa-oh!)", " (Rise up!)", "——全場見證！", " (Let's go!)"],
    tailAdlibEn: [" (Whoa-oh!)", " (Rise up!)", " — witness the climb!", " (Let's go!)"],
    stockTemplatesZh: [
      (s) => `戰鼓擂響、旗幟高揚，這波時代主升段由 ${s} 領軍衝破所有天花板`,
      (s) => `從谷底仰望星辰的我們，握緊 ${s} 把這場多空戰役唱成傳奇史詩`,
      (s) => `浪潮奔湧無可阻擋，鎖定 ${s} 在資本歷史的座標上刻下名字`,
      (s) => `萬人齊喊的節奏震碎懷疑，跟著 ${s} 迎向屬於強者的破曉時刻`
    ],
    stockTemplatesEn: [
      (s) => `War drums echoing across the floor—${s} leading the charge past every ceiling`,
      (s) => `From the ashes to the summit, riding ${s} into an unforgettable anthem`,
      (s) => `Unstoppable momentum rising high, carving our mark with ${s} tonight`,
      (s) => `Stadium lights blazing bright as ${s} breaks through the horizon line`
    ],
    customKwTemplatesZh: [
      (k) => `把 ${k} 刻在戰旗之上，迎著千點震盪依然昂首前行`,
      (k) => `這場戰役的關鍵密碼就是 ${k}，用信念撐過最暗的黑夜`,
      (k) => `鎖定 ${k} 的突破信號，全速衝向屬於我們的巔峰`
    ],
    customKwTemplatesEn: [
      (k) => `Carrying ${k} on our banner straight through the thousand-point storm`,
      (k) => `${k} is the spark igniting the climb—no fear when the drums hit`,
      (k) => `Locked on ${k} as the sky opens wide, marching straight to the top`
    ]
  },
  "dark-club": {
    breakdownTagZh: "[Dark High-Voltage Switch-Up: Heavy 808 Bass & Midnight Synth Pulse]",
    breakdownTagEn: "[Dark High-Voltage Switch-Up: Heavy 808 Bass & Midnight Synth Pulse]",
    verseLeadZh: ["紅色警報拉響，", "別眨眼看清楚，", "這場盤局開啟，", "心跳加速瞬間，"],
    verseLeadEn: ["Red alert is on, ", "Don't blink on the tape, ", "Darkness hits the floor, ", "Pulse racing fast, "],
    tailAdlibZh: [" (Skrrt!)", " (Watch out!)", "——獵殺時刻！", " (Boom!)"],
    tailAdlibEn: [" (Skrrt!)", " (Watch out!)", " — game on!", " (Boom!)"],
    stockTemplatesZh: [
      (s) => `霓虹切開黑夜、重低音震動螢幕，雷達全開直接鎖死 ${s} 的暗湧籌碼`,
      (s) => `這場高壓遊戲沒有溫柔劇本，緊盯 ${s} 在血雨腥風裡收割超額報酬`,
      (s) => `零點鐘聲響起盤面暗潮洶湧，把籌碼對準 ${s} 搶在莊家前一步扣板機`,
      (s) => `賽博螢幕閃著紅綠冷光，唯有握緊 ${s} 的獵手能在這場暗夜派對全身而退`
    ],
    stockTemplatesEn: [
      (s) => `Heavy 808s shaking the midnight glass, radar locked cold onto ${s}`,
      (s) => `No mercy in this high-voltage game—hunting alpha straight through ${s}`,
      (s) => `Midnight bell rings and liquidity shifts, pulling the trigger on ${s} first`,
      (s) => `Neon candles flashing red and green, only apex hunters ride ${s} clean`
    ],
    customKwTemplatesZh: [
      (k) => `雷達鎖死 ${k} 的異常脈動，在暗流湧動裡精準出手`,
      (k) => `重低音落下那一秒，全神貫注盯緊 ${k} 的每一次跳動`,
      (k) => `把 ${k} 寫進暗夜作戰清單，誰敢眨眼誰就被洗出局`
    ],
    customKwTemplatesEn: [
      (k) => `Radar locked cold on ${k}, striking fast before the crowd reacts`,
      (k) => `808 drop hits hard—every eye on ${k} as volatility spikes`,
      (k) => `Putting ${k} on the midnight hit-list, zero hesitation on the trigger`
    ]
  },
  "street-cypher": {
    breakdownTagZh: "[Cypher Beat-Switch Breakdown: Raw Boom-Bap Punchlines & Double-Time Flow]",
    breakdownTagEn: "[Cypher Beat-Switch Breakdown: Raw Boom-Bap Punchlines & Double-Time Flow]",
    verseLeadZh: ["聽好了兄弟，", "Check it，說真的，", "江湖規矩就是，", "把話攤開來講，"],
    verseLeadEn: ["Check it, real talk, ", "Listen close now, ", "Street rules on the tape, ", "Keep it a hundred, "],
    tailAdlibZh: [" (Facts!)", " (Ay!)", "，懂的都懂！", " (Real talk!)"],
    tailAdlibEn: [" (Facts!)", " (Ay!)", " — you already know!", " (Real talk!)"],
    stockTemplatesZh: [
      (s) => `別在股版吹牛皮了拿對帳單說話，這局老子直接點名 ${s} 陪我殺出重圍`,
      (s) => `麥克風遞過來換我交卷，籌碼全鎖定 ${s} 在江湖裡寫下真功夫`,
      (s) => `少聽那些馬後砲老師畫大餅，盯緊 ${s} 的量價才是真派頭`,
      (s) => `Cypher 節奏一換全場安靜，看我用 ${s} 的實戰走位把空軍打服`
    ],
    stockTemplatesEn: [
      (s) => `Quit flexing fake screenshots and show the PnL—calling out ${s} to run the table`,
      (s) => `Pass the mic on the beat-switch, locking real conviction onto ${s} right here`,
      (s) => `Zero love for hindsight gurus—pure price action on ${s} speaks the loudest`,
      (s) => `Whole cypher goes quiet when I step in, letting ${s} do all the talking`
    ],
    customKwTemplatesZh: [
      (k) => `實話擺在檯面上，這波就看 ${k} 誰才是真正敢扛單的狠角色`,
      (k) => `別跟我扯理論，盤中直接拿 ${k} 的走位來一決勝負`,
      (k) => `記住 ${k} 這幾個關鍵字，實戰派從來只靠實力說話`
    ],
    customKwTemplatesEn: [
      (k) => `Putting ${k} right on the cypher table—only real conviction survives`,
      (k) => `Skip the textbook talk, let's settle the score on ${k} live on the tape`,
      (k) => `Remember ${k} when the bell rings, real traders let the fills speak`
    ]
  }
};

const MICRO_SWAPS_ZH = [
  ["大盤", ["加權指數", "盤面", "多空戰場"]],
  ["散戶", ["小散", "追高族", "場內散戶"]],
  ["主力", ["控盤大戶", "幕後主力", "聰明資金"]],
  ["華爾街", ["美股夜盤", "華爾街資金", "紐約盤面"]],
  ["市場", ["盤面", "資金戰場", "多空市場"]],
  ["股價", ["線圖走勢", "盤中報價", "股價曲線"]],
  ["隔天", ["次日開盤", "明天早盤", "隔日早盤"]]
];

const MICRO_SWAPS_EN = [
  ["Wall Street", ["the trading floor", "big money", "Wall Street"]],
  ["retail", ["the crowd", "late buyers", "retail"]],
  ["chart", ["tape", "candles", "chart"]],
  ["market", ["session", "tape", "market"]],
  ["traders", ["players", "desks", "traders"]]
];

function hashStringSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function applySubtleMicroVariation(line, lang, vibeKey, key, microIdx, posInGroup, groupLen) {
  const profile = VIBE_PROFILES[vibeKey] || VIBE_PROFILES["street-cypher"];
  const seed = hashStringSeed(`${currentState.preset}:${key}:${microIdx}:${posInGroup}`);
  let out = line;

  // 1. 細微詞彙微調（最多替換 1 處，並嚴格保護句尾押韻區，避免破壞原本工整的韻腳）
  const swaps = lang === "zh" ? MICRO_SWAPS_ZH : MICRO_SWAPS_EN;
  if (seed % 3 !== 0) {
    const startIdx = seed % swaps.length;
    const safePrefix =
      lang === "zh"
        ? out.slice(0, Math.max(0, out.length - 3))
        : out.slice(0, Math.max(0, out.lastIndexOf(" ")));
    const rhymeTail = out.slice(safePrefix.length);
    for (let i = 0; i < swaps.length; i++) {
      const [fromWord, candidates] = swaps[(startIdx + i) % swaps.length];
      if (safePrefix.includes(fromWord)) {
        const replacement = candidates[(seed + microIdx) % candidates.length];
        if (replacement !== fromWord) {
          out = safePrefix.replace(fromWord, replacement) + rhymeTail;
        }
        break;
      }
    }
  }

  // 2. 段落首句加上符合當前曲風情緒的自然過場引導，讓歌詞與原曲段落無縫銜接
  if (posInGroup === 0) {
    const leads = lang === "zh" ? profile.verseLeadZh : profile.verseLeadEn;
    const lead = leads[(seed + microIdx) % leads.length];
    if (lang === "zh") {
      if (!/^(Yo|Check|Hey|聽好了|你看清|深夜|微醺|號角|午夜)/.test(out)) {
        out = `${lead}${out}`;
      }
    } else {
      if (!/^(Yo|Check|Look|Face|Listen|Midnight|Hear)/i.test(out)) {
        const lowerFirst = /^[A-Z][a-z]/.test(out) ? out.charAt(0).toLowerCase() + out.slice(1) : out;
        out = `${lead}${lowerFirst}`;
      }
    }
  }

  // 3. 段落收尾句加上對應曲風的語氣 Ad-lib，增強音樂張力
  if (posInGroup === groupLen - 1 && groupLen >= 2) {
    const adlibs = lang === "zh" ? profile.tailAdlibZh : profile.tailAdlibEn;
    const adlib = adlibs[(seed + microIdx) % adlibs.length];
    if (!out.endsWith(")") && !out.endsWith("！") && !out.endsWith("!")) {
      out = `${out}${adlib}`;
    }
  }

  return out;
}

function insertBeforeFirstMatch(text, patterns, insertion) {
  for (const regex of patterns) {
    if (regex.test(text)) {
      return text.replace(regex, (m) => `${insertion}${m}`);
    }
  }
  return `${text}\n${insertion}`;
}

// 常見中文句尾韻母群組映射，讓跨關鍵字拼接同段時優先將同韻／近韻句相鄰排列，保持饒舌連押流暢度
const ZH_RHYME_GROUPS = [
  ["ang", "場亮撞妄巷創傷光港浪牆強響張方向上央方王藏亮堂漲茫檔長搶網"],
  ["an", "關面震撼緩山探汗演單翻板暖滿犯端盤戰岸翻散看反站萬換暗淡綻"],
  ["ao", "報叫掉逃燒目標躁爆泡嘯高潮跑票炒套笑跳號導造道傲考早好老少"],
  ["ai", "牌來猜擺開來外彩海嗨擺愛態快賣買在派台裁改債呆敗摔抬栽待"],
  ["i", "禮底期績契利起皮奇及息喜地力氣器意密戲利器逼急移迷離集局"],
  ["eng", "鋒中動通騰奔情明聽停頂醒零靜贏冷等猛層稱風夢空痛衝松龍"],
  ["ou", "頭抖手走收後透救守口樓流久球牛留修秀優游抽愁酒休"],
  ["u", "出富路步怒哭輸毒毒土護度股主舞苦補賭錄毒屋突無阻數"],
  ["a", "差叉打碼殺怕塌炸抓拉發下大化假把價架花掛法壓踏"]
];

function getZhRhymeBucket(line) {
  const cleaned = (line || "").replace(/[！!？?。，,、；;：:（）()\s\.…~～「」『』]/g, "");
  const lastChar = cleaned.slice(-1);
  if (!lastChar) return "other";
  for (const [bucket, chars] of ZH_RHYME_GROUPS) {
    if (chars.includes(lastChar)) return bucket;
  }
  return `char_${lastChar}`;
}

function sortGroupIndicesByRhyme(start, end, rawZh) {
  const indices = [];
  for (let i = start; i < end; i++) indices.push(i);
  if (indices.length <= 2) return indices;
  const buckets = new Map();
  indices.forEach((idx) => {
    const b = getZhRhymeBucket(rawZh[idx]);
    if (!buckets.has(b)) buckets.set(b, []);
    buckets.get(b).push(idx);
  });
  // 將同韻句數 >= 2 的群組優先相鄰排列，增強跨句押韻感
  const sortedGroups = [...buckets.values()].sort((a, b) => b.length - a.length);
  return sortedGroups.flat();
}

function injectExtraTradingBars(pkg) {
  const vibeKey = PRESET_VIBE_MAP[currentState.preset] || "street-cypher";
  const profile = VIBE_PROFILES[vibeKey] || VIBE_PROFILES["street-cypher"];

  const rawZh = [];
  const rawEn = [];
  const rawMeta = [];
  const extraTagsZh = [];
  const extraTagsEn = [];

  // 依據當次隨機打亂後的順序抽取關鍵字（不再每次固定同順序）
  const orderedSource =
    Array.isArray(currentState.topicOrder) && currentState.topicOrder.length > 0
      ? [
          ...currentState.topicOrder.filter((k) => currentState.topics.has(k) && TRADING_KEYWORD_ENGINE[k]),
          ...Object.keys(TRADING_KEYWORD_ENGINE).filter(
            (k) => currentState.topics.has(k) && !currentState.topicOrder.includes(k)
          )
        ]
      : Object.keys(TRADING_KEYWORD_ENGINE).filter((k) => currentState.topics.has(k));

  orderedSource.forEach((key) => {
    const item = TRADING_KEYWORD_ENGINE[key];
    const vIdx =
      currentState.variantMap && typeof currentState.variantMap[key] === "number"
        ? currentState.variantMap[key]
        : 0;
    const microIdx =
      currentState.microVariantMap && typeof currentState.microVariantMap[key] === "number"
        ? currentState.microVariantMap[key]
        : hashStringSeed(`${currentState.preset}:${key}`);
    const lineZh = Array.isArray(item.zh) ? item.zh[vIdx % item.zh.length] : item.zh;
    const lineEn = Array.isArray(item.en) ? item.en[vIdx % item.en.length] : item.en;
    rawZh.push(lineZh);
    rawEn.push(lineEn);
    rawMeta.push({ key, microIdx });
    extraTagsZh.push(item.tagZh);
    extraTagsEn.push(item.tagEn);
  });

  // 依曲風語氣客製化個股標的收尾句（不再每次同一句套用）
  let stockLineZh = "";
  let stockLineEn = "";
  if (currentState.autoRandomStocks && currentState.autoRandomStocks.length > 0) {
    const sZh = currentState.autoRandomStocks.map((s) => s.zh).join("、");
    const sEn = currentState.autoRandomStocks.map((s) => s.en).join(", ");
    const sSeed = hashStringSeed(`${currentState.preset}:${sZh}:${currentState.randomSeed || 0}`);
    stockLineZh = profile.stockTemplatesZh[sSeed % profile.stockTemplatesZh.length](sZh);
    stockLineEn = profile.stockTemplatesEn[sSeed % profile.stockTemplatesEn.length](sEn);
    currentState.autoRandomStocks.forEach((s) => {
      extraTagsZh.push(s.tag);
    });
  }

  let customLineZh = "";
  let customLineEn = "";
  if (currentState.customKeywords) {
    const kws = currentState.customKeywords
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (kws.length > 0) {
      const kSeed = hashStringSeed(`${currentState.preset}:${kws.join(",")}`);
      customLineZh = profile.customKwTemplatesZh[kSeed % profile.customKwTemplatesZh.length](kws.join("、"));
      customLineEn = profile.customKwTemplatesEn[kSeed % profile.customKwTemplatesEn.length](kws.join(", "));
      kws.forEach((k) => {
        extraTagsZh.push(`#${k.replace(/^#/, "")}`);
        extraTagsEn.push(`#${k.replace(/^#/, "")}`);
      });
    }
  }

  const totalKw = rawZh.length;
  if (totalKw > 0 || stockLineZh || customLineZh) {
    // 若使用者全選大量關鍵字，精選最契合篇幅的段落織入歌詞（最多 16 句），其餘關鍵字仍完整收錄至 YouTube SEO 標籤
    const maxWoven = 16;
    const wovenCount = Math.min(totalKw, maxWoven);

    const hasBridgeZh = /\n\[Bridge/.test(pkg.zh.lyrics);
    const hasBridgeEn = /\n\[Bridge/.test(pkg.en.lyrics);

    let g1End, g2End;
    if (wovenCount >= 6 && hasBridgeZh && hasBridgeEn) {
      g1End = Math.ceil(wovenCount / 3);
      g2End = Math.ceil((wovenCount * 2) / 3);
    } else {
      g1End = Math.ceil(wovenCount / 2);
      g2End = g1End;
    }

    const formatGroup = (start, end, lang) => {
      const orderedIndices = sortGroupIndicesByRhyme(start, end, rawZh);
      const len = orderedIndices.length;
      const lines = [];
      for (let pos = 0; pos < len; pos++) {
        const i = orderedIndices[pos];
        const src = lang === "zh" ? rawZh[i] : rawEn[i];
        const meta = rawMeta[i];
        lines.push(applySubtleMicroVariation(src, lang, vibeKey, meta.key, meta.microIdx, pos, len));
      }
      return lines;
    };

    const g1Zh = formatGroup(0, g1End, "zh");
    const g1En = formatGroup(0, g1End, "en");
    const g2Zh = formatGroup(g1End, g2End, "zh");
    const g2En = formatGroup(g1End, g2End, "en");
    const g3Zh = formatGroup(g2End, wovenCount, "zh");
    const g3En = formatGroup(g2End, wovenCount, "en");

    if (customLineZh) {
      g1Zh.push(customLineZh);
      g1En.push(customLineEn);
    }
    if (stockLineZh) {
      g3Zh.push(stockLineZh);
      g3En.push(stockLineEn);
    }

    // 1. 優先織入 Verse 1 尾端（在 [Pre-Chorus 之前，避免打斷 Pre-Chorus → Chorus 的情緒推升！）
    if (g1Zh.length > 0) {
      pkg.zh.lyrics = insertBeforeFirstMatch(
        pkg.zh.lyrics,
        [/\n\[Pre-Chorus/, /\n\[Chorus/],
        `\n${g1Zh.join("\n")}\n`
      );
      pkg.en.lyrics = insertBeforeFirstMatch(
        pkg.en.lyrics,
        [/\n\[Pre-Chorus/, /\n\[Chorus/],
        `\n${g1En.join("\n")}\n`
      );
    }

    // 2. 若段落較豐富，自然織入 Bridge 之前（作為 Verse 2 / 進 Bridge 前的流暢銜接）
    if (g2Zh.length > 0) {
      pkg.zh.lyrics = insertBeforeFirstMatch(pkg.zh.lyrics, [/\n\[Bridge/], `\n${g2Zh.join("\n")}\n`);
      pkg.en.lyrics = insertBeforeFirstMatch(pkg.en.lyrics, [/\n\[Bridge/], `\n${g2En.join("\n")}\n`);
    }

    // 3. 收尾段落使用符合當前曲風基因的 Suno 段落標籤，消除機械撕裂感
    if (g3Zh.length > 0) {
      const blockZh = `\n${profile.breakdownTagZh}\n${g3Zh.join("\n")}\n`;
      const blockEn = `\n${profile.breakdownTagEn}\n${g3En.join("\n")}\n`;
      pkg.zh.lyrics = insertBeforeFirstMatch(pkg.zh.lyrics, [/\n\[Outro/], blockZh);
      pkg.en.lyrics = insertBeforeFirstMatch(pkg.en.lyrics, [/\n\[Outro/], blockEn);
    }
  }

  if (extraTagsZh.length > 0) {
    pkg.zh.ytDesc += `\n${[...new Set(extraTagsZh)].join(" ")}`;
    pkg.en.ytDesc += `\n${[...new Set(extraTagsEn)].join(" ")}`;
  }

  return pkg;
}

function renderAll() {
  const pkg = injectExtraTradingBars(buildSongPackage());
  const p = STYLE_PRESETS[currentState.preset];

  // 更新 DNA tags
  const dnaContainer = document.getElementById("ref-dna-tags");
  dnaContainer.innerHTML = p.dnaTags.map((t) => `<span>${t}</span>`).join("");

  const titleEl = document.getElementById("out-song-title");
  const styleEl = document.getElementById("out-suno-style");
  const excludeEl = document.getElementById("out-suno-exclude");
  const lyricsEl = document.getElementById("out-lyrics");
  const ytTitlesEl = document.getElementById("out-yt-titles");
  const ytDescEl = document.getElementById("out-yt-desc");

  if (currentState.lang === "zh") {
    titleEl.textContent = pkg.zh.title;
    styleEl.textContent = pkg.zh.sunoStyle;
    excludeEl.textContent = pkg.zh.sunoExclude;
    lyricsEl.innerHTML = formatLyricsHtml(pkg.zh.lyrics);
    renderYtTitles(ytTitlesEl, pkg.zh.ytTitles);
    ytDescEl.textContent = pkg.zh.ytDesc;
  } else if (currentState.lang === "en") {
    titleEl.textContent = pkg.en.title;
    styleEl.textContent = pkg.en.sunoStyle;
    excludeEl.textContent = pkg.en.sunoExclude;
    lyricsEl.innerHTML = formatLyricsHtml(pkg.en.lyrics);
    renderYtTitles(ytTitlesEl, pkg.en.ytTitles);
    ytDescEl.textContent = pkg.en.ytDesc;
  } else {
    // 雙語並列模式
    titleEl.textContent = `${pkg.zh.title} / ${pkg.en.title}`;
    styleEl.textContent = `[中文版 Style]\n${pkg.zh.sunoStyle}\n\n[English Style]\n${pkg.en.sunoStyle}`;
    excludeEl.textContent = pkg.zh.sunoExclude;
    lyricsEl.innerHTML = `
      <div class="bilingual-grid">
        <div class="bilingual-col">
          <h4>🇹🇼 中文版歌詞 (Suno Meta Tags)</h4>
          <div>${formatLyricsHtml(pkg.zh.lyrics)}</div>
        </div>
        <div class="bilingual-col">
          <h4>🇺🇸 English Version Lyrics (Suno Meta Tags)</h4>
          <div>${formatLyricsHtml(pkg.en.lyrics)}</div>
        </div>
      </div>
    `;
    renderYtTitles(ytTitlesEl, [...pkg.zh.ytTitles.slice(0, 2), ...pkg.en.ytTitles.slice(0, 2)]);
    ytDescEl.textContent = `${pkg.zh.ytDesc}\n\n========================================\n\n${pkg.en.ytDesc}`;
  }
}

function renderYtTitles(container, titles) {
  container.innerHTML = "";
  titles.forEach((t) => {
    const div = document.createElement("div");
    div.className = "yt-title-item";
    div.innerHTML = `
      <span class="yt-title-text">${t}</span>
      <span class="yt-copy-hint">📋 點擊複製</span>
    `;
    div.addEventListener("click", () => copyToClipboard(t, "🔥 已複製 YouTube 標題！"));
    container.appendChild(div);
  });
}

function copyToClipboard(text, msg) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(msg);
  });
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function exportFullMarkdown() {
  const pkg = injectExtraTradingBars(buildSongPackage());
  const md = `# 歌曲製造機 Pro — 台美股饒舌曲風整改全套企劃包

- **參考網址**：${document.getElementById("yt-url").value}
- **曲風設定**：${STYLE_PRESETS[currentState.preset].nameZh} (${currentState.bpm} BPM)

---

## 🇹🇼 中文版：${pkg.zh.title}

### Suno AI Style of Music Prompt
\`\`\`text
${pkg.zh.sunoStyle}
\`\`\`

### Suno AI Exclude Styles
\`\`\`text
${pkg.zh.sunoExclude}
\`\`\`

### 中文版歌詞 (Suno Custom Lyrics)
\`\`\`text
${pkg.zh.lyrics}
\`\`\`

### YouTube 建議標題 (中文)
${pkg.zh.ytTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}

### YouTube 建議描述 (中文)
\`\`\`text
${pkg.zh.ytDesc}
\`\`\`

---

## 🇺🇸 English Version: ${pkg.en.title}

### Suno AI Style of Music Prompt
\`\`\`text
${pkg.en.sunoStyle}
\`\`\`

### English Lyrics (Suno Custom Lyrics)
\`\`\`text
${pkg.en.lyrics}
\`\`\`

### YouTube Suggested Titles (English)
${pkg.en.ytTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}

### YouTube Suggested Description (English)
\`\`\`text
${pkg.en.ytDesc}
\`\`\`
`;

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "song-maker-taiex-wallstreet-rap.md";
  a.click();
  URL.revokeObjectURL(url);
  showToast("📥 已匯出中英文全套企劃 (.md)！");
}

/* =========================================================================
   Web Audio API 即時曲風 Groove 合成器 (Funky Guitar + Slap Bass + Drums)
   ========================================================================= */
let audioCtx = null;
let beatTimer = null;
let stepIndex = 0;

function startBeatPreview() {
  if (beatTimer) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();

  document.getElementById("btn-play-beat").disabled = true;
  document.getElementById("btn-stop-beat").disabled = false;
  const statusEl = document.getElementById("beat-status");
  statusEl.textContent = `PLAYING ${currentState.bpm} BPM`;
  statusEl.classList.add("playing");

  stepIndex = 0;
  scheduleNextStep();
}

function scheduleNextStep() {
  const stepMs = (60 / currentState.bpm / 4) * 1000; // 16分音符
  playStep(stepIndex);
  drawBeatVisualizer(stepIndex);
  stepIndex = (stepIndex + 1) % 16;
  beatTimer = setTimeout(scheduleNextStep, stepMs);
}

function stopBeatPreview() {
  if (beatTimer) {
    clearTimeout(beatTimer);
    beatTimer = null;
  }
  document.getElementById("btn-play-beat").disabled = false;
  document.getElementById("btn-stop-beat").disabled = true;
  const statusEl = document.getElementById("beat-status");
  statusEl.textContent = "STOPPED";
  statusEl.classList.remove("playing");
  drawIdleVisualizer();
}

function playStep(step) {
  const now = audioCtx.currentTime;
  // Kick: 0, 3, 8, 10
  if ([0, 3, 8, 10].includes(step)) {
    triggerKick(now);
  }
  // Snare: 4, 12
  if ([4, 12].includes(step)) {
    triggerSnare(now);
  }
  // Hi-hat: 偶數拍 + 切分
  if (step % 2 === 0 || step === 7 || step === 15) {
    triggerHiHat(now, step === 7 || step === 15 ? 0.12 : 0.06);
  }
  // Funky Slap Bass & Guitar Riff
  const bassNotes = { 0: 82.41, 3: 98.0, 6: 110.0, 8: 82.41, 11: 123.47, 14: 110.0 };
  if (bassNotes[step]) {
    triggerBass(now, bassNotes[step]);
  }
}

function triggerKick(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.setValueAtTime(135, time);
  osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);
  gain.gain.setValueAtTime(0.8, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(time);
  osc.stop(time + 0.19);
}

function triggerSnare(time) {
  const bufferSize = audioCtx.sampleRate * 0.12;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 900;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.35, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);
  noise.connect(filter).connect(gain).connect(audioCtx.destination);
  noise.start(time);
}

function triggerHiHat(time, duration) {
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 6000;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.14, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  noise.connect(filter).connect(gain).connect(audioCtx.destination);
  noise.start(time);
}

function triggerBass(time, freq) {
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(freq, time);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(950, time);
  filter.frequency.exponentialRampToValueAtTime(220, time + 0.14);
  gain.gain.setValueAtTime(0.28, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
  osc.connect(filter).connect(gain).connect(audioCtx.destination);
  osc.start(time);
  osc.stop(time + 0.17);
}

function drawIdleVisualizer() {
  const canvas = document.getElementById("beat-visualizer");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const barWidth = canvas.width / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(i * barWidth + 4, canvas.height - 14, barWidth - 8, 8);
  }
}

function drawBeatVisualizer(activeStep) {
  const canvas = document.getElementById("beat-visualizer");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const barWidth = canvas.width / 16;
  for (let i = 0; i < 16; i++) {
    const isHit = i === activeStep;
    const h = isHit ? 44 : [0, 4, 8, 12].includes(i) ? 22 : 12;
    ctx.fillStyle = isHit ? "#f59e0b" : [0, 4, 8, 12].includes(i) ? "#3b82f6" : "#1e293b";
    ctx.fillRect(i * barWidth + 4, canvas.height - h - 6, barWidth - 8, h);
  }
}
