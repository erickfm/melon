/**
 * Chinese mode content (Mandarin, simplified characters): the same everyday
 * moments as es-lessons.js, told the way they happen in a Chinese home. Tea,
 * breakfast, meals, cooking, the yard, walks, errands, feelings, family.
 *
 * Lines are written with a space between words, because Chinese doesn't mark
 * them; the spaces are dropped on screen and in speech. Every word needs an
 * entry in GLOSS as [pinyin, meaning]; the pinyin is shown above the word.
 * Pinyin is in dictionary tones (一 yī, 不 bù), as textbooks write it.
 *
 * One dialogue per finished run, in order.
 */

export const ME = '你';
const HIM = '小林';
const AYI = '阿姨';

// [icon, scene (zh), scene (en)], lines: [speaker, zh, en], phrase: [zh, en]
const d = (icon, zh, en, lines, phrase) => ({ icon, scene: [zh, en], lines, phrase });

export const DIALOGUES = [
  d('🌞', '早上', 'in the morning', [
    [HIM, '早上 好！睡 得 好 吗？', 'Good morning! Did you sleep well?'],
    [ME, '很 好，谢谢。你 呢？', 'Very well, thanks. And you?'],
    [HIM, '我 也 很 好。', 'Me too.'],
  ], ['睡 得 好 吗？', 'Did you sleep well?']),
  d('🍵', '喝茶', 'tea', [
    [ME, '你 想 喝 茶 吗？', 'Do you want some tea?'],
    [HIM, '好，谢谢。', 'Yes, thanks.'],
    [ME, '热 的 还是 凉 的？', 'Hot or cold?'],
    [HIM, '热 的。', 'Hot.'],
  ], ['你 想 喝 茶 吗？', 'Do you want some tea?']),
  d('🍳', '早饭', 'breakfast', [
    [HIM, '早饭 想 吃 什么？', 'What do you want for breakfast?'],
    [ME, '鸡蛋 和 粥。', 'Eggs and rice porridge.'],
    [HIM, '好，我 马上 做。', "Okay, I'll make it right now."],
  ], ['想 吃 什么？', 'What do you want to eat?']),
  d('😋', '饭桌上', 'at the table', [
    [HIM, '好吃 吗？', 'Is it good?'],
    [ME, '太 好吃 了！', "It's so delicious!"],
    [HIM, '那 就 多 吃 点。', 'Then have some more.'],
  ], ['太 好吃 了！', "It's so delicious!"]),
  d('🧂', '饭桌上', 'at the table', [
    [ME, '能 把 盐 递给 我 吗？', 'Can you pass me the salt?'],
    [HIM, '给 你。', 'Here you go.'],
    [ME, '谢谢。', 'Thanks.'],
  ], ['能 把 盐 递给 我 吗？', 'Can you pass me the salt?']),
  d('🙏', '饭后', 'after eating', [
    [ME, '我 吃饱 了。谢谢 你 做饭。', "I'm full. Thank you for cooking."],
    [HIM, '不客气，亲爱的。', "You're welcome, dear."],
  ], ['我 吃饱 了。', "I'm full."]),
  d('🍽️', '饭前', 'before eating', [
    [ME, '我 饿 了。', "I'm hungry."],
    [HIM, '我 也 是。我们 做 点 吃 的 吧？', 'Me too. Should we make something to eat?'],
    [ME, '好 主意！', 'Good idea!'],
  ], ['我 饿 了。', "I'm hungry."]),
  d('❤️', '厨房里', 'in the kitchen', [
    [ME, '我 爱 你。', 'I love you.'],
    [HIM, '我 也 爱 你。', 'I love you too.'],
  ], ['我 爱 你。', 'I love you.']),
  d('🚶', '散步', 'the walk', [
    [HIM, '去 散步 吗？', 'Shall we go for a walk?'],
    [ME, '好，走 吧！等 我 穿 鞋。', "Okay, let's go! Wait while I put on my shoes."],
  ], ['去 散步 吗？', 'Shall we go for a walk?']),
  d('☀️', '天热', 'the heat', [
    [ME, '今天 好 热 啊。', "It's so hot today."],
    [HIM, '是 啊。我们 傍晚 再 出去 吧。', "Yeah. Let's go out in the early evening instead."],
    [ME, '好 的。', 'Okay.'],
  ], ['今天 好 热。', "It's so hot today."]),
  d('🧥', '天冷', 'the cold', [
    [ME, '我 有点 冷。', "I'm a bit cold."],
    [HIM, '要 穿 我 的 外套 吗？', 'Do you want to wear my jacket?'],
    [ME, '要，谢谢。', 'Yes, thanks.'],
  ], ['我 有点 冷。', "I'm a bit cold."]),
  d('😴', '沙发上', 'on the couch', [
    [HIM, '你 没事 吧？', 'Are you okay?'],
    [ME, '没事，就是 有点 累。', "I'm fine, just a bit tired."],
    [HIM, '休息 一会儿 吧。', 'Rest for a while.'],
  ], ['我 有点 累。', "I'm a bit tired."]),
  d('🌱', '院子里', 'in the yard', [
    [HIM, '你 浇 花 了 吗？', 'Did you water the flowers?'],
    [ME, '还 没有。我 现在 去。', "Not yet. I'll go now."],
  ], ['还 没有。', 'Not yet.']),
  d('🍅', '院子里', 'in the yard', [
    [ME, '你 看！西红柿 熟 了。', 'Look! The tomatoes are ripe.'],
    [HIM, '太 好 了！摘 几个 炒 鸡蛋 吧？', 'Great! Should we pick a few to fry with eggs?'],
    [ME, '好，走 吧。', "Yes, let's go."],
  ], ['你 看！', 'Look!']),
  d('🥄', '厨房里', 'in the kitchen', [
    [ME, '“spoon” 用 中文 怎么 说？', 'How do you say "spoon" in Chinese?'],
    [HIM, '勺子。', 'Sháozi.'],
    [ME, '勺子。谢谢！', 'Sháozi. Thanks!'],
  ], ['用 中文 怎么 说？', 'How do you say it in Chinese?']),
  d('🐢', '慢一点', 'slower', [
    [HIM, '星期天 想 跟 我 爸妈 去 菜市场 吗？', 'Do you want to go to the market with my parents on Sunday?'],
    [ME, '不好意思，我 没 听懂。请 说 慢 一点。', "Sorry, I didn't understand. Please speak slower."],
    [HIM, '星期天……跟 我 爸妈……去 菜市场？', 'On Sunday… with my parents… to the market?'],
    [ME, '啊！好 啊。', 'Oh! Sure.'],
  ], ['请 说 慢 一点。', 'Please speak slower.']),
  d('⏰', '时间', 'the time', [
    [ME, '现在 几点 了？', 'What time is it now?'],
    [HIM, '六点 了。', "It's six o'clock."],
    [ME, '这么 晚 了！', "It's that late already!"],
  ], ['现在 几点 了？', 'What time is it now?']),
  d('👟', '出门前', 'before going out', [
    [HIM, '准备 好 了 吗？', 'Are you ready?'],
    [ME, '快 了。等 我 五 分钟。', 'Almost. Wait five minutes for me.'],
  ], ['等 我 五 分钟。', 'Give me five minutes.']),
  d('🚗', '门口', 'at the door', [
    [HIM, '我们 走 吧？', 'Shall we go?'],
    [ME, '好。你 开车 吗？', 'Okay. Are you driving?'],
    [HIM, '嗯，我 来 开。', "Mm-hm, I'll drive."],
  ], ['我们 走 吧？', 'Shall we go?']),
  d('🛒', '去超市', 'to the store', [
    [HIM, '我 去 超市。要 买 什么 吗？', "I'm going to the supermarket. Do you need anything?"],
    [ME, '要 牛奶 和 面包。', 'Milk and bread.'],
  ], ['要 买 什么 吗？', 'Do you need anything (from the store)?']),
  d('🔑', '钥匙', 'the keys', [
    [ME, '钥匙 在 哪儿？', 'Where are the keys?'],
    [HIM, '好像 在 桌子 上。', "I think they're on the table."],
    [ME, '啊，找到 了！', 'Oh, found them!'],
  ], ['钥匙 在 哪儿？', 'Where are the keys?']),
  d('👋', '见家人', 'meeting the family', [
    [ME, '阿姨 好！很 高兴 认识 您。', 'Hello, Auntie! Very nice to meet you.'],
    [AYI, '我 也 很 高兴！快 进来，快 进来。', 'I’m very happy too! Come in, come in.'],
    [ME, '谢谢 阿姨。', 'Thank you, Auntie.'],
  ], ['很 高兴 认识 您。', 'Very nice to meet you.']),
  d('📞', '打电话', 'on the phone', [
    [HIM, '我 妈妈 向 你 问好。', 'My mom says hi.'],
    [ME, '谢谢！替 我 向 她 问好。', 'Thank you! Say hi to her for me.'],
  ], ['替 我 向 她 问好。', 'Say hi to her for me.']),
  d('🌤️', '今天的打算', "today's plan", [
    [HIM, '今天 在 院子 里 吃 吧？', 'Should we eat in the yard today?'],
    [ME, '我 没 问题。', 'Fine with me.'],
  ], ['我 没 问题。', 'Fine with me.']),
  d('🔪', '厨房里', 'in the kitchen', [
    [HIM, '能 帮 我 切 洋葱 吗？', 'Can you help me chop the onion?'],
    [ME, '好 啊。刀 在 哪儿？', 'Sure. Where is the knife?'],
    [HIM, '在 抽屉 里。', 'In the drawer.'],
  ], ['能 帮 我 吗？', 'Can you help me?']),
  d('🥟', '晚饭', 'dinner', [
    [ME, '晚饭 吃 什么？', 'What should we have for dinner?'],
    [HIM, '不 知道。你 想 吃 什么？', "I don't know. What do you feel like eating?"],
    [ME, '我 想 吃 饺子。', 'I feel like dumplings.'],
  ], ['我 想 吃……', 'I feel like eating…']),
  d('⏳', '晚饭', 'dinner', [
    [ME, '饭 好 了 吗？', 'Is the food ready?'],
    [HIM, '快 好 了。十 分钟。', 'Almost. Ten minutes.'],
  ], ['快 好 了。', 'Almost ready.']),
  d('🧽', '晚饭后', 'after dinner', [
    [HIM, '我 来 洗碗。', "I'll wash the dishes."],
    [ME, '谢谢。那 我 擦 桌子。', "Thanks. Then I'll wipe the table."],
  ], ['我 来 洗碗。', "I'll wash the dishes."]),
  d('🌅', '日落', 'the sunset', [
    [ME, '快 看，日落！', 'Quick, look, the sunset!'],
    [HIM, '真 美！山 都 是 粉色 的。', 'So beautiful! The mountains are all pink.'],
  ], ['真 美！', 'So beautiful!']),
  d('🌿', '院子里', 'in the yard', [
    [HIM, '该 拔草 了。', "It's time to pull the weeds."],
    [ME, '又 要 拔草？好 吧，我 帮 你。', "Weeding again? All right, I'll help you."],
  ], ['我 帮 你。', "I'll help you."]),
  d('🍋', '院子里', 'in the yard', [
    [ME, '摘 几个 柠檬 泡 水 吧？', 'Should we pick a few lemons for the water?'],
    [HIM, '好，后面 的 已经 熟 了。', 'Yes, the ones in the back are ripe already.'],
  ], ['已经 熟 了。', "They're ripe already."]),
  d('🍓', '菜市场', 'the market', [
    [HIM, '明天 去 菜市场 吗？', 'Shall we go to the market tomorrow?'],
    [ME, '去！我 想 买 草莓 和 豆腐。', "Let's! I want to buy strawberries and tofu."],
  ], ['我 想 买……', 'I want to buy…']),
  d('🎬', '晚上', 'in the evening', [
    [HIM, '看 个 电影 吧？', 'Should we watch a movie?'],
    [ME, '好，你 选 吧。', 'Okay, you choose.'],
  ], ['你 选 吧。', 'You choose.']),
  d('🌙', '睡觉前', 'bedtime', [
    [ME, '我 去 睡觉 了。', "I'm going to bed."],
    [HIM, '晚安。好好 休息。', 'Good night. Rest well.'],
    [ME, '你 也 是。', 'You too.'],
  ], ['晚安。', 'Good night.']),
  d('🤒', '在家', 'at home', [
    [ME, '我 不 舒服。我 头疼。', "I don't feel well. I have a headache."],
    [HIM, '要 喝 点 热水 吗？', 'Do you want some hot water?'],
    [ME, '要，谢谢。', 'Yes, thanks.'],
  ], ['我 头疼。', 'I have a headache.']),
  d('😅', '在家', 'at home', [
    [HIM, '你 听见 了 吗？', 'Did you hear me?'],
    [ME, '不好意思，没 听见。你 说 什么？', "Sorry, I didn't hear. What did you say?"],
  ], ['你 说 什么？', 'What did you say?']),
  d('📦', '在家', 'at home', [
    [ME, '这个 放 哪儿？', 'Where does this go?'],
    [HIM, '放 桌子 上。', 'Put it on the table.'],
  ], ['这个 放 哪儿？', 'Where does this go?']),
  d('📝', '购物单', 'the shopping list', [
    [HIM, '家里 缺 什么？', 'What are we out of at home?'],
    [ME, '鸡蛋 和 茶叶 都 没有 了。', "We're out of eggs and tea."],
  ], ['鸡蛋 没有 了。', "We're out of eggs."]),
  d('🌸', '院子里', 'in the yard', [
    [HIM, '你 看，我 种 了 一些 花。喜欢 吗？', 'Look, I planted some flowers. Do you like them?'],
    [ME, '太 喜欢 了！', 'I love them!'],
  ], ['太 喜欢 了！', 'I love it!']),
  d('😂', '车里', 'in the car', [
    [HIM, '我 把 咖啡 忘 在 家里 了。', 'I left the coffee at home.'],
    [ME, '不会 吧！又 忘 了？', 'No way! Forgot it again?'],
  ], ['不会 吧！', 'No way! (casual)']),
];

// Word → [pinyin, meaning as used in these dialogues].
export const GLOSS = {
  // people
  我: ['wǒ', 'I, me'], 你: ['nǐ', 'you'], 您: ['nín', 'you (polite)'], 她: ['tā', 'she, her'], 我们: ['wǒmen', 'we, us'],
  妈妈: ['māma', 'mom'], 爸妈: ['bàmā', 'mom and dad'], 阿姨: ['āyí', 'auntie (also for any woman your parents’ age)'],
  亲爱的: ['qīn’ài de', 'dear, darling'],
  // little words
  吗: ['ma', '(makes it a yes/no question)'], 呢: ['ne', 'and…? what about…?'], 吧: ['ba', '(suggests or softens: let’s…, right?)'],
  啊: ['a', '(adds warmth or surprise); oh'], 嗯: ['èn', 'mm-hm, yeah'], 了: ['le', '(something changed or is done)'],
  的: ['de', '(links a description or an owner: 我的, my)'], 得: ['de', '(links a verb to how it went: 睡得好, slept well)'],
  把: ['bǎ', '(puts the object before the verb)'], 个: ['gè', '(counting word for most things)'],
  和: ['hé', 'and'], 跟: ['gēn', 'with'], 也: ['yě', 'also, too'], 都: ['dōu', 'all, both'], 就: ['jiù', 'then, just'], 就是: ['jiùshì', 'it’s just that'],
  那: ['nà', 'then, in that case; that'], 还: ['hái', 'still, yet'], 还是: ['háishi', 'or (in a question)'], 再: ['zài', 'then, later; again'], 又: ['yòu', 'again (already happened)'],
  不: ['bù', 'not (said bú before a falling tone)'], 没: ['méi', 'didn’t, haven’t; no (没问题: no problem)'], 没有: ['méiyǒu', 'don’t have; haven’t (还没有: not yet)'],
  很: ['hěn', 'very (often just links: 很好, good)'], 太: ['tài', 'so, too'], 真: ['zhēn', 'really, so'], 多: ['duō', 'more, a lot'],
  点: ['diǎn', 'a bit, some'], 有点: ['yǒudiǎn', 'a bit (for something unpleasant)'], 一点: ['yīdiǎn', 'a little'], 一些: ['yīxiē', 'some'], 一会儿: ['yīhuìr', 'a little while'],
  什么: ['shénme', 'what; anything'], 怎么: ['zěnme', 'how'], 哪儿: ['nǎr', 'where'], 几个: ['jǐ gè', 'a few'], 这个: ['zhège', 'this, this one'], 这么: ['zhème', 'this, so'],
  在: ['zài', 'at, in, on'], 上: ['shàng', 'on, on top of'], 里: ['lǐ', 'in, inside'], 后面: ['hòumiàn', 'the back, behind'],
  给: ['gěi', 'give (给你: here you go)'], 向: ['xiàng', 'toward, to'], 替: ['tì', 'for, on behalf of'], 用: ['yòng', 'use, with (用中文: in Chinese)'],
  // greetings and set phrases
  谢谢: ['xièxie', 'thank you'], 不客气: ['bù kèqi', 'you’re welcome'], 不好意思: ['bù hǎoyìsi', 'sorry, excuse me'], 请: ['qǐng', 'please'],
  晚安: ['wǎn’ān', 'good night'], 问好: ['wènhǎo', 'to say hi, to send regards'], 没事: ['méishì', 'I’m fine, it’s nothing'], 不会: ['bù huì', 'won’t, can’t be (不会吧: no way!)'],
  // verbs
  是: ['shì', 'am, is, are; yes, right'], 要: ['yào', 'want, need; yes please'], 想: ['xiǎng', 'want to, feel like'], 能: ['néng', 'can'], 该: ['gāi', 'should, it’s time to'],
  去: ['qù', 'go'], 走: ['zǒu', 'go, leave, walk'], 来: ['lái', 'come (我来…: I’ll do it, let me)'], 进来: ['jìnlái', 'come in'], 出去: ['chūqù', 'go out'],
  吃: ['chī', 'eat'], 吃饱: ['chībǎo', 'eat until full'], 喝: ['hē', 'drink'], 做: ['zuò', 'make, do'], 做饭: ['zuòfàn', 'to cook'], 炒: ['chǎo', 'stir-fry'], 切: ['qiē', 'cut, chop'], 泡: ['pào', 'steep, soak'],
  睡: ['shuì', 'sleep'], 睡觉: ['shuìjiào', 'to sleep, go to bed'], 休息: ['xiūxi', 'rest'], 散步: ['sànbù', 'take a walk'], 穿: ['chuān', 'wear, put on'], 等: ['děng', 'wait'],
  看: ['kàn', 'look, watch'], 听懂: ['tīngdǒng', 'understand (by listening)'], 听见: ['tīngjiàn', 'hear'], 说: ['shuō', 'say, speak'], 认识: ['rènshi', 'know, meet (a person)'], 知道: ['zhīdào', 'know (a fact)'],
  爱: ['ài', 'love'], 喜欢: ['xǐhuan', 'like'], 帮: ['bāng', 'help'], 递给: ['dìgěi', 'pass to, hand to'], 放: ['fàng', 'put, place'], 找到: ['zhǎodào', 'found'], 忘: ['wàng', 'forget'], 选: ['xuǎn', 'choose'],
  买: ['mǎi', 'buy'], 缺: ['quē', 'be short of, lack'], 开车: ['kāichē', 'drive'], 开: ['kāi', 'drive (a car); open'], 洗碗: ['xǐwǎn', 'wash the dishes'], 擦: ['cā', 'wipe'], 准备: ['zhǔnbèi', 'prepare (准备好: ready)'],
  浇: ['jiāo', 'to water'], 摘: ['zhāi', 'pick (fruit, flowers)'], 种: ['zhòng', 'to plant'], 拔草: ['bácǎo', 'pull weeds'], 好像: ['hǎoxiàng', 'it seems, I think'],
  // food and home
  饭: ['fàn', 'food, meal; cooked rice'], 早饭: ['zǎofàn', 'breakfast'], 晚饭: ['wǎnfàn', 'dinner'], 茶: ['chá', 'tea'], 茶叶: ['cháyè', 'tea leaves'], 咖啡: ['kāfēi', 'coffee'], 水: ['shuǐ', 'water'], 热水: ['rèshuǐ', 'hot water (the cure for everything)'],
  牛奶: ['niúnǎi', 'milk'], 面包: ['miànbāo', 'bread'], 鸡蛋: ['jīdàn', 'egg'], 粥: ['zhōu', 'rice porridge, congee'], 饺子: ['jiǎozi', 'dumplings'], 豆腐: ['dòufu', 'tofu'], 盐: ['yán', 'salt'],
  西红柿: ['xīhóngshì', 'tomato'], 洋葱: ['yángcōng', 'onion'], 柠檬: ['níngméng', 'lemon'], 草莓: ['cǎoméi', 'strawberry'], 勺子: ['sháozi', 'spoon'], 刀: ['dāo', 'knife'],
  抽屉: ['chōuti', 'drawer'], 桌子: ['zhuōzi', 'table'], 家里: ['jiālǐ', 'at home'], 钥匙: ['yàoshi', 'key'], 鞋: ['xié', 'shoes'], 外套: ['wàitào', 'jacket, coat'], 电影: ['diànyǐng', 'movie'],
  超市: ['chāoshì', 'supermarket'], 菜市场: ['càishìchǎng', 'food market'], 主意: ['zhǔyi', 'idea'], 问题: ['wèntí', 'problem, question'], 中文: ['Zhōngwén', 'Chinese (language)'],
  // yard and outside
  院子: ['yuànzi', 'yard'], 花: ['huā', 'flower'], 山: ['shān', 'mountain'], 日落: ['rìluò', 'sunset'],
  // describing and time
  好: ['hǎo', 'good; okay; so (好热: so hot)'], 好好: ['hǎohǎo', 'properly, well'], 好吃: ['hǎochī', 'delicious'], 美: ['měi', 'beautiful'], 高兴: ['gāoxìng', 'happy, glad'], 舒服: ['shūfu', 'comfortable, well'],
  热: ['rè', 'hot'], 凉: ['liáng', 'cool, cold (drinks)'], 冷: ['lěng', 'cold'], 累: ['lèi', 'tired'], 饿: ['è', 'hungry'], 头疼: ['tóuténg', 'headache, to have a headache'], 熟: ['shú', 'ripe; cooked'], 粉色: ['fěnsè', 'pink'],
  慢: ['màn', 'slow'], 快: ['kuài', 'quick, hurry; almost (快好了: almost ready)'], 晚: ['wǎn', 'late'], 马上: ['mǎshàng', 'right away'], 已经: ['yǐjīng', 'already'], 现在: ['xiànzài', 'now'],
  早上: ['zǎoshang', 'morning'], 傍晚: ['bàngwǎn', 'early evening, dusk'], 今天: ['jīntiān', 'today'], 明天: ['míngtiān', 'tomorrow'], 星期天: ['xīngqītiān', 'Sunday'],
  几点: ['jǐ diǎn', 'what time'], 六点: ['liù diǎn', 'six o’clock'], 分钟: ['fēnzhōng', 'minute'], 五: ['wǔ', 'five'], 十: ['shí', 'ten'],
};
