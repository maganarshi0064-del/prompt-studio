// 四大领域结构化词库（去空话、重具体质感、支持分组下拉与分类加料，兼容每周云端扩充）
window.PROMPT_LEXICON = {
  levels: {
    basic: { label: '精简', short: '精简版', desc: '抓住核心画面与要素，快出初稿' },
    standard: { label: '标准', short: '标准版', desc: '结构完整、语言克制，日常推荐' },
    detailed: { label: '细写', short: '细写版', desc: '补足光线方向、材质瑕疵与约束' }
  },

  domains: {
    video: {
      name: '视频生成',
      supportsLang: true,
      placeholder: '例如：一只橘猫蹲在旧厨房木地板上，准备扑向墙角窜出的老鼠',
      tip: '好视频提示词靠「具体动作 + 光源方向 + 镜头轨迹」，不靠堆砌“震撼”“绝美”。词库每 7 天自动增补。',
      examples: [
        '一只橘猫在捕老鼠',
        '雨夜街角的咖啡馆外，旧机器人撑着透明雨伞停在屋檐下',
        '手冲咖啡在清晨窗光里缓缓注入玻璃分享壶',
        '白衣侠客在竹林细雨中收剑回眸，水珠从剑脊滑落',
        '海边悬崖灯塔在日落退潮时迎来第一道长浪'
      ],
      options: [
        {
          key: 'target',
          label: '目标视频模型',
          values: [
            { id: 'general', zh: '通用写实（Veo / Sora）', en: '' },
            { id: 'kling', zh: '可灵 / 即梦（强调物理连贯）', en: 'physically grounded motion, natural weight and momentum' },
            { id: 'runway', zh: 'Runway（强调运镜控制）', en: 'controlled camera movement, consistent spatial geometry' }
          ]
        },
        {
          key: 'style',
          label: '画面风格',
          values: [
            { id: 'cinematic', zh: '实拍 35mm 电影感', en: 'shot on 35mm film, natural skin and surface texture' },
            { id: 'doc', zh: '自然纪录片长焦', en: 'observational wildlife documentary footage, natural color' },
            { id: 'retro', zh: '复古 16mm 胶片', en: '1990s 16mm film footage, soft halation, organic grain' },
            { id: 'ghibli', zh: '日系手绘动画', en: 'hand-drawn Japanese anime aesthetic, painterly backgrounds' },
            { id: 'pixar', zh: '柔和 3D 角色动画', en: 'tactile 3D animated film look, expressive motion and soft fur shaders' },
            { id: 'miniature', zh: '微缩移轴模型感', en: 'tilt-shift miniature diorama look, handcrafted tactile materials' }
          ]
        },
        {
          key: 'camera',
          label: '镜头运镜',
          values: [
            { id: 'low_track', zh: '贴地低角度跟随', en: 'low-angle tracking shot moving close to the ground' },
            { id: 'slow_mo', zh: '120fps 慢动作捕捉', en: '120fps slow-motion close-up isolating physical movement' },
            { id: 'orbit', zh: '平缓弧形环绕', en: 'slow gimbal arc moving around the subject' },
            { id: 'handheld', zh: '纪实微晃手持', en: 'subtle handheld documentary camera with organic focus pull' },
            { id: 'one_take', zh: '一镜到底跟拍', en: 'continuous single-take camera following the action beat' },
            { id: 'drone', zh: '航拍缓慢拉升', en: 'steady aerial pullback revealing the wider landscape' }
          ]
        },
        {
          key: 'lighting',
          label: '场景光影',
          values: [
            { id: 'golden', zh: '午后斜阳与微尘光柱', en: 'low afternoon sunlight angled through blinds with floating dust' },
            { id: 'morning', zh: '清晨窗口柔光', en: 'soft cool morning window light brushing along edges' },
            { id: 'moody', zh: '昏暗室内戏剧侧光', en: 'dim interior lit by a warm directional side lamp, deep shadows' },
            { id: 'rainy', zh: '雨夜湿路面反光', en: 'rain-slicked asphalt reflecting muted streetlamps and warm storefronts' },
            { id: 'overcast', zh: '阴天散射冷调', en: 'diffused overcast daylight, restrained desaturated palette' }
          ]
        }
      ],
      boosterGroups: [
        { id: 'light', label: '光影与空气' },
        { id: 'motion', label: '物理与质感' },
        { id: 'lens', label: '镜头与声音' }
      ],
      boosters: [
        { id: 'dust', group: 'light', zh: '光束中的浮尘', en: 'subtle floating dust motes catching diagonal sunlight' },
        { id: 'rain_mist', group: 'light', zh: '潮湿薄雾/水汽', en: 'light humid mist diffusing distant light sources' },
        { id: 'warm_cool', group: 'light', zh: '自然冷暖光对比', en: 'subtle warm practical light balanced against cool ambient shadow' },
        { id: 'physics', group: 'motion', zh: '真实重心与惯性', en: 'grounded weight shift, fur and cloth follow-through' },
        { id: 'imperfect', group: 'motion', zh: '保留环境使用痕迹', en: 'subtle worn wood grain, scuffed edges, lived-in details' },
        { id: 'micro_move', group: 'motion', zh: '风吹毛发/衣袂微动', en: 'gentle secondary breeze moving fur, loose hair, or fabric' },
        { id: 'bokeh', group: 'lens', zh: '前景虚化纵深', en: 'softly blurred foreground object framing shallow depth of field' },
        { id: 'stable', group: 'lens', zh: '主体一致性防畸变', en: 'consistent subject proportions and temporal stability, no flicker' },
        { id: 'audio', group: 'lens', zh: '同期拟音与底噪', en: 'natural ambient room tone and crisp synchronized foley' },
        { id: 'anamorphic', group: 'lens', zh: '宽银幕轻眩光', en: 'subtle horizontal anamorphic flare on highlights' }
      ],
      scenePacks: [
        {
          id: 'cat_mouse',
          label: '橘猫捕鼠',
          keywords: ['橘猫', '猫', '老鼠', '耗子', 'cat', 'mouse'],
          requireAllGroups: [['猫', '橘猫', 'cat'], ['鼠', '老鼠', '耗子', 'mouse']],
          subjectZh: '一只体态微胖、橘白相间的家猫压低肩胛贴在地板上，胡须微微前探，耳朵向两侧扣低，琥珀色瞳孔盯住前方墙根；几步外一只灰褐色小鼠贴着踢脚线探头停顿半秒，随即窜向橱柜方向。橘猫后腿蹬地起扑，前爪张开，尾巴向侧面甩出稳住重心。',
          subjectEn: 'A slightly plump ginger-and-white tabby cat crouches flat against the floor, whiskers angled forward, ears pinned low, amber eyes fixed on the baseboard; a nimble grey-brown mouse pauses briefly before bolting toward the cabinet. The cat launches forward with hind legs driving off the boards, front paws extended, tail whipping sideways for balance.',
          envZh: '老式木屋厨房角落，旧松木地板带有细微划痕和哑光磨损，墙边靠着一只陶罐和木箱；前景左下角被微虚化的木椅腿自然挡住一部分，形成贴地窥视的纵深。',
          envEn: 'A lived-in rustic kitchen corner with worn, lightly scratched pine floorboards, a ceramic jar and wooden crate tucked against the wall; a softly blurred wooden chair leg frames the lower foreground edge.',
          beatsZh: '0–2秒 贴地固定镜头，拍橘猫压低身子的眼神和后腿轻颤蓄力；2–5秒 老鼠突然蹿出，镜头贴地低速横移紧跟橘猫扑跃，带起地板缝隙里的几粒细尘；5–8秒 橘猫前爪落地轻微打滑停住，低头嗅看爪前的空隙。',
          beatsEn: '0–2s low static shot holding on the cat’s narrowed gaze and trembling hind legs; 2–5s the mouse darts out and the camera glides along the floor tracking the leap through drifting dust specks; 5–8s the cat lands with a tiny paw skid and peers curiously along the skirting board.',
          microZh: '背毛边缘在斜光里透出细亮毛边，肉垫踩过旧木板有真实摩擦和微滑，小鼠尾巴在转弯时甩出自然弧线。',
          microEn: 'Backlit rim catches stray strands of ginger fur, paw pads compress and skid slightly on worn wood grain, and the mouse’s tail whips smoothly through the turn.',
          extraZh: '同期声音：爪垫擦过木地板的轻响、细碎急促的鼠足声、起跳时一声短促空气呼声，无旁白，可留纯粹自然环境底噪。',
          extraEn: 'Audio: light scrape of paws on timber, tiny frantic pattering near the baseboard, a brief leap whoosh, quiet natural kitchen room tone.'
        },
        {
          id: 'cyber_rain',
          label: '雨夜街头',
          keywords: ['赛博', '机器人', '雨夜', '霓虹', '未来城市', 'cyber', 'robot', 'neon'],
          subjectZh: '一台外壳略带掉漆和使用刮痕的旧式双足机器人站在屋檐下，透明雨伞边缘不断滚落水珠，金属肩部关节随着微微抬头动作发出细小联动，镜头表面映出街对面招牌的暖黄倒影。',
          subjectEn: 'A slightly weathered bipedal robot stands beneath a narrow awning, raindrops sliding off a clear vinyl umbrella; scuffed shoulder joints shift softly as it tilts its head, its lens catching the warm glow of a storefront sign across the street.',
          envZh: '雨夜窄巷的咖啡馆门口，湿润柏油路面泛着零散积水，映出冷青色路灯与门内微弱的琥珀色灯光，地下排风口飘起一缕淡白水汽。',
          envEn: 'Outside a narrow-alley cafe on a rainy night, damp asphalt puddles mirror muted cyan streetlights and warm amber window glow, with thin steam drifting up from a sidewalk grate.',
          beatsZh: '0–3秒 中景静置，先交代雨丝落进水洼和蒸汽起伏；3–6秒 镜头慢速推近，捕捉水滴沿伞骨滑落和头灯对焦的微光；6–9秒 轻微摇向街角，留下雨夜寂静余韵。',
          beatsEn: '0–3s calm medium shot establishing falling rain and rising vent steam; 3–6s slow push-in catching droplets beading off the umbrella rim and a subtle head tilt; 6–9s gentle pan toward the wet street corner.',
          microZh: '雨水在金属拉丝外壳上聚成细珠缓慢下坠，伞面褶皱映出散开的光斑，空气里有明显湿润雾气感。',
          microEn: 'Beads of rainwater slide slowly across brushed metal plating, creased vinyl umbrella refracts blurred street bokeh, damp night air hangs softly.',
          extraZh: '同期声音：持续密集的雨打伞面声、远处微弱的车辆驶过积水声，偶有一声店内瓷杯轻响。',
          extraEn: 'Audio: steady patter of rain on plastic umbrella, muffled distant tire hiss on wet road, faint muffled ceramic clink from inside the cafe.'
        },
        {
          id: 'coffee_food',
          label: '手冲与饮食',
          keywords: ['咖啡', '手冲', '茶', '奶茶', '可颂', '面包', '蛋糕', '火锅', '美食', '拉面', 'coffee', 'tea', 'food'],
          subjectZh: '细长水流从哑光黑手冲壶嘴平稳落下，冲开深褐色咖啡粉床，膨胀出细腻气泡层；褐色茶汤顺着滤杯下沿拉成细线，滴入透明玻璃分享壶并缓缓旋开。',
          subjectEn: 'A steady thin stream pours from a matte black gooseneck kettle into freshly ground coffee, blooming delicate bubbles across the bed; amber coffee drains cleanly into a clear glass server, swirling softly.',
          envZh: '清晨靠窗的旧胡桃木吧台，桌面留着浅浅水渍和一角折叠的棉麻擦布；侧后方是一扇半开的百叶窗，微凉晨光斜切过杯壁。',
          envEn: 'A quiet morning walnut counter beside a half-open window, a small damp ring and folded linen cloth resting nearby, cool morning light slanting sideways across the glass.',
          beatsZh: '0–2秒 静止特写确立滤杯、粉床与斜射晨光；2–6秒 镜头微微靠近，盯住气泡膨胀、细线滴落和玻璃内液体翻卷；6–8秒 轻慢定格，热气在逆光里慢慢散开。',
          beatsEn: '0–2s quiet close-up establishing dripper and angled morning light; 2–6s subtle push-in focusing on the blooming crust and steady pour; 6–8s calm hold as pale steam drifts through backlight.',
          microZh: '玻璃壁内凝出一层薄薄水雾，桌面木纹被光线切出清晰凹凸感，热气呈不规则柔和翻卷。',
          microEn: 'Thin condensation clouds the upper glass wall, natural wood grain catches raking light, wispy steam curls organically upward.',
          extraZh: '同期声音：轻柔细水注入声、微微气泡滋响、壶底轻放回木垫的一声闷响，保持克制安静。',
          extraEn: 'Audio: gentle steady pour, quiet fizzing coffee bloom, soft dull thud as the kettle rests on a cork mat.'
        },
        {
          id: 'wuxia_eastern',
          label: '东方古风',
          keywords: ['侠客', '剑', '竹林', '古风', '江湖', '汉服', '长安', '古镇', '灯笼', '仙侠'],
          subjectZh: '一名穿着微湿素白麻布长衫的侠客立于青石小径，发丝贴在颊侧，手指稳稳按住剑柄缓缓推入旧皮鞘，衣袂被穿过竹林的斜风微微吹起，收势时只侧过半张脸平静回望。',
          subjectEn: 'A lone wanderer in slightly damp unbleached linen robes stands on a mossy flagstone path, loose strands of hair clinging to their cheek; fingers guide a steel blade smoothly back into a worn leather scabbard as wind lifts the hem, ending in a quiet glance over the shoulder.',
          envZh: '雨雾未散的深山竹林，青灰色石阶沾着碎竹叶，远层竹影逐级淡入薄雾，前景一根湿润翠竹自然划过画面右侧。',
          envEn: 'A misty mountain bamboo grove in light drizzle, wet stone steps scattered with fallen bamboo leaves, distant stalks fading into soft grey fog, a blurred damp stalk framing the right edge.',
          beatsZh: '0–3秒 静止远近景交代细雨打叶和竹影晃动；3–6秒 中近景缓慢侧移，跟拍手腕收剑动作和衣角垂落；6–9秒 停留在一瞬回眸，留出安静的呼吸感。',
          beatsEn: '0–3s still shot establishing drizzle on bamboo leaves; 3–6s gentle lateral glide tracking the sheathing motion and heavy linen drape; 6–9s brief poised pause on the backward glance.',
          microZh: '雨水打湿肩头麻布后色泽略微变深，钢刃入鞘前有一滴水珠在剑尖短暂停留滑落。',
          microEn: 'Dampened linen darkens softly across the shoulders while a single raindrop trembles along the blade edge before falling.',
          extraZh: '同期声音：细密雨声敲打竹叶、布料摩擦微响、一声清脆短促的金属归鞘声，偶有远处一声风穿竹隙。',
          extraEn: 'Audio: steady drizzle tapping bamboo leaves, soft heavy linen rustle, crisp brief ring of blade sliding into leather scabbard.'
        },
        {
          id: 'nature_ocean',
          label: '自然海景风光',
          keywords: ['海边', '海浪', '灯塔', '雪山', '森林', '日落', '日出', '星空', '悬崖', 'ocean', 'mountain', 'forest'],
          subjectZh: '灰白相间、墙皮微有盐渍斑驳的老灯塔立在黑色玄武岩悬崖顶端，一道低长海浪推近岸边撞上礁石，炸开碎白浪沫后沿着石缝缓缓退去。',
          subjectEn: 'A weathered white-and-grey lighthouse streaked faintly with sea salt stands atop dark basalt cliffs; a long rolling swell strikes the lower rocks, breaking into crisp white spray before draining slowly through rocky crevices.',
          envZh: '退潮后的宽阔海岸线，低垂云层边缘被落日染出淡淡暖橘色，远处海面呈现灰蓝到深青的自然过渡。',
          envEn: 'A wide low-tide coastline under heavy clouds rimmed softly with faded apricot sunset light, ocean shifting from pale slate blue to deep steel teal.',
          beatsZh: '0–3秒 广角稳步推进展现悬崖与天空比例；3–7秒 浪头拍岸激起细雾，镜头顺着海风轻微拉升；7–10秒 退潮水线稳稳收尾。',
          beatsEn: '0–3s steady wide push establishing cliff scale against sky; 3–7s wave crests and sprays as the camera rises subtly into the wind; 7–10s calm hold as white foam recedes.',
          microZh: '湿黑礁石反射天光，海风将浪尖水雾斜向吹散，远处岬角在海雾中轮廓柔和。',
          microEn: 'Wet black stone mirrors pale sky light, coastal gusts shear fine spray sideways, distant headlands soften in salt haze.',
          extraZh: '同期声音：低沉有间隔的拍岸潮声、海风掠过草丛的呼呼声，远处一两声海鸥鸣叫。',
          extraEn: 'Audio: deep rhythmic surf crashing against rock, steady wind brushing cliff grass, one or two distant gulls.'
        }
      ]
    },

    image: {
      name: '图像创作',
      supportsLang: true,
      placeholder: '例如：一只橘猫在午后阳光下伏击小老鼠的瞬间',
      tip: '图像提示词重在「具体物件 + 光线来向 + 景别视角 + 真实小瑕疵」。少写“绝美/高清”，出片反而更像真实作品。',
      examples: [
        '一只橘猫在午后阳光下伏击小老鼠的瞬间',
        '漂浮在云海上的老木屋书店，傍晚亮起几盏暖黄纸灯',
        '极简米白色哑光陶瓷咖啡杯，摆在有自然纹理的洞石台面上',
        '清晨便利店门口，穿风衣的年轻人低头买一杯热豆浆',
        '穿着旧宇航服的柴犬站在红褐色火星坡地回看地球'
      ],
      options: [
        {
          key: 'target',
          label: '目标生图模型',
          values: [
            { id: 'general', zh: '通用自然语言（Imagen / Gemini / 豆包）', en: '', syntax: 'prose' },
            { id: 'mj', zh: 'Midjourney v6.1（--style raw 去油腻）', en: '--v 6.1 --style raw --stylize 150', syntax: 'mj' },
            { id: 'jimeng', zh: '即梦 / 可灵文生图（中文语境优化）', en: '', syntax: 'prose_zh' },
            { id: 'flux', zh: 'Flux（高密度英文白话长句）', en: '', syntax: 'prose' },
            { id: 'sd', zh: 'Stable Diffusion / SDXL（附负面词）', en: '', syntax: 'sd' },
            { id: 'niji', zh: 'Niji 6（二次元 / 插画专项）', en: '--niji 6 --style raw', syntax: 'mj' }
          ]
        },
        {
          key: 'style',
          label: '艺术风格（16 种）',
          groups: [
            {
              label: '写实与摄影',
              values: [
                { id: 'doc_photo', zh: '纪实大师摄影', en: 'candid editorial documentary photograph, natural tonal range' },
                { id: 'film_portrait', zh: '复古胶片人像（Portra 400）', en: '35mm analog photograph on Kodak Portra 400, gentle natural grain, warm skin tones' },
                { id: 'studio_still', zh: '商业棚拍静物', en: 'clean commercial still life photography, controlled softbox reflection, true material color' },
                { id: 'street_snap', zh: '街头纪实抓拍', en: 'unposed street photography snapshot, candid gesture, raw urban atmosphere' }
              ]
            },
            {
              label: '插画与绘画',
              values: [
                { id: 'anime_clean', zh: '日系动画插画', en: 'refined Japanese anime illustration, clean delicate linework, soft atmospheric shading' },
                { id: 'ghibli_paint', zh: '吉卜力手绘背景', en: 'hand-painted gouache anime background, lush painterly foliage, warm nostalgic light' },
                { id: 'watercolor', zh: '童话水彩绘本', en: 'storybook watercolor and colored pencil illustration on cold-press textured paper' },
                { id: 'oil_impasto', zh: '古典厚涂油画', en: 'expressive impasto oil painting, visible bristle brushwork, muted gallery palette' },
                { id: 'concept_art', zh: '赛博/科幻概念原画', en: 'grounded sci-fi concept art, painterly architectural detail, atmospheric haze' },
                { id: 'minimal_flat', zh: '极简扁平杂志插画', en: 'editorial minimal flat vector illustration, restrained limited palette, tactile paper grain' },
                { id: 'ink_sketch', zh: '黑白钢笔速写', en: 'expressive black fountain-pen ink sketch with loose cross-hatching on cream sketchbook paper' }
              ]
            },
            {
              label: '东方与国风',
              values: [
                { id: 'gongbi', zh: '新中式工笔重彩', en: 'modern Chinese gongbi ink-and-mineral-color painting, fine silk texture, restrained gold accents' },
                { id: 'shuimo', zh: '水墨写意留白', en: 'minimalist Chinese sumi-e ink wash painting on raw xuan paper, generous negative space' },
                { id: 'dunhuang', zh: '敦煌壁画矿物彩', en: 'weathered Dunhuang mural style, earthy ochre and malachite mineral pigments, aged plaster texture' }
              ]
            },
            {
              label: '立体与材质',
              values: [
                { id: 'soft_3d', zh: '柔和 3D 盲盒/毛绒', en: 'tactile 3D render with matte clay, felt, and soft plush micro-textures, soft studio lighting' },
                { id: 'clay_tilt', zh: '微缩粘土移轴模型', en: 'handcrafted polymer clay miniature diorama, subtle fingerprint texture, tilt-shift lens' }
              ]
            }
          ]
        },
        {
          key: 'composition',
          label: '构图与景别（12 种）',
          groups: [
            {
              label: '标准景别',
              values: [
                { id: 'ecu', zh: '大特写（ECU）', en: 'extreme close-up isolating one crisp tactile detail' },
                { id: 'cu', zh: '特写（CU）', en: 'intimate close-up framing the subject tightly, 85mm shallow depth of field' },
                { id: 'mcu', zh: '近景（MCU）', en: 'medium close-up capturing expression and immediate hand/object context' },
                { id: 'ms', zh: '中景（MS）', en: 'balanced medium shot showing full upper action within its environment' },
                { id: 'ls', zh: '全景（LS）', en: 'full long shot placing the entire subject naturally inside the surrounding space' },
                { id: 'els', zh: '大远景（ELS）', en: 'expansive extreme long shot emphasizing scale and open horizon' }
              ]
            },
            {
              label: '视角与构图',
              values: [
                { id: 'low_angle', zh: '低角度仰拍', en: 'low-angle upward perspective adding quiet presence and foreground ground line' },
                { id: 'high_angle', zh: '高角度俯拍', en: 'elevated high-angle downward view revealing floor layout and context' },
                { id: 'flat_lay', zh: '俯拍平铺（Flat-lay）', en: 'strict 90-degree overhead flat-lay arrangement with clean breathing space' },
                { id: 'ots', zh: '过肩视角（OTS）', en: 'over-the-shoulder candid framing using a soft foreground shoulder to pull focus' },
                { id: 'rule3', zh: '三分法引导线', en: 'off-center rule-of-thirds composition with natural leading lines' },
                { id: 'sym', zh: '居中对称美学', en: 'calm centered symmetrical composition with aligned vertical lines' }
              ]
            }
          ]
        },
        {
          key: 'ratio',
          label: '画幅比例',
          values: [
            { id: '3:4', zh: '3:4 小红书 / 竖版图文', en: '--ar 3:4' },
            { id: '4:5', zh: '4:5 社交人像 / 海报', en: '--ar 4:5' },
            { id: '16:9', zh: '16:9 横屏壁纸 / 封面', en: '--ar 16:9' },
            { id: '9:16', zh: '9:16 手机全屏竖图', en: '--ar 9:16' },
            { id: '1:1', zh: '1:1 方形主图 / 头像', en: '--ar 1:1' }
          ]
        }
      ],
      boosterGroups: [
        { id: 'light', label: '光影与氛围' },
        { id: 'texture', label: '材质与镜头' },
        { id: 'framing', label: '构图与约束' }
      ],
      boosters: [
        { id: 'window_light', group: 'light', zh: '斜射窗口自然光', en: 'directional angled natural window light casting soft shadows' },
        { id: 'rim', group: 'light', zh: '克制逆光轮廓', en: 'subtle backlit rim outlining hair and edges' },
        { id: 'tyndall', group: 'light', zh: '柔和丁达尔光束', en: 'faint soft sunbeams cutting through light dust' },
        { id: 'golden_cool', group: 'light', zh: '低饱和冷暖色温', en: 'muted warm highlights balanced with cool neutral shadows' },
        { id: 'film_grain', group: 'texture', zh: '细微胶片颗粒', en: 'fine natural 35mm film grain, gentle highlight roll-off' },
        { id: 'imperfect', group: 'texture', zh: '生活磨损小瑕疵', en: 'authentic surface scuffs, tiny creases, non-sterile lived-in realism' },
        { id: 'macro_tex', group: 'texture', zh: '真实肌理与反光', en: 'physically accurate matte/gloss roughness and tactile grain' },
        { id: 'depth_blur', group: 'texture', zh: '自然浅景深虚化', en: 'natural lens bokeh separating midground subject cleanly' },
        { id: 'negative_space', group: 'framing', zh: '大面积留白便排版', en: 'generous quiet negative space suitable for editorial text layout' },
        { id: 'foreground', group: 'framing', zh: '虚化前景层次', en: 'soft out-of-focus foreground element framing depth' },
        { id: 'no_text', group: 'framing', zh: '画面严禁文字水印', en: 'no text, no watermark, no logos' },
        { id: 'true_hands', group: 'framing', zh: '人物手部自然比例', en: 'natural hand anatomy and relaxed believable posture' }
      ],
      scenePacks: [
        {
          id: 'img_cat_mouse',
          label: '橘猫伏击',
          keywords: ['橘猫', '猫', '老鼠', 'cat', 'mouse'],
          requireAllGroups: [['猫', '橘猫', 'cat'], ['鼠', '老鼠', 'mouse']],
          subjectZh: '一只略微圆润的橘白家猫伏低身体贴住旧木地板，琥珀色瞳孔聚拢锁住前方墙根，胡须前张、右前爪微微离地，停在即将扑出的那一瞬；几尺外一只灰褐色小鼠贴着踢脚线短暂停步。',
          subjectEn: 'A slightly round ginger-and-white tabby cat crouches flat on worn floorboards, amber eyes locked ahead, whiskers spread, right front paw hovering just before a pounce; a tiny grey-brown mouse freezes briefly along the baseboard.',
          envZh: '老式厨房一角，松木地板带着细浅划痕与哑光油渍，墙角斜倚旧陶罐；前景边缘有虚化的木椅腿拉出偷拍般的纵深。',
          envEn: 'A quiet rustic kitchen corner with lightly scratched pine floorboards and an old ceramic jar against the wall; a blurred chair leg edges the foreground.',
          beatsZh: '视点压低到与猫眼齐平，利用地板木纹引导视线落到前爪与老鼠之间的空隙。',
          beatsEn: 'Eye-level floor perspective using plank lines to lead directly across the tension gap between paws and mouse.',
          microZh: '背毛边沿在斜光里透出清晰细毛，浮尘落在光束里，地板缝隙保留自然阴影。',
          microEn: 'Stray fur catches raking window light, faint dust lingers in the air, authentic seam shadows between planks.',
          extraZh: '模糊、畸形肢体、多余爪子、面部扭曲、塑料毛发、过饱和荧光色、文字水印',
          extraEn: 'blurry, extra paws, deformed anatomy, plastic fur, oversaturated neon, garbled text, watermark'
        },
        {
          id: 'img_product',
          label: '商业静物产品',
          keywords: ['陶瓷', '咖啡杯', '耳机', '护肤品', '香水', '产品', '静物', '商业', '杯子', '瓶子'],
          subjectZh: '主体器物比例利落，哑光釉面或磨砂金属表面带有细微颗粒肌理，高光柔和过渡而非死白反射。',
          subjectEn: 'Hero object with clean balanced proportions, authentic matte glaze or fine brushed metal texture, soft controlled specular roll-off.',
          envZh: '摆在带天然气孔的浅米洞石或微皱亚麻布上，旁边只放一件克制配角（例如干枝或小勺），背景墙面留出大片干净呼吸感。',
          envEn: 'Placed on porous pale travertine stone or softly creased linen with one minimal companion prop and generous uncluttered wall space.',
          beatsZh: '自然侧窗光投下边缘略柔的斜影，保留上方或一侧空间方便排版。',
          beatsEn: 'Soft directional window light casting a gentle angled shadow, leaving clean space along the top or side for typography.',
          microZh: '可见细腻釉面凹凸与真实接触阴影，无多余棚拍廉价倒影。',
          microEn: 'Fine glaze micro-relief and accurate soft contact shadows where base meets stone.',
          extraZh: '廉价塑料反光、杂乱道具、变形Logo文字、过曝死白、色彩失真、水印',
          extraEn: 'cheap plastic sheen, cluttered props, garbled logo text, blown highlights, muddy shadows, watermark'
        },
        {
          id: 'img_fantasy_arch',
          label: '东方奇幻建筑',
          keywords: ['书店', '云海', '灯笼', '古风', '城堡', '悬浮', '建筑', '古镇', '神殿'],
          subjectZh: '一座结构扎实的旧木构楼阁依悬崖或云层错落而建，风化青瓦、雕花格栅窗与几盏微微发黄的纸灯笼错落排布，木柱和石阶交界处有真实衔接痕迹。',
          subjectEn: 'A grounded timber pavilion built across layered cloud-wrapped stone ledges, weathered grey tiles, carved lattice windows, and a handful of warm amber paper lanterns tucked under deep eaves.',
          envZh: '傍晚蓝灰色天幕下翻涌着低沉云海，远峰只露淡墨般轮廓，冷空气衬托窗内透出的微小暖光。',
          envEn: 'Billowing dusk clouds beneath a cool slate-blue sky, distant peaks fading softly into mist, tiny warm window light glowing against cool twilight air.',
          beatsZh: '用近处松枝或云层边缘作遮挡前景，衬托木屋与石阶的真实尺度。',
          beatsEn: 'Framed past a soft edge of drifting cloud or pine branch to ground monumental architectural scale.',
          microZh: '纸灯笼光晕温柔晕染到湿木檐下，瓦片边缘保留岁月苔痕与细微起伏。',
          microEn: 'Lantern light diffuses gently beneath damp eaves, faint lichen and uneven wear visible across roof tiles.',
          extraZh: '现代电线杆、歪斜透视、糊成一团的窗户、荧光塑料色、文字水印',
          extraEn: 'modern power lines, warped perspective, melted window grids, neon oversaturation, watermark'
        },
        {
          id: 'img_street_portrait',
          label: '街角人像抓拍',
          keywords: ['便利店', '年轻人', '女孩', '少年', '男孩', '人像', '风衣', '豆浆', '街头', '穿搭', '女孩'],
          subjectZh: '穿微皱卡其色长风衣的年轻人站在玻璃门旁，低头微微哈气接过热饮纸杯，神态自然放松而非对着镜头摆拍；肩头挎着一只略旧的帆布托特包。',
          subjectEn: 'A young person in a lightly creased khaki trench coat stands beside a glass storefront door, head tilted naturally as they hold a warm paper cup, unposed relaxed posture, worn canvas tote slung over one shoulder.',
          envZh: '清晨七点的城市街角便利店门口，玻璃门内亮着暖白日光灯，人行道砖缝带着昨夜未干的浅色水痕，远处停着一辆略虚化的通勤自行车。',
          envEn: 'Outside a quiet corner convenience store at 7 a.m., pale fluorescent warmth inside the glass door, damp sidewalk seam lines from overnight rain, a blurred commuter bike parked down the block.',
          beatsZh: '平视纪实抓拍距离，像路人隔着几步自然按下快门。',
          beatsEn: 'Natural eye-level candid framing captured from a comfortable pedestrian distance.',
          microZh: '保留真实皮肤纹理与碎发细节，玻璃上重叠轻微街道倒影。',
          microEn: 'Honest skin texture, stray hairs catching morning air, subtle street reflections layered across the shop glass.',
          extraZh: '网红假面磨皮、僵硬摆拍、畸形手指、乱码招牌文字、过分美颜塑料感',
          extraEn: 'airbrushed plastic skin, stiff pose, extra fingers, garbled signage text, overly smoothed beauty filter'
        },
        {
          id: 'img_scifi_pet',
          label: '科幻趣味宠物',
          keywords: ['宇航服', '柴犬', '火星', '太空', '月球', '星球', 'astronaut', 'mars'],
          subjectZh: '一只表情认真略带憨气的柴犬穿着略显宽大、膝肘处沾有红褐色星尘的旧式宇航服，头盔面罩微微反光，站在碎石坡地上侧头望向远空。',
          subjectEn: 'An earnest slightly goofy Shiba Inu wearing a bulky weathered spacesuit dusted with reddish soil at the knees and cuffs, visor carrying a faint soft reflection, standing on a rocky slope looking toward the horizon.',
          envZh: '粗粝真实的红褐色火星丘陵与散落风化岩块，漆黑天幕边缘挂着一颗很小却清晰的淡蓝色地球。',
          envEn: 'Rough rust-colored Martian terrain strewn with wind-carved rocks, a small crisp pale-blue Earth suspended near the horizon in a dark clear sky.',
          beatsZh: '低角度微微仰拍，让小狗轮廓与远处地平线形成寂静又可爱的尺度反差。',
          beatsEn: 'Subtle low angle placing the small dog silhouette against a vast quiet horizon for gentle humor and scale.',
          microZh: '宇航服帆布褶皱与拉链扣件纹理清晰，面罩边缘映出火星地面橘灰反光。',
          microEn: 'Realistic creased suit fabric, dusty seams and latches, subtle orange terrain bounce across the curved visor.',
          extraZh: '多余四肢、卡通塑料光泽、错位头盔结构、背景文字、低清糊边',
          extraEn: 'extra limbs, cheap glossy cartoon plastic, broken helmet geometry, text, blurry edges'
        },
        {
          id: 'img_landscape_calm',
          label: '清晨山野风光',
          keywords: ['山', '湖', '森林', '草原', '雪山', '海边', '晨雾', '公路', '日出', '日落'],
          subjectZh: '一条微弯的石子乡间小径穿过挂着晨露的矮草坡，远方山脊轮廓一层层浸在浅灰蓝色的谷雾里，太阳刚越过东侧山口在草尖洒下薄薄一层暖光。',
          subjectEn: 'A narrow gravel track curving gently across dew-damp meadow grass, layered mountain ridges resting in pale blue-grey valley fog as early sunlight brushes just the tips of the grass.',
          envZh: '空气通透微凉，没有刻意加浓的彩虹滤镜，保留自然真实的灰调天空与低饱和草木绿色。',
          envEn: 'Crisp cool morning air without artificial HDR saturation, honest pale sky tones and understated olive-green foliage.',
          beatsZh: '前景碎石小路作自然引导线，把视线平静引向远山雾带。',
          beatsEn: 'Gravel track leads the eye smoothly from lower foreground into quiet misty ridges.',
          microZh: '草叶与碎石表面带着细微潮气，远处树线受空气散射自然变淡。',
          microEn: 'Fine damp sheen on blades and pebbles, authentic atmospheric fade across distant tree lines.',
          extraZh: '过度HDR、荧光绿草坪、死白天空、假云朵、水印',
          extraEn: 'over-processed HDR, neon green grass, clipped white sky, artificial clouds, watermark'
        }
      ]
    },

    marketing: {
      name: '文案推荐',
      supportsLang: true,
      placeholder: '例如：一款主打零糖低卡的桂花乌龙气泡茶，夏季新品上线',
      dailyPlaceholder: '例如：周五下班提前十分钟走到地铁口，买到一个热乎乎的烤红薯',
      tip: '直接生成可复制发布的小红书、微博、Instagram 或朋友圈成稿文案（不再输出提示词）。',
      dailyTip: '国内平台默认输出纯中文成稿，切到 Instagram（INS）时可自由切换「中 / EN / 双语」。',
      examples: [
        '一款主打零糖低卡的桂花乌龙气泡茶，夏季新品上线',
        '面向独居年轻人的静音桌面迷你咖啡机，定价 299 元',
        '社区烘焙店周末推出手工可颂买一送一活动',
        '帮大学生整理期末笔记的轻量效率工具，免费试用'
      ],
      dailyExamples: [
        '周五下班提前十分钟走到地铁口，买到一个热乎乎的烤红薯',
        '家里那只橘猫把我的耳机藏进鞋柜，找了二十分钟才发现',
        '下雨天窝在阳台上听雨，结果咖啡凉了一半才想起来喝',
        '三十岁以后发现，晚饭少吃两口比喝十杯养生茶都管用'
      ],
      dailyScenePacks: [
        {
          id: 'daily_commute_sweetpotato',
          keywords: ['下班', '地铁', '通勤', '烤红薯', '红薯', '路边', '晚高峰', '周五'],
          shortZh: '提前十分钟出门，在地铁口买到了热乎乎的烤红薯。',
          midZh: '剥开焦脆的皮，热气扑在手指上，风好像都没那么冷了。忙了一整周，这种不用排队的小运气其实挺管用。',
          detailZh: '街边摊主特意挑了个偏软心大的，用旧牛皮纸袋裹了两层。捧着它一路走去进站口，整节车厢里就我手里暖烘烘的。',
          enShort: 'Caught the early train home and grabbed a hot roasted sweet potato by the station.',
          enMid: 'Warm paper bag in cold hands, quiet relief after a long week. Small luck is still luck.'
        },
        {
          id: 'daily_pet_trouble',
          keywords: ['猫', '橘猫', '狗', '宠物', '耳机', '鞋柜', '抓', '掉毛', '铲屎'],
          shortZh: '找了二十分钟的耳机，最后在猫窝旁的鞋柜里发现了。',
          midZh: '某位当事人正趴在阳光最好的地毯角眯眼打呼，连耳朵都没动一下，一副“跟我毫无关系”的理直气壮。',
          detailZh: '耳机仓上还多了两道浅浅的牙印。原本准备严肃教育两句，结果它伸了个长长的懒腰往我脚边一靠，算了，没原则这事儿我早就认了。',
          enShort: 'Spent twenty minutes hunting for my earbuds—found them tucked inside the shoe cabinet by the cat.',
          enMid: 'The prime suspect is curled up in a sunbeam, completely unbothered.'
        },
        {
          id: 'daily_rain_coffee',
          keywords: ['下雨', '雨天', '阳台', '咖啡', '听雨', '发呆', '茶', '周末', '阴天'],
          shortZh: '窗外下着细雨，坐着听了一会儿，咖啡凉了一半才想起来喝。',
          midZh: '凉掉的美式微酸，反而比刚泡好时更适合阴天。平时总嫌时间过得急，偶尔发十分钟呆其实一点也不算浪费。',
          detailZh: '玻璃栏杆上挂着一排细水珠，楼下街道偶尔驶过一辆车，轮胎碾过积水发出轻闷的沙沙声。什么事都没急着处理，居然睡了个踏实的午觉。',
          enShort: 'Listened to the rain from the balcony and forgot my coffee until it turned cool.',
          enMid: 'Honestly, lukewarm coffee fits a slow rainy afternoon better anyway.'
        },
        {
          id: 'daily_life_insight',
          keywords: ['三十岁', '长大', '晚饭', '养生', '熬夜', '睡觉', '发现', '年纪', '工作'],
          shortZh: '越来越觉得，晚饭少吃两口、早点关灯，比折腾十种养生法都管用。',
          midZh: '以前总想找什么立竿见影的办法把状态拉回来，后来发现真正稳住人的，大多是睡够七小时、好好吃饭这些最朴素的小事。',
          detailZh: '昨晚十一点前把手机丢到客厅充电，今天醒来居然没等闹钟响。很多纠结其实不用想出答案，先睡一觉第二天就轻了一半。',
          enShort: 'Turns out eating a lighter dinner and turning off the lights early beats every complex wellness hack.',
          enMid: 'Most days are steadied by the simplest habits we keep overlooking.'
        }
      ],
      options: [
        {
          key: 'platform',
          label: '发布平台',
          values: [
            { id: 'xhs', zh: '小红书图文' },
            { id: 'weibo', zh: '微博' },
            { id: 'ins', zh: 'Instagram（INS）' },
            { id: 'moments', zh: '微信朋友圈 / 社群' },
            { id: 'douyin', zh: '抖音 / 视频号口播' }
          ]
        },
        {
          key: 'audience',
          label: '目标受众',
          values: [
            { id: 'young_pro', zh: '职场青年 / 通勤族' },
            { id: 'genz', zh: '大学生 / 年轻玩家' },
            { id: 'family', zh: '注重品质的家庭' },
            { id: 'lifestyle', zh: '喜欢实用审美的白领' }
          ]
        },
        {
          key: 'goal',
          label: '内容侧重',
          values: [
            { id: 'viral', zh: '自然种草与收藏' },
            { id: 'convert', zh: '引导下单或尝鲜' },
            { id: 'brand', zh: '突出质感与特色' },
            { id: 'lead', zh: '引导私信 / 到店' }
          ]
        },
        {
          key: 'tone',
          label: '语气口吻',
          values: [
            { id: 'authentic', zh: '熟人真实安利' },
            { id: 'restrained', zh: '克制平实、重细节' },
            { id: 'contrast', zh: '直击痛点、前后对比' },
            { id: 'data', zh: '客观理性、重体验' }
          ]
        }
      ],
      dailyOptions: [
        {
          key: 'persona',
          label: '人物设定（人设）',
          values: [
            { id: 'gentle', zh: '克制温柔的生活记录者' },
            { id: 'worker', zh: '冷幽默自嘲打工人' },
            { id: 'cat', zh: '嘴硬心软猫奴' },
            { id: 'minimal', zh: '极简审美日常控' },
            { id: 'curious', zh: '爱观察细节的科普博主' },
            { id: 'traveler', zh: '随性松弛的出行者' },
            { id: 'custom', zh: '使用下方自定义人设' }
          ]
        },
        {
          key: 'topic',
          label: '推文主题',
          values: [
            { id: 'daily', zh: '日常碎碎念 / 小事记录' },
            { id: 'mood', zh: '当下心情随笔' },
            { id: 'photo', zh: '随手拍配文（短小留白）' },
            { id: 'rant', zh: '轻度吐槽 / 反差搞笑' },
            { id: 'view', zh: '一个微小观点分享' },
            { id: 'greet', zh: '早安 / 晚安短句' }
          ]
        },
        {
          key: 'channel',
          label: '发布平台',
          values: [
            { id: 'xhs', zh: '小红书图文' },
            { id: 'weibo', zh: '微博' },
            { id: 'ins', zh: 'Instagram（INS）' },
            { id: 'moments', zh: '微信朋友圈' },
            { id: 'bili', zh: 'B站动态 / 即刻' }
          ]
        },
        {
          key: 'rhythm',
          label: '表达节奏',
          values: [
            { id: 'short', zh: '短句留白、点到为止' },
            { id: 'detail', zh: '白描小物件与时间' },
            { id: 'wry', zh: '带一点自嘲和口语感' },
            { id: 'calm', zh: '平静克制、不讲道理' }
          ]
        }
      ],
      boosterGroups: [
        { id: 'hook', label: '标题与开头' },
        { id: 'body', label: '互动与配图' },
        { id: 'safe', label: '风格约束' }
      ],
      boosters: [
        { id: 'ab_titles', group: 'hook', zh: '顶部附 3 个备选标题' },
        { id: 'compare', group: 'hook', zh: '加入前后对比细节' },
        { id: 'short_lines', group: 'body', zh: '短句分段易读' },
        { id: 'comments', group: 'body', zh: '附评论区互动话术' },
        { id: 'visual', group: 'body', zh: '附实拍配图建议' },
        { id: 'no_hype', group: 'safe', zh: '克制去硬广味' },
        { id: 'no_preach', group: 'safe', zh: '结尾自然收住不喊口号' }
      ],
      dailyBoosterGroups: [
        { id: 'voice', label: '节奏与篇幅' },
        { id: 'detail', label: '画面与互动' },
        { id: 'safe', label: '去 AI 味' }
      ],
      dailyBoosters: [
        { id: 'short_lines', group: 'voice', zh: '短句换行有呼吸感' },
        { id: 'three_versions', group: 'voice', zh: '附一版更短配图句' },
        { id: 'light_humor', group: 'voice', zh: '带一点轻冷幽默' },
        { id: 'object_anchor', group: 'detail', zh: '自然融入时间与小细节' },
        { id: 'photo_tip', group: 'detail', zh: '附随手拍构图建议' },
        { id: 'no_hype', group: 'safe', zh: '零网感套话' },
        { id: 'no_preach', group: 'safe', zh: '结尾留白不鸡汤' },
        { id: 'no_emoji_spam', group: 'safe', zh: '克制不用花哨 Emoji' }
      ],
      scenePacks: [
        {
          id: 'mkt_food',
          label: '食品饮品',
          keywords: ['茶', '气泡', '饮料', '咖啡', '零食', '烘焙', '可颂', '蛋糕', '饮品', '美食'],
          subjectZh: '冰镇开盖那一刻香气很清爽，入口不腻、喝完嘴里没有粘糊糊的甜感，下午三点犯困或者吃完重口午饭来一口刚刚好。',
          subjectEn: 'Crisp on the first sip, light and clean without any heavy syrupy aftertaste—easy to reach for during a slow afternoon.',
          envZh: '平时想喝点带味道的，又怕太甜太腻；试了一圈下来，这种清爽耐喝的反而最常留在桌面手边。',
          beatsZh: '味道干净、负担轻，放办公室冰箱或出门随手塞包里都合适。',
          tagsZh: ['#好喝不腻', '#日常饮品', '#美食分享', '#下午茶灵感'],
          tagsEn: ['#dailybrew', '#refreshingdrink', '#minimalfood', '#smallpleasures'],
          microZh: '实拍建议：靠窗自然光拍杯壁水珠或冰块特写，桌面只留这一件主体。',
          extraZh: '评论区暖场：“你们平时下午犯困更爱喝冰美式还是带气泡的茶？”'
        },
        {
          id: 'mkt_gadget',
          label: '小家电与数码',
          keywords: ['咖啡机', '家电', '耳机', '数码', '静音', '迷你', '桌面', '智能', '喂食器', '硬件'],
          subjectZh: '占地不到一张 A4 纸，早上开机声音克制不吵人，操作就一两步，用完冲一下滤网就收好，不会沦为台面吃灰摆设。',
          subjectEn: 'Compact enough for a tight desk, quiet in the early morning, and simple enough to clean in under a minute.',
          envZh: '以前租房空间小，买大家电嫌占地方、点外卖又贵又慢；换了这种顺手的桌面小件，每天早起确实省心不少。',
          beatsZh: '省下的不是多夸张的大钱，而是每天早上不用等待、也不用担心吵醒室友的那点轻松。',
          tagsZh: ['#桌面好物', '#独居生活', '#实用小家电', '#生活效率'],
          tagsEn: ['#desksetup', '#smallappliances', '#simpleliving', '#dailygear'],
          microZh: '实拍建议：拍一张放手边比例对比图（旁边放普通马克杯），顺便留 3 秒真实环境音。',
          extraZh: '评论区暖场：“小户型/租房党觉得桌面最不能省的一件小家电是什么？”'
        },
        {
          id: 'mkt_store',
          label: '线下门店活动',
          keywords: ['门店', '烘焙店', '咖啡店', '餐厅', '买一送一', '周末', '探店', '到店', '核销'],
          subjectZh: '刚出炉那一批外皮酥脆、切开层理分明，热着吃带着淡淡黄油麦香；这次周末活动正好趁早上人少顺路带两份。',
          subjectEn: 'Fresh from the oven with crisp flaky layers and a warm buttery aroma—worth stopping by early before the weekend rush.',
          envZh: '周末不想去大商场排长队，在社区街角找家安静小店打包一份早点回家慢慢吃，舒服很多。',
          beatsZh: '去之前建议留意出炉时段，想挑齐口味尽量上午早点去，顺手拉上住附近的朋友刚好拼单。',
          tagsZh: ['#周末去哪儿', '#社区小店', '#烘焙探店', '#面包脑袋'],
          tagsEn: ['#neighborhoodbakery', '#weekendmorning', '#freshbaked', '#localfind'],
          microZh: '实拍建议：拍店门口街景 + 手拿牛皮纸袋刚出炉的特写，自然光线不用滤镜。',
          extraZh: '评论区暖场：“有没有同样喜欢周末一早去买刚出炉面包的朋友？”'
        },
        {
          id: 'mkt_tool',
          label: '软件与效率工具',
          keywords: ['工具', 'App', '软件', '笔记', '复习', '效率', '课程', '插件', '网站', 'AI'],
          subjectZh: '界面干净没有一堆花里胡哨的弹窗，打开就能直接用，把原本散落在好几个地方的碎片资料理顺成一条清晰目录。',
          subjectEn: 'Clean, zero-clutter workflow that opens fast and brings scattered notes into one calm, searchable view.',
          envZh: '试过不少功能大而全的软件，最后往往花两小时研究怎么配置、没开始干活就先放弃了；轻一点的工具反而能坚持天天用。',
          beatsZh: '上手基本零门槛，先拿一个手头正在进行的小任务试 3 分钟，顺手了再慢慢搬更多东西进来。',
          tagsZh: ['#实用工具', '#效率分享', '#极简软件', '#宝藏网站'],
          tagsEn: ['#productivitytools', '#minimalworkflow', '#usefulapp', '#worksmart'],
          microZh: '实拍建议：手机或电脑直拍真实使用画面，配一句简洁大白话标注最省事的那一步。',
          extraZh: '评论区暖场：“你用最久、从来没卸载过的一个轻量化小工具是什么？”'
        }
      ]
    },

    story: {
      name: '故事创作',
      supportsLang: false,
      placeholder: '例如：一只总爱偷听人类秘密的老橘猫，某天在楼道发现一封三十年前的信',
      tip: '故事栏保持高质量 AI 创作提示词模式：先锁人物目标与场景细节，再要求 AI 避开煽情套话、留白收尾。',
      examples: [
        '一只总爱偷听人类秘密的老橘猫，某天在楼道发现一封三十年前的信',
        '时间能像零钱一样拆零交易的小镇，修表匠替陌生人留住了一个傍晚',
        '两个陌生人在暴雨停运的末班高铁上，错拿了对方装着秘密的旧行李箱',
        '凌晨三点才亮灯的巷口面馆，客人可以拿一件忘不掉的小事换一碗面'
      ],
      options: [
        {
          key: 'genre',
          label: '故事题材',
          values: [
            { id: 'healing', zh: '都市微奇幻 / 温暖日常' },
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
            { id: 'third_limited', zh: '第三人称限知视角' },
            { id: 'first', zh: '第一人称独白' },
            { id: 'dual', zh: '双视角交替' },
            { id: 'animal', zh: '动物/非人类观察视角' }
          ]
        },
        {
          key: 'mood',
          label: '情感基调',
          values: [
            { id: 'warm', zh: '温柔克制、余韵留白' },
            { id: 'tense', zh: '紧凑悬念、层层剥茧' },
            { id: 'witty', zh: '机智俏皮、节奏明快' },
            { id: 'poetic', zh: '平实细腻、画面感强' }
          ]
        },
        {
          key: 'length',
          label: '篇幅与形式',
          values: [
            { id: 'short', zh: '1500 字左右短篇小说' },
            { id: 'micro', zh: '600–800 字微小说' },
            { id: 'outline', zh: '三幕大纲 + 分场表' },
            { id: 'script', zh: '绘本 / 短片分镜稿' }
          ]
        }
      ],
      boosterGroups: [
        { id: 'char', label: '人物与潜台词' },
        { id: 'sense', label: '感官与细节' },
        { id: 'plot', label: '伏笔与节奏' }
      ],
      boosters: [
        { id: 'subtext', group: 'char', zh: '对话藏有潜台词', },
        { id: 'flaw', group: 'char', zh: '给主角一个真实小缺点' },
        { id: 'sensory', group: 'sense', zh: '强化气味/声音/光线细节' },
        { id: 'prop', group: 'sense', zh: '贯穿全文的核心旧物件' },
        { id: 'twist', group: 'plot', zh: '结尾反转且前面有伏笔' },
        { id: 'open_end', group: 'plot', zh: '克制留白、不说教总结' },
        { id: 'pacing', group: 'plot', zh: '短句快节奏适合手机阅读' }
      ],
      scenePacks: [
        {
          id: 'story_cat_secret',
          label: '动物观察与旧信',
          keywords: ['猫', '橘猫', '动物', '秘密', '信', '公寓', '偷听'],
          subjectZh: '通过猫的嗅觉、听觉和低视角观察人情冷暖，不让猫开口讲大道理，而是靠它叼东西、趴门槛、甩尾巴这些真实习性推动线索。',
          envZh: '老旧但整洁的城市居民楼道：晒得到太阳的水泥窗台、傍晚飘出的菜香、每扇门后不同的脚步声。',
          beatsZh: '一只不起眼的旧信封引出两代住户没说出口的遗憾，收尾留在安静而轻盈的和解。',
          microZh: '旧信封上的邮戳或折痕在开头、中段、结尾各出现一次，承载不同信息。',
          extraZh: '“先用三句话列出公寓里 3 位住户的小秘密，再展开正文。”'
        },
        {
          id: 'story_time_scifi',
          label: '时间交易/轻科幻',
          keywords: ['时间', '未来', '货币', '修表', '机器人', 'AI', '记忆', '科幻'],
          subjectZh: '用日常化规则（时间余额、旧表走慢三分钟）带出设定，把重心放在普通人的取舍与温度上，不堆砌术语。',
          envZh: '新旧混杂的近未来街角：玻璃高楼影子下藏着一间满是发条声的小维修铺。',
          beatsZh: '日常规则 → 一次破例 → 交易背后的真实隐情 → 克制而有余韵的代价与告别。',
          microZh: '核心道具（一枚走慢三分钟的旧怀表）三次出现，含义逐步变化。',
          extraZh: '“把规则设定融进前 300 字动作和对话里，不要单独写背景介绍。”'
        },
        {
          id: 'story_rain_mystery',
          label: '雨夜悬疑/偶遇',
          keywords: ['暴雨', '雨夜', '高铁', '列车', '行李箱', '凌晨', '面馆', '陌生人', '失踪'],
          subjectZh: '在封闭或半封闭的雨夜空间里，让两个防备心很重的人因一次错位产生交集。',
          envZh: '雨点砸在玻璃门上的深夜站台或小面馆，白灯与水汽交织出清晰时间压迫感。',
          beatsZh: '错位开局 → 小物件露破绽 → 彼此试探 → 反转后建立微妙信任。',
          microZh: '让角色的嘴上理由和手部小动作（攥拉链、频看手机时间）形成微妙矛盾。',
          extraZh: '“前半段埋 2 个看似随口带过、结尾回看才恍然大悟的细节。”'
        }
      ]
    }
  }
};
