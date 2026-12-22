// 内置四大领域结构化词库（支持通过 API 扩充并合并自定义词条）
window.PROMPT_LEXICON = {
  levels: {
    basic: { label: '⚡ 基础版', short: '基础扩充', desc: '精简扩充 · 核心要点快速出片' },
    standard: { label: '✨ 完整版', short: '标准完整', desc: '结构均衡 · 日常创作推荐档' },
    detailed: { label: '🔥 深度详细版', short: '极致详细', desc: '细节拉满 · 导演/专家级精修' }
  },

  domains: {
    video: {
      name: '视频生成',
      icon: '🎬',
      supportsLang: true,
      placeholder: '例如：一只橘猫在捕老鼠',
      tip: '提示词由「内置场景词库 + 参数组合 + 自定义词条」实时拼装。如果遇到词库里没有的新题材，点右上角「🧠 API 扩充词库」即可一键永久补齐！',
      examples: [
        '一只橘猫在捕老鼠',
        '雨夜赛博街头的咖啡馆外，机器人撑伞走过',
        '一杯手冲咖啡在晨光中缓缓注入玻璃壶的特写',
        '一位白衣侠客在竹林细雨中收剑回眸',
        '海边悬崖灯塔在金色日落中迎来巨浪拍岸'
      ],
      options: [
        {
          key: 'target',
          label: '适配视频模型',
          values: [
            { id: 'general', zh: '通用电影感（Veo / Sora）', en: 'cinematic AI video prompt' },
            { id: 'kling', zh: '可灵 / 即梦（强调物理连贯）', en: 'realistic physics continuity, crisp motion trajectories' },
            { id: 'runway', zh: 'Runway（强调运镜与景深）', en: 'controlled camera choreography, expressive depth of field' }
          ]
        },
        {
          key: 'style',
          label: '画面风格',
          values: [
            { id: 'cinematic', zh: '电影级写实实拍', en: 'cinematic photorealistic live-action, 35mm cinema film' },
            { id: 'pixar', zh: '皮克斯 3D 动画', en: 'Pixar-style 3D animation, tactile fur shaders, expressive characters' },
            { id: 'ghibli', zh: '日系手绘动画', en: 'hand-drawn anime aesthetic, Studio Ghibli painterly textures' },
            { id: 'doc', zh: 'BBC 自然纪录片微距', en: 'BBC wildlife documentary footage, crisp telephoto clarity' },
            { id: 'retro', zh: '复古 16mm 胶片', en: 'nostalgic 1990s 16mm film aesthetic, soft halation, organic grain' },
            { id: 'miniature', zh: '微缩移轴模型感', en: 'tilt-shift miniature diorama aesthetic, tactile handcrafted textures' }
          ]
        },
        {
          key: 'camera',
          label: '镜头运镜',
          values: [
            { id: 'low_track', zh: '贴地低角度跟随推进', en: 'low-angle dynamic tracking shot gliding close to the ground' },
            { id: 'slow_mo', zh: '120fps 高速慢动作特写', en: 'high-speed 120fps slow-motion close-up freezing kinetic details' },
            { id: 'orbit', zh: '平滑环绕推拉', en: 'smooth gimbal orbit shot pushing gently into the focal action' },
            { id: 'handheld', zh: '纪实微晃手持跟拍', en: 'subtle handheld documentary camera with natural focus pull' },
            { id: 'one_take', zh: '一镜到底穿梭跟随', en: 'seamless continuous one-take camera following the entire beat' },
            { id: 'drone', zh: '航拍俯冲拉远', en: 'sweeping aerial drone swoop pulling back to reveal grand scale' }
          ]
        },
        {
          key: 'lighting',
          label: '场景光影',
          values: [
            { id: 'golden', zh: '午后暖阳与尘埃光柱', en: 'warm golden afternoon sunlight streaming diagonally with floating dust motes' },
            { id: 'moody', zh: '微暗室内戏剧侧光', en: 'moody dim interior with dramatic rim light and deep cozy shadows' },
            { id: 'morning', zh: '清晨柔光与逆光轮廓', en: 'soft morning backlight glowing along edges and fine textures' },
            { id: 'rainy', zh: '雨夜冷暖霓虹反射', en: 'rainy night reflections with cinematic teal-and-amber contrast' },
            { id: 'overcast', zh: '阴天柔散电影冷调', en: 'soft diffused overcast daylight, understated cool Nordic color palette' }
          ]
        }
      ],
      boosters: [
        { id: 'dust', zh: '空气尘埃/粒子光束', en: 'visible floating dust particles in volumetric light' },
        { id: 'physics', zh: '强化真实物理惯性', en: 'authentic momentum, fur/cloth follow-through, zero floaty motion' },
        { id: 'bokeh', zh: '电影浅景深虚化', en: 'creamy shallow depth of field with soft foreground bokeh' },
        { id: 'stable', zh: '防闪烁防畸变锁定', en: 'stable temporal coherence, consistent anatomy, no morphing flicker' },
        { id: 'audio', zh: '附原生环境音效提示', en: 'synced natural ambient foley and subtle atmospheric score' },
        { id: 'anamorphic', zh: '变形宽银幕眩光', en: 'anamorphic cinema lens flare, subtle horizontal streak' }
      ],
      scenePacks: [
        {
          id: 'cat_mouse',
          label: '橘猫捕鼠',
          keywords: ['橘猫', '猫', '老鼠', '耗子', 'cat', 'mouse'],
          requireAllGroups: [['猫', '橘猫', 'cat'], ['鼠', '老鼠', '耗子', 'mouse']],
          subjectZh: '主角是一只毛发蓬松、橘白相间的橘猫，琥珀色双瞳紧锁前方，胡须微颤、双耳向前压低、后腿肌肉紧绷蓄力；几步外是一只机警的灰褐色小老鼠，贴着墙角探头张望后突然加速窜出。橘猫瞬间爆发飞身扑跃，前爪凌空探出，尾巴在空中顺势摆动保持平衡。',
          subjectEn: 'A fluffy ginger-and-white tabby cat with bright amber eyes locked onto its prey, whiskers twitching, ears flattened forward, hind legs coiling with taut energy; ahead, a nimble grey-brown mouse peeks from the baseboard and bolts across the floor. The cat erupts into a fluid pounce, front paws outstretched and tail whipping mid-air for balance.',
          envZh: '场景设在充满烟火气的老式木屋厨房角落，温润略带划痕的木地板清晰可见，背景散落着木箱、陶罐与橱柜底部阴影，前景有微虚化的木椅腿拉出空间纵深。',
          envEn: 'Set in a cozy rustic wooden kitchen corner with gently worn floorboards, wooden crates, ceramic jars, and shadowed cabinet kickboards, framed past a softly blurred wooden chair leg in the foreground.',
          beatsZh: '分镜节奏（约 8 秒）：0-2秒 贴地特写聚焦橘猫压低身姿的专注眼神与后腿轻颤；2-5秒 老鼠突然窜出，镜头紧跟橘猫低空飞扑，爪尖擦过木地板扬起细微尘粒；5-8秒 橘猫敏捷急停滑步，低头好奇探查前爪下的动静。',
          beatsEn: 'Timeline (~8s): 0-2s ground-level focus on the ginger cat crouching low with intense gaze; 2-5s the mouse darts out and the camera tracks the explosive mid-air leap kicking up tiny dust specks; 5-8s agile landing skid as the cat peers down under its paws.',
          microZh: '微观质感与物理细节：橘猫每一缕背毛在逆光下泛出温暖金边，瞳孔随距离拉近微微收缩，肉垫与木纹接触瞬间产生真实的轻微打滑与重心前倾；小老鼠长尾甩出自然弧线，带起地板缝隙里细小的光线尘埃。',
          microEn: 'Micro-details & physics: backlit golden rim on individual tabby fur strands, dilating amber pupils, realistic paw-pad skid and weight shift on wood grain, mouse tail curving naturally while stirring sunlit floor dust.',
          extraZh: '原生音效建议：爪垫轻擦木地板的沙沙声、老鼠细碎急促的跑动声、起跳瞬间的气流声，搭配轻快俏皮的拨弦（Pizzicato）配乐。',
          extraEn: 'Audio cues: soft paws scraping wood floorboards, rapid tiny mouse footsteps, subtle leap whoosh, playful pizzicato strings.'
        },
        {
          id: 'cyber_rain',
          label: '赛博雨夜',
          keywords: ['赛博', '机器人', '雨夜', '霓虹', '未来城市', 'cyber', 'robot', 'neon'],
          subjectZh: '主体身处潮湿反光的未来街区，金属外壳或防水风衣表面挂满细密水珠，行走/转向时伴随细微机械关节联动与霓虹灯牌的流动倒影。',
          subjectEn: 'Subject moving through a rain-slicked futuristic street, fine raindrops beading on metallic plating or waterproof fabric, subtle mechanical articulation and shifting neon reflections.',
          envZh: '高密度赛博都市巷口，湿润柏油路面映射出青蓝与品红全息招牌，蒸汽从地下通风口缓缓升腾，远处悬浮车流拉出柔和光轨。',
          envEn: 'Dense cyberpunk alleyway with wet asphalt mirroring cyan and magenta holographic signs, steam rising softly from street vents, distant traffic lights trailing bokeh.',
          beatsZh: '分镜节奏：0-3秒 中景确立雨夜霓虹街道氛围与雨丝飘落；3-6秒 镜头平稳贴近主体，捕捉撑伞/转头瞬间水滴滑落的高光细节；6-9秒 缓缓拉远融入纵深街景。',
          beatsEn: 'Timeline: 0-3s medium shot establishing neon rain atmosphere; 3-6s smooth push-in capturing water droplets rolling off the umbrella edge; 6-9s gentle pull-back into the glowing street depth.',
          microZh: '微观质感：雨水击打地面溅起微米级涟漪，霓虹灯管伴随轻微电流闪烁，空气中弥漫潮湿雾气与冷暖光晕折射。',
          microEn: 'Micro-details: crisp raindrop ripples on puddles, faint neon tube flicker, humid atmospheric mist scattering cyan and amber highlights.',
          extraZh: '原生音效建议：密集绵密的落雨声、远方低沉的城市电子嗡鸣、脚步踩过水洼的清脆声响与合成器氛围乐。',
          extraEn: 'Audio cues: steady rainfall, distant low urban synth hum, crisp footsteps in puddles, atmospheric Blade Runner style pad.'
        },
        {
          id: 'coffee_food',
          label: '美食饮品特写',
          keywords: ['咖啡', '手冲', '茶', '奶茶', '可颂', '面包', '蛋糕', '火锅', '美食', '拉面', 'coffee', 'tea', 'food'],
          subjectZh: '特写聚焦饮品倾倒或食材烹制的高光瞬间：丝滑液体拉出晶莹弧线，表面泛起细密气泡或油脂光泽，白色热气在逆光中袅袅升腾，极具治愈食欲感。',
          subjectEn: 'Macro hero focus on the velvety pour or culinary centerpiece: glistening liquid arc, delicate crema/bubbles, wisps of aromatic steam rising softly in backlight.',
          envZh: '极简温润的实木吧台或暖调厨房操作台，器皿边缘泛起柔和镜面高光，背景自然虚化出温暖的室内光斑与绿植剪影。',
          envEn: 'Warm minimalist wooden counter with soft specular glass highlights and creamy blurred interior lights in the background.',
          beatsZh: '分镜节奏：0-2秒 静谧定焦建立器皿与光影氛围；2-6秒 镜头微距慢速推进，捕捉倾倒/升腾/切开瞬间的流动纹理；6-8秒 微微减速定格最具诱惑力的成品画面。',
          beatsEn: 'Timeline: 0-2s calm establishing close-up of vessels and light; 2-6s slow macro push-in through the peak pour and swirling textures; 6-8s gentle settle on the inviting hero shot.',
          microZh: '微观质感：清晰可见玻璃壁上的水珠凝结、咖啡液旋转形成的细腻旋涡、热气粒子在光束中舒缓翻卷的真实流体动态。',
          microEn: 'Micro-details: fine condensation droplets on glass, delicate swirling fluid currents, organic steam curls drifting through sunbeams.',
          extraZh: '原生音效建议：清脆治愈的液体倾倒 ASMR、细微气泡滋滋声或陶瓷轻碰声，搭配慵懒原声吉他底噪。',
          extraEn: 'Audio cues: crisp pouring ASMR, subtle effervescence or ceramic clink, warm mellow acoustic guitar backdrop.'
        },
        {
          id: 'wuxia_eastern',
          label: '东方武侠古风',
          keywords: ['侠客', '剑', '竹林', '古风', '江湖', '汉服', '长安', '古镇', '灯笼', '仙侠'],
          subjectZh: '人物身姿挺拔飘逸，宽大衣袂与长发随风自然舒展，眉眼清峻沉静，起势、挥袖或收剑动作行云流水、充满东方力量与韵律美感。',
          subjectEn: 'Poised Eastern martial artist with flowing silk robes and wind-swept hair, calm intense expression, graceful decisive movement steeped in cinematic elegance.',
          envZh: '层次分明的东方古典画卷：远山薄雾缭绕，中景翠竹或飞檐古建错落有致，前景飘落细雨或竹叶掠过镜头边缘。',
          envEn: 'Layered classical Eastern scenery with misty distant peaks, swaying bamboo groves or tiled eaves, drifting foreground leaves and rain.',
          beatsZh: '分镜节奏：0-3秒 静谧蓄势，风吹衣角与细雨打叶；3-6秒 动作干脆切入，镜头流畅跟拍身法或剑光轨迹；6-9秒 回眸或收剑微慢定格，意境悠长。',
          beatsEn: 'Timeline: 0-3s still anticipation as wind stirs silk robes; 3-6s fluid camera tracking through the crisp decisive motion; 6-9s lingering slow-motion turn with poetic stillness.',
          microZh: '微观质感：丝绸面料在湿气中的垂坠褶皱、雨水顺着剑脊滑落弹开的细微水花、竹叶受风摆动的自然群组动态。',
          microEn: 'Micro-details: weighted silk drape in humid air, tiny rain droplets shattering off steel blade, organic swaying of wet bamboo leaves.',
          extraZh: '原生音效建议：细雨打竹叶声、衣袂破风声、金属收剑清鸣，配以空灵古琴或竹笛留白点缀。',
          extraEn: 'Audio cues: rain pattering on bamboo, crisp fabric whoosh, clear metallic sheath ring, sparse guqin notes.'
        },
        {
          id: 'nature_ocean',
          label: '自然海景风光',
          keywords: ['海边', '海浪', '灯塔', '雪山', '森林', '日落', '日出', '星空', '悬崖', 'ocean', 'mountain', 'forest'],
          subjectZh: '宏大而细腻的自然景观动态：海浪层层翻涌拍打礁石激起雪白浪花，云层随风缓缓流转，天地光线在海面与山脊上折射出流动的鎏金光斑。',
          subjectEn: 'Majestic dynamic landscape: rolling ocean waves crashing into white spray against cliffs, drifting clouds, liquid golden light dancing across water and ridges.',
          envZh: '极富纵深感的自然旷野，前景礁石或草木随风轻摇，中景主体地标巍然矗立，远景海天相接处泛起柔和霞光与空气透视。',
          envEn: 'Expansive natural vista with wind-brushed foreground textures, iconic midground landmark, and atmospheric horizon glowing with twilight mist.',
          beatsZh: '分镜节奏：0-3秒 广角平稳滑移展现壮阔全景；3-7秒 镜头顺势推进或缓慢拉升，捕捉浪花炸裂或光线穿透云层的瞬间；7-10秒 沉静收尾。',
          beatsEn: 'Timeline: 0-3s sweeping wide glide establishing scale; 3-7s steady aerial push capturing cresting waves or sunbeams breaking through clouds; 7-10s serene hold.',
          microZh: '微观质感：浪沫在空中短暂悬停的细碎水雾、岩壁湿润反光、远景薄雾带来的真实空气衰减与色彩过渡。',
          microEn: 'Micro-details: fine sea spray mist suspended in backlight, glistening wet cliff rock, authentic atmospheric perspective.',
          extraZh: '原生音效建议：浑厚有节奏的海浪拍岸声、海风掠过耳畔的低鸣、远处几声海鸥长鸣与恢弘弦乐铺底。',
          extraEn: 'Audio cues: deep rhythmic ocean surf, coastal wind rush, distant seagulls, expansive orchestral swell.'
        }
      ]
    },

    image: {
      name: '图像创作',
      icon: '🎨',
      supportsLang: true,
      placeholder: '例如：一只橘猫在午后阳光下伏击老鼠的瞬间',
      tip: '图像词库内置了多套艺术流派、摄影焦段与场景材质预设。遇到特别小众的题材，可以用「🧠 API 扩充词库」自动生成专属中英文细节词条并保存。',
      examples: [
        '一只橘猫在午后阳光下伏击小老鼠的瞬间',
        '漂浮在云海之上的东方古风书店，暖黄灯笼亮起',
        '极简北欧风陶瓷咖啡杯的商业静物摄影',
        '穿着宇航服的柴犬站在火星表面遥望地球'
      ],
      options: [
        {
          key: 'target',
          label: '适配生图模型',
          values: [
            { id: 'general', zh: '通用自然语言（Imagen / 即梦 / Flux）', en: '' },
            { id: 'mj', zh: 'Midjourney（附 --v / --ar 参数）', en: '--v 6.1 --stylize 250' },
            { id: 'sd', zh: 'Stable Diffusion（强调质感与负面词）', en: 'masterpiece, best quality, ultra-detailed' }
          ]
        },
        {
          key: 'style',
          label: '艺术风格',
          values: [
            { id: 'photo', zh: '超写实大师摄影', en: 'award-winning photorealistic photography, Hasselblad medium format' },
            { id: 'anime', zh: '精致日系动画插画', en: 'refined Japanese anime illustration, clean lineart, luminous cel-shading' },
            { id: '3d', zh: '柔和 3D 盲盒/毛绒渲染', en: 'tactile 3D Octane render, soft clay and plush micro-textures' },
            { id: 'watercolor', zh: '童话水彩绘本', en: 'whimsical storybook watercolor and gouache on cold-press textured paper' },
            { id: 'chinese', zh: '新中式国风工笔', en: 'modern Chinese gongbi ink-and-color illustration with subtle gold leaf' },
            { id: 'oil', zh: '古典厚涂油画', en: 'expressive impasto oil painting, rich visible brushwork, museum lighting' }
          ]
        },
        {
          key: 'composition',
          label: '构图与景别',
          values: [
            { id: 'closeup', zh: '电影特写 / 浅景深', en: 'intimate close-up, 85mm f/1.4 shallow depth of field, creamy bokeh' },
            { id: 'rule3', zh: '三分法动态中景', en: 'dynamic medium shot using rule of thirds, crisp foreground framing' },
            { id: 'wide', zh: '史诗广角全景', en: 'sweeping 24mm wide-angle shot showcasing dramatic environmental scale' },
            { id: 'topdown', zh: '俯拍平铺商业构图', en: 'clean overhead flat-lay composition with intentional negative space' },
            { id: 'sym', zh: '建筑美学居中对称', en: 'Wes Anderson style centered symmetrical framing, crisp architectural lines' }
          ]
        },
        {
          key: 'ratio',
          label: '画幅比例',
          values: [
            { id: '16:9', zh: '16:9 横屏壁纸/封面', en: '--ar 16:9' },
            { id: '3:4', zh: '3:4 小红书/竖版海报', en: '--ar 3:4' },
            { id: '9:16', zh: '9:16 手机全屏壁纸', en: '--ar 9:16' },
            { id: '1:1', zh: '1:1 方形头像/主图', en: '--ar 1:1' }
          ]
        }
      ],
      boosters: [
        { id: 'tyndall', zh: '丁达尔光束', en: 'volumetric Tyndall sunbeams' },
        { id: 'rim', zh: '精致边缘轮廓光', en: 'crisp backlit rim light separating subject from background' },
        { id: 'film', zh: '柔和胶片颗粒', en: 'subtle Kodak Portra 400 film grain and natural color latitude' },
        { id: 'macro', zh: '极致微距纹理', en: 'hyper-detailed micro-textures, tactile surfaces' },
        { id: 'clean', zh: '极简干净构图', en: 'uncluttered minimalist composition with breathing room' },
        { id: 'glass', zh: '通透玻璃折射质感', en: 'crisp glass caustics and realistic optical reflections' }
      ],
      scenePacks: [
        {
          id: 'img_cat_mouse',
          label: '橘猫伏击',
          keywords: ['橘猫', '猫', '老鼠', 'cat', 'mouse'],
          requireAllGroups: [['猫', '橘猫', 'cat'], ['鼠', '老鼠', 'mouse']],
          subjectZh: '画面核心是一只毛色明亮、根根分明的橘猫正压低身体扑向机灵的小老鼠，琥珀色双瞳聚精会神、胡须微张、前爪微抬定格在最具戏剧张力的瞬间。',
          subjectEn: 'Hero subject: a luminous ginger tabby cat crouched mid-pounce toward a nimble little mouse, crisp individual fur strands, glowing amber eyes, tense whiskers frozen at peak tension.',
          envZh: '背景是温润的老木屋地面与自然光柱，前景虚化的家具边缘带来偷拍般的临场纵深感。',
          envEn: 'Set against warm rustic wooden floorboards bathed in sunbeams, softly blurred foreground furniture framing the candid moment.',
          beatsZh: '视觉焦点锁定在橘猫锐利眼神与前爪的动态张力线上，留白恰到好处。',
          beatsEn: 'Focal tension aligned along the cat gaze and outstretched paws with clean visual breathing room.',
          microZh: '微观材质：每一根逆光橘白背毛清晰可辨，木地板纹理细腻自然，悬浮尘埃在光束中微微发光。',
          microEn: 'Micro-details: sunlit individual fur strands, tactile wood grain, delicate glowing dust motes.',
          extraZh: '模糊、低分辨率、畸形肢体、多余爪子、面部崩坏、过曝死白、水印文字、廉价塑料感',
          extraEn: 'blurry, lowres, deformed anatomy, extra paws, distorted face, blown highlights, watermark, cheap plastic look'
        },
        {
          id: 'img_product',
          label: '商业静物产品',
          keywords: ['陶瓷', '咖啡杯', '耳机', '护肤品', '香水', '产品', '静物', '商业', '杯子', '瓶子'],
          subjectZh: '产品主体线条利落、比例精准，哑光釉面或磨砂金属肌理真实细腻，表面呈现柔和连贯的高光渐变，散发高级工业设计美感。',
          subjectEn: 'Hero product with crisp industrial silhouette, authentic matte ceramic or brushed metal micro-texture, smooth controlled specular roll-off.',
          envZh: '陈列在温润石材或浅色亚麻台面上，搭配极简几何光影投射与一两件克制的氛围道具，背景干净高级。',
          envEn: 'Staged on travertine stone or warm linen plinth with sculptural soft shadows and minimalist negative space.',
          beatsZh: '商业广告级居中或黄金分割构图，四周留出充足排版呼吸空间。',
          beatsEn: 'Commercial editorial framing with balanced negative space suitable for hero banner layout.',
          microZh: '棚拍级柔光箱反射边界干净利落，无杂乱环境倒影，色彩还原精准。',
          microEn: 'Clean studio softbox reflections, zero distracting artifacts, color-accurate commercial finish.',
          extraZh: '杂乱背景、廉价塑料反光、变形文字Logo、过曝死白、低清晰度、多余杂物',
          extraEn: 'cluttered background, cheap plastic sheen, garbled logo text, blown highlights, lowres, distracting props'
        },
        {
          id: 'img_fantasy_arch',
          label: '奇幻东方建筑',
          keywords: ['书店', '云海', '灯笼', '古风', '城堡', '悬浮', '建筑', '古镇', '神殿'],
          subjectZh: '宏伟而精致的奇幻建筑群错落悬浮或依山而建，雕花木窗、青瓦飞檐与暖黄灯笼交相辉映，细节丰富到经得起放大端详。',
          subjectEn: 'Intricate fantastical architecture with carved timber lattice, sweeping tiled eaves, and glowing warm lanterns cascading in rich layered detail.',
          envZh: '四周翻涌着绵密云海与柔和霞光，远景群山若隐若现，冷暖对比勾勒出梦幻史诗般的空气透视。',
          envEn: 'Surrounded by billowing sea of clouds and warm twilight glow, distant misty peaks creating dreamy atmospheric depth.',
          beatsZh: '低角度广角仰拍或史诗全景视角，利用前景云雾或小人物剪影衬托建筑的惊人尺度。',
          beatsEn: 'Epic wide-angle perspective using drifting clouds and tiny scale figures to amplify monumental grandeur.',
          microZh: '灯笼暖光在木质屋檐与雾气中自然散射，青瓦纹理与飘动流苏纤毫毕现。',
          microEn: 'Warm lantern glow scattering through mist and eaves, fine roof tiles and subtle floating particles.',
          extraZh: '现代电线杆、违和现代元素、建筑透视歪斜、糊成一团、水印、过饱和荧光色',
          extraEn: 'modern power lines, warped architectural perspective, muddy details, watermark, oversaturated neon'
        }
      ]
    },

    marketing: {
      name: '营销推广方案',
      icon: '📣',
      supportsLang: false,
      placeholder: '例如：一款主打零糖低卡的桂花乌龙气泡茶，想在夏季做新品推广',
      tip: '内置了食品饮料、数码家电、线下门店、效率工具等行业营销词库。遇到新行业（如医美、宠物、B2B 软件），点「🧠 API 扩充词库」即可自动沉淀专属痛点与转化钩子！',
      examples: [
        '一款主打零糖低卡的桂花乌龙气泡茶，想在夏季做新品推广',
        '面向独居年轻人的静音桌面迷你咖啡机，定价 299 元',
        '社区精品烘焙店周末推出手工可颂买一送一活动',
        '一款帮助大学生整理期末复习笔记的轻量效率工具'
      ],
      options: [
        {
          key: 'platform',
          label: '投放渠道',
          values: [
            { id: 'xhs', zh: '小红书种草图文' },
            { id: 'douyin', zh: '抖音 / 视频号短视频脚本' },
            { id: 'wechat', zh: '微信公众号深度推文' },
            { id: 'landing', zh: '高转化产品详情/落地页' },
            { id: 'moments', zh: '朋友圈 / 社群私域转化文案' }
          ]
        },
        {
          key: 'audience',
          label: '目标受众',
          values: [
            { id: 'young_pro', zh: '22-35岁一二线职场青年' },
            { id: 'genz', zh: '18-24岁大学生与Z世代' },
            { id: 'family', zh: '注重品质的精致家庭/宝妈' },
            { id: 'lifestyle', zh: '追求效率与审美的城市新中产' }
          ]
        },
        {
          key: 'goal',
          label: '核心目标',
          values: [
            { id: 'viral', zh: '引爆种草与收藏转发' },
            { id: 'convert', zh: '促进点击下单与限时转化' },
            { id: 'brand', zh: '建立差异化品牌记忆点' },
            { id: 'lead', zh: '引导私域加微/到店核销' }
          ]
        },
        {
          key: 'tone',
          label: '表达调性',
          values: [
            { id: 'authentic', zh: '真实朋友安利口吻，拒绝硬广感' },
            { id: 'hook', zh: '强冲突痛点开篇 + 爽感反转' },
            { id: 'premium', zh: '克制高级、有生活仪式感' },
            { id: 'data', zh: '硬核对比测评 + 逻辑说服' }
          ]
        }
      ],
      boosters: [
        { id: 'ab_titles', zh: '生成 5 个 A/B 测试标题' },
        { id: 'comments', zh: '附评论区置顶互动话术' },
        { id: 'visual', zh: '附封面图与配图拍摄建议' },
        { id: 'compare', zh: '加入竞品/旧方案痛点对比' },
        { id: 'compliance', zh: '自动规避广告法违禁词' },
        { id: 'calendar', zh: '附 7 天内容发布排期表' }
      ],
      scenePacks: [
        {
          id: 'mkt_food',
          label: '食品饮品新品',
          keywords: ['茶', '气泡', '饮料', '咖啡', '零食', '烘焙', '可颂', '蛋糕', '饮品', '美食'],
          subjectZh: '重点放大“第一口惊艳感、配料表干净零负担、下午茶/解腻/冰镇饮用瞬间”的感官画面，避免干瘪罗列营养成分表。',
          envZh: '直击受众“想喝好喝的又怕长胖/怕科技狠活/喝腻了白开水”的真实日常痛点。',
          beatsZh: '先用“嘴馋又怕胖”的场景共鸣抓人，再用具体口感描写（如冰镇开盖气声、花香回甘）建立渴望，最后用“尝鲜价/囤货组合”促成下单。',
          microZh: '信任背书角度：配料表前三位透明展示、真实冰镇加冰特写、对比传统高糖饮品的热量差。',
          extraZh: '“请把口感描写再具象化一点，并补充 3 条适合放评论区引导网友晒搭配的互动话术。”'
        },
        {
          id: 'mkt_gadget',
          label: '小家电/数码好物',
          keywords: ['咖啡机', '家电', '耳机', '数码', '静音', '迷你', '桌面', '智能', '喂食器', '硬件'],
          subjectZh: '突出“解决独居/小空间痛点、开箱即用的幸福感、把复杂操作变成一键搞定”的实用反差，用具体数字（尺寸、分贝、单杯成本）替代空泛夸赞。',
          envZh: '切中“租房空间小、怕吵到室友/邻居、买完吃灰怕麻烦、外卖太贵”的决策顾虑。',
          beatsZh: '结构采用“痛点吐槽 → 实测前后对比（时间/成本/噪音） → 真实居家场景展示 → 算一笔回本账 → 限时赠品 CTA”。',
          microZh: '高转化技巧：替用户算一笔“每天一杯外卖 vs 自己做半个月回本”的经济账，极大降低价格阻力。',
          extraZh: '“请补充一段 30 秒短视频口播分镜，前 3 秒用‘外卖咖啡太贵’的强痛点开场。”'
        },
        {
          id: 'mkt_store',
          label: '线下门店/本地活动',
          keywords: ['门店', '烘焙店', '咖啡店', '餐厅', '买一送一', '周末', '探店', '到店', '核销'],
          subjectZh: '放大“限时限量稀缺感、刚出炉的烟火气、随手一拍就出片的门店氛围、拉上朋友一起去的社交理由”。',
          envZh: '针对周边 3 公里居民与周末探店人群“周末不知道去哪逛、怕排队踩雷”的心理。',
          beatsZh: '开篇点明具体地点与限时福利，中段展示招牌爆品特写与真实出炉细节，结尾明确核销方式、营业时间与防跑空提醒。',
          microZh: '本地流量密码：标题自然带入商圈/地铁站地标，结尾设计“评论区@搭子一起去”的裂变钩子。',
          extraZh: '“请帮我加上适合贴在门店门口易拉宝和朋友圈九宫格的短文案版本。”'
        },
        {
          id: 'mkt_tool',
          label: '效率软件/知识产品',
          keywords: ['工具', 'App', '软件', '笔记', '复习', '效率', '课程', '插件', '网站', 'AI'],
          subjectZh: '核心展示“使用前混乱耗时 vs 使用后清爽高效”的强烈前后对比，强调 3 分钟零门槛上手体验。',
          envZh: '切中目标用户“资料散落各处、临考/截止日期焦虑、市面工具太复杂学不会”的真实痛点。',
          beatsZh: '按“焦虑场景代入 → 3 步实操演示 → 真实成果截图/案例 → 免费领取/试用入口”推进。',
          microZh: '降低行动门槛：提供“免费模板/首周免费体验”，把“付费购买”拆解为“先领一份免费资料包”。',
          extraZh: '“请把核心功能改写成 3 个真实使用场景小故事，不要像产品说明书。”'
        }
      ]
    },

    story: {
      name: '故事创作',
      icon: '📖',
      supportsLang: false,
      placeholder: '例如：一只总爱偷听人类秘密的老橘猫，某天发现公寓里藏着一封三十年前的信',
      tip: '内置了动物观察、时间科幻、雨夜悬疑、温情治愈等故事模板。想写全新题材（如克苏鲁、职场宫斗、民国谍战），用「🧠 API 扩充词库」一键补全专属人设与冲突库！',
      examples: [
        '一只总爱偷听人类秘密的老橘猫，某天发现公寓里藏着一封三十年前的信',
        '在时间可以像货币一样交易的未来城市，一名修表匠决定为陌生人偷回一天',
        '两个素不相识的旅人在暴雨夜的末班高铁上，意外拿错了彼此的行李箱',
        '一家只在凌晨三点营业的面馆，每位客人都可以用一段遗忘的记忆换一碗面'
      ],
      options: [
        {
          key: 'genre',
          label: '故事题材',
          values: [
            { id: 'healing', zh: '温暖治愈 / 都市微奇幻' },
            { id: 'mystery', zh: '悬疑推理 / 意外反转' },
            { id: 'scifi', zh: '轻科幻 / 未来寓言' },
            { id: 'adventure', zh: '奇幻冒险 / 成长物语' },
            { id: 'comedy', zh: '轻松幽默 / 脑洞喜剧' }
          ]
        },
        {
          key: 'pov',
          label: '叙事视角',
          values: [
            { id: 'third_limited', zh: '第三人称限知视角（电影镜头感）' },
            { id: 'first', zh: '第一人称沉浸式独白' },
            { id: 'dual', zh: '双线/双视角交替推进' },
            { id: 'animal', zh: '动物/非人类独特观察视角' }
          ]
        },
        {
          key: 'mood',
          label: '情感基调',
          values: [
            { id: 'warm', zh: '温柔克制、余韵悠长' },
            { id: 'tense', zh: '紧凑悬念、层层剥茧' },
            { id: 'witty', zh: '机智俏皮、节奏明快' },
            { id: 'poetic', zh: '细腻诗意、画面感极强' }
          ]
        },
        {
          key: 'length',
          label: '篇幅与形式',
          values: [
            { id: 'short', zh: '1500字左右完整短篇小说' },
            { id: 'micro', zh: '600-800字高能微小说' },
            { id: 'outline', zh: '三幕式大纲 + 关键场景分场表' },
            { id: 'script', zh: '短视频/绘本分镜脚本' }
          ]
        }
      ],
      boosters: [
        { id: 'twist', zh: '结尾反转且前面有伏笔' },
        { id: 'sensory', zh: '强化气味/声音/光线细节' },
        { id: 'subtext', zh: '人物对话富有潜台词' },
        { id: 'prop', zh: '设计一个贯穿全文的核心道具' },
        { id: 'open_end', zh: '克制留白、不强行说教' },
        { id: 'pacing', zh: '短句快节奏适合手机阅读' }
      ],
      scenePacks: [
        {
          id: 'story_cat_secret',
          label: '动物观察与旧信',
          keywords: ['猫', '橘猫', '动物', '秘密', '信', '公寓', '偷听'],
          subjectZh: '善用动物敏锐的嗅觉、听觉和贴近地面的独特视角观察人类世界，制造既傲娇可爱又带着淡淡人间洞察力的反差幽默。',
          envZh: '老旧但充满生活气息的城市公寓楼道：晒着阳光的窗台、飘着饭菜香的走廊、每扇门后藏着的小小秘密。',
          beatsZh: '由一个不起眼的旧物件（泛黄信封/钥匙/照片）触发，主角串联起两代人未曾说出口的遗憾与温柔和解。',
          microZh: '不要让动物直接开口说大道理，而是通过它的耳朵摆动、踩奶、叼来物件等真实习性推动人类发现真相。',
          extraZh: '“请先列出公寓里 3 位房客各自隐藏的小秘密和信件线索，再展开正文。”'
        },
        {
          id: 'story_time_scifi',
          label: '时间交易/轻科幻',
          keywords: ['时间', '未来', '货币', '修表', '机器人', 'AI', '记忆', '科幻'],
          subjectZh: '用一个贴近日常的微小规则（如时间余额、记忆抵押、旧表滴答声）自然带出科幻设定，人物的情感温度远大于冰冷技术名词。',
          envZh: '新旧交错的近未来街区：霓虹高楼阴影下藏着一间满是齿轮与发条声的狭小旧铺。',
          beatsZh: '规则设定 → 打破规则的代价 → 看似理性的交易背后藏着意想不到的情感真相 → 留下温柔而震撼的哲学余韵。',
          microZh: '核心道具（如一枚走慢三分钟的旧怀表）必须在开头、危机时刻、结尾三次呼应且含义层层递进。',
          extraZh: '“请把科幻设定自然融进前 300 字的动作和对话里，不要单独写设定说明段。”'
        },
        {
          id: 'story_rain_mystery',
          label: '雨夜悬疑/偶遇',
          keywords: ['暴雨', '雨夜', '高铁', '列车', '行李箱', '凌晨', '面馆', '陌生人', '失踪'],
          subjectZh: '利用封闭或半封闭的夜间空间制造天然张力，两位性格反差明显的角色因为一个意外错位被迫产生交集。',
          envZh: '雨点敲打车窗或玻璃门的深夜空间，冷白灯光与潮湿水汽交织，时间流逝感清晰可触。',
          beatsZh: '意外错位开局 → 发现异常线索 → 彼此试探与误解升级 → 真相揭晓后的意外反转与微妙信任。',
          microZh: '对话要克制且充满潜台词，角色嘴上解释的理由与手部微动作（攥紧拉链、频繁看表）形成微妙矛盾。',
          extraZh: '“请在前半段埋下 2 个看似随口一提、结尾回看却恍然大悟的细节伏笔。”'
        }
      ]
    }
  }
};
