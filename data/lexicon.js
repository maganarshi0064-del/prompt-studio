// 内置四大领域结构化词库（支持通过 API 扩充并合并自定义词条）
window.PROMPT_LEXICON = {
  "levels": {
    "basic": {
      "label": "⚡ 基础版",
      "short": "基础扩充",
      "desc": "精简扩充 · 核心要点快速出片"
    },
    "standard": {
      "label": "✨ 完整版",
      "short": "标准完整",
      "desc": "结构均衡 · 日常创作推荐档"
    },
    "detailed": {
      "label": "🔥 深度详细版",
      "short": "极致详细",
      "desc": "细节拉满 · 导演/专家级精修"
    }
  },
  "domains": {
    "video": {
      "name": "视频生成",
      "icon": "🎬",
      "supportsLang": true,
      "placeholder": "例如：一只橘猫在捕老鼠",
      "tip": "提示词由「内置场景词库 + 参数组合 + 自定义词条」实时拼装，并由后台每 7 天自动扩充热门新题材。",
      "examples": [
        "一只橘猫在捕老鼠",
        "雨夜赛博街头的咖啡馆外，机器人撑伞走过",
        "一杯手冲咖啡在晨光中缓缓注入玻璃壶的特写",
        "一位白衣侠客在竹林细雨中收剑回眸",
        "海边悬崖灯塔在金色日落中迎来巨浪拍岸",
        "清晨东京街头，背着帆布包的女孩边走边拍 vlog",
        "一款无线耳机从黑色礼盒中缓缓升起，金属高光扫过机身"
      ],
      "options": [
        {
          "key": "target",
          "label": "适配视频模型",
          "values": [
            {
              "id": "general",
              "zh": "通用电影感（Veo / Sora）",
              "en": "cinematic AI video prompt"
            },
            {
              "id": "kling",
              "zh": "可灵 / 即梦（强调物理连贯）",
              "en": "realistic physics continuity, crisp motion trajectories"
            },
            {
              "id": "runway",
              "zh": "Runway（强调运镜与景深）",
              "en": "controlled camera choreography, expressive depth of field"
            }
          ]
        },
        {
          "key": "style",
          "label": "画面风格",
          "values": [
            {
              "id": "cinematic",
              "zh": "电影级写实实拍",
              "en": "cinematic photorealistic live-action, 35mm cinema film"
            },
            {
              "id": "pixar",
              "zh": "皮克斯 3D 动画",
              "en": "Pixar-style 3D animation, tactile fur shaders, expressive characters"
            },
            {
              "id": "ghibli",
              "zh": "日系手绘动画",
              "en": "hand-drawn anime aesthetic, Studio Ghibli painterly textures"
            },
            {
              "id": "doc",
              "zh": "BBC 自然纪录片微距",
              "en": "BBC wildlife documentary footage, crisp telephoto clarity"
            },
            {
              "id": "retro",
              "zh": "复古 16mm 胶片",
              "en": "nostalgic 1990s 16mm film aesthetic, soft halation, organic grain"
            },
            {
              "id": "miniature",
              "zh": "微缩移轴模型感",
              "en": "tilt-shift miniature diorama aesthetic, tactile handcrafted textures"
            }
          ]
        },
        {
          "key": "camera",
          "label": "镜头运镜",
          "values": [
            {
              "id": "low_track",
              "zh": "贴地低角度跟随推进",
              "en": "low-angle dynamic tracking shot gliding close to the ground"
            },
            {
              "id": "slow_mo",
              "zh": "120fps 高速慢动作特写",
              "en": "high-speed 120fps slow-motion close-up freezing kinetic details"
            },
            {
              "id": "orbit",
              "zh": "平滑环绕推拉",
              "en": "smooth gimbal orbit shot pushing gently into the focal action"
            },
            {
              "id": "handheld",
              "zh": "纪实微晃手持跟拍",
              "en": "subtle handheld documentary camera with natural focus pull"
            },
            {
              "id": "one_take",
              "zh": "一镜到底穿梭跟随",
              "en": "seamless continuous one-take camera following the entire beat"
            },
            {
              "id": "drone",
              "zh": "航拍俯冲拉远",
              "en": "sweeping aerial drone swoop pulling back to reveal grand scale"
            }
          ]
        },
        {
          "key": "lighting",
          "label": "场景光影",
          "values": [
            {
              "id": "golden",
              "zh": "午后暖阳与尘埃光柱",
              "en": "warm golden afternoon sunlight streaming diagonally with floating dust motes"
            },
            {
              "id": "moody",
              "zh": "微暗室内戏剧侧光",
              "en": "moody dim interior with dramatic rim light and deep cozy shadows"
            },
            {
              "id": "morning",
              "zh": "清晨柔光与逆光轮廓",
              "en": "soft morning backlight glowing along edges and fine textures"
            },
            {
              "id": "rainy",
              "zh": "雨夜冷暖霓虹反射",
              "en": "rainy night reflections with cinematic teal-and-amber contrast"
            },
            {
              "id": "overcast",
              "zh": "阴天柔散电影冷调",
              "en": "soft diffused overcast daylight, understated cool Nordic color palette"
            }
          ]
        }
      ],
      "boosters": [
        {
          "id": "dust",
          "zh": "空气尘埃/粒子光束",
          "en": "visible floating dust particles in volumetric light"
        },
        {
          "id": "physics",
          "zh": "强化真实物理惯性",
          "en": "authentic momentum, fur/cloth follow-through, zero floaty motion"
        },
        {
          "id": "bokeh",
          "zh": "电影浅景深虚化",
          "en": "creamy shallow depth of field with soft foreground bokeh"
        },
        {
          "id": "stable",
          "zh": "防闪烁防畸变锁定",
          "en": "stable temporal coherence, consistent anatomy, no morphing flicker"
        },
        {
          "id": "audio",
          "zh": "附原生环境音效提示",
          "en": "synced natural ambient foley and subtle atmospheric score"
        },
        {
          "id": "anamorphic",
          "zh": "变形宽银幕眩光",
          "en": "anamorphic cinema lens flare, subtle horizontal streak"
        },
        {
          "id": "color_film",
          "zh": "Kodak 胶片调色",
          "en": "Kodak 2383 film print color grading"
        },
        {
          "id": "match_cut",
          "zh": "丝滑转场衔接",
          "en": "seamless match-cut rhythm between shots"
        },
        {
          "id": "weather_fx",
          "zh": "细腻雨雪/薄雾动态",
          "en": "layered drifting mist and crisp weather particles"
        },
        {
          "id": "skin_real",
          "zh": "真实皮肤与微表情",
          "en": "authentic skin pores and subtle micro-expressions"
        }
      ],
      "scenePacks": [
        {
          "id": "cat_mouse",
          "label": "橘猫捕鼠",
          "keywords": [
            "橘猫",
            "猫",
            "老鼠",
            "耗子",
            "cat",
            "mouse"
          ],
          "requireAllGroups": [
            [
              "猫",
              "橘猫",
              "cat"
            ],
            [
              "鼠",
              "老鼠",
              "耗子",
              "mouse"
            ]
          ],
          "subjectZh": "主角是一只毛发蓬松、橘白相间的橘猫，琥珀色双瞳紧锁前方，胡须微颤、双耳向前压低、后腿肌肉紧绷蓄力；几步外是一只机警的灰褐色小老鼠，贴着墙角探头张望后突然加速窜出。橘猫瞬间爆发飞身扑跃，前爪凌空探出，尾巴在空中顺势摆动保持平衡。",
          "subjectEn": "A fluffy ginger-and-white tabby cat with bright amber eyes locked onto its prey, whiskers twitching, ears flattened forward, hind legs coiling with taut energy; ahead, a nimble grey-brown mouse peeks from the baseboard and bolts across the floor. The cat erupts into a fluid pounce, front paws outstretched and tail whipping mid-air for balance.",
          "envZh": "场景设在充满烟火气的老式木屋厨房角落，温润略带划痕的木地板清晰可见，背景散落着木箱、陶罐与橱柜底部阴影，前景有微虚化的木椅腿拉出空间纵深。",
          "envEn": "Set in a cozy rustic wooden kitchen corner with gently worn floorboards, wooden crates, ceramic jars, and shadowed cabinet kickboards, framed past a softly blurred wooden chair leg in the foreground.",
          "beatsZh": "分镜节奏（约 8 秒）：0-2秒 贴地特写聚焦橘猫压低身姿的专注眼神与后腿轻颤；2-5秒 老鼠突然窜出，镜头紧跟橘猫低空飞扑，爪尖擦过木地板扬起细微尘粒；5-8秒 橘猫敏捷急停滑步，低头好奇探查前爪下的动静。",
          "beatsEn": "Timeline (~8s): 0-2s ground-level focus on the ginger cat crouching low with intense gaze; 2-5s the mouse darts out and the camera tracks the explosive mid-air leap kicking up tiny dust specks; 5-8s agile landing skid as the cat peers down under its paws.",
          "microZh": "微观质感与物理细节：橘猫每一缕背毛在逆光下泛出温暖金边，瞳孔随距离拉近微微收缩，肉垫与木纹接触瞬间产生真实的轻微打滑与重心前倾；小老鼠长尾甩出自然弧线，带起地板缝隙里细小的光线尘埃。",
          "microEn": "Micro-details & physics: backlit golden rim on individual tabby fur strands, dilating amber pupils, realistic paw-pad skid and weight shift on wood grain, mouse tail curving naturally while stirring sunlit floor dust.",
          "extraZh": "原生音效建议：爪垫轻擦木地板的沙沙声、老鼠细碎急促的跑动声、起跳瞬间的气流声，搭配轻快俏皮的拨弦（Pizzicato）配乐。",
          "extraEn": "Audio cues: soft paws scraping wood floorboards, rapid tiny mouse footsteps, subtle leap whoosh, playful pizzicato strings."
        },
        {
          "id": "cyber_rain",
          "label": "赛博雨夜",
          "keywords": [
            "赛博",
            "机器人",
            "雨夜",
            "霓虹",
            "未来城市",
            "cyber",
            "robot",
            "neon"
          ],
          "subjectZh": "主体身处潮湿反光的未来街区，金属外壳或防水风衣表面挂满细密水珠，行走/转向时伴随细微机械关节联动与霓虹灯牌的流动倒影。",
          "subjectEn": "Subject moving through a rain-slicked futuristic street, fine raindrops beading on metallic plating or waterproof fabric, subtle mechanical articulation and shifting neon reflections.",
          "envZh": "高密度赛博都市巷口，湿润柏油路面映射出青蓝与品红全息招牌，蒸汽从地下通风口缓缓升腾，远处悬浮车流拉出柔和光轨。",
          "envEn": "Dense cyberpunk alleyway with wet asphalt mirroring cyan and magenta holographic signs, steam rising softly from street vents, distant traffic lights trailing bokeh.",
          "beatsZh": "分镜节奏：0-3秒 中景确立雨夜霓虹街道氛围与雨丝飘落；3-6秒 镜头平稳贴近主体，捕捉撑伞/转头瞬间水滴滑落的高光细节；6-9秒 缓缓拉远融入纵深街景。",
          "beatsEn": "Timeline: 0-3s medium shot establishing neon rain atmosphere; 3-6s smooth push-in capturing water droplets rolling off the umbrella edge; 6-9s gentle pull-back into the glowing street depth.",
          "microZh": "微观质感：雨水击打地面溅起微米级涟漪，霓虹灯管伴随轻微电流闪烁，空气中弥漫潮湿雾气与冷暖光晕折射。",
          "microEn": "Micro-details: crisp raindrop ripples on puddles, faint neon tube flicker, humid atmospheric mist scattering cyan and amber highlights.",
          "extraZh": "原生音效建议：密集绵密的落雨声、远方低沉的城市电子嗡鸣、脚步踩过水洼的清脆声响与合成器氛围乐。",
          "extraEn": "Audio cues: steady rainfall, distant low urban synth hum, crisp footsteps in puddles, atmospheric Blade Runner style pad."
        },
        {
          "id": "coffee_food",
          "label": "美食饮品特写",
          "keywords": [
            "咖啡",
            "手冲",
            "茶",
            "奶茶",
            "可颂",
            "面包",
            "蛋糕",
            "火锅",
            "美食",
            "拉面",
            "coffee",
            "tea",
            "food"
          ],
          "subjectZh": "特写聚焦饮品倾倒或食材烹制的高光瞬间：丝滑液体拉出晶莹弧线，表面泛起细密气泡或油脂光泽，白色热气在逆光中袅袅升腾，极具治愈食欲感。",
          "subjectEn": "Macro hero focus on the velvety pour or culinary centerpiece: glistening liquid arc, delicate crema/bubbles, wisps of aromatic steam rising softly in backlight.",
          "envZh": "极简温润的实木吧台或暖调厨房操作台，器皿边缘泛起柔和镜面高光，背景自然虚化出温暖的室内光斑与绿植剪影。",
          "envEn": "Warm minimalist wooden counter with soft specular glass highlights and creamy blurred interior lights in the background.",
          "beatsZh": "分镜节奏：0-2秒 静谧定焦建立器皿与光影氛围；2-6秒 镜头微距慢速推进，捕捉倾倒/升腾/切开瞬间的流动纹理；6-8秒 微微减速定格最具诱惑力的成品画面。",
          "beatsEn": "Timeline: 0-2s calm establishing close-up of vessels and light; 2-6s slow macro push-in through the peak pour and swirling textures; 6-8s gentle settle on the inviting hero shot.",
          "microZh": "微观质感：清晰可见玻璃壁上的水珠凝结、咖啡液旋转形成的细腻旋涡、热气粒子在光束中舒缓翻卷的真实流体动态。",
          "microEn": "Micro-details: fine condensation droplets on glass, delicate swirling fluid currents, organic steam curls drifting through sunbeams.",
          "extraZh": "原生音效建议：清脆治愈的液体倾倒 ASMR、细微气泡滋滋声或陶瓷轻碰声，搭配慵懒原声吉他底噪。",
          "extraEn": "Audio cues: crisp pouring ASMR, subtle effervescence or ceramic clink, warm mellow acoustic guitar backdrop."
        },
        {
          "id": "wuxia_eastern",
          "label": "东方武侠古风",
          "keywords": [
            "侠客",
            "剑",
            "竹林",
            "古风",
            "江湖",
            "汉服",
            "长安",
            "古镇",
            "灯笼",
            "仙侠"
          ],
          "subjectZh": "人物身姿挺拔飘逸，宽大衣袂与长发随风自然舒展，眉眼清峻沉静，起势、挥袖或收剑动作行云流水、充满东方力量与韵律美感。",
          "subjectEn": "Poised Eastern martial artist with flowing silk robes and wind-swept hair, calm intense expression, graceful decisive movement steeped in cinematic elegance.",
          "envZh": "层次分明的东方古典画卷：远山薄雾缭绕，中景翠竹或飞檐古建错落有致，前景飘落细雨或竹叶掠过镜头边缘。",
          "envEn": "Layered classical Eastern scenery with misty distant peaks, swaying bamboo groves or tiled eaves, drifting foreground leaves and rain.",
          "beatsZh": "分镜节奏：0-3秒 静谧蓄势，风吹衣角与细雨打叶；3-6秒 动作干脆切入，镜头流畅跟拍身法或剑光轨迹；6-9秒 回眸或收剑微慢定格，意境悠长。",
          "beatsEn": "Timeline: 0-3s still anticipation as wind stirs silk robes; 3-6s fluid camera tracking through the crisp decisive motion; 6-9s lingering slow-motion turn with poetic stillness.",
          "microZh": "微观质感：丝绸面料在湿气中的垂坠褶皱、雨水顺着剑脊滑落弹开的细微水花、竹叶受风摆动的自然群组动态。",
          "microEn": "Micro-details: weighted silk drape in humid air, tiny rain droplets shattering off steel blade, organic swaying of wet bamboo leaves.",
          "extraZh": "原生音效建议：细雨打竹叶声、衣袂破风声、金属收剑清鸣，配以空灵古琴或竹笛留白点缀。",
          "extraEn": "Audio cues: rain pattering on bamboo, crisp fabric whoosh, clear metallic sheath ring, sparse guqin notes."
        },
        {
          "id": "nature_ocean",
          "label": "自然海景风光",
          "keywords": [
            "海边",
            "海浪",
            "灯塔",
            "雪山",
            "森林",
            "日落",
            "日出",
            "星空",
            "悬崖",
            "ocean",
            "mountain",
            "forest"
          ],
          "subjectZh": "宏大而细腻的自然景观动态：海浪层层翻涌拍打礁石激起雪白浪花，云层随风缓缓流转，天地光线在海面与山脊上折射出流动的鎏金光斑。",
          "subjectEn": "Majestic dynamic landscape: rolling ocean waves crashing into white spray against cliffs, drifting clouds, liquid golden light dancing across water and ridges.",
          "envZh": "极富纵深感的自然旷野，前景礁石或草木随风轻摇，中景主体地标巍然矗立，远景海天相接处泛起柔和霞光与空气透视。",
          "envEn": "Expansive natural vista with wind-brushed foreground textures, iconic midground landmark, and atmospheric horizon glowing with twilight mist.",
          "beatsZh": "分镜节奏：0-3秒 广角平稳滑移展现壮阔全景；3-7秒 镜头顺势推进或缓慢拉升，捕捉浪花炸裂或光线穿透云层的瞬间；7-10秒 沉静收尾。",
          "beatsEn": "Timeline: 0-3s sweeping wide glide establishing scale; 3-7s steady aerial push capturing cresting waves or sunbeams breaking through clouds; 7-10s serene hold.",
          "microZh": "微观质感：浪沫在空中短暂悬停的细碎水雾、岩壁湿润反光、远景薄雾带来的真实空气衰减与色彩过渡。",
          "microEn": "Micro-details: fine sea spray mist suspended in backlight, glistening wet cliff rock, authentic atmospheric perspective.",
          "extraZh": "原生音效建议：浑厚有节奏的海浪拍岸声、海风掠过耳畔的低鸣、远处几声海鸥长鸣与恢弘弦乐铺底。",
          "extraEn": "Audio cues: deep rhythmic ocean surf, coastal wind rush, distant seagulls, expansive orchestral swell."
        },
        {
          "id": "city_vlog",
          "label": "城市Vlog与街头漫步",
          "keywords": [
            "vlog",
            "街头",
            "漫步",
            "城市",
            "旅行",
            "东京",
            "街拍",
            "散步",
            "city",
            "street"
          ],
          "subjectZh": "主角穿着松弛感日常穿搭，在人流柔和虚化的城市街头自然前行，偶尔回头微笑、抬手整理头发或拿起相机记录路边光景，神态松弛有生活温度。",
          "subjectEn": "A casually dressed traveler walking naturally through a softly bustling city street, glancing back with an easy smile, adjusting hair, or raising a camera to capture passing light.",
          "envZh": "充满生活气息的街角咖啡馆、电车路口与行道树影交错，阳光穿过建筑缝隙洒在斑马线与橱窗玻璃上，营造轻盈通透的旅行纪录感。",
          "envEn": "Lively street-corner cafes, crosswalks, and dappled tree shadows between buildings, warm sunlight grazing shopfront glass with breezy travel-film charm.",
          "beatsZh": "分镜节奏：0-3秒 背影跟拍融入人流交代城市质感；3-6秒 侧面环绕至半身，捕捉回头微笑与风吹发丝；6-8秒 镜头轻移至街角招牌或天空留白收尾。",
          "beatsEn": "Timeline: 0-3s rear tracking into street flow; 3-6s smooth side orbit revealing a candid smile and wind-swept hair; 6-8s gentle tilt toward sunlit signage.",
          "microZh": "微观质感：衣服褶皱随步伐轻微晃动，路边反光玻璃映出流动人影，自然微晃呼吸感让画面宛如真实旅拍胶片。",
          "microEn": "Micro-details: organic cloth sway with each step, passing reflections in storefront windows, subtle breathing handheld cadence.",
          "extraZh": "原生音效建议：隐约的城市脚步声、电车/风声环境底噪，搭配轻快治愈的 Lo-fi 或原声吉他配乐。",
          "extraEn": "Audio cues: gentle street ambience, distant chime or breeze, warm lo-fi acoustic guitar bed."
        },
        {
          "id": "product_ad_video",
          "label": "产品广告微距大片",
          "keywords": [
            "耳机",
            "手机",
            "香水",
            "手表",
            "礼盒",
            "广告",
            "产品",
            "开箱",
            "product",
            "perfume",
            "watch"
          ],
          "subjectZh": "核心产品悬浮或稳置于极简几何台面，高光沿倒角金属与磨砂玻璃表面缓缓流转，展现精密工艺、质感倒角与克制的高级商业张力。",
          "subjectEn": "Hero product rising or poised on a minimalist plinth as sculpted specular highlights glide across chamfered metal and frosted glass.",
          "envZh": "纯净深色或柔雾棚拍空间，背景以低饱和渐变衬托主体轮廓，几道受控轮廓光精确勾勒产品边缘，杜绝杂乱干扰。",
          "envEn": "Clean moody studio set with subtle tonal gradient backdrop, controlled rim lights tracing the product silhouette with zero visual clutter.",
          "beatsZh": "分镜节奏：0-2秒 暗场轮廓光点亮局部细节悬念；2-5秒 流畅滑轨环绕并缓慢推近展示材质；5-8秒 产品落位定格，预留品牌 Logo 落版空间。",
          "beatsEn": "Timeline: 0-2s silhouette reveal in dramatic rim light; 2-5s silky slider orbit showcasing fine surface craft; 5-8s hero settle leaving clean space for logo.",
          "microZh": "微观质感：清晰呈现拉丝金属纹理、精密按键接缝与柔和环境反射，每一帧都保持广告级锐利与色准。",
          "microEn": "Micro-details: fine brushed metal grain, precision seams, soft studio reflections, commercial-grade sharpness.",
          "extraZh": "原生音效建议：低频质感过渡音（Sub-whoosh）、清脆磁吸/开启声效与极简电子节拍。",
          "extraEn": "Audio cues: crisp magnetic snap, refined sub-bass whoosh, minimalist electronic pulse."
        },
        {
          "id": "pet_daily",
          "label": "萌宠治愈日常",
          "keywords": [
            "小狗",
            "柴犬",
            "柯基",
            "金毛",
            "猫咪",
            "小猫",
            "宠物",
            "遛狗",
            "dog",
            "puppy",
            "kitten",
            "pet"
          ],
          "subjectZh": "圆滚滚的萌宠在温暖空间里好奇歪头、轻摇尾巴或伸懒腰打哈欠，毛发蓬松柔软、眼神清澈灵动，小动作充满治愈感与真实呼吸。",
          "subjectEn": "An adorable fluffy pet tilting its head curiously, wagging gently, or stretching lazily in warm light, expressive bright eyes and natural playful rhythm.",
          "envZh": "铺着针织地毯与散落玩具的温馨客厅角落，柔和自然光透过纱帘洒在地板上，暖调家居氛围令人一眼放松。",
          "envEn": "Cozy living room corner with knitted rug, scattered toys, and sheer curtains diffusing warm sunlight across wood floors.",
          "beatsZh": "分镜节奏：0-3秒 低机位平视萌宠呆萌神态；3-6秒 动作互动（扑玩具/伸懒腰/小跑靠近镜头）；6-8秒 软萌眨眼或依偎定格收尾。",
          "beatsEn": "Timeline: 0-3s eye-level close shot capturing curious expression; 3-6s playful trot or gentle stretch toward camera; 6-8s cozy blink and settle.",
          "microZh": "微观质感：每一根绒毛在逆光下泛出柔和金边，湿润小鼻头与肉垫纹理细腻真实，动态轻盈不浮空。",
          "microEn": "Micro-details: soft sunlit halo on individual fur tips, glossy nose highlight, authentic paw weight and gentle breathing.",
          "extraZh": "原生音效建议：轻微爪垫踏地声、软萌呼噜/轻吠声与温暖轻快的尤克里里/钢琴小品。",
          "extraEn": "Audio cues: soft paw taps, gentle purr or quiet happy puff, warm light piano or ukulele motif."
        }
      ]
    },
    "image": {
      "name": "图像创作",
      "icon": "🎨",
      "supportsLang": true,
      "placeholder": "例如：一只橘猫在午后阳光下伏击老鼠的瞬间",
      "tip": "图像词库内置了多套艺术流派、摄影焦段与场景材质预设。后台每 7 天会自动补充新题材与加料词条。",
      "examples": [
        "一只橘猫在午后阳光下伏击小老鼠的瞬间",
        "漂浮在云海之上的东方古风书店，暖黄灯笼亮起",
        "极简北欧风陶瓷咖啡杯的商业静物摄影",
        "穿着宇航服的柴犬站在火星表面遥望地球",
        "窗边自然光下阅读的年轻女性，胶片感日系人像写真",
        "温馨的森林树屋书店绘本插画，夜晚窗内透出琥珀色灯光",
        "极简侘寂风原木客厅，大面积落地窗与柔和午后投影"
      ],
      "options": [
        {
          "key": "target",
          "label": "适配生图模型",
          "values": [
            {
              "id": "general",
              "zh": "通用自然语言（Imagen / 即梦 / Flux）",
              "en": ""
            },
            {
              "id": "mj",
              "zh": "Midjourney（附 --v / --ar 参数）",
              "en": "--v 6.1 --stylize 250"
            },
            {
              "id": "sd",
              "zh": "Stable Diffusion（强调质感与负面词）",
              "en": "masterpiece, best quality, ultra-detailed"
            }
          ]
        },
        {
          "key": "style",
          "label": "艺术风格",
          "values": [
            {
              "id": "photo",
              "zh": "超写实大师摄影",
              "en": "award-winning photorealistic photography, Hasselblad medium format"
            },
            {
              "id": "anime",
              "zh": "精致日系动画插画",
              "en": "refined Japanese anime illustration, clean lineart, luminous cel-shading"
            },
            {
              "id": "3d",
              "zh": "柔和 3D 盲盒/毛绒渲染",
              "en": "tactile 3D Octane render, soft clay and plush micro-textures"
            },
            {
              "id": "watercolor",
              "zh": "童话水彩绘本",
              "en": "whimsical storybook watercolor and gouache on cold-press textured paper"
            },
            {
              "id": "chinese",
              "zh": "新中式国风工笔",
              "en": "modern Chinese gongbi ink-and-color illustration with subtle gold leaf"
            },
            {
              "id": "oil",
              "zh": "古典厚涂油画",
              "en": "expressive impasto oil painting, rich visible brushwork, museum lighting"
            }
          ]
        },
        {
          "key": "composition",
          "label": "构图与景别",
          "values": [
            {
              "id": "closeup",
              "zh": "电影特写 / 浅景深",
              "en": "intimate close-up, 85mm f/1.4 shallow depth of field, creamy bokeh"
            },
            {
              "id": "rule3",
              "zh": "三分法动态中景",
              "en": "dynamic medium shot using rule of thirds, crisp foreground framing"
            },
            {
              "id": "wide",
              "zh": "史诗广角全景",
              "en": "sweeping 24mm wide-angle shot showcasing dramatic environmental scale"
            },
            {
              "id": "topdown",
              "zh": "俯拍平铺商业构图",
              "en": "clean overhead flat-lay composition with intentional negative space"
            },
            {
              "id": "sym",
              "zh": "建筑美学居中对称",
              "en": "Wes Anderson style centered symmetrical framing, crisp architectural lines"
            }
          ]
        },
        {
          "key": "ratio",
          "label": "画幅比例",
          "values": [
            {
              "id": "16:9",
              "zh": "16:9 横屏壁纸/封面",
              "en": "--ar 16:9"
            },
            {
              "id": "3:4",
              "zh": "3:4 小红书/竖版海报",
              "en": "--ar 3:4"
            },
            {
              "id": "9:16",
              "zh": "9:16 手机全屏壁纸",
              "en": "--ar 9:16"
            },
            {
              "id": "1:1",
              "zh": "1:1 方形头像/主图",
              "en": "--ar 1:1"
            }
          ]
        }
      ],
      "boosters": [
        {
          "id": "tyndall",
          "zh": "丁达尔光束",
          "en": "volumetric Tyndall sunbeams"
        },
        {
          "id": "rim",
          "zh": "精致边缘轮廓光",
          "en": "crisp backlit rim light separating subject from background"
        },
        {
          "id": "film",
          "zh": "柔和胶片颗粒",
          "en": "subtle Kodak Portra 400 film grain and natural color latitude"
        },
        {
          "id": "macro",
          "zh": "极致微距纹理",
          "en": "hyper-detailed micro-textures, tactile surfaces"
        },
        {
          "id": "clean",
          "zh": "极简干净构图",
          "en": "uncluttered minimalist composition with breathing room"
        },
        {
          "id": "glass",
          "zh": "通透玻璃折射质感",
          "en": "crisp glass caustics and realistic optical reflections"
        },
        {
          "id": "film_grain",
          "zh": "真实胶片颗粒与暗角",
          "en": "subtle analog film grain, organic lens vignette"
        },
        {
          "id": "soft_pastel",
          "zh": "柔和低饱和莫兰迪色",
          "en": "harmonious muted pastel color palette"
        },
        {
          "id": "tactile_paper",
          "zh": "手绘纸纹/笔触肌理",
          "en": "tactile watercolor paper grain, expressive brushwork"
        },
        {
          "id": "text_safe",
          "zh": "避免乱码文字水印",
          "en": "clean image, no garbled text, no watermark"
        }
      ],
      "scenePacks": [
        {
          "id": "img_cat_mouse",
          "label": "橘猫伏击",
          "keywords": [
            "橘猫",
            "猫",
            "老鼠",
            "cat",
            "mouse"
          ],
          "requireAllGroups": [
            [
              "猫",
              "橘猫",
              "cat"
            ],
            [
              "鼠",
              "老鼠",
              "mouse"
            ]
          ],
          "subjectZh": "画面核心是一只毛色明亮、根根分明的橘猫正压低身体扑向机灵的小老鼠，琥珀色双瞳聚精会神、胡须微张、前爪微抬定格在最具戏剧张力的瞬间。",
          "subjectEn": "Hero subject: a luminous ginger tabby cat crouched mid-pounce toward a nimble little mouse, crisp individual fur strands, glowing amber eyes, tense whiskers frozen at peak tension.",
          "envZh": "背景是温润的老木屋地面与自然光柱，前景虚化的家具边缘带来偷拍般的临场纵深感。",
          "envEn": "Set against warm rustic wooden floorboards bathed in sunbeams, softly blurred foreground furniture framing the candid moment.",
          "beatsZh": "视觉焦点锁定在橘猫锐利眼神与前爪的动态张力线上，留白恰到好处。",
          "beatsEn": "Focal tension aligned along the cat gaze and outstretched paws with clean visual breathing room.",
          "microZh": "微观材质：每一根逆光橘白背毛清晰可辨，木地板纹理细腻自然，悬浮尘埃在光束中微微发光。",
          "microEn": "Micro-details: sunlit individual fur strands, tactile wood grain, delicate glowing dust motes.",
          "extraZh": "模糊、低分辨率、畸形肢体、多余爪子、面部崩坏、过曝死白、水印文字、廉价塑料感",
          "extraEn": "blurry, lowres, deformed anatomy, extra paws, distorted face, blown highlights, watermark, cheap plastic look"
        },
        {
          "id": "img_product",
          "label": "商业静物产品",
          "keywords": [
            "陶瓷",
            "咖啡杯",
            "耳机",
            "护肤品",
            "香水",
            "产品",
            "静物",
            "商业",
            "杯子",
            "瓶子"
          ],
          "subjectZh": "产品主体线条利落、比例精准，哑光釉面或磨砂金属肌理真实细腻，表面呈现柔和连贯的高光渐变，散发高级工业设计美感。",
          "subjectEn": "Hero product with crisp industrial silhouette, authentic matte ceramic or brushed metal micro-texture, smooth controlled specular roll-off.",
          "envZh": "陈列在温润石材或浅色亚麻台面上，搭配极简几何光影投射与一两件克制的氛围道具，背景干净高级。",
          "envEn": "Staged on travertine stone or warm linen plinth with sculptural soft shadows and minimalist negative space.",
          "beatsZh": "商业广告级居中或黄金分割构图，四周留出充足排版呼吸空间。",
          "beatsEn": "Commercial editorial framing with balanced negative space suitable for hero banner layout.",
          "microZh": "棚拍级柔光箱反射边界干净利落，无杂乱环境倒影，色彩还原精准。",
          "microEn": "Clean studio softbox reflections, zero distracting artifacts, color-accurate commercial finish.",
          "extraZh": "杂乱背景、廉价塑料反光、变形文字Logo、过曝死白、低清晰度、多余杂物",
          "extraEn": "cluttered background, cheap plastic sheen, garbled logo text, blown highlights, lowres, distracting props"
        },
        {
          "id": "img_fantasy_arch",
          "label": "奇幻东方建筑",
          "keywords": [
            "书店",
            "云海",
            "灯笼",
            "古风",
            "城堡",
            "悬浮",
            "建筑",
            "古镇",
            "神殿"
          ],
          "subjectZh": "宏伟而精致的奇幻建筑群错落悬浮或依山而建，雕花木窗、青瓦飞檐与暖黄灯笼交相辉映，细节丰富到经得起放大端详。",
          "subjectEn": "Intricate fantastical architecture with carved timber lattice, sweeping tiled eaves, and glowing warm lanterns cascading in rich layered detail.",
          "envZh": "四周翻涌着绵密云海与柔和霞光，远景群山若隐若现，冷暖对比勾勒出梦幻史诗般的空气透视。",
          "envEn": "Surrounded by billowing sea of clouds and warm twilight glow, distant misty peaks creating dreamy atmospheric depth.",
          "beatsZh": "低角度广角仰拍或史诗全景视角，利用前景云雾或小人物剪影衬托建筑的惊人尺度。",
          "beatsEn": "Epic wide-angle perspective using drifting clouds and tiny scale figures to amplify monumental grandeur.",
          "microZh": "灯笼暖光在木质屋檐与雾气中自然散射，青瓦纹理与飘动流苏纤毫毕现。",
          "microEn": "Warm lantern glow scattering through mist and eaves, fine roof tiles and subtle floating particles.",
          "extraZh": "现代电线杆、违和现代元素、建筑透视歪斜、糊成一团、水印、过饱和荧光色",
          "extraEn": "modern power lines, warped architectural perspective, muddy details, watermark, oversaturated neon"
        },
        {
          "id": "portrait_editorial",
          "label": "电影感人像写真",
          "keywords": [
            "人像",
            "写真",
            "女性",
            "女生",
            "男生",
            "少年",
            "少女",
            "肖像",
            "portrait",
            "woman",
            "man"
          ],
          "subjectZh": "人物表情自然克制、眼神里有情绪故事感，发丝随微风轻扬，服饰材质（棉麻/针织/风衣）层次分明，保留真实肌肤纹理而非过度磨皮。",
          "subjectEn": "Natural, evocative portrait expression with storytelling eyes, wind-touched hair strands, tactile fabric folds, and authentic skin texture without plastic smoothing.",
          "envZh": "窗边柔光、老街咖啡馆或傍晚海边等真实生活场景，背景温和虚化成奶油色散景，人物轮廓与环境自然融合。",
          "envEn": "Intimate real-world setting such as a sunlit window, quiet cafe, or dusk shoreline melting into creamy natural bokeh.",
          "beatsZh": "半身或近景三分法构图，视觉重心落在人物眼睛，适度留白增强杂志封面般的呼吸感。",
          "beatsEn": "Rule-of-thirds medium close-up focused sharply on the eyes with breathing negative space.",
          "microZh": "微观质感：清晰可见睫毛、瞳孔高光、皮肤细微绒毛与衣料织纹，色彩偏向温润胶片肤色。",
          "microEn": "Micro-details: crisp catchlights in eyes, fine eyelashes, delicate knit fibers, warm lifelike film skin tones.",
          "extraZh": "塑料假脸、过度磨皮、畸形手指、斜视、多余肢体、杂乱文字水印、过曝死白",
          "extraEn": "plastic skin, over-smoothed face, deformed hands, crossed eyes, extra limbs, garbled text, watermark"
        },
        {
          "id": "storybook_illus",
          "label": "治愈系插画与绘本",
          "keywords": [
            "插画",
            "绘本",
            "树屋",
            "童话",
            "手绘",
            "水彩",
            "二次元",
            "动漫",
            "illustration",
            "anime",
            "watercolor"
          ],
          "subjectZh": "画面充满温柔的童话叙事感，角色或建筑造型圆润富有手绘灵气，细节处隐藏着小猫、书本、暖灯等趣味小彩蛋。",
          "subjectEn": "Whimsical, heartwarming storybook composition with charming hand-drawn silhouettes and delightful hidden narrative details.",
          "envZh": "层叠的植物、柔和云朵与暖黄室内灯光形成冷暖对比，整体光线像晚安故事般让人安心。",
          "envEn": "Layered foliage, gentle skies, and glowing amber windows balancing cool twilight shadows with comforting warmth.",
          "beatsZh": "中远景叙事构图，用前景枝叶或灯串自然框住主体，引导视线层层深入画面内部。",
          "beatsEn": "Inviting narrative framing using foreground branches or warm fairy lights to lead the eye inward.",
          "microZh": "材质工艺：保留水彩晕染边缘、彩色铅笔笔触与细腻冷压纸张肌理，避免生硬数码渐变。",
          "microEn": "Medium craft: visible watercolor blooms, soft colored-pencil texture, authentic cold-press paper tooth.",
          "extraZh": "生硬3D感、脏污杂色、透视崩坏、多余线条、签名水印、低分辨率锯齿",
          "extraEn": "harsh CGI look, muddy colors, broken perspective, messy artifacts, signature, watermark, jagged edges"
        },
        {
          "id": "minimal_interior",
          "label": "极简室内与建筑空间",
          "keywords": [
            "室内",
            "客厅",
            "卧室",
            "书房",
            "建筑",
            "侘寂",
            "原木",
            "装修",
            "空间",
            "interior",
            "architecture",
            "room"
          ],
          "subjectZh": "空间布局克制通透，以微水泥、浅色原木、亚麻布艺与低矮家具营造静谧呼吸感，一件造型优雅的单椅或陶罐成为视觉锚点。",
          "subjectEn": "Calm, pared-back architectural space combining lime plaster, pale oak, raw linen, and low-profile furniture anchored by a sculptural ceramic vessel.",
          "envZh": "大面积落地窗引入斜射自然日光，百叶窗或绿植在墙面与地板投下清晰柔和的几何光影，时间氛围安静治愈。",
          "envEn": "Expansive window flooding the room with angled daylight, casting soft geometric leaf shadows across textured walls and timber floors.",
          "beatsZh": "水平线严格对齐的建筑平视或微广角构图，线条挺括利落，突出空间比例与纵深。",
          "beatsEn": "Crisp level architectural perspective with clean verticals emphasizing proportion and quiet depth.",
          "microZh": "微观质感：精准还原木纹结疤、哑光墙面颗粒、亚麻褶皱与陶瓷釉面的温润反光。",
          "microEn": "Micro-details: natural oak knots, matte mineral plaster texture, soft linen weave, subtle satin ceramic glaze.",
          "extraZh": "畸变广角、歪斜墙体、杂乱电线、廉价塑料家具、过度饱和色彩、水印文字",
          "extraEn": "distorted wide-angle, tilted walls, messy cables, cheap plastic furniture, oversaturated colors, watermark"
        },
        {
          "id": "guochao_poster",
          "label": "国潮/电商海报视觉",
          "keywords": [
            "海报",
            "封面",
            "国潮",
            "国风",
            "主视觉",
            "包装",
            "电商",
            "KV",
            "poster",
            "banner",
            "cover"
          ],
          "subjectZh": "主视觉焦点高度集中，主体与装饰元素层级清晰，配色考究且具有强烈识别度，顶部或侧边预留干净排版留白区。",
          "subjectEn": "High-impact key visual with unmistakable focal hierarchy, refined accent motifs, and deliberate clean negative space reserved for typography.",
          "envZh": "运用祥云、波纹、渐变光晕或极简展台营造高级主题氛围，既抓眼球又不喧宾夺主。",
          "envEn": "Elevated thematic backdrop featuring stylized waves, subtle glow gradients, or sculpted plinths that frame without overpowering.",
          "beatsZh": "强视觉对比与清晰三分/中心构图，保证缩略图小尺寸浏览时依然一眼看清核心主体。",
          "beatsEn": "Bold tonal contrast and clear central or asymmetric layout readable even at thumbnail scale.",
          "microZh": "材质工艺：细腻烫金光泽、宣纸暗纹或精致哑光漆面质感，层次饱满利落。",
          "microEn": "Craft finishes: delicate foil shimmer, subtle paper embossing, crisp satin lacquer layers.",
          "extraZh": "乱码文字、拼写错误、主体拥挤、脏灰配色、低质贴图、模糊边缘",
          "extraEn": "garbled text, typos, cluttered focal area, muddy palette, low-res textures, blurry edges"
        }
      ]
    },
    "marketing": {
      "name": "营销推广方案",
      "icon": "📣",
      "supportsLang": false,
      "placeholder": "例如：一款主打零糖低卡的桂花乌龙气泡茶，想在夏季做新品推广",
      "tip": "内置了食品饮料、数码家电、线下门店、效率工具等行业营销词库。后台每 7 天自动扩充更多细分行业营销模板与转化钩子。",
      "examples": [
        "一款主打零糖低卡的桂花乌龙气泡茶，想在夏季做新品推广",
        "面向独居年轻人的静音桌面迷你咖啡机，定价 299 元",
        "社区精品烘焙店周末推出手工可颂买一送一活动",
        "一款帮助大学生整理期末复习笔记的轻量效率工具",
        "面向熬夜上班族的温和修护精华液，小红书种草图文",
        "春季通勤显瘦风衣新品上市，抖音短视频脚本与卖点拆解",
        "面向 3-8 岁家庭的趣味思维启蒙课，公众号转化推文"
      ],
      "options": [
        {
          "key": "platform",
          "label": "投放渠道",
          "values": [
            {
              "id": "xhs",
              "zh": "小红书种草图文"
            },
            {
              "id": "douyin",
              "zh": "抖音 / 视频号短视频脚本"
            },
            {
              "id": "wechat",
              "zh": "微信公众号深度推文"
            },
            {
              "id": "landing",
              "zh": "高转化产品详情/落地页"
            },
            {
              "id": "moments",
              "zh": "朋友圈 / 社群私域转化文案"
            }
          ]
        },
        {
          "key": "audience",
          "label": "目标受众",
          "values": [
            {
              "id": "young_pro",
              "zh": "22-35岁一二线职场青年"
            },
            {
              "id": "genz",
              "zh": "18-24岁大学生与Z世代"
            },
            {
              "id": "family",
              "zh": "注重品质的精致家庭/宝妈"
            },
            {
              "id": "lifestyle",
              "zh": "追求效率与审美的城市新中产"
            }
          ]
        },
        {
          "key": "goal",
          "label": "核心目标",
          "values": [
            {
              "id": "viral",
              "zh": "引爆种草与收藏转发"
            },
            {
              "id": "convert",
              "zh": "促进点击下单与限时转化"
            },
            {
              "id": "brand",
              "zh": "建立差异化品牌记忆点"
            },
            {
              "id": "lead",
              "zh": "引导私域加微/到店核销"
            }
          ]
        },
        {
          "key": "tone",
          "label": "表达调性",
          "values": [
            {
              "id": "authentic",
              "zh": "真实朋友安利口吻，拒绝硬广感"
            },
            {
              "id": "hook",
              "zh": "强冲突痛点开篇 + 爽感反转"
            },
            {
              "id": "premium",
              "zh": "克制高级、有生活仪式感"
            },
            {
              "id": "data",
              "zh": "硬核对比测评 + 逻辑说服"
            }
          ]
        }
      ],
      "boosters": [
        {
          "id": "ab_titles",
          "zh": "生成 5 个 A/B 测试标题"
        },
        {
          "id": "comments",
          "zh": "附评论区置顶互动话术"
        },
        {
          "id": "visual",
          "zh": "附封面图与配图拍摄建议"
        },
        {
          "id": "compare",
          "zh": "加入竞品/旧方案痛点对比"
        },
        {
          "id": "compliance",
          "zh": "自动规避广告法违禁词"
        },
        {
          "id": "calendar",
          "zh": "附 7 天内容发布排期表"
        },
        {
          "id": "compare_table",
          "zh": "含新旧/竞品对比表",
          "en": "comparison table"
        },
        {
          "id": "objection_faq",
          "zh": "附顾客疑虑解答 FAQ",
          "en": "objection handling FAQ"
        },
        {
          "id": "ugc_script",
          "zh": "口语化素人口播脚本",
          "en": "UGC speaking script"
        },
        {
          "id": "compliance_tip",
          "zh": "标出违禁词/合规避坑",
          "en": "compliance check"
        }
      ],
      "scenePacks": [
        {
          "id": "mkt_food",
          "label": "食品饮品新品",
          "keywords": [
            "茶",
            "气泡",
            "饮料",
            "咖啡",
            "零食",
            "烘焙",
            "可颂",
            "蛋糕",
            "饮品",
            "美食"
          ],
          "subjectZh": "重点放大“第一口惊艳感、配料表干净零负担、下午茶/解腻/冰镇饮用瞬间”的感官画面，避免干瘪罗列营养成分表。",
          "envZh": "直击受众“想喝好喝的又怕长胖/怕科技狠活/喝腻了白开水”的真实日常痛点。",
          "beatsZh": "先用“嘴馋又怕胖”的场景共鸣抓人，再用具体口感描写（如冰镇开盖气声、花香回甘）建立渴望，最后用“尝鲜价/囤货组合”促成下单。",
          "microZh": "信任背书角度：配料表前三位透明展示、真实冰镇加冰特写、对比传统高糖饮品的热量差。",
          "extraZh": "“请把口感描写再具象化一点，并补充 3 条适合放评论区引导网友晒搭配的互动话术。”"
        },
        {
          "id": "mkt_gadget",
          "label": "小家电/数码好物",
          "keywords": [
            "咖啡机",
            "家电",
            "耳机",
            "数码",
            "静音",
            "迷你",
            "桌面",
            "智能",
            "喂食器",
            "硬件"
          ],
          "subjectZh": "突出“解决独居/小空间痛点、开箱即用的幸福感、把复杂操作变成一键搞定”的实用反差，用具体数字（尺寸、分贝、单杯成本）替代空泛夸赞。",
          "envZh": "切中“租房空间小、怕吵到室友/邻居、买完吃灰怕麻烦、外卖太贵”的决策顾虑。",
          "beatsZh": "结构采用“痛点吐槽 → 实测前后对比（时间/成本/噪音） → 真实居家场景展示 → 算一笔回本账 → 限时赠品 CTA”。",
          "microZh": "高转化技巧：替用户算一笔“每天一杯外卖 vs 自己做半个月回本”的经济账，极大降低价格阻力。",
          "extraZh": "“请补充一段 30 秒短视频口播分镜，前 3 秒用‘外卖咖啡太贵’的强痛点开场。”"
        },
        {
          "id": "mkt_store",
          "label": "线下门店/本地活动",
          "keywords": [
            "门店",
            "烘焙店",
            "咖啡店",
            "餐厅",
            "买一送一",
            "周末",
            "探店",
            "到店",
            "核销"
          ],
          "subjectZh": "放大“限时限量稀缺感、刚出炉的烟火气、随手一拍就出片的门店氛围、拉上朋友一起去的社交理由”。",
          "envZh": "针对周边 3 公里居民与周末探店人群“周末不知道去哪逛、怕排队踩雷”的心理。",
          "beatsZh": "开篇点明具体地点与限时福利，中段展示招牌爆品特写与真实出炉细节，结尾明确核销方式、营业时间与防跑空提醒。",
          "microZh": "本地流量密码：标题自然带入商圈/地铁站地标，结尾设计“评论区@搭子一起去”的裂变钩子。",
          "extraZh": "“请帮我加上适合贴在门店门口易拉宝和朋友圈九宫格的短文案版本。”"
        },
        {
          "id": "mkt_tool",
          "label": "效率软件/知识产品",
          "keywords": [
            "工具",
            "App",
            "软件",
            "笔记",
            "复习",
            "效率",
            "课程",
            "插件",
            "网站",
            "AI"
          ],
          "subjectZh": "核心展示“使用前混乱耗时 vs 使用后清爽高效”的强烈前后对比，强调 3 分钟零门槛上手体验。",
          "envZh": "切中目标用户“资料散落各处、临考/截止日期焦虑、市面工具太复杂学不会”的真实痛点。",
          "beatsZh": "按“焦虑场景代入 → 3 步实操演示 → 真实成果截图/案例 → 免费领取/试用入口”推进。",
          "microZh": "降低行动门槛：提供“免费模板/首周免费体验”，把“付费购买”拆解为“先领一份免费资料包”。",
          "extraZh": "“请把核心功能改写成 3 个真实使用场景小故事，不要像产品说明书。”"
        },
        {
          "id": "skincare_beauty",
          "label": "美妆护肤种草",
          "keywords": [
            "精华",
            "面霜",
            "护肤",
            "美妆",
            "口红",
            "防晒",
            "面膜",
            "洗面奶",
            "敏感肌",
            "skincare",
            "beauty"
          ],
          "subjectZh": "把成分名翻译成肤感与结果（如“抹开化水不搓泥”“熬夜后脸不暗沉”），搭配真实早晚使用步骤与肤质适配说明（油皮/干皮/敏感肌）。",
          "subjectEn": "",
          "envZh": "切中真实皮肤焦虑（换季泛红、熬夜垮脸、卡粉斑驳），避免夸大“一晚换脸/根治”等违规承诺。",
          "envEn": "",
          "beatsZh": "肤质自报 + 痛点场景开篇 → 上脸肤感微距描写 → 核心成分通俗拆解 → 实测周期变化感受 → 适用/慎用人群贴心提醒（反而更拉信任）。",
          "beatsEn": "",
          "microZh": "补充“谁适合买、谁不建议买”的反套路清单，配 3 条高互动评论区答疑话术（如叠涂顺序、孕期能否用、和某平替区别）。",
          "microEn": "",
          "extraZh": "“请帮我排查一遍文案里容易踩广告法或平台限流的词，并把成分说明改得更像闺蜜聊天。”",
          "extraEn": ""
        },
        {
          "id": "fashion_ootd",
          "label": "服饰穿搭与生活好物",
          "keywords": [
            "风衣",
            "穿搭",
            "外套",
            "裙子",
            "鞋子",
            "包包",
            "显瘦",
            "通勤",
            "家居",
            "fashion",
            "ootd"
          ],
          "subjectZh": "突出版型修饰点（肩线、腰线、垂坠感）与“一衣多穿”场景价值（通勤/约会/周末出游），给出具体身高体重参考搭配。",
          "subjectEn": "",
          "envZh": "从“早上出门不知道穿什么”“梨形身材/小个子难挑版型”的真实烦恼切入。",
          "envEn": "",
          "beatsZh": "身材痛点钩子 → 3 个上身显瘦细节特写 → 3 套不同场合搭配公式 → 面料洗护/舒适度说明 → 尺码选购建议 CTA。",
          "beatsEn": "",
          "microZh": "补充 1 组对比描述（普通款 vs 改良版型上身差异），并附封面大字排版建议与 3 秒开场吸睛动作。",
          "microEn": "",
          "extraZh": "“请再帮我写 2 套适合小个子（158cm）和微胖女生的不同开篇标题。”",
          "extraEn": ""
        },
        {
          "id": "edu_course",
          "label": "亲子教育/成长课程",
          "keywords": [
            "课程",
            "启蒙",
            "亲子",
            "孩子",
            "家长",
            "英语",
            "数学",
            "思维",
            "学习",
            "培训",
            "education",
            "course"
          ],
          "subjectZh": "避免制造焦虑，重点呈现“孩子学完能发生什么看得见的小变化”以及家长每天只需陪伴几分钟的省心节奏。",
          "subjectEn": "",
          "envZh": "家长核心顾虑在于：怕买了吃灰、怕孩子坐不住、怕老师照本宣科；内容要先接住这些担心。",
          "envEn": "",
          "beatsZh": "日常教育小困境共鸣 → 课程趣味机制与单节体验拆解 → 真实学员前后小进步案例 → 清晰试听/低门槛体验路径。",
          "beatsEn": "",
          "microZh": "补充“家长最常问的 4 个问题 FAQ”和“为什么不建议盲目报课”的真诚判断标准，提升品牌信任感。",
          "microEn": "",
          "extraZh": "“把语气再柔和一点，去掉贩卖焦虑的句子，突出孩子主动想学的成就感。”",
          "extraEn": ""
        }
      ]
    },
    "story": {
      "name": "故事创作",
      "icon": "📖",
      "supportsLang": false,
      "placeholder": "例如：一只总爱偷听人类秘密的老橘猫，某天发现公寓里藏着一封三十年前的信",
      "tip": "内置了动物观察、时间科幻、雨夜悬疑、温情治愈等故事模板。后台每 7 天自动补充全新故事题材、人物弧光与伏笔设定。",
      "examples": [
        "一只总爱偷听人类秘密的老橘猫，某天发现公寓里藏着一封三十年前的信",
        "在时间可以像货币一样交易的未来城市，一名修表匠决定为陌生人偷回一天",
        "两个素不相识的旅人在暴雨夜的末班高铁上，意外拿错了彼此的行李箱",
        "一家只在凌晨三点营业的面馆，每位客人都可以用一段遗忘的记忆换一碗面",
        "深夜便利店里，总在凌晨两点买两份关东煮的沉默男人",
        "一块能看见对方“未说出口的歉意”的旧怀表",
        "被派往废弃空间站维修信标的独行工程师，收到了一条来自十年前的留言"
      ],
      "options": [
        {
          "key": "genre",
          "label": "故事题材",
          "values": [
            {
              "id": "healing",
              "zh": "温暖治愈 / 都市微奇幻"
            },
            {
              "id": "mystery",
              "zh": "悬疑推理 / 意外反转"
            },
            {
              "id": "scifi",
              "zh": "轻科幻 / 未来寓言"
            },
            {
              "id": "adventure",
              "zh": "奇幻冒险 / 成长物语"
            },
            {
              "id": "comedy",
              "zh": "轻松幽默 / 脑洞喜剧"
            }
          ]
        },
        {
          "key": "pov",
          "label": "叙事视角",
          "values": [
            {
              "id": "third_limited",
              "zh": "第三人称限知视角（电影镜头感）"
            },
            {
              "id": "first",
              "zh": "第一人称沉浸式独白"
            },
            {
              "id": "dual",
              "zh": "双线/双视角交替推进"
            },
            {
              "id": "animal",
              "zh": "动物/非人类独特观察视角"
            }
          ]
        },
        {
          "key": "mood",
          "label": "情感基调",
          "values": [
            {
              "id": "warm",
              "zh": "温柔克制、余韵悠长"
            },
            {
              "id": "tense",
              "zh": "紧凑悬念、层层剥茧"
            },
            {
              "id": "witty",
              "zh": "机智俏皮、节奏明快"
            },
            {
              "id": "poetic",
              "zh": "细腻诗意、画面感极强"
            }
          ]
        },
        {
          "key": "length",
          "label": "篇幅与形式",
          "values": [
            {
              "id": "short",
              "zh": "1500字左右完整短篇小说"
            },
            {
              "id": "micro",
              "zh": "600-800字高能微小说"
            },
            {
              "id": "outline",
              "zh": "三幕式大纲 + 关键场景分场表"
            },
            {
              "id": "script",
              "zh": "短视频/绘本分镜脚本"
            }
          ]
        }
      ],
      "boosters": [
        {
          "id": "twist",
          "zh": "结尾反转且前面有伏笔"
        },
        {
          "id": "sensory",
          "zh": "强化气味/声音/光线细节"
        },
        {
          "id": "subtext",
          "zh": "人物对话富有潜台词"
        },
        {
          "id": "prop",
          "zh": "设计一个贯穿全文的核心道具"
        },
        {
          "id": "open_end",
          "zh": "克制留白、不强行说教"
        },
        {
          "id": "pacing",
          "zh": "短句快节奏适合手机阅读"
        },
        {
          "id": "dialogue_snap",
          "zh": "强化带潜台词的短对话",
          "en": "subtext-rich crisp dialogue"
        },
        {
          "id": "motif_repeat",
          "zh": "首尾意象呼应留白",
          "en": "echoing motif ending"
        },
        {
          "id": "pace_tight",
          "zh": "开篇三句内立住悬念",
          "en": "three-sentence hook"
        },
        {
          "id": "scene_outline",
          "zh": "先出分场大纲再写正文",
          "en": "scene outline first"
        }
      ],
      "scenePacks": [
        {
          "id": "story_cat_secret",
          "label": "动物观察与旧信",
          "keywords": [
            "猫",
            "橘猫",
            "动物",
            "秘密",
            "信",
            "公寓",
            "偷听"
          ],
          "subjectZh": "善用动物敏锐的嗅觉、听觉和贴近地面的独特视角观察人类世界，制造既傲娇可爱又带着淡淡人间洞察力的反差幽默。",
          "envZh": "老旧但充满生活气息的城市公寓楼道：晒着阳光的窗台、飘着饭菜香的走廊、每扇门后藏着的小小秘密。",
          "beatsZh": "由一个不起眼的旧物件（泛黄信封/钥匙/照片）触发，主角串联起两代人未曾说出口的遗憾与温柔和解。",
          "microZh": "不要让动物直接开口说大道理，而是通过它的耳朵摆动、踩奶、叼来物件等真实习性推动人类发现真相。",
          "extraZh": "“请先列出公寓里 3 位房客各自隐藏的小秘密和信件线索，再展开正文。”"
        },
        {
          "id": "story_time_scifi",
          "label": "时间交易/轻科幻",
          "keywords": [
            "时间",
            "未来",
            "货币",
            "修表",
            "机器人",
            "AI",
            "记忆",
            "科幻"
          ],
          "subjectZh": "用一个贴近日常的微小规则（如时间余额、记忆抵押、旧表滴答声）自然带出科幻设定，人物的情感温度远大于冰冷技术名词。",
          "envZh": "新旧交错的近未来街区：霓虹高楼阴影下藏着一间满是齿轮与发条声的狭小旧铺。",
          "beatsZh": "规则设定 → 打破规则的代价 → 看似理性的交易背后藏着意想不到的情感真相 → 留下温柔而震撼的哲学余韵。",
          "microZh": "核心道具（如一枚走慢三分钟的旧怀表）必须在开头、危机时刻、结尾三次呼应且含义层层递进。",
          "extraZh": "“请把科幻设定自然融进前 300 字的动作和对话里，不要单独写设定说明段。”"
        },
        {
          "id": "story_rain_mystery",
          "label": "雨夜悬疑/偶遇",
          "keywords": [
            "暴雨",
            "雨夜",
            "高铁",
            "列车",
            "行李箱",
            "凌晨",
            "面馆",
            "陌生人",
            "失踪"
          ],
          "subjectZh": "利用封闭或半封闭的夜间空间制造天然张力，两位性格反差明显的角色因为一个意外错位被迫产生交集。",
          "envZh": "雨点敲打车窗或玻璃门的深夜空间，冷白灯光与潮湿水汽交织，时间流逝感清晰可触。",
          "beatsZh": "意外错位开局 → 发现异常线索 → 彼此试探与误解升级 → 真相揭晓后的意外反转与微妙信任。",
          "microZh": "对话要克制且充满潜台词，角色嘴上解释的理由与手部微动作（攥紧拉链、频繁看表）形成微妙矛盾。",
          "extraZh": "“请在前半段埋下 2 个看似随口一提、结尾回看却恍然大悟的细节伏笔。”"
        },
        {
          "id": "urban_healing",
          "label": "都市治愈日常",
          "keywords": [
            "便利店",
            "咖啡馆",
            "地铁",
            "合租",
            "邻居",
            "加班",
            "城市",
            "温暖",
            "治愈",
            "healing",
            "urban"
          ],
          "subjectZh": "主角是表面克制、习惯把情绪藏在日常习惯里的都市普通人；另一位关键角色用不经意的小善意撕开一角温柔裂缝。",
          "subjectEn": "",
          "envZh": "凌晨便利店的暖黄灯箱、关东煮白雾、自动门清脆叮咚声，以熟悉的生活噪音包裹孤独又温暖的城市夜色。",
          "envEn": "",
          "beatsZh": "起（固定的深夜小习惯） → 承（某天习惯被一件细小意外打破） → 转（短暂对话里揭开未说出口的心事） → 合（生活照旧，但彼此心里多了一点光）。",
          "beatsEn": "",
          "microZh": "用一杯饮品或一份热食的温度变化映射人物心境转变；克制煽情，靠动作细节（多放的一根吸管、没说完的话）打动读者。",
          "microEn": "",
          "extraZh": "“请删掉结尾直接点题升华的句子，只保留人物走出便利店时回头看灯箱的画面。”",
          "extraEn": ""
        },
        {
          "id": "wuxia_intrigue",
          "label": "古代权谋与江湖侠情",
          "keywords": [
            "江湖",
            "侠客",
            "客栈",
            "皇宫",
            "权谋",
            "刀客",
            "门派",
            "书信",
            "古风",
            "武侠",
            "wuxia"
          ],
          "subjectZh": "人物各怀立场地处灰区，说话留三分余地；侠义不是口号，而是明知代价仍做出的那一次转身。",
          "subjectEn": "",
          "envZh": "大雪封山的边关客栈、摇曳油灯与木桌刀痕，把紧张感压在倒茶、落子与窗外风雪声里。",
          "envEn": "",
          "beatsZh": "起（风雪夜陌生来客投宿） → 承（几句寒暄里暗藏身份试探） → 转（一封密信或旧物掀翻原有立场） → 合（刀出鞘或挥袖别离，留下江湖余味）。",
          "beatsEn": "",
          "microZh": "善用兵器、印信、旧伤等细节暗示人物过往，减少大段旁白解释；动作描写讲究一招一式的重量与呼吸停顿。",
          "microEn": "",
          "extraZh": "“把对话改得更古雅克制一些，删掉现代口语词，增加一处刀锋与油灯光的呼应。”",
          "extraEn": ""
        },
        {
          "id": "hard_scifi",
          "label": "硬核科幻与星际探索",
          "keywords": [
            "太空",
            "空间站",
            "飞船",
            "火星",
            "星际",
            "机器人",
            "AI",
            "外星",
            "信号",
            "留言",
            "scifi",
            "space"
          ],
          "subjectZh": "主角是理性严谨的技术人员，但在漫长孤寂与异常数据面前，科学直觉与人类情感产生强烈拉扯。",
          "subjectEn": "",
          "envZh": "金属舱壁的轻微震动、红色低电警示灯、舱外无声旋转的星海与漫长通信延迟，强化真实压迫感。",
          "envEn": "",
          "beatsZh": "起（例行检修发现违背物理常识的异常信号） → 承（排查排除故障后确认线索真实） → 转（揭开信号来源背后的两难选择） → 合（主角按下发送键，与浩瀚宇宙达成微弱回响）。",
          "beatsEn": "",
          "microZh": "融入具体可信的技术小细节（信号延迟秒数、氧气余量、日志时间戳），让情绪高潮建立在真实逻辑之上。",
          "microEn": "",
          "extraZh": "“检查一下时间线和通信延迟逻辑是否自洽，再补一段舱内失重环境的小细节。”",
          "extraEn": ""
        },
        {
          "id": "folk_mystery",
          "label": "微恐怖/民俗怪谈",
          "keywords": [
            "怪谈",
            "民俗",
            "老宅",
            "村子",
            "怀表",
            "镜子",
            "纸人",
            "规则",
            "诡异",
            "异事",
            "mystery",
            "horror"
          ],
          "subjectZh": "主角因为好奇、职责或执念踏入熟悉却微微错位的环境；真正的寒意来自“一切都按规则运转，唯有某处不对劲”。",
          "subjectEn": "",
          "envZh": "潮湿褪色的老式走廊、停在凌晨三点的挂钟、若有似无的香烛或水滴声，以克制的感官错位营造不安。",
          "envEn": "",
          "beatsZh": "起（一条看似寻常的禁忌或旧规矩） → 承（主角不经意察觉细小违和感并试图求证） → 转（旧规矩背后的真实原因显露，并非纯粹鬼怪） → 合（余悸未消的细思极恐收尾）。",
          "beatsEn": "",
          "microZh": "少用直接血腥描写，多用声音、镜面倒影与记忆偏差层层递进，并在结尾回收开篇提到的那条“规矩”。",
          "microEn": "",
          "extraZh": "“把恐怖氛围再收一点，不要直接写出怪物模样，改成依靠声音和光影让人后背发凉。”",
          "extraEn": ""
        }
      ]
    }
  }
};
