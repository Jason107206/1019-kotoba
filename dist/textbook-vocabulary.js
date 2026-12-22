'use strict';
// Printed order from textbook ch 1-6 words.pdf. Lesson 0 is the introductory
// classroom list. Its glosses and all English translations are editorial.
// Each row: lesson, printed page, section, row number, forms, optional notation.
// Each form: stable ID, printed reading, written form (empty if same), zh, en.
const TEXTBOOK_CHAPTERS=[0,...CHAPTERS,'a1'];
const TEXTBOOK_ROWS=[
  [0,25,"II",8,[["intro-p25-8-1","なまえ","名前","名字","name"]]],
  [0,25,"II",9,[["4-32","しけん","試験","考試","exam"],["csv-e8e2f46fabc20cd4","しゅくだい","宿題","家庭作業","homework"]]],
  [0,25,"II",10,[["intro-p25-10-1","しつもん","質問","問題","question"],["intro-p25-10-2","こたえ","答え","答案","answer"],["intro-p25-10-3","れい","例","例子","example"]]],
  [1,28,"単語",7,[["1-07","せんせい","先生","老師（在指自己的職業時不使用）","teacher (not used for one’s own occupation)"]]],
  [1,28,"単語",8,[["1-08","きょうし","教師","教師","teacher"]]],
  [1,28,"単語",9,[["1-09","がくせい","学生","學生","student"]]],
  [1,28,"単語",10,[["1-10","かいしゃいん","会社員","公司職員","company employee"]]],
  [1,28,"単語",11,[["1-11","しゃいん","社員","公司職員（與公司名稱一起使用）","employee (used with a company name)"]]],
  [1,28,"単語",12,[["1-12","ぎんこういん","銀行員","銀行行員","bank employee"]]],
  [1,28,"単語",13,[["1-13","いしゃ","医者","醫生","doctor"]]],
  [1,28,"単語",14,[["1-14","けんきゅうしゃ","研究者","研究人員","researcher"]]],
  [1,28,"単語",15,[["1-15","だいがく","大学","大學","university"]]],
  [1,28,"単語",16,[["1-16","びょういん","病院","醫院","hospital"]]],
  [1,29,"関連単語",1,[["1-r1","アメリカ","","美國","United States"]]],
  [1,29,"関連単語",2,[["1-r2","イギリス","","英國","United Kingdom"]]],
  [1,29,"関連単語",3,[["1-r3","インド","","印度","India"]]],
  [1,29,"関連単語",4,[["1-r4","インドネシア","","印度尼西亞、印尼","Indonesia"]]],
  [1,29,"関連単語",5,[["1-r5","かんこく","韓国","韓國","South Korea"]]],
  [1,29,"関連単語",6,[["1-r6","タイ","","泰國","Thailand"]]],
  [1,29,"関連単語",7,[["1-r7","ちゅうごく","中国","中國","China"]]],
  [1,29,"関連単語",8,[["1-r8","ドイツ","","德國","Germany"]]],
  [1,29,"関連単語",9,[["1-r9","にほん","日本","日本","Japan"]]],
  [1,29,"関連単語",10,[["1-r10","ブラジル","","巴西","Brazil"]]],
  [2,38,"単語",7,[["2-07","ほん","本","書","book"]]],
  [2,38,"単語",8,[["2-08","じしょ","辞書","字典","dictionary"]]],
  [2,38,"単語",9,[["2-09","ざっし","雑誌","雜誌","magazine"]]],
  [2,38,"単語",10,[["2-10","しんぶん","新聞","報紙","newspaper"]]],
  [2,38,"単語",11,[["2-11","ノート","","筆記本","notebook"]]],
  [2,38,"単語",12,[["2-12","てちょう","手帳","記事本","planner"]]],
  [2,38,"単語",13,[["2-13","めいし","名刺","名片","business card"]]],
  [2,38,"単語",14,[["2-14","カード","","卡片","card"]]],
  [2,38,"単語",15,[["2-15","えんぴつ","鉛筆","鉛筆","pencil"]]],
  [2,38,"単語",16,[["2-16","ボールペン","","原子筆","ballpoint pen"]]],
  [2,38,"単語",17,[["2-17","シャープペンシル","","自動鉛筆","mechanical pencil"]]],
  [2,38,"単語",18,[["2-18","かぎ","","鑰匙","key"]]],
  [2,38,"単語",19,[["2-19","とけい","時計","鐘錶","clock; watch"]]],
  [2,38,"単語",20,[["2-20","かさ","傘","傘","umbrella"]]],
  [2,38,"単語",21,[["2-21","かばん","","皮包、提包","bag"]]],
  [2,38,"単語",22,[["2-22","シーディー","CD","CD、光碟","CD"]]],
  [2,38,"単語",23,[["2-23","テレビ","","電視","television"]]],
  [2,38,"単語",24,[["2-24","ラジオ","","收音機","radio"]]],
  [2,39,"単語",25,[["2-25","カメラ","","照相機","camera"]]],
  [2,39,"単語",26,[["2-26","コンピューター","","電腦","computer"]]],
  [2,39,"単語",27,[["2-27","くるま","車","汽車","car"]]],
  [2,39,"単語",28,[["2-28","つくえ","机","桌子","desk"]]],
  [2,39,"単語",29,[["2-29","いす","","椅子","chair"]]],
  [2,39,"単語",30,[["2-30","チョコレート","","巧克力","chocolate"]]],
  [2,39,"単語",31,[["2-31","コーヒー","","咖啡","coffee"]]],
  [2,39,"単語",32,[["2-32a","みやげ","土産","伴手禮、土產","souvenir"],["2-32b","おみやげ","お土産","伴手禮、土產","souvenir"]],"［お］みやげ／［お］土産"],
  [2,39,"単語",33,[["2-33","えいご","英語","英語","English language"]]],
  [2,39,"単語",34,[["2-34","にほんご","日本語","日語","Japanese language"]]],
  [3,48,"単語",9,[["3-09","きょうしつ","教室","教室","classroom"]]],
  [3,48,"単語",10,[["3-10","しょくどう","食堂","食堂、餐廳","cafeteria; dining hall"]]],
  [3,48,"単語",11,[["3-11","じむしょ","事務所","辦事處、事務所","office"]]],
  [3,48,"単語",12,[["3-12","かいぎしつ","会議室","會議室","meeting room"]]],
  [3,48,"単語",13,[["3-13","うけつけ","受付","接待處、服務台","reception desk"]]],
  [3,48,"単語",14,[["3-14","ロビー","","大廳、休息室","lobby"]]],
  [3,48,"単語",15,[["3-15","へや","部屋","房間","room"]]],
  [3,48,"単語",16,[["3-16a","トイレ","","廁所（洗手間）","toilet; restroom"],["3-16b","おてあらい","お手洗い","廁所（洗手間）","restroom"]],"トイレ（おてあらい）／（お手洗い）"],
  [3,48,"単語",17,[["3-17","かいだん","階段","樓梯","stairs"]]],
  [3,48,"単語",18,[["3-18","エレベーター","","電梯","elevator"]]],
  [3,48,"単語",19,[["3-19","エスカレーター","","電扶梯","escalator"]]],
  [3,48,"単語",20,[["3-20","じどうはんばいき","自動販売機","自動販賣機","vending machine"]]],
  [3,48,"単語",21,[["3-21","でんわ","電話","電話","telephone"]]],
  [3,48,"単語",22,[["3-22a","くに","国","國家、故鄉","country; hometown"],["3-22b","おくに","お国","國家、故鄉","country; hometown (polite)"]],"［お］くに／［お］国"],
  [3,48,"単語",23,[["3-23","かいしゃ","会社","公司","company"]]],
  [3,48,"単語",24,[["3-24","うち","","家","home"]]],
  [3,48,"単語",25,[["3-25","くつ","靴","鞋子","shoes"]]],
  [3,49,"単語",26,[["3-26","ネクタイ","","領帶","necktie"]]],
  [3,49,"単語",27,[["3-27","ワイン","","葡萄酒","wine"]]],
  [3,49,"単語",28,[["3-28","うりば","売り場","賣場、專櫃","sales area; counter"]]],
  [3,49,"単語",29,[["3-29","ちか","地下","地下","basement; underground"]]],
  [3,49,"関連単語",1,[["3-r1","イタリア","","義大利","Italy"]]],
  [3,49,"関連単語",2,[["3-r2","スイス","","瑞士","Switzerland"]]],
  [3,49,"関連単語",3,[["3-r3","フランス","","法國","France"]]],
  [3,49,"関連単語",4,[["3-r4","ジャカルタ","","雅加達","Jakarta"]]],
  [3,49,"関連単語",5,[["3-r5","バンコク","","曼谷","Bangkok"]]],
  [3,49,"関連単語",6,[["3-r6","ベルリン","","柏林","Berlin"]]],
  [4,60,"単語",8,[["4-08","ぎんこう","銀行","銀行","bank"]]],
  [4,60,"単語",9,[["4-09","ゆうびんきょく","郵便局","郵局","post office"]]],
  [4,60,"単語",10,[["4-10","としょかん","図書館","圖書館","library"]]],
  [4,60,"単語",11,[["4-11","びじゅつかん","美術館","美術館","art museum"]]],
  [4,61,"単語",32,[["4-32","しけん","試験","考試","exam"]]],
  [4,61,"単語",33,[["4-33","かいぎ","会議","會議（～を します：開會）","meeting (～をします: hold a meeting)"]]],
  [4,61,"単語",34,[["4-34","えいが","映画","電影","film; movie"]]],
  [4,61,"会話",1,[["4-c1","ばんごう","番号","號碼","number"]]],
  [4,61,"関連単語",1,[["4-r1","ニューヨーク","","紐約","New York"]]],
  [4,61,"関連単語",2,[["4-r2","ペキン","","北京","Beijing"]]],
  [4,61,"関連単語",3,[["4-r3","ロサンゼルス","","洛杉磯","Los Angeles"]]],
  [4,61,"関連単語",4,[["4-r4","ロンドン","","倫敦","London"]]],
  [5,70,"単語",1,[["csv-e5f8b4417ebfe19c","いきます","行きます","去","go"]]],
  [5,70,"単語",2,[["csv-d210788ec91c38a2","きます","来ます","來","come"]]],
  [5,70,"単語",3,[["csv-a24023d5cf432e72","かえります","帰ります","回","return home"]]],
  [5,70,"単語",4,[["csv-3b693859f9dedc50","がっこう","学校","學校","school"]]],
  [5,70,"単語",5,[["csv-3e715ed68e25a4b2","スーパー","","超市","supermarket"]]],
  [5,70,"単語",6,[["csv-96faf26ff6e24abe","えき","駅","車站","station"]]],
  [5,70,"単語",7,[["csv-c98d6b858839265e","ひこうき","飛行機","飛機","airplane"]]],
  [5,70,"単語",8,[["csv-337bdbc7d43ef9ad","ふね","船","船","ship"]]],
  [5,70,"単語",9,[["csv-877ca5f99e8338a8","でんしゃ","電車","電車","train"]]],
  [5,70,"単語",10,[["csv-8fea79d5439bf91d","ちかてつ","地下鉄","地下鐵","subway"]]],
  [5,70,"単語",11,[["csv-75cc337163f92d4a","しんかんせん","新幹線","新幹線","bullet train"]]],
  [5,70,"単語",12,[["csv-866bfdb4796056e3","バス","","公車、巴士","bus"]]],
  [5,70,"単語",13,[["csv-6cec773780557979","タクシー","","計程車","taxi"]]],
  [5,70,"単語",14,[["csv-5a10eafbbd35a055","じてんしゃ","自転車","自行車、腳踏車","bicycle"]]],
  [5,70,"単語",15,[["csv-f50227659b484b36","あるいて","歩いて","步行","on foot"]]],
  [5,70,"単語",16,[["csv-d174a32922550b37","ひと","人","人","person"]]],
  [5,70,"単語",17,[["csv-66356e973c57c474","ともだち","友達","朋友","friend"]]],
  [5,70,"単語",18,[["csv-d4dffb5a5b803637","かれ","彼","他、男朋友","he; boyfriend"]]],
  [5,70,"単語",19,[["csv-3ba73c6ea36b4989","かのじょ","彼女","她、女朋友","she; girlfriend"]]],
  [5,70,"単語",20,[["csv-85fc29e4499613fa","かぞく","家族","家人、家屬","family"]]],
  [5,70,"単語",21,[["csv-ad4bed84d1d20277","ひとりで","一人で","一個人、自己","alone"]]],
  [5,71,"単語",51,[["csv-9c2a0dad1676a16c","たんじょうび","誕生日","生日","birthday"]]],
  [5,71,"会話",5,[["csv-3236ade61764e870","ふつう","普通","普通車","local train"]]],
  [5,71,"会話",6,[["csv-97d70ee391716129","きゅうこう","急行","快車","express train"]]],
  [5,71,"会話",7,[["csv-ee51b3e0ae0fd355","とっきゅう","特急","特快車","limited express train"]]],
  [6,80,"単語",12,[["csv-6bcbca4ff9d1339c","ごはん","","白飯、飯","cooked rice; meal"]]],
  [6,80,"単語",13,[["csv-49dbdb19c4ed703b","あさごはん","朝ごはん","早餐","breakfast"]]],
  [6,80,"単語",14,[["csv-1e0b486bbcdc48d6","ひるごはん","昼ごはん","午餐","lunch"]]],
  [6,80,"単語",15,[["csv-affaad7513b5d4c8","ばんごはん","晩ごはん","晚餐","dinner"]]],
  [6,80,"単語",16,[["csv-de32617ea8103232","パン","","麵包","bread"]]],
  [6,80,"単語",17,[["csv-9d3438acae746a2b","たまご","卵","蛋","egg"]]],
  [6,80,"単語",18,[["csv-b7e64825c6bfc605","にく","肉","肉","meat"]]],
  [6,80,"単語",19,[["csv-5d4309a567cd471b","さかな","魚","魚","fish"]]],
  [6,80,"単語",20,[["csv-0bad5ff77209d4f0","やさい","野菜","蔬菜","vegetables"]]],
  [6,80,"単語",21,[["csv-c95c5a42a2c4dc0f","くだもの","果物","水果","fruit"]]],
  [6,80,"単語",22,[["csv-4eb49f0d02d973b0","みず","水","水","water"]]],
  [6,80,"単語",23,[["csv-73d6ed4fb078beac","おちゃ","お茶","茶","tea"]]],
  [6,80,"単語",24,[["csv-8f8245c5ed921c82","こうちゃ","紅茶","紅茶","black tea"]]],
  [6,80,"単語",25,[["csv-c5e1b6f79ac06f78","ぎゅうにゅう","牛乳","牛奶","milk"],["csv-bc3c569041e86eb6","ミルク","","牛奶","milk"]],"ぎゅうにゅう（ミルク）／牛乳"],
  [6,80,"単語",26,[["csv-59fc344c5d6c0e5b","ジュース","","果汁","juice"]]],
  [6,80,"単語",27,[["csv-c90996b5e92d7c1e","ビール","","啤酒","beer"]]],
  [6,81,"単語",28,[["csv-b4278971fe60aaba","さけ","酒","酒類、日本酒","alcohol; sake"],["csv-466ef427aeaa04c0","おさけ","お酒","酒類、日本酒","alcohol; sake"]],"［お］さけ／［お］酒"],
  [6,81,"単語",29,[["csv-39827ceb3d02520a","たばこ","","香菸","tobacco; cigarettes"]]],
  [6,81,"単語",30,[["csv-c11a3275fec09a2b","てがみ","手紙","信","letter"]]],
  [6,81,"単語",31,[["csv-1dcf2c3f1c019d5f","レポート","","報告","report"]]],
  [6,81,"単語",32,[["csv-636d771fbcf06c13","しゃしん","写真","照片","photograph"]]],
  [6,81,"単語",33,[["csv-a21d0ee87a3c3deb","ビデオ","","影片、錄影帶","video; videotape"]]],
  [6,81,"単語",34,[["csv-c1bbf30546c0876e","みせ","店","商店","shop"]]],
  [6,81,"単語",35,[["csv-fe19f59584c74922","にわ","庭","庭院、院子","garden; yard"]]],
  [6,81,"単語",36,[["csv-e8e2f46fabc20cd4","しゅくだい","宿題","作業（～を します：寫作業）","homework"]]],
  [6,81,"単語",37,[["csv-1981cf9bdbeb6a22","テニス","","網球（～を します：打網球）","tennis"]]],
  [6,81,"単語",38,[["csv-7dc41055c5283da3","サッカー","","足球（～を します：踢足球）","soccer"]]],
  [6,81,"単語",39,[["csv-59357d2a2ba16d1d","はなみ","花見","賞花（～を します：去賞花）","cherry-blossom viewing"],["csv-36a14c686f5072d1","おはなみ","お花見","賞花（～を します：去賞花）","cherry-blossom viewing"]],"［お］はなみ／［お］花見"],
  [6,81,"単語",41,[["csv-ddb642595b09a8d7","いっしょに","","一起","together"]]],
  [6,81,"単語",42,[["csv-f66659321ab61768","ちょっと","","一會、一點","a little; a moment"]]],
  [6,81,"単語",43,[["csv-c3c059abac5ad613","いつも","","經常、總是","always; usually"]]],
  [6,81,"単語",44,[["csv-6b187d085f20d980","ときどき","時々","有時","sometimes"]]],
  [6,81,"関連単語",1,[["csv-15a68a335b8ce750","メキシコ","","墨西哥","Mexico"]]],
];

// Assignment 1 uses the same form IDs for words already in the textbook.
// Q1 and Q2 are the worked examples before each set of numbered exercises.
function textbookForm(id){
  const form=TEXTBOOK_ROWS.flatMap(row=>row[4]).find(entry=>entry[0]===id);
  if(!form)throw Error('Unknown textbook form: '+id);
  return form;
}
const ASSIGNMENT_ONE_ROWS=[
  ['a1',1,"1","instructions",[["a1-hiragana","ひらがな","","平假名","hiragana"],["a1-write","かきなさい","書きなさい","請寫下","write (instruction)"]]],
  ['a1',1,"1-1","heading",[["a1-seion","せいおん","清音","清音","unvoiced kana sounds"]]],
  ['a1',2,"1-2","heading",[["a1-dakuon","だくおん","濁音","濁音","voiced kana sounds"]]],
  ['a1',2,"1-2-2","heading",[["a1-handakuon","はんだくおん","半濁音","半濁音","p-row kana sounds"]]],
  ['a1',3,"1-3","heading",[["a1-yoon","ようおん","拗音","拗音","contracted kana sounds"]]],
  ['a1',4,"2","instructions",[textbookForm("intro-p25-10-3"),["a1-romaji","ローマじ","ローマ字","羅馬字","Roman letters"],["a1-kanji","かんじ","漢字","漢字","kanji; Chinese characters"]]],
  ['a1',4,"2-1","heading",[["a1-choon","ちょうおん","長音","長音","long vowel"]]],
  ['a1',4,"2-1","Q1",[["3-01","ここ","","這裡","here"],["a1-high-school","こうこう","高校","高中","high school"]]],
  ['a1',4,"2-1",1,[["a1-aunt","おばさん","叔母さん","阿姨；姑姑；嬸嬸","aunt"],["a1-grandmother","おばあさん","お婆さん","祖母；外祖母；老奶奶","grandmother; elderly woman"]]],
  ['a1',4,"2-1",2,[["a1-uncle","おじさん","叔父さん","叔叔；舅舅","uncle"],["a1-grandfather","おじいさん","お爺さん","祖父；外祖父；老爺爺","grandfather; elderly man"]]],
  ['a1',4,"2-1",3,[["a1-snow","ゆき","雪","雪","snow"],["a1-courage","ゆうき","勇気","勇氣","courage"]]],
  ['a1',4,"2-1",4,[textbookForm("3-15"),["a1-plain","へいや","平野","平原","plain; flatland"]]],
  ['a1',4,"2-1","Q2",[["a1-pass","とおる","通る","通過；經過","pass through"]]],
  ['a1',4,"2-1",5,[["a1-sister","おねえさん","お姉さん","姊姊","older sister"]]],
  ['a1',4,"2-1",6,[textbookForm("2-19")]],
  ['a1',4,"2-1",7,[["a1-osaka","おおさか","大阪","大阪","Osaka"]]],
  ['a1',4,"2-1",8,[["a1-lesson","じゅぎょう","授業","課堂；課程","class; lesson"]]],
  ['a1',4,"2-1",9,[["a1-numeral","すうじ","数字","數字","numeral; digit"]]],
  ['a1',4,"2-1",10,[["a1-parking","ちゅうしゃじょう","駐車場","停車場","parking lot"]]],
  ['a1',5,"2-2","heading",[["a1-sokuon","そくおん","促音","促音","doubled consonant"]]],
  ['a1',5,"2-2","Q1",[["a1-origin","もと","元","起源；根源","origin; source"],["a1-more","もっと","","更多；更","more"]]],
  ['a1',5,"2-2",1,[["a1-subordinate","ぶか","部下","下屬","subordinate"],["a1-prices","ぶっか","物価","物價","prices; price level"]]],
  ['a1',5,"2-2",2,[["a1-fire","かさい","火災","火災","fire; blaze"],["a1-applause","かっさい","喝采","喝采；歡呼","applause; cheers"]]],
  ['a1',5,"2-2",3,[["a1-sound","おと","音","聲音","sound"],["a1-husband","おっと","夫","丈夫","husband"]]],
  ['a1',5,"2-2","Q2",[["a1-diary","にっき","日記","日記","diary"]]],
  ['a1',5,"2-2",4,[textbookForm("2-09")]],
  ['a1',5,"2-2",5,[["a1-stamp","きって","切手","郵票","postage stamp"]]],
  ['a1',5,"2-2",6,[["a1-cupful","いっぱい","一杯","一杯；滿滿的","one cupful; full"]]],
  ['a1',5,"2-2",7,[textbookForm("csv-3b693859f9dedc50")]],
  ['a1',5,"2-2",8,[["a1-hokkaido","ほっかいどう","北海道","北海道","Hokkaido"]]],
  ['a1',5,"2-2",9,[textbookForm("csv-ee51b3e0ae0fd355")]],
  ['a1',5,"2-2",10,[["a1-minute","いっぷん","一分","一分鐘","one minute"]]],
];
const VOCABULARY_ROWS=[...TEXTBOOK_ROWS,...ASSIGNMENT_ONE_ROWS];

// Textbook categories and explicit membership are independent of the reference taxonomy.
const TEXTBOOK_GROUPS=[
  {"id": "study", "en": "Study", "zh": "學習"},
  {"id": "occupations", "en": "Occupations", "zh": "職業"},
  {"id": "countries", "en": "Countries", "zh": "國家"},
  {"id": "books", "en": "Books & Stationery", "zh": "書籍與文具"},
  {"id": "objects", "en": "Objects", "zh": "物品"},
  {"id": "places", "en": "Places", "zh": "場所"},
  {"id": "commute", "en": "Commute", "zh": "交通"},
  {"id": "people", "en": "People & Relationships", "zh": "人物與人際關係"},
  {"id": "food", "en": "Food and Drinks", "zh": "食物與飲料"},
  {"id": "events", "en": "Events", "zh": "活動"},
  {"id": "frequency", "en": "Frequency", "zh": "頻率"},
  {"id": "nature", "en": "Nature", "zh": "自然"},
  {"id": "concepts", "en": "Concepts & Quantities", "zh": "概念與數量"},
];
const TEXTBOOK_GROUP_IDS={
  "study": ["a1-hiragana", "a1-write", "a1-seion", "a1-dakuon", "a1-handakuon", "a1-yoon", "a1-romaji", "a1-kanji", "a1-choon", "a1-lesson", "a1-numeral", "a1-sokuon", "intro-p25-8-1", "4-32", "csv-e8e2f46fabc20cd4", "intro-p25-10-1", "intro-p25-10-2", "intro-p25-10-3"],
  "occupations": ["1-07", "1-08", "1-09", "1-10", "1-11", "1-12", "1-13", "1-14"],
  "countries": ["1-r1", "1-r2", "1-r3", "1-r4", "1-r5", "1-r6", "1-r7", "1-r8", "1-r9", "1-r10", "2-33", "2-34", "3-22a", "3-22b", "3-r1", "3-r2", "3-r3", "3-r4", "3-r5", "3-r6", "4-r1", "4-r2", "4-r3", "4-r4", "csv-15a68a335b8ce750"],
  "books": ["a1-diary", "2-07", "2-08", "2-09", "2-10", "2-11", "2-12", "2-13", "2-14", "2-15", "2-16", "2-17", "csv-c11a3275fec09a2b", "csv-1dcf2c3f1c019d5f"],
  "objects": ["a1-stamp", "2-18", "2-19", "2-20", "2-21", "2-22", "2-23", "2-24", "2-25", "2-26", "2-28", "2-29", "2-32a", "2-32b", "3-17", "3-18", "3-19", "3-20", "3-21", "3-25", "3-26", "4-c1", "csv-39827ceb3d02520a", "csv-636d771fbcf06c13", "csv-a21d0ee87a3c3deb"],
  "places": ["1-15", "1-16", "3-01", "a1-high-school", "a1-osaka", "a1-parking", "a1-hokkaido", "3-09", "3-10", "3-11", "3-12", "3-13", "3-14", "3-15", "3-16a", "3-16b", "3-23", "3-24", "3-28", "3-29", "4-08", "4-09", "4-10", "4-11", "csv-3b693859f9dedc50", "csv-3e715ed68e25a4b2", "csv-96faf26ff6e24abe", "csv-c1bbf30546c0876e", "csv-fe19f59584c74922"],
  "commute": ["csv-e5f8b4417ebfe19c", "csv-d210788ec91c38a2", "csv-a24023d5cf432e72", "a1-pass", "2-27", "csv-c98d6b858839265e", "csv-337bdbc7d43ef9ad", "csv-877ca5f99e8338a8", "csv-8fea79d5439bf91d", "csv-75cc337163f92d4a", "csv-866bfdb4796056e3", "csv-6cec773780557979", "csv-5a10eafbbd35a055", "csv-f50227659b484b36", "csv-3236ade61764e870", "csv-97d70ee391716129", "csv-ee51b3e0ae0fd355"],
  "people": ["a1-aunt", "a1-grandmother", "a1-uncle", "a1-grandfather", "a1-sister", "a1-subordinate", "a1-husband", "csv-d174a32922550b37", "csv-66356e973c57c474", "csv-d4dffb5a5b803637", "csv-3ba73c6ea36b4989", "csv-85fc29e4499613fa"],
  "food": ["a1-cupful", "2-30", "2-31", "3-27", "csv-6bcbca4ff9d1339c", "csv-49dbdb19c4ed703b", "csv-1e0b486bbcdc48d6", "csv-affaad7513b5d4c8", "csv-de32617ea8103232", "csv-9d3438acae746a2b", "csv-b7e64825c6bfc605", "csv-5d4309a567cd471b", "csv-0bad5ff77209d4f0", "csv-c95c5a42a2c4dc0f", "csv-4eb49f0d02d973b0", "csv-73d6ed4fb078beac", "csv-8f8245c5ed921c82", "csv-c5e1b6f79ac06f78", "csv-bc3c569041e86eb6", "csv-59fc344c5d6c0e5b", "csv-c90996b5e92d7c1e", "csv-b4278971fe60aaba", "csv-466ef427aeaa04c0"],
  "events": ["a1-fire", "a1-applause", "4-33", "4-34", "csv-9c2a0dad1676a16c", "csv-1981cf9bdbeb6a22", "csv-7dc41055c5283da3", "csv-59357d2a2ba16d1d", "csv-36a14c686f5072d1"],
  "frequency": ["csv-ad4bed84d1d20277", "csv-ddb642595b09a8d7", "csv-f66659321ab61768", "csv-c3c059abac5ad613", "csv-6b187d085f20d980"],
  "nature": ["a1-snow", "a1-plain"],
  "concepts": ["a1-courage", "a1-origin", "a1-more", "a1-prices", "a1-sound", "a1-minute"],
};
const TEXTBOOK_GROUP_BY_ID=new Map();
for(const [group,ids] of Object.entries(TEXTBOOK_GROUP_IDS))for(const id of ids){
  if(TEXTBOOK_GROUP_BY_ID.has(id))throw Error("Duplicate textbook category: "+id);
  TEXTBOOK_GROUP_BY_ID.set(id,group);
}

const TEXTBOOK_BY_ID=new Map();
for(const [ch,page,section,row,forms,printed] of VOCABULARY_ROWS){
  const source={ch,page,section,row,printed};
  for(const [id,jp,written,zh,en] of forms){
    const existing=TEXTBOOK_BY_ID.get(id);
    // Keep all source locations and one practice ID for shared words.
    if(existing){
      existing.chapters.push(ch);
      existing.textbookSources.push(source);
      existing.en=en;
      existing.zh=zh;
      continue;
    }
    const kana=jp.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
    const textbookGroup=TEXTBOOK_GROUP_BY_ID.get(id);
    if(!textbookGroup)throw Error("Missing textbook category: "+id);
    TEXTBOOK_BY_ID.set(id,{id,ch,chapters:[ch],jp,kana,c:written||'X',zh,en,
      note:'',textbookGroup,textbookSources:[source]});
  }
}
const VOCABULARY_WORDS=[...TEXTBOOK_BY_ID.values()];

// Respect the order of the selected pages even when Intro is deselected.
function textbookWordsFor(chapters){
  if(chapters.includes('all'))return VOCABULARY_WORDS;
  const selected=new Set();
  for(const [ch,,,,forms] of VOCABULARY_ROWS){
    if(chapters.includes(String(ch)))for(const [id] of forms)selected.add(TEXTBOOK_BY_ID.get(id));
  }
  return [...selected];
}
