# 定译表（Terminology）

本表是**锁**：表里有的词，全站一字不改。用法与治理见 [`writing-spec.md`](./writing-spec.md) §8。

- 表中定译一律给**裸形**（小写、不带冠词）；句中用不用 `the` / 复数，由英文语法决定，不算改译。
- 「禁用」列由构建期校验（`writing-spec.md` §9 规则 12）拦截。
- 例外必须显式：某首诗非用别译不可，就在该行的 `gloss` 里写 `elsewhere *X*`。
- 只收**名词性、反复出现、易摇摆**的词。首批 30 条。

## 一、自然与天象

| 中文 | 定译 | 禁用 | 说明 |
|---|---|---|---|
| 月 | the moon | the Moon, moon | 不拟人化、不大写；「月」就是天上那个东西。 |
| 明月 | the bright moon | the shining moon, bright moonlight | 固定短语，两词不可拆、不可省 `bright`。 |
| 月光 | moonlight | the light of the moon | 一词，不拆。 |
| 山 | mountain | hill | 中国的山是山；`hill` 会把「空山」写小。 |
| 空山 | the empty mountains | the hollow mountain | 「空」是无人，不是中空、不是空虚。 |
| 江 | river | stream, the River | 长江、建德江都作普通名词，不大写。 |
| 舟 | boat | skiff, vessel | 越小越好，`vessel` 有航海味。 |
| 东风 | east wind | spring wind | 东风即春风，但译文保留方位——「东风」是风从哪来。 |
| 秋 | autumn | fall | 与古典调性一致；`fall` 太轻。 |
| 柳 | willow | willow tree | 离别符号，单数单字。 |

## 二、人事与情感

| 中文 | 定译 | 禁用 | 说明 |
|---|---|---|---|
| 客 | guest | traveler, stranger, visitor | 一人而异乡。同一译在「客舍」「客愁」「笑问客从何处来」三处都成立——这正是它该被锁的原因。 |
| 愁 | sorrow | sadness, grief, melancholy | 诗中愁有重量，不是情绪波动。 |
| 故人 | old friend | former friend, old acquaintance | `former` 暗示已绝交。 |
| 故乡 | home | hometown, native place | 故乡是回去的地方，不是出生地档案。 |
| 孤 | lone | lonely, solitary | 「孤舟」是数量上的单独；`lonely` 是心情，中文没说。 |
| 独 | alone | only, lonely | 与「孤」分工：`孤` 作定语，`独` 作状语。 |
| 酒 | wine | liquor, alcohol, booze | 唐诗的酒多是米酒，`wine` 是英文里最接近的容器词。 |
| 浊酒 | cloudy wine | unfiltered wine | 「浊」是未滤、色浊，不是工艺说明。 |
| 白发 | white hair | gray hair, hoary | 中文说白，不说灰。 |
| 霜鬓 | frosted temples | frosty temples | 「霜」是比喻，保留。 |

## 三、场所与器物

| 中文 | 定译 | 禁用 | 说明 |
|---|---|---|---|
| 楼 | tower | building, pavilion | 楼台建筑，「黄鹤楼」「小楼」同译。 |
| 关 | pass | gate, frontier | 关隘。「汉时关」是戍守的口子，不是城门。 |
| 塞 | frontier | the border, desert | 「出塞」的塞是边地，不是沙漠。 |
| 灯火 | lanterns | lights, firelight | 上元节的灯是具体的灯笼。 |
| 阑珊 | fading | dim, dwindling | 「灯火阑珊」是灯将尽而未灭——不是暗，是快要没了。 |
| 玉 | jade | precious stone | 不解释材质，读者自己能懂。 |
| 珠 | pearl | bead | 「珠有泪」的珠是鲛人泪所化之珠。 |

## 四、时间与抽象

| 中文 | 定译 | 禁用 | 说明 |
|---|---|---|---|
| 天涯 | the world's end | the horizon, far away | 固定短语；`the world's end` 有尽头感，`horizon` 只是视线。 |
| 华年 | my best years | golden youth, prime | 「一弦一柱思华年」——过去的好日子，带人称。 |
| 惘然 | lost | confused, bewildered | 「回不去地不明白」，不是「迷惑」。 |
| 萧萧 | rustling | sighing, whistling | 落叶声；`sighing` 会把它写成人的叹息。 |
| 落木 | falling leaves | falling wood | `木` 取「树」义；直译成 wood 是硬伤。 |

---

## 附录 A · 20 首诗题固定译名

`title` 字段必须命中本表（校验规则 11）。排序即 #8 定的学习顺序。

| # | 中文 | slug | 固定译名 |
|---|---|---|---|
| 1 | 静夜思 | `jing-ye-si` | Quiet Night Thoughts |
| 2 | 登鹳雀楼 | `deng-guan-que-lou` | On the Stork Tower |
| 3 | 鹿柴 | `lu-zhai` | Deer Enclosure |
| 4 | 悯农（其二） | `min-nong-qi-er` | Pity the Farmers (II) |
| 5 | 宿建德江 | `su-jian-de-jiang` | Mooring on the Jiande River |
| 6 | 江雪 | `jiang-xue` | River Snow |
| 7 | 回乡偶书 | `hui-xiang-ou-shu` | Written on Returning Home |
| 8 | 早发白帝城 | `zao-fa-bai-di-cheng` | Leaving Baidi at Dawn |
| 9 | 如梦令·昨夜雨疏风骤 | `ru-meng-ling-zuo-ye-yu-shu-feng-zhou` | Ru Meng Ling: Last Night's Sparse Rain and Sudden Wind |
| 10 | 春夜喜雨 | `chun-ye-xi-yu` | Happy Rain on a Spring Night |
| 11 | 送元二使安西 | `song-yuan-er-shi-an-xi` | Seeing Off Yuan Er on His Way to Anxi |
| 12 | 定风波·莫听穿林打叶声 | `ding-feng-bo-mo-ting-chuan-lin-da-ye-sheng` | Ding Feng Bo: Don't Listen to the Rain Beating the Leaves |
| 13 | 登幽州台歌 | `deng-you-zhou-tai-ge` | Song on Climbing the Youzhou Tower |
| 14 | 黄鹤楼 | `huang-he-lou` | Yellow Crane Tower |
| 15 | 出塞（其一） | `chu-sai-qi-yi` | Beyond the Frontier (I) |
| 16 | 虞美人·春花秋月何时了 | `yu-mei-ren-chun-hua-qiu-yue-he-shi-liao` | Yu Mei Ren: Spring Flowers, Autumn Moon — When Will They End? |
| 17 | 青玉案·元夕 | `qing-yu-an-yuan-xi` | Qing Yu An: The Lantern Festival |
| 18 | 登高 | `deng-gao` | Climbing High |
| 19 | 声声慢·寻寻觅觅 | `sheng-sheng-man-xun-xun-mi-mi` | Sheng Sheng Man: Searching, Searching |
| 20 | 锦瑟 | `jin-se` | The Jeweled Zither |

> 词题格式：`音译词牌: 副题意译`。词牌意译（Ru Meng Ling = Like a Dream、Ding Feng Bo = Calming the Wind、Yu Mei Ren = The Beautiful Lady Yu、Qing Yu An = The Green Jade Cup、Sheng Sheng Man = Slow, Slow Song）只在方法页解释一次，不在每页重复。

## 附录 B · 诗人名

拼音，姓前名后，无连字符、无调号：`Li Bai`、`Du Fu`、`Wang Wei`、`Li Qingzhao`、`Wang Zhihuan`、`Li Shen`、`Meng Haoran`、`Liu Zongyuan`、`He Zhizhang`、`Su Shi`、`Chen Zi'ang`、`Cui Hao`、`Wang Changling`、`Li Yu`、`Xin Qiji`、`Li Shangyin`。

> `Chen Zi'ang` 保留撇号，不加连字符。朝代在诗人页首次出现处写 `Tang` / `Song` / `Southern Tang`；李煜按五代标注，不归宋。
