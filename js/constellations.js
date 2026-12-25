/* eslint-disable no-unused-vars */
/**
 * ゆうまの ほしぞら たんけん — 星座データ（全13星座・4季節）
 * classic <script> で window.HoshizoraData を公開（file:// でも動作）
 */
(function () {
  'use strict';

  const SEASONS = [
    {
      id: 'winter',
      label: '冬',
      reading: 'ふゆ',
      emoji: '❄️',
      skyTop: '#040a1e',
      skyMid: '#0d224b',
      skyBottom: '#1c3563',
      horizon: '#09152b',
      accent: '#7dd3fc',
      subtitleHtml: '<ruby>冬<rt>ふゆ</rt></ruby>の <ruby>夜空<rt>よぞら</rt></ruby>は <ruby>空気<rt>くうき</rt></ruby>が すんで <ruby>星<rt>ほし</rt></ruby>が とっても <ruby>明<rt>あか</rt></ruby>るいよ！'
    },
    {
      id: 'spring',
      label: '春',
      reading: 'はる',
      emoji: '🌸',
      skyTop: '#080e24',
      skyMid: '#18244d',
      skyBottom: '#2d3763',
      horizon: '#121833',
      accent: '#f9a8d4',
      subtitleHtml: '<ruby>春<rt>はる</rt></ruby>は <ruby>北斗七星<rt>ほくとしちせい</rt></ruby>から「<ruby>春<rt>はる</rt></ruby>の<ruby>大曲線<rt>だいきょくせん</rt></ruby>」を たどってみよう！'
    },
    {
      id: 'summer',
      label: '夏',
      reading: 'なつ',
      emoji: '🌻',
      skyTop: '#060920',
      skyMid: '#131d47',
      skyBottom: '#242f5e',
      horizon: '#0c122e',
      accent: '#fde047',
      subtitleHtml: '<ruby>夏<rt>なつ</rt></ruby>の <ruby>天の川<rt>あまのがわ</rt></ruby>の そばに <ruby>輝<rt>かがや</rt></ruby>く「<ruby>夏<rt>なつ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>」を さがそう！'
    },
    {
      id: 'autumn',
      label: '秋',
      reading: 'あき',
      emoji: '🍁',
      skyTop: '#070a1c',
      skyMid: '#181e42',
      skyBottom: '#2c2b52',
      horizon: '#111329',
      accent: '#fdba74',
      subtitleHtml: '<ruby>秋<rt>あき</rt></ruby>は Wの<ruby>形<rt>かたち</rt></ruby>の カシオペヤ<ruby>座<rt>ざ</rt></ruby>と <ruby>大四辺形<rt>だいしへんけい</rt></ruby>が <ruby>目印<rt>めじるし</rt></ruby>だよ！'
    }
  ];

  const RANKS = [
    { min: 0, titleHtml: 'ほしぞら みならい', titlePlain: 'ほしぞら みならい', icon: '🌱' },
    { min: 3, titleHtml: 'せいざ たんけんか', titlePlain: 'せいざ たんけんか', icon: '🔭' },
    { min: 6, titleHtml: 'ぎんが パイロット', titlePlain: 'ぎんが パイロット', icon: '🚀' },
    { min: 10, titleHtml: 'うちゅう はかせ', titlePlain: 'うちゅう はかせ', icon: '🪐' },
    { min: 13, titleHtml: 'せいざ マスター', titlePlain: 'せいざ マスター', icon: '👑' }
  ];

  /**
   * 季節の目印（大三角・大四辺形など）
   * 各 vertices は { constellationId, starId }
   */
  const ASTERISMS = [
    {
      id: 'summer-triangle',
      season: 'summer',
      namePlain: '夏の大三角',
      nameHtml: '<ruby>夏<rt>なつ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>',
      color: '#fde047',
      vertices: [
        { constellationId: 'lyra', starId: 'vega' },
        { constellationId: 'cygnus', starId: 'deneb' },
        { constellationId: 'aquila', starId: 'altair' }
      ],
      closed: true
    },
    {
      id: 'winter-triangle',
      season: 'winter',
      namePlain: '冬の大三角（ベテルギウス・シリウス）',
      nameHtml: '<ruby>冬<rt>ふゆ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>ライン',
      color: '#7dd3fc',
      vertices: [
        { constellationId: 'orion', starId: 'betelgeuse' },
        { constellationId: 'canis-major', starId: 'sirius' }
      ],
      closed: false
    }
  ];

  const CONSTELLATIONS = [
    // ==================== 冬 (Winter) ====================
    {
      id: 'orion',
      season: 'winter',
      nameHtml: 'オリオン<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'オリオン座',
      latinName: 'Orion',
      emoji: '🏹',
      skyPos: { x: 0.48, y: 0.50, scale: 1.05 },
      stars: [
        {
          id: 'betelgeuse',
          x: 0.28, y: 0.22, mag: 1, color: '#ff9d6e',
          nameHtml: 'ベテルギウス', namePlain: 'ベテルギウス',
          distance: '約550光年',
          descHtml: '<ruby>赤<rt>あか</rt></ruby>く <ruby>輝<rt>かがや</rt></ruby>く とっても <ruby>大<rt>おお</rt></ruby>きな 1<ruby>等星<rt>とうせい</rt></ruby>だよ。<ruby>太陽<rt>たいよう</rt></ruby>の 700<ruby>倍<rt>ばい</rt></ruby>いじょうの <ruby>大<rt>おお</rt></ruby>きさ！'
        },
        {
          id: 'bellatrix',
          x: 0.72, y: 0.25, mag: 2, color: '#cfe4ff',
          nameHtml: 'ベラトリックス', namePlain: 'ベラトリックス',
          distance: '約250光年',
          descHtml: 'オリオンの <ruby>左肩<rt>ひだりかた</rt></ruby>で <ruby>青白<rt>あおじろ</rt></ruby>く ひかる 2<ruby>等星<rt>とうせい</rt></ruby>だよ。'
        },
        {
          id: 'alnitak',
          x: 0.39, y: 0.51, mag: 2, color: '#c8e1ff',
          nameHtml: 'アルニタク', namePlain: 'アルニタク',
          distance: '約1,260光年',
          descHtml: 'まんなかの「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」の <ruby>左<rt>ひだり</rt></ruby>はしに ある <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'alnilam',
          x: 0.50, y: 0.49, mag: 2, color: '#d8ecff',
          nameHtml: 'アルニラム', namePlain: 'アルニラム',
          distance: '約2,000光年',
          descHtml: '「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」の どまんなか！ <ruby>地球<rt>ちきゅう</rt></ruby>から とっても <ruby>遠<rt>とお</rt></ruby>いのに <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'mintaka',
          x: 0.61, y: 0.47, mag: 2, color: '#cfe4ff',
          nameHtml: 'ミンタカ', namePlain: 'ミンタカ',
          distance: '約1,200光年',
          descHtml: '「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」の <ruby>右<rt>みぎ</rt></ruby>はし。ほぼ ま<ruby>東<rt>ひがし</rt></ruby>から のぼって ま<ruby>西<rt>にし</rt></ruby>に しずむよ！'
        },
        {
          id: 'saiph',
          x: 0.31, y: 0.80, mag: 2, color: '#c5dfff',
          nameHtml: 'サイフ', namePlain: 'サイフ',
          distance: '約650光年',
          descHtml: 'オリオンの <ruby>右ひざ<rt>みぎひざ</rt></ruby>に あたる <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'rigel',
          x: 0.71, y: 0.77, mag: 1, color: '#9ed0ff',
          nameHtml: 'リゲル', namePlain: 'リゲル',
          distance: '約860光年',
          descHtml: '<ruby>青白<rt>あおじろ</rt></ruby>く キラキラ <ruby>輝<rt>かがや</rt></ruby>く 1<ruby>等星<rt>とうせい</rt></ruby>。<ruby>太陽<rt>たいよう</rt></ruby>よりずっと <ruby>熱<rt>あつ</rt></ruby>い <ruby>星<rt>ほし</rt></ruby>だよ！'
        }
      ],
      edges: [
        ['betelgeuse', 'bellatrix'],
        ['betelgeuse', 'alnitak'],
        ['bellatrix', 'mintaka'],
        ['alnitak', 'alnilam'],
        ['alnilam', 'mintaka'],
        ['alnitak', 'saiph'],
        ['mintaka', 'rigel'],
        ['saiph', 'rigel']
      ],
      illustration: [
        { type: 'circle', cx: 0.50, cy: 0.14, rx: 0.06, ry: 0.06 },
        { points: [[0.28, 0.22], [0.18, 0.13], [0.16, 0.08]] },
        { points: [[0.14, 0.09], [0.22, 0.10]] },
        { points: [[0.72, 0.25], [0.85, 0.28], [0.88, 0.40], [0.82, 0.52]] },
        { points: [[0.28, 0.22], [0.39, 0.51], [0.31, 0.80], [0.26, 0.89]] },
        { points: [[0.72, 0.25], [0.61, 0.47], [0.71, 0.77], [0.76, 0.88]] },
        { points: [[0.35, 0.52], [0.65, 0.46]] },
        { points: [[0.50, 0.50], [0.51, 0.67]] }
      ],
      summaryHtml: '<ruby>冬<rt>ふゆ</rt></ruby>の <ruby>夜空<rt>よぞら</rt></ruby>の キング！ ならんだ 3つの <ruby>星<rt>ほし</rt></ruby>「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」が <ruby>目印<rt>めじるし</rt></ruby>の かりうどの <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: '<ruby>南<rt>みなみ</rt></ruby>の <ruby>空<rt>そら</rt></ruby>で、3つの <ruby>星<rt>ほし</rt></ruby>が <ruby>同<rt>おな</rt></ruby>じ <ruby>間隔<rt>かんかく</rt></ruby>で ななめに ならんでいるところを さがそう。その まわりに <ruby>赤<rt>あか</rt></ruby>い ベテルギウスと <ruby>青<rt>あお</rt></ruby>い リゲルが <ruby>見<rt>み</rt></ruby>えるよ！',
      mythHtml: '<ruby>昔々<rt>むかしむかし</rt></ruby>、オリオンは <ruby>海<rt>うみ</rt></ruby>の <ruby>上<rt>うえ</rt></ruby>も あるけるほど <ruby>強<rt>つよ</rt></ruby>くて <ruby>大<rt>おお</rt></ruby>きな かりうどでした。でも、じまんばなしが すこし すぎたので <ruby>大<rt>おお</rt></ruby>きな サソリに おそわれてしまいます。<ruby>星<rt>ほし</rt></ruby>になってからも、さそり<ruby>座<rt>ざ</rt></ruby>が のぼってくると そっと にげるように しずんでいくのだよ。',
      funFactHtml: '<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>の <ruby>少<rt>すこ</rt></ruby>し <ruby>下<rt>した</rt></ruby>には、あたらしい <ruby>星<rt>ほし</rt></ruby>が うまれている「オリオン<ruby>大星雲<rt>だいせいうん</rt></ruby>」が かくれているよ！',
      ttsText: 'オリオン座。冬の夜空のキング！ならんだ3つの星、三つ星が目印のかりうどの星座だよ。赤い1等星ベテルギウスと、青白い1等星リゲルにかこまれていて、とても見つけやすいよ。'
    },
    {
      id: 'canis-major',
      season: 'winter',
      nameHtml: 'おおいぬ<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'おおいぬ座',
      latinName: 'Canis Major',
      emoji: '🐕',
      skyPos: { x: 0.78, y: 0.62, scale: 0.88 },
      stars: [
        {
          id: 'sirius',
          x: 0.50, y: 0.20, mag: 1, color: '#e6f5ff',
          nameHtml: 'シリウス', namePlain: 'シリウス',
          distance: '約8.6光年',
          descHtml: '<ruby>夜空<rt>よぞら</rt></ruby>で <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>！ <ruby>地球<rt>ちきゅう</rt></ruby>から とっても <ruby>近<rt>ちか</rt></ruby>くにあるよ。'
        },
        {
          id: 'mirzam',
          x: 0.68, y: 0.26, mag: 2, color: '#c8e3ff',
          nameHtml: 'ミルザム', namePlain: 'ミルザム',
          distance: '約490光年',
          descHtml: '「おしらせする<ruby>星<rt>ほし</rt></ruby>」という <ruby>意味<rt>いみ</rt></ruby>。<ruby>シリウス<rt>しりうす</rt></ruby>より <ruby>先<rt>さき</rt></ruby>に のぼるよ。'
        },
        {
          id: 'muliphein',
          x: 0.34, y: 0.27, mag: 3, color: '#dbeeff',
          nameHtml: 'ムリフェン', namePlain: 'ムリフェン',
          distance: '約440光年',
          descHtml: '<ruby>犬<rt>いぬ</rt></ruby>の <ruby>耳<rt>みみ</rt></ruby>や <ruby>頭<rt>あたま</rt></ruby>の あたりで <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'wezen',
          x: 0.44, y: 0.57, mag: 2, color: '#fff3c4',
          nameHtml: 'ウェズン', namePlain: 'ウェズン',
          distance: '約1,600光年',
          descHtml: '<ruby>黄色<rt>きいろ</rt></ruby>っぽく <ruby>光<rt>ひか</rt></ruby>る とても <ruby>大<rt>おお</rt></ruby>きな <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'adhara',
          x: 0.58, y: 0.78, mag: 2, color: '#b8dcff',
          nameHtml: 'アダラ', namePlain: 'アダラ',
          distance: '約430光年',
          descHtml: '<ruby>後<rt>うし</rt></ruby>ろあしの あたりで <ruby>青白<rt>あおじろ</rt></ruby>く <ruby>輝<rt>かがや</rt></ruby>く <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'aludra',
          x: 0.24, y: 0.74, mag: 2, color: '#cce5ff',
          nameHtml: 'アルドラ', namePlain: 'アルドラ',
          distance: '約2,000光年',
          descHtml: 'しっぽの さきっぽで <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['muliphein', 'sirius'],
        ['sirius', 'mirzam'],
        ['sirius', 'wezen'],
        ['wezen', 'adhara'],
        ['wezen', 'aludra'],
        ['mirzam', 'wezen']
      ],
      illustration: [
        { points: [[0.34, 0.27], [0.43, 0.16], [0.56, 0.17], [0.76, 0.24], [0.68, 0.30], [0.55, 0.33]] },
        { points: [[0.55, 0.33], [0.44, 0.57], [0.24, 0.74], [0.15, 0.68]] },
        { points: [[0.58, 0.38], [0.67, 0.54], [0.74, 0.70]] },
        { points: [[0.44, 0.57], [0.58, 0.78], [0.63, 0.87]] }
      ],
      summaryHtml: '<ruby>夜空<rt>よぞら</rt></ruby>で <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>「シリウス」が <ruby>輝<rt>かがや</rt></ruby>く、オリオンの おともだちの <ruby>犬<rt>いぬ</rt></ruby>の <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: 'オリオン<ruby>座<rt>ざ</rt></ruby>の「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」を <ruby>左下<rt>ひだりした</rt></ruby>へ まっすぐ のばしてみよう。ピカッと <ruby>一番<rt>いちばん</rt></ruby> <ruby>輝<rt>かがや</rt></ruby>く <ruby>星<rt>ほし</rt></ruby>、それが シリウスだよ！',
      mythHtml: 'この <ruby>大<rt>おお</rt></ruby>きな <ruby>犬<rt>いぬ</rt></ruby>は、どんな えものからも にげられないほど <ruby>足<rt>あし</rt></ruby>が <ruby>速<rt>はや</rt></ruby>い <ruby>名犬<rt>めいけん</rt></ruby>ライラプスだといわれています。オリオンの <ruby>足元<rt>あしもと</rt></ruby>で、いつでも いっしょに <ruby>冬<rt>ふゆ</rt></ruby>の <ruby>空<rt>そら</rt></ruby>を かけまわっています。',
      funFactHtml: 'シリウスは <ruby>地球<rt>ちきゅう</rt></ruby>から 約8.6<ruby>光年<rt>こうねん</rt></ruby>。いま <ruby>見<rt>み</rt></ruby>えている 光は、ゆうまくんが うまれる <ruby>少<rt>すこ</rt></ruby>し <ruby>前<rt>まえ</rt></ruby>に <ruby>出発<rt>しゅっぱつ</rt></ruby>した 光かもしれないね！',
      ttsText: 'おおいぬ座。夜空で一番明るい星、シリウスが輝く、オリオンのおともだちの犬の星座だよ。オリオン座の三つ星を左下へのばすと、すぐに見つかるよ。'
    },
    {
      id: 'taurus',
      season: 'winter',
      nameHtml: 'おうし<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'おうし座',
      latinName: 'Taurus',
      emoji: '🐂',
      skyPos: { x: 0.20, y: 0.36, scale: 0.92 },
      extras: [
        { type: 'pleiades', x: 0.80, y: 0.32, labelHtml: 'すばる' }
      ],
      stars: [
        {
          id: 'aldebaran',
          x: 0.44, y: 0.50, mag: 1, color: '#ff9955',
          nameHtml: 'アルデバラン', namePlain: 'アルデバラン',
          distance: '約65光年',
          descHtml: '<ruby>牛<rt>うし</rt></ruby>の <ruby>目<rt>め</rt></ruby>のように <ruby>赤<rt>あか</rt></ruby>く <ruby>輝<rt>かがや</rt></ruby>く 1<ruby>等星<rt>とうせい</rt></ruby>だよ！'
        },
        {
          id: 'ain',
          x: 0.48, y: 0.36, mag: 3, color: '#ffcf99',
          nameHtml: 'アイン', namePlain: 'アイン',
          distance: '約147光年',
          descHtml: 'Vの<ruby>字<rt>じ</rt></ruby>の <ruby>顔<rt>かお</rt></ruby>の <ruby>上<rt>うえ</rt></ruby>がわの <ruby>目<rt>め</rt></ruby>の あたりにある <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'hyadum1',
          x: 0.62, y: 0.46, mag: 3, color: '#ffe1a8',
          nameHtml: 'ヒアデス<ruby>星<rt>ぼし</rt></ruby>', namePlain: 'ヒアデス星',
          distance: '約153光年',
          descHtml: '<ruby>牛<rt>うし</rt></ruby>の はなの さきにある V<ruby>字<rt>じ</rt></ruby>の かなめの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'hyadum2',
          x: 0.52, y: 0.60, mag: 3, color: '#ffd89e',
          nameHtml: 'シータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'シータ星',
          distance: '約155光年',
          descHtml: 'アルデバランの そばで <ruby>顔<rt>かお</rt></ruby>を つくる <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'elnath',
          x: 0.16, y: 0.22, mag: 2, color: '#d0e6ff',
          nameHtml: 'エルナト', namePlain: 'エルナト',
          distance: '約134光年',
          descHtml: '<ruby>長<rt>なが</rt></ruby>い つのの さきっぽ！ <ruby>青白<rt>あおじろ</rt></ruby>く <ruby>光<rt>ひか</rt></ruby>る 2<ruby>等星<rt>とうせい</rt></ruby>だよ。'
        },
        {
          id: 'zeta-tau',
          x: 0.17, y: 0.58, mag: 3, color: '#cde2ff',
          nameHtml: 'ゼータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ゼータ星',
          distance: '約440光年',
          descHtml: 'もう 1<ruby>本<rt>ぽん</rt></ruby>の <ruby>長<rt>なが</rt></ruby>い つのの さきっぽの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'lambda-tau',
          x: 0.66, y: 0.72, mag: 3, color: '#e6f0ff',
          nameHtml: 'ラムダ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ラムダ星',
          distance: '約480光年',
          descHtml: '<ruby>牛<rt>うし</rt></ruby>の くびや むねの あたりを しめす <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['elnath', 'ain'],
        ['ain', 'hyadum1'],
        ['hyadum1', 'aldebaran'],
        ['aldebaran', 'zeta-tau'],
        ['aldebaran', 'hyadum2'],
        ['hyadum1', 'hyadum2'],
        ['hyadum2', 'lambda-tau']
      ],
      illustration: [
        { points: [[0.16, 0.22], [0.28, 0.26], [0.48, 0.36], [0.62, 0.46], [0.44, 0.50], [0.27, 0.54], [0.17, 0.58]] },
        { points: [[0.62, 0.46], [0.76, 0.56], [0.83, 0.74], [0.66, 0.72], [0.52, 0.60]] },
        { points: [[0.48, 0.36], [0.62, 0.26], [0.74, 0.34]] }
      ],
      summaryHtml: '<ruby>赤<rt>あか</rt></ruby>い 1<ruby>等星<rt>とうせい</rt></ruby>「アルデバラン」と、キラキラ <ruby>集<rt>あつ</rt></ruby>まった「すばる」が <ruby>自慢<rt>じまん</rt></ruby>の <ruby>牛<rt>うし</rt></ruby>の <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: 'オリオン<ruby>座<rt>ざ</rt></ruby>の「<ruby>三<rt>み</rt></ruby>つ<ruby>星<rt>ぼし</rt></ruby>」を <ruby>今度<rt>こんど</rt></ruby>は <ruby>右上<rt>みぎうえ</rt></ruby>へ のばしてみよう。<ruby>赤<rt>あか</rt></ruby>く ひかる V<ruby>字<rt>じ</rt></ruby>の <ruby>顔<rt>かお</rt></ruby>が <ruby>見<rt>み</rt></ruby>つかるよ！',
      mythHtml: '<ruby>神様<rt>かみさま</rt></ruby>ゼウスが、やさしくて 美しい おひめさまエウロペを むかえにいくために、<ruby>真っ白<rt>まっしろ</rt></ruby>で りっぱな つのをもつ <ruby>牛<rt>うし</rt></ruby>に へんしんした すがただと つたえられています。',
      funFactHtml: '<ruby>肩<rt>かた</rt></ruby>の あたりには、<ruby>青<rt>あお</rt></ruby>い <ruby>宝石<rt>ほうせき</rt></ruby>のように <ruby>星<rt>ほし</rt></ruby>が ぎゅっと <ruby>集<rt>あつ</rt></ruby>まった「すばる（プレアデス<ruby>星団<rt>せいだん</rt></ruby>）」が あるよ！',
      ttsText: 'おうし座。赤い1等星アルデバランが牛の目のように光っている星座だよ。オリオン座の三つ星を右上へのばすと見つかるよ。かたにはキラキラ集まったすばるもあるんだ。'
    },

    // ==================== 春 (Spring) ====================
    {
      id: 'ursa-major',
      season: 'spring',
      nameHtml: 'おおぐま<ruby>座<rt>ざ</rt></ruby>（<ruby>北斗七星<rt>ほくとしちせい</rt></ruby>）',
      namePlain: 'おおぐま座（北斗七星）',
      latinName: 'Ursa Major',
      emoji: '🐻',
      skyPos: { x: 0.24, y: 0.34, scale: 0.98 },
      stars: [
        {
          id: 'dubhe',
          x: 0.20, y: 0.26, mag: 2, color: '#ffdda0',
          nameHtml: 'ドゥーベ', namePlain: 'ドゥーベ',
          distance: '約123光年',
          descHtml: 'ひしゃくの ふちの <ruby>星<rt>ほし</rt></ruby>。メラクと つなぐと「<ruby>北極星<rt>ほっきょくせい</rt></ruby>」が <ruby>見<rt>み</rt></ruby>つかるよ！'
        },
        {
          id: 'merak',
          x: 0.19, y: 0.48, mag: 2, color: '#e6f2ff',
          nameHtml: 'メラク', namePlain: 'メラク',
          distance: '約80光年',
          descHtml: 'メラクから ドゥーベへ 5<ruby>倍<rt>ばい</rt></ruby> のばすと <ruby>北<rt>きた</rt></ruby>の <ruby>目印<rt>めじるし</rt></ruby>・<ruby>北極星<rt>ほっきょくせい</rt></ruby>だよ！'
        },
        {
          id: 'phecda',
          x: 0.38, y: 0.56, mag: 2, color: '#e0eeff',
          nameHtml: 'フェクダ', namePlain: 'フェクダ',
          distance: '約83光年',
          descHtml: 'ひしゃくの そこの かどの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'megrez',
          x: 0.43, y: 0.38, mag: 3, color: '#e6f2ff',
          nameHtml: 'メグレズ', namePlain: 'メグレズ',
          distance: '約80光年',
          descHtml: 'くぼみと えを つなぐ 3<ruby>等星<rt>とうせい</rt></ruby>だよ。'
        },
        {
          id: 'alioth',
          x: 0.56, y: 0.40, mag: 2, color: '#edf5ff',
          nameHtml: 'アリオト', namePlain: 'アリオト',
          distance: '約82光年',
          descHtml: '<ruby>北斗七星<rt>ほくとしちせい</rt></ruby>の なかで <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'mizar',
          x: 0.68, y: 0.48, mag: 2, color: '#e3f0ff',
          nameHtml: 'ミザール', namePlain: 'ミザール',
          distance: '約83光年',
          descHtml: 'よく <ruby>見<rt>み</rt></ruby>ると そばに ちいさな「アルコル」が よりそっているよ！'
        },
        {
          id: 'alkaid',
          x: 0.83, y: 0.68, mag: 2, color: '#c4e0ff',
          nameHtml: 'アルカイド', namePlain: 'アルカイド',
          distance: '約104光年',
          descHtml: 'ひしゃくの えの いちばん さきっぽ。<ruby>大曲線<rt>だいきょくせん</rt></ruby>の <ruby>出発点<rt>しゅっぱつてん</rt></ruby>だよ！'
        }
      ],
      edges: [
        ['dubhe', 'merak'],
        ['merak', 'phecda'],
        ['phecda', 'megrez'],
        ['megrez', 'dubhe'],
        ['megrez', 'alioth'],
        ['alioth', 'mizar'],
        ['mizar', 'alkaid']
      ],
      illustration: [
        { points: [[0.14, 0.24], [0.16, 0.52], [0.34, 0.65], [0.54, 0.56], [0.60, 0.44], [0.83, 0.68]] },
        { points: [[0.14, 0.24], [0.30, 0.20], [0.46, 0.29], [0.56, 0.40]] },
        { points: [[0.24, 0.55], [0.22, 0.72], [0.30, 0.74]] },
        { points: [[0.46, 0.59], [0.48, 0.76], [0.56, 0.78]] }
      ],
      summaryHtml: 'みんなが しっている「ひしゃく」のかたちの 7つの <ruby>星<rt>ほし</rt></ruby>！ <ruby>大<rt>おお</rt></ruby>きな クマの <ruby>背中<rt>せなか</rt></ruby>と しっぽの <ruby>部分<rt>ぶぶん</rt></ruby>だよ。',
      findTipHtml: '<ruby>北<rt>きた</rt></ruby>の <ruby>空<rt>そら</rt></ruby>の たかいところを <ruby>見上<rt>みあ</rt></ruby>げてみよう。<ruby>水<rt>みず</rt></ruby>を くむ「ひしゃく」のかたちに ならんだ 7つの <ruby>星<rt>ほし</rt></ruby>が すぐに <ruby>見<rt>み</rt></ruby>つかるよ！',
      mythHtml: 'おおぐま<ruby>座<rt>ざ</rt></ruby>は <ruby>森<rt>もり</rt></ruby>の ようせいカリストーが くまに されてしまった すがたです。<ruby>狩<rt>か</rt></ruby>りに <ruby>来<rt>き</rt></ruby>た むすこの アルカスと いっしょに、<ruby>空<rt>そら</rt></ruby>でずっと くらせるよう おやこ そろって <ruby>星<rt>ほし</rt></ruby>に してもらったんだよ。',
      funFactHtml: '<ruby>北斗七星<rt>ほくとしちせい</rt></ruby>は <ruby>一年中<rt>いちねんじゅう</rt></ruby> <ruby>見<rt>み</rt></ruby>えるけど、<ruby>春<rt>はる</rt></ruby>は <ruby>夜<rt>よる</rt></ruby>に ちょうど てっぺんちかくで <ruby>一番<rt>いちばん</rt></ruby> <ruby>見<rt>み</rt></ruby>やすいよ！',
      ttsText: 'おおぐま座、北斗七星。水をくむひしゃくの形にならんだ7つの星だよ。ふちの2つの星をのばすと、北極星をみつけることができる、とてもべんりな星座なんだ。'
    },
    {
      id: 'leo',
      season: 'spring',
      nameHtml: 'しし<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'しし座',
      latinName: 'Leo',
      emoji: '🦁',
      skyPos: { x: 0.56, y: 0.48, scale: 0.96 },
      stars: [
        {
          id: 'regulus',
          x: 0.25, y: 0.68, mag: 1, color: '#cfe4ff',
          nameHtml: 'レグルス', namePlain: 'レグルス',
          distance: '約79光年',
          descHtml: '「<ruby>小<rt>ちい</rt></ruby>さな <ruby>王様<rt>おうさま</rt></ruby>」という <ruby>意味<rt>いみ</rt></ruby>の <ruby>青白<rt>あおじろ</rt></ruby>い 1<ruby>等星<rt>とうせい</rt></ruby>だよ！'
        },
        {
          id: 'eta-leo',
          x: 0.26, y: 0.50, mag: 3, color: '#eef5ff',
          nameHtml: 'エータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'エータ星',
          distance: '約1,270光年',
          descHtml: '「ししの<ruby>大がま<rt>おおがま</rt></ruby>」（はてなマーク）の まんなかの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'algieba',
          x: 0.34, y: 0.38, mag: 2, color: '#ffd996',
          nameHtml: 'アルギエバ', namePlain: 'アルギエバ',
          distance: '約130光年',
          descHtml: 'ライオンの たてがみの <ruby>星<rt>ほし</rt></ruby>。<ruby>金色<rt>きんいろ</rt></ruby>に <ruby>光<rt>ひか</rt></ruby>るよ！'
        },
        {
          id: 'adhafera',
          x: 0.30, y: 0.24, mag: 3, color: '#edf4ff',
          nameHtml: 'アダフェラ', namePlain: 'アダフェラ',
          distance: '約270光年',
          descHtml: 'はてなマークの <ruby>上<rt>うえ</rt></ruby>の まるみに ある <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'rasalas',
          x: 0.16, y: 0.27, mag: 3, color: '#ffe1aa',
          nameHtml: 'ラサラス', namePlain: 'ラサラス',
          distance: '約133光年',
          descHtml: 'ライオンの <ruby>頭<rt>あたま</rt></ruby>の さきに ある <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'zosma',
          x: 0.61, y: 0.43, mag: 2, color: '#ebf3ff',
          nameHtml: 'ゾスマ', namePlain: 'ゾスマ',
          distance: '約58光年',
          descHtml: 'ライオンの <ruby>背中<rt>せなか</rt></ruby>と こしの あたりの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'chertan',
          x: 0.60, y: 0.63, mag: 3, color: '#e6f0ff',
          nameHtml: 'ケルタン', namePlain: 'ケルタン',
          distance: '約165光年',
          descHtml: 'おしりの さんかっけいの <ruby>下<rt>した</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'denebola',
          x: 0.84, y: 0.52, mag: 2, color: '#edf4ff',
          nameHtml: 'デネボラ', namePlain: 'デネボラ',
          distance: '約36光年',
          descHtml: '「ライオンの しっぽ」という <ruby>意味<rt>いみ</rt></ruby>。<ruby>春<rt>はる</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>の ひとつだよ！'
        }
      ],
      edges: [
        ['rasalas', 'adhafera'],
        ['adhafera', 'algieba'],
        ['algieba', 'eta-leo'],
        ['eta-leo', 'regulus'],
        ['algieba', 'zosma'],
        ['regulus', 'chertan'],
        ['zosma', 'chertan'],
        ['zosma', 'denebola'],
        ['chertan', 'denebola']
      ],
      illustration: [
        { points: [[0.14, 0.30], [0.22, 0.20], [0.34, 0.22], [0.40, 0.35], [0.58, 0.40], [0.76, 0.48], [0.87, 0.52]] },
        { points: [[0.14, 0.30], [0.20, 0.52], [0.25, 0.68], [0.40, 0.68], [0.60, 0.63], [0.74, 0.62]] },
        { points: [[0.26, 0.68], [0.18, 0.82], [0.12, 0.83]] },
        { points: [[0.60, 0.63], [0.66, 0.80], [0.72, 0.82]] }
      ],
      summaryHtml: 'はんたいむきの「？」（ししの<ruby>大がま<rt>おおがま</rt></ruby>）と しっぽの <ruby>三角形<rt>さんかくけい</rt></ruby>が <ruby>目印<rt>めじるし</rt></ruby>の、かっこいい ライオンの <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: '<ruby>春<rt>はる</rt></ruby>の <ruby>南<rt>みなみ</rt></ruby>の <ruby>空<rt>そら</rt></ruby>で、はてなマーク（？）を さかさまにした かたちと、その <ruby>下<rt>した</rt></ruby>の 1<ruby>等星<rt>とうせい</rt></ruby>レグルスを さがそう！',
      mythHtml: 'ギリシャ<ruby>神話<rt>しんわ</rt></ruby>に でてくる、どんな けんや やも とおさない <ruby>強<rt>つよ</rt></ruby>い「ネメアの ライオン」です。<ruby>英雄<rt>えいゆう</rt></ruby>ヘラクレスが さいしょの だいぼうけんで たたかい、その ゆうきを たたえて <ruby>空<rt>そら</rt></ruby>に あげられました。',
      funFactHtml: 'しし<ruby>座<rt>ざ</rt></ruby>の 1<ruby>等星<rt>とうせい</rt></ruby>レグルスは ものすごい スピードで くるくる <ruby>回転<rt>かいてん</rt></ruby>しているから、すこし つぶれた ボールの かたちを しているんだよ！',
      ttsText: 'しし座。はんたいむきのはてなマーク、ししの大がまが目印のかっこいいライオンの星座だよ。胸のあたりには、小さな王様という意味の1等星レグルスが輝いているよ。'
    },
    {
      id: 'virgo',
      season: 'spring',
      nameHtml: 'おとめ<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'おとめ座',
      latinName: 'Virgo',
      emoji: '🌾',
      skyPos: { x: 0.80, y: 0.64, scale: 0.92 },
      stars: [
        {
          id: 'spica',
          x: 0.48, y: 0.82, mag: 1, color: '#a8d5ff',
          nameHtml: 'スピカ', namePlain: 'スピカ',
          distance: '約250光年',
          descHtml: '<ruby>真珠<rt>しんじゅ</rt></ruby>のように <ruby>清<rt>きよ</rt></ruby>らかに <ruby>青白<rt>あおじろ</rt></ruby>く <ruby>輝<rt>かがや</rt></ruby>く 1<ruby>等星<rt>とうせい</rt></ruby>だよ！'
        },
        {
          id: 'heze',
          x: 0.34, y: 0.62, mag: 3, color: '#eef4ff',
          nameHtml: 'ヘゼ', namePlain: 'ヘゼ',
          distance: '約74光年',
          descHtml: 'おとめの おなかの あたりにある <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'porrima',
          x: 0.46, y: 0.50, mag: 2, color: '#f7f5dc',
          nameHtml: 'ポッリマ', namePlain: 'ポッリマ',
          distance: '約38光年',
          descHtml: '2つの <ruby>星<rt>ほし</rt></ruby>が <ruby>仲良<rt>なかよ</rt></ruby>く 回りあう「<ruby>連星<rt>れんせい</rt></ruby>」だよ！'
        },
        {
          id: 'vindemiatrix',
          x: 0.36, y: 0.24, mag: 2, color: '#ffe0a3',
          nameHtml: 'ヴィンデミアトリックス', namePlain: 'ヴィンデミアトリックス',
          distance: '約110光年',
          descHtml: '「ぶどうを つむ人」という <ruby>名前<rt>なまえ</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'auva',
          x: 0.58, y: 0.34, mag: 3, color: '#ffe5bf',
          nameHtml: 'アウヴァ', namePlain: 'アウヴァ',
          distance: '約198光年',
          descHtml: 'かたから むねの あたりを つくる <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'zavijava',
          x: 0.72, y: 0.26, mag: 3, color: '#fff3d1',
          nameHtml: 'ザヴィヤヴァ', namePlain: 'ザヴィヤヴァ',
          distance: '約36光年',
          descHtml: 'ひろげた <ruby>右<rt>みぎ</rt></ruby>うでの さきの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'syrma',
          x: 0.66, y: 0.66, mag: 3, color: '#eef4ff',
          nameHtml: 'シルマ', namePlain: 'シルマ',
          distance: '約70光年',
          descHtml: 'ドレスの すそで やさしく <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['zavijava', 'auva'],
        ['auva', 'vindemiatrix'],
        ['auva', 'porrima'],
        ['vindemiatrix', 'porrima'],
        ['porrima', 'heze'],
        ['heze', 'spica'],
        ['porrima', 'syrma'],
        ['syrma', 'spica']
      ],
      illustration: [
        { points: [[0.36, 0.24], [0.46, 0.50], [0.34, 0.62], [0.48, 0.82], [0.66, 0.66], [0.58, 0.34], [0.72, 0.26]] },
        { points: [[0.46, 0.50], [0.58, 0.34], [0.44, 0.16], [0.36, 0.24]] },
        { points: [[0.44, 0.82], [0.54, 0.86], [0.52, 0.76]] }
      ],
      summaryHtml: '<ruby>春<rt>はる</rt></ruby>の <ruby>夜空<rt>よぞら</rt></ruby>で <ruby>青白<rt>あおじろ</rt></ruby>く すきとおるように <ruby>輝<rt>かがや</rt></ruby>く 1<ruby>等星<rt>とうせい</rt></ruby>「スピカ」をもつ、とっても <ruby>大<rt>おお</rt></ruby>きな <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: '<ruby>北斗七星<rt>ほくとしちせい</rt></ruby>の えの カーブを ぐーんとのばす「<ruby>春<rt>はる</rt></ruby>の<ruby>大曲線<rt>だいきょくせん</rt></ruby>」の さきにある、<ruby>青白<rt>あおじろ</rt></ruby>い <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>が スピカだよ！',
      mythHtml: 'おとめ<ruby>座<rt>ざ</rt></ruby>は、<ruby>麦<rt>むぎ</rt></ruby>の ほを <ruby>手<rt>て</rt></ruby>にもつ <ruby>農業<rt>のうぎょう</rt></ruby>の <ruby>女神<rt>めがみ</rt></ruby>デメテルの むすめペルセポネとも、<ruby>正義<rt>せいぎ</rt></ruby>の <ruby>女神<rt>めがみ</rt></ruby>アストライアとも いわれています。スピカは <ruby>手<rt>て</rt></ruby>に もった「<ruby>麦<rt>むぎ</rt></ruby>の ほ」の ところで <ruby>輝<rt>かがや</rt></ruby>いているよ。',
      funFactHtml: 'おとめ<ruby>座<rt>ざ</rt></ruby>の むこうには、<ruby>数千個<rt>すうせんこ</rt></ruby>もの <ruby>銀河<rt>ぎんが</rt></ruby>が あつまる「おとめ<ruby>座銀河団<rt>ざぎんがだん</rt></ruby>」が ひろがっているんだ！',
      ttsText: 'おとめ座。春の夜空で青白く美しく輝く1等星、スピカをもつ大きな星座だよ。北斗七星の持ち手をのばした春の大きょくせんのさきに見つかるよ。'
    },

    // ==================== 夏 (Summer) ====================
    {
      id: 'lyra',
      season: 'summer',
      nameHtml: 'こと<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'こと座',
      latinName: 'Lyra',
      emoji: '🎵',
      skyPos: { x: 0.74, y: 0.27, scale: 0.72 },
      stars: [
        {
          id: 'vega',
          x: 0.60, y: 0.22, mag: 1, color: '#cfe8ff',
          nameHtml: 'ベガ', namePlain: 'ベガ',
          distance: '約25光年',
          descHtml: '<ruby>七夕<rt>たなばた</rt></ruby>の「おりひめ<ruby>星<rt>ぼし</rt></ruby>」！ <ruby>夏<rt>なつ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>の <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'epsilon-lyr',
          x: 0.76, y: 0.30, mag: 3, color: '#e6f2ff',
          nameHtml: 'イプシロン<ruby>星<rt>せい</rt></ruby>', namePlain: 'イプシロン星',
          distance: '約162光年',
          descHtml: '<ruby>望遠鏡<rt>ぼうえんきょう</rt></ruby>で <ruby>見<rt>み</rt></ruby>ると 4つの <ruby>星<rt>ほし</rt></ruby>に わかれる ふしぎな「ダブルダブルスター」だよ！'
        },
        {
          id: 'zeta-lyr',
          x: 0.52, y: 0.44, mag: 3, color: '#edf4ff',
          nameHtml: 'ゼータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ゼータ星',
          distance: '約154光年',
          descHtml: 'ことの さんかっけいの まんなかの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'beta-lyr',
          x: 0.36, y: 0.68, mag: 2, color: '#fff1d1',
          nameHtml: 'シェリアク', namePlain: 'シェリアク',
          distance: '約960光年',
          descHtml: '2つの <ruby>星<rt>ほし</rt></ruby>がかさなりあって <ruby>明<rt>あか</rt></ruby>るさが かわる <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'gamma-lyr',
          x: 0.56, y: 0.78, mag: 2, color: '#d8eaff',
          nameHtml: 'スラファト', namePlain: 'スラファト',
          distance: '約620光年',
          descHtml: 'こと（たてごと）の <ruby>底<rt>そこ</rt></ruby>の <ruby>角<rt>かど</rt></ruby>で <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'delta-lyr',
          x: 0.72, y: 0.56, mag: 3, color: '#ffd9b3',
          nameHtml: 'デルタ<ruby>星<rt>せい</rt></ruby>', namePlain: 'デルタ星',
          distance: '約740光年',
          descHtml: 'へいこうしへんけいを つくる <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['vega', 'epsilon-lyr'],
        ['epsilon-lyr', 'zeta-lyr'],
        ['vega', 'zeta-lyr'],
        ['zeta-lyr', 'beta-lyr'],
        ['beta-lyr', 'gamma-lyr'],
        ['gamma-lyr', 'delta-lyr'],
        ['delta-lyr', 'zeta-lyr']
      ],
      illustration: [
        { points: [[0.36, 0.68], [0.56, 0.78], [0.72, 0.56], [0.52, 0.44], [0.36, 0.68]] },
        { points: [[0.42, 0.65], [0.56, 0.48]] },
        { points: [[0.48, 0.69], [0.62, 0.52]] },
        { points: [[0.54, 0.73], [0.68, 0.56]] },
        { points: [[0.52, 0.44], [0.60, 0.22], [0.76, 0.30]] }
      ],
      summaryHtml: '<ruby>七夕<rt>たなばた</rt></ruby>の「おりひめ<ruby>星<rt>ぼし</rt></ruby>」ベガが <ruby>輝<rt>かがや</rt></ruby>く、ちいさくて かわいい 楽器（たてごと）の <ruby>星座<rt>せいざ</rt></ruby>だよ！',
      findTipHtml: '<ruby>夏<rt>なつ</rt></ruby>の <ruby>夜空<rt>よぞら</rt></ruby>の てっぺんちかくで、<ruby>青白<rt>あおじろ</rt></ruby>く ピカッと <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るく <ruby>光<rt>ひか</rt></ruby>っているのが ベガだよ。その すぐとなりに 小さな しかくけいが ならんでいるよ。',
      mythHtml: '<ruby>音楽<rt>おんがく</rt></ruby>の <ruby>天才<rt>てんさい</rt></ruby>オルフェウスが ひいた ふしぎな たてごとです。その <ruby>音色<rt>ねいろ</rt></ruby>を きくと、あばれる どうぶつも どうろの いしも うっとりして 聞きほれてしまったのだそうです。',
      funFactHtml: 'ベガの <ruby>下<rt>した</rt></ruby>の 2つの <ruby>星<rt>ほし</rt></ruby>の どまんなかには、ドーナツのような <ruby>形<rt>かたち</rt></ruby>の「リング<ruby>星雲<rt>せいうん</rt></ruby>」があるよ！',
      ttsText: 'こと座。七夕のおりひめ星、ベガが輝く小さな楽器の星座だよ。夏の大三角の中で一番明るい星で、すぐそばにかわいい四角形がついているよ。'
    },
    {
      id: 'aquila',
      season: 'summer',
      nameHtml: 'わし<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'わし座',
      latinName: 'Aquila',
      emoji: '🦅',
      skyPos: { x: 0.72, y: 0.62, scale: 0.84 },
      stars: [
        {
          id: 'altair',
          x: 0.50, y: 0.30, mag: 1, color: '#e6f4ff',
          nameHtml: 'アルタイル', namePlain: 'アルタイル',
          distance: '約17光年',
          descHtml: '<ruby>七夕<rt>たなばた</rt></ruby>の「ひこ<ruby>星<rt>ぼし</rt></ruby>」！ <ruby>地球<rt>ちきゅう</rt></ruby>から とっても <ruby>近<rt>ちか</rt></ruby>い 1<ruby>等星<rt>とうせい</rt></ruby>だよ！'
        },
        {
          id: 'tarazed',
          x: 0.43, y: 0.21, mag: 3, color: '#ffd99e',
          nameHtml: 'タラゼド', namePlain: 'タラゼド',
          distance: '約460光年',
          descHtml: 'アルタイルを はさむ <ruby>上<rt>うえ</rt></ruby>がわの おともの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'alshain',
          x: 0.58, y: 0.39, mag: 3, color: '#fff3d4',
          nameHtml: 'アルシャイン', namePlain: 'アルシャイン',
          distance: '約45光年',
          descHtml: 'アルタイルを はさむ <ruby>下<rt>した</rt></ruby>がわの おともの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'delta-aql',
          x: 0.42, y: 0.52, mag: 3, color: '#edf4ff',
          nameHtml: 'デルタ<ruby>星<rt>せい</rt></ruby>', namePlain: 'デルタ星',
          distance: '約50光年',
          descHtml: '<ruby>わし<rt>わし</rt></ruby>の むねの あたりの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'zeta-aql',
          x: 0.22, y: 0.44, mag: 3, color: '#dcecff',
          nameHtml: 'ゼータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ゼータ星',
          distance: '約83光年',
          descHtml: 'ぐーんと ひろげた <ruby>右<rt>みぎ</rt></ruby>の つばさの さきの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'theta-aql',
          x: 0.78, y: 0.60, mag: 3, color: '#d8eaff',
          nameHtml: 'シータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'シータ星',
          distance: '約287光年',
          descHtml: 'ぐーんと ひろげた <ruby>左<rt>ひだり</rt></ruby>の つばさの さきの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'lambda-aql',
          x: 0.34, y: 0.79, mag: 3, color: '#d2e6ff',
          nameHtml: 'ラムダ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ラムダ星',
          distance: '約125光年',
          descHtml: 'おおきな わしの しっぽの あたりの <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['tarazed', 'altair'],
        ['altair', 'alshain'],
        ['altair', 'delta-aql'],
        ['delta-aql', 'zeta-aql'],
        ['delta-aql', 'theta-aql'],
        ['delta-aql', 'lambda-aql']
      ],
      illustration: [
        { points: [[0.50, 0.30], [0.58, 0.20], [0.64, 0.24]] },
        { points: [[0.43, 0.21], [0.28, 0.32], [0.16, 0.48], [0.28, 0.50], [0.42, 0.52]] },
        { points: [[0.58, 0.39], [0.74, 0.46], [0.85, 0.62], [0.70, 0.64], [0.42, 0.52]] },
        { points: [[0.42, 0.52], [0.34, 0.79], [0.44, 0.82], [0.48, 0.60]] }
      ],
      summaryHtml: '<ruby>七夕<rt>たなばた</rt></ruby>の「ひこ<ruby>星<rt>ぼし</rt></ruby>」アルタイルが むねに <ruby>輝<rt>かがや</rt></ruby>く、おおきな <ruby>つばさ<rt>つばさ</rt></ruby>を ひろげた わしの <ruby>星座<rt>せいざ</rt></ruby>だよ！',
      findTipHtml: '<ruby>天の川<rt>あまのがわ</rt></ruby>を はさんで、ベガの むかいがわに ある「3つ ならんだ <ruby>星<rt>ほし</rt></ruby>」を さがそう。どまんなかの <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>が アルタイルだよ！',
      mythHtml: '<ruby>神様<rt>かみさま</rt></ruby>ゼウスに つかえた、とっても <ruby>速<rt>はや</rt></ruby>く <ruby>飛<rt>と</rt></ruby>べる <ruby>大<rt>おお</rt></ruby>きな ワシです。おりひめ<ruby>星<rt>ぼし</rt></ruby>の ベガとは <ruby>天の川<rt>あまのがわ</rt></ruby>をはさんで むかいあって います。',
      funFactHtml: 'アルタイルは たった 9<ruby>時間<rt>じかん</rt></ruby>ほどで 1<ruby>回<rt>かい</rt></ruby> くるっと <ruby>自転<rt>じてん</rt></ruby>する <ruby>超<rt>ちょう</rt></ruby>スピードの <ruby>星<rt>ほし</rt></ruby>なんだよ！（<ruby>太陽<rt>たいよう</rt></ruby>は 約25<ruby>日<rt>にち</rt></ruby>もかかるよ！）',
      ttsText: 'わし座。七夕のひこ星、アルタイルが輝く、大きなつばさをひろげたわしの星座だよ。アルタイルは両わきに2つの星をならべているから、見つけやすいよ。'
    },
    {
      id: 'cygnus',
      season: 'summer',
      nameHtml: 'はくちょう<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'はくちょう座',
      latinName: 'Cygnus',
      emoji: '🦢',
      skyPos: { x: 0.46, y: 0.29, scale: 0.88 },
      stars: [
        {
          id: 'deneb',
          x: 0.50, y: 0.16, mag: 1, color: '#e6f4ff',
          nameHtml: 'デネブ', namePlain: 'デネブ',
          distance: '約1,400光年',
          descHtml: '<ruby>はくちょう<rt>はくちょう</rt></ruby>の しっぽの 1<ruby>等星<rt>とうせい</rt></ruby>！ <ruby>夏<rt>なつ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>の ひとつだよ！'
        },
        {
          id: 'sadr',
          x: 0.50, y: 0.44, mag: 2, color: '#fff3d4',
          nameHtml: 'サドル', namePlain: 'サドル',
          distance: '約1,800光年',
          descHtml: '<ruby>十字<rt>じゅうじ</rt></ruby>の どまんなか！ <ruby>はくちょう<rt>はくちょう</rt></ruby>の むねの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'gienah',
          x: 0.20, y: 0.47, mag: 2, color: '#ffd99e',
          nameHtml: 'ギェナー', namePlain: 'ギェナー',
          distance: '約72光年',
          descHtml: '<ruby>右<rt>みぎ</rt></ruby>の つばさを <ruby>大<rt>おお</rt></ruby>きく ひろげた <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'fawaris',
          x: 0.80, y: 0.41, mag: 3, color: '#d8ecff',
          nameHtml: 'デルタ<ruby>星<rt>せい</rt></ruby>', namePlain: 'デルタ星',
          distance: '約165光年',
          descHtml: '<ruby>左<rt>ひだり</rt></ruby>の つばさを <ruby>大<rt>おお</rt></ruby>きく ひろげた <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'albireo',
          x: 0.50, y: 0.82, mag: 3, color: '#ffd580',
          nameHtml: 'アルビレオ', namePlain: 'アルビレオ',
          distance: '約430光年',
          descHtml: '<ruby>望遠鏡<rt>ぼうえんきょう</rt></ruby>で <ruby>見<rt>み</rt></ruby>ると「<ruby>金色<rt>きんいろ</rt></ruby>」と「<ruby>青色<rt>あおいろ</rt></ruby>」に <ruby>輝<rt>かがや</rt></ruby>く <ruby>宝石<rt>ほうせき</rt></ruby>みたいな 2つの <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'zeta-cyg',
          x: 0.16, y: 0.36, mag: 3, color: '#ffe1aa',
          nameHtml: 'ゼータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ゼータ星',
          distance: '約143光年',
          descHtml: 'つばさの さきっぽの <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['deneb', 'sadr'],
        ['sadr', 'albireo'],
        ['gienah', 'sadr'],
        ['sadr', 'fawaris'],
        ['gienah', 'zeta-cyg']
      ],
      illustration: [
        { points: [[0.50, 0.16], [0.46, 0.32], [0.50, 0.44], [0.50, 0.68], [0.50, 0.82], [0.53, 0.88]] },
        { points: [[0.50, 0.40], [0.34, 0.34], [0.16, 0.36], [0.20, 0.47], [0.38, 0.52], [0.50, 0.48]] },
        { points: [[0.50, 0.40], [0.66, 0.32], [0.85, 0.38], [0.80, 0.45], [0.62, 0.50], [0.50, 0.48]] }
      ],
      summaryHtml: '<ruby>天の川<rt>あまのがわ</rt></ruby>の <ruby>上<rt>うえ</rt></ruby>を つばさを ひろげて とぶ「<ruby>北<rt>きた</rt></ruby><ruby>十字<rt>じゅうじ</rt></ruby>」のかたちの <ruby>星座<rt>せいざ</rt></ruby>だよ！',
      findTipHtml: 'ベガと アルタイルから <ruby>直角<rt>ちょっかく</rt></ruby>に <ruby>夏<rt>なつ</rt></ruby>の<ruby>大三角<rt>だいさんかく</rt></ruby>を <ruby>作<rt>つく</rt></ruby>る 1<ruby>等星<rt>とうせい</rt></ruby>デネブから、<ruby>天の川<rt>あまのがわ</rt></ruby>に そって <ruby>大<rt>おお</rt></ruby>きな 十字を さがそう！',
      mythHtml: '<ruby>神様<rt>かみさま</rt></ruby>ゼウスが <ruby>真っ白<rt>まっしろ</rt></ruby>な ハクチョウに へんしんして、<ruby>夜空<rt>よぞら</rt></ruby>の 川である <ruby>天の川<rt>あまのがわ</rt></ruby>を さっそうと <ruby>飛<rt>と</rt></ruby>びこえていく すがただと つたえられています。',
      funFactHtml: 'くちばしの <ruby>星<rt>ほし</rt></ruby>アルビレオは、<ruby>空<rt>そら</rt></ruby>の ジュエリーと よばれるほど 美しい「<ruby>青<rt>あお</rt></ruby>」と「<ruby>金<rt>きん</rt></ruby>」の コンビの <ruby>星<rt>ほし</rt></ruby>だよ！',
      ttsText: 'はくちょう座。天の川の上をつばさをひろげて飛ぶ、北十字の形をした美しい星座だよ。しっぽには夏の大三角のひとつ、デネブが輝いているよ。'
    },
    {
      id: 'scorpius',
      season: 'summer',
      nameHtml: 'さそり<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'さそり座',
      latinName: 'Scorpius',
      emoji: '🦂',
      skyPos: { x: 0.21, y: 0.62, scale: 0.95 },
      stars: [
        {
          id: 'acrab',
          x: 0.72, y: 0.16, mag: 3, color: '#cfe4ff',
          nameHtml: 'アクラブ', namePlain: 'アクラブ',
          distance: '約400光年',
          descHtml: 'サソリの はさみの <ruby>上<rt>うえ</rt></ruby>がわの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'dschubba',
          x: 0.76, y: 0.28, mag: 2, color: '#cfe4ff',
          nameHtml: 'ジュバ', namePlain: 'ジュバ',
          distance: '約440光年',
          descHtml: 'サソリの おでこの あたりで <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'pi-sco',
          x: 0.74, y: 0.40, mag: 3, color: '#d8eaff',
          nameHtml: 'パイ<ruby>星<rt>せい</rt></ruby>', namePlain: 'パイ星',
          distance: '約590光年',
          descHtml: 'サソリの <ruby>下<rt>した</rt></ruby>のはさみの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'antares',
          x: 0.56, y: 0.34, mag: 1, color: '#ff5d47',
          nameHtml: 'アンタレス', namePlain: 'アンタレス',
          distance: '約550光年',
          descHtml: '「サソリの <ruby>心臓<rt>しんぞう</rt></ruby>」と よばれる <ruby>真<rt>ま</rt></ruby>っ<ruby>赤<rt>か</rt></ruby>な 1<ruby>等星<rt>とうせい</rt></ruby>だよ！'
        },
        {
          id: 'epsilon-sco',
          x: 0.47, y: 0.49, mag: 2, color: '#ffbf85',
          nameHtml: 'イプシロン<ruby>星<rt>せい</rt></ruby>', namePlain: 'イプシロン星',
          distance: '約65光年',
          descHtml: 'しっぽが ぐーっと さがっていく <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'zeta-sco',
          x: 0.48, y: 0.68, mag: 3, color: '#e3f0ff',
          nameHtml: 'ゼータ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ゼータ星',
          distance: '約570光年',
          descHtml: 'S<ruby>字<rt>じ</rt></ruby>カーブの そこを つくる <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'sargas',
          x: 0.34, y: 0.79, mag: 2, color: '#fff2c2',
          nameHtml: 'サルガス', namePlain: 'サルガス',
          distance: '約300光年',
          descHtml: 'カーブを ぐるっと まがる <ruby>黄色<rt>きいろ</rt></ruby>っぽい <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'kappa-sco',
          x: 0.21, y: 0.71, mag: 2, color: '#c8e3ff',
          nameHtml: 'カッパ<ruby>星<rt>せい</rt></ruby>', namePlain: 'カッパ星',
          distance: '約480光年',
          descHtml: 'どくばりの すぐ <ruby>下<rt>した</rt></ruby>まで くるっと のびる <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'shaula',
          x: 0.24, y: 0.56, mag: 2, color: '#b5d9ff',
          nameHtml: 'シャウラ', namePlain: 'シャウラ',
          distance: '約570光年',
          descHtml: 'サソリの しっぽの さきっぽ！「どくばり」の <ruby>星<rt>ほし</rt></ruby>だよ！'
        }
      ],
      edges: [
        ['acrab', 'antares'],
        ['dschubba', 'antares'],
        ['pi-sco', 'antares'],
        ['antares', 'epsilon-sco'],
        ['epsilon-sco', 'zeta-sco'],
        ['zeta-sco', 'sargas'],
        ['sargas', 'kappa-sco'],
        ['kappa-sco', 'shaula']
      ],
      illustration: [
        { points: [[0.72, 0.16], [0.85, 0.14], [0.86, 0.21]] },
        { points: [[0.74, 0.40], [0.87, 0.42], [0.86, 0.34]] },
        { points: [[0.76, 0.28], [0.56, 0.34], [0.47, 0.49], [0.48, 0.68], [0.34, 0.79], [0.21, 0.71], [0.24, 0.56], [0.29, 0.51]] },
        { points: [[0.64, 0.32], [0.58, 0.24]] },
        { points: [[0.60, 0.36], [0.54, 0.28]] },
        { points: [[0.56, 0.38], [0.60, 0.45]] }
      ],
      summaryHtml: '<ruby>真<rt>ま</rt></ruby>っ<ruby>赤<rt>か</rt></ruby>な 1<ruby>等星<rt>とうせい</rt></ruby>「アンタレス」と、くるりと まがる S<ruby>字<rt>じ</rt></ruby>の しっぽが <ruby>大迫力<rt>だいはくりょく</rt></ruby>の <ruby>星座<rt>せいざ</rt></ruby>だよ！',
      findTipHtml: '<ruby>夏<rt>なつ</rt></ruby>の <ruby>南<rt>みなみ</rt></ruby>の ひくい <ruby>空<rt>そら</rt></ruby>を <ruby>見<rt>み</rt></ruby>てみよう。<ruby>赤<rt>あか</rt></ruby>く <ruby>輝<rt>かがや</rt></ruby>く アンタレスを みつけたら、つりばりみたいな S<ruby>字<rt>じ</rt></ruby>の しっぽが たどれるよ！',
      mythHtml: 'じまんばなしばかりしていた オリオンを こらしめるため、大地の <ruby>女神<rt>めがみ</rt></ruby>が つかわした <ruby>大<rt>おお</rt></ruby>きな サソリです。<ruby>夏<rt>なつ</rt></ruby>に さそり<ruby>座<rt>ざ</rt></ruby>が でているあいだ、オリオン<ruby>座<rt>ざ</rt></ruby>は <ruby>空<rt>そら</rt></ruby>の はんたいがわに かくれているんだよ。',
      funFactHtml: '「アンタレス」は「<ruby>火星<rt>かせい</rt></ruby>の ライバル」という <ruby>意味<rt>いみ</rt></ruby>。<ruby>赤<rt>あか</rt></ruby>くて <ruby>明<rt>あか</rt></ruby>るい <ruby>色<rt>いろ</rt></ruby>が <ruby>火星<rt>かせい</rt></ruby>に そっくりなんだって！',
      ttsText: 'さそり座。真っ赤な1等星アンタレスと、つりばりのようにくるりとまがるしっぽがかっこいい夏の星座だよ。アンタレスは火星のライバルという意味なんだ。'
    },

    // ==================== 秋 (Autumn) ====================
    {
      id: 'cassiopeia',
      season: 'autumn',
      nameHtml: 'カシオペヤ<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'カシオペヤ座',
      latinName: 'Cassiopeia',
      emoji: '👑',
      skyPos: { x: 0.22, y: 0.34, scale: 0.88 },
      stars: [
        {
          id: 'caph',
          x: 0.16, y: 0.42, mag: 2, color: '#fff3d4',
          nameHtml: 'カフ', namePlain: 'カフ',
          distance: '約55光年',
          descHtml: 'Wの <ruby>左<rt>ひだり</rt></ruby>はしの <ruby>星<rt>ほし</rt></ruby>。「そめられた <ruby>手<rt>て</rt></ruby>」という <ruby>意味<rt>いみ</rt></ruby>だよ。'
        },
        {
          id: 'schedar',
          x: 0.33, y: 0.68, mag: 2, color: '#ffcf8f',
          nameHtml: 'シェダル', namePlain: 'シェダル',
          distance: '約230光年',
          descHtml: 'オレンジ<ruby>色<rt>いろ</rt></ruby>に <ruby>光<rt>ひか</rt></ruby>る、カシオペヤ<ruby>座<rt>ざ</rt></ruby>で <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'gamma-cas',
          x: 0.50, y: 0.46, mag: 2, color: '#cde6ff',
          nameHtml: 'ガンマ<ruby>星<rt>せい</rt></ruby>', namePlain: 'ガンマ星',
          distance: '約550光年',
          descHtml: 'Wの どまんなか！ ときどき <ruby>明<rt>あか</rt></ruby>るさが かわる <ruby>不思議<rt>ふしぎ</rt></ruby>な <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'ruchbah',
          x: 0.68, y: 0.66, mag: 3, color: '#e6f2ff',
          nameHtml: 'ルクバー', namePlain: 'ルクバー',
          distance: '約100光年',
          descHtml: '<ruby>王妃<rt>おうひ</rt></ruby>の「ひざ」という <ruby>意味<rt>いみ</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'segin',
          x: 0.84, y: 0.32, mag: 3, color: '#cfe4ff',
          nameHtml: 'セギン', namePlain: 'セギン',
          distance: '約410光年',
          descHtml: 'Wの <ruby>右<rt>みぎ</rt></ruby>はしの <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['caph', 'schedar'],
        ['schedar', 'gamma-cas'],
        ['gamma-cas', 'ruchbah'],
        ['ruchbah', 'segin']
      ],
      illustration: [
        { points: [[0.16, 0.42], [0.33, 0.68], [0.50, 0.46], [0.68, 0.66], [0.84, 0.32]] },
        { points: [[0.20, 0.30], [0.30, 0.22], [0.38, 0.34], [0.50, 0.16], [0.62, 0.34], [0.70, 0.22], [0.80, 0.30]] },
        { points: [[0.20, 0.30], [0.80, 0.30]] }
      ],
      summaryHtml: 'アルファベットの「W」や「M」の <ruby>形<rt>かたち</rt></ruby>に ならんだ 5つの <ruby>星<rt>ほし</rt></ruby>！ <ruby>北斗七星<rt>ほくとしちせい</rt></ruby>といっしょに <ruby>北極星<rt>ほっきょくせい</rt></ruby>を おしえてくれるよ。',
      findTipHtml: '<ruby>秋<rt>あき</rt></ruby>の <ruby>夜<rt>よる</rt></ruby>、<ruby>北<rt>きた</rt></ruby>の <ruby>空<rt>そら</rt></ruby>の たかいところで「W」または「M」の <ruby>形<rt>かたち</rt></ruby>に 5つの <ruby>星<rt>ほし</rt></ruby>が <ruby>光<rt>ひか</rt></ruby>っているのを さがしてみよう！',
      mythHtml: 'カシオペヤは おひめさまアンドロメダの おかあさん。いすに すわって かがみを <ruby>見<rt>み</rt></ruby>ながら「わたしは <ruby>世界一<rt>せかいいち</rt></ruby> うつくしい」と じまんばかりしていたので、<ruby>空<rt>そら</rt></ruby>で まわっているうちに ときどき さかさまになっちゃうんだよ。',
      funFactHtml: 'Wの <ruby>左<rt>ひだり</rt></ruby>と <ruby>右<rt>みぎ</rt></ruby>の 2<ruby>本<rt>ほん</rt></ruby>の 線を のばして ぶつかった ところと、まんなかの <ruby>星<rt>ほし</rt></ruby>を つないで 5<ruby>倍<rt>ばい</rt></ruby>のばすと <ruby>北極星<rt>ほっきょくせい</rt></ruby>が <ruby>見<rt>み</rt></ruby>つかるよ！',
      ttsText: 'カシオペヤ座。アルファベットのWやMの形にならんだ5つの星が目印だよ。北斗七星とならんで、北極星をみつけるための大切なサインになっているんだ。'
    },
    {
      id: 'pegasus',
      season: 'autumn',
      nameHtml: 'ペガスス<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'ペガスス座',
      latinName: 'Pegasus',
      emoji: '🪽',
      skyPos: { x: 0.54, y: 0.56, scale: 0.98 },
      stars: [
        {
          id: 'markab',
          x: 0.36, y: 0.58, mag: 2, color: '#d8eaff',
          nameHtml: 'マルカブ', namePlain: 'マルカブ',
          distance: '約133光年',
          descHtml: '「<ruby>秋<rt>あき</rt></ruby>の<ruby>四辺形<rt>しへんけい</rt></ruby>」の <ruby>左下<rt>ひだりした</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'scheat',
          x: 0.35, y: 0.30, mag: 2, color: '#ffae70',
          nameHtml: 'シェアト', namePlain: 'シェアト',
          distance: '約196光年',
          descHtml: 'オレンジ<ruby>色<rt>いろ</rt></ruby>に <ruby>光<rt>ひか</rt></ruby>る、とても <ruby>大<rt>おお</rt></ruby>きな <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'algenib',
          x: 0.68, y: 0.56, mag: 3, color: '#cfe4ff',
          nameHtml: 'アルゲニブ', namePlain: 'アルゲニブ',
          distance: '約390光年',
          descHtml: '<ruby>四辺形<rt>しへんけい</rt></ruby>の <ruby>右下<rt>みぎした</rt></ruby>！ 「つばさ」という <ruby>意味<rt>いみ</rt></ruby>だよ。'
        },
        {
          id: 'alpheratz-peg',
          x: 0.69, y: 0.28, mag: 2, color: '#d8ecff',
          nameHtml: 'アルフェラッツ', namePlain: 'アルフェラッツ',
          distance: '約97光年',
          descHtml: '<ruby>となり<rt>となり</rt></ruby>の アンドロメダ<ruby>座<rt>ざ</rt></ruby>とも つながる <ruby>特別<rt>とくべつ</rt></ruby>な <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'enif',
          x: 0.14, y: 0.72, mag: 2, color: '#ffbf75',
          nameHtml: 'エニフ', namePlain: 'エニフ',
          distance: '約690光年',
          descHtml: '<ruby>天馬<rt>てんま</rt></ruby>の「はな」の さきにある、ペガスス<ruby>座<rt>ざ</rt></ruby>で <ruby>一番<rt>いちばん</rt></ruby> <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'homam',
          x: 0.24, y: 0.64, mag: 3, color: '#d8eaff',
          nameHtml: 'ホマム', namePlain: 'ホマム',
          distance: '約200光年',
          descHtml: '<ruby>首<rt>くび</rt></ruby>の あたりで <ruby>光<rt>ひか</rt></ruby>る <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'matar',
          x: 0.24, y: 0.20, mag: 3, color: '#ffe1aa',
          nameHtml: 'マタール', namePlain: 'マタール',
          distance: '約164光年',
          descHtml: '<ruby>空<rt>そら</rt></ruby>をかける <ruby>前足<rt>まえあし</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['markab', 'scheat'],
        ['scheat', 'alpheratz-peg'],
        ['alpheratz-peg', 'algenib'],
        ['algenib', 'markab'],
        ['markab', 'homam'],
        ['homam', 'enif'],
        ['scheat', 'matar']
      ],
      illustration: [
        { points: [[0.35, 0.30], [0.69, 0.28], [0.68, 0.56], [0.36, 0.58], [0.35, 0.30]] },
        { points: [[0.36, 0.58], [0.24, 0.64], [0.14, 0.72], [0.20, 0.78], [0.30, 0.72], [0.38, 0.60]] },
        { points: [[0.35, 0.30], [0.24, 0.20], [0.18, 0.16]] },
        { points: [[0.48, 0.56], [0.58, 0.76], [0.76, 0.72], [0.68, 0.56]] }
      ],
      summaryHtml: '<ruby>大<rt>おお</rt></ruby>きな「<ruby>秋<rt>あき</rt></ruby>の<ruby>四辺形<rt>しへんけい</rt></ruby>」が <ruby>目印<rt>めじるし</rt></ruby>！ <ruby>背中<rt>せなか</rt></ruby>に つばさを もつ、<ruby>空<rt>そら</rt></ruby>とぶ 馬（ペガスス）の <ruby>星座<rt>せいざ</rt></ruby>だよ。',
      findTipHtml: '<ruby>秋<rt>あき</rt></ruby>の <ruby>空<rt>そら</rt></ruby>で <ruby>大<rt>おお</rt></ruby>きな しかくけい（<ruby>秋<rt>あき</rt></ruby>の<ruby>四辺形<rt>しへんけい</rt></ruby>）を さがそう。<ruby>中<rt>なか</rt></ruby>には <ruby>明<rt>あか</rt></ruby>るい <ruby>星<rt>ほし</rt></ruby>が ほとんどないので すぐわかるよ！',
      mythHtml: 'ペガススは <ruby>背中<rt>せなか</rt></ruby>に りっぱな <ruby>白<rt>しろ</rt></ruby>い つばさを もつ <ruby>天馬<rt>てんま</rt></ruby>です。<ruby>勇者<rt>ゆうしゃ</rt></ruby>ペルセウスといっしょに <ruby>大空<rt>おおぞら</rt></ruby>を かけて、かいぶつから アンドロメダひめを すくいだしに いったんだよ。',
      funFactHtml: 'ペガスス<ruby>座<rt>ざ</rt></ruby>は さかさまに うかんでいるよ。じつは <ruby>空<rt>そら</rt></ruby>を <ruby>飛<rt>と</rt></ruby>んでいる <ruby>前半分<rt>まえはんぶん</rt></ruby>だけが <ruby>星座<rt>せいざ</rt></ruby>になっているんだ！',
      ttsText: 'ペガスス座。大きな四角形、秋の四辺形が目印の、つばさをもつ空とぶ馬の星座だよ。四角形のなかに明るい星が少ないので、とても見つけやすいよ。'
    },
    {
      id: 'andromeda',
      season: 'autumn',
      nameHtml: 'アンドロメダ<ruby>座<rt>ざ</rt></ruby>',
      namePlain: 'アンドロメダ座',
      latinName: 'Andromeda',
      emoji: '🌌',
      skyPos: { x: 0.79, y: 0.36, scale: 0.90 },
      extras: [
        { type: 'galaxy', x: 0.44, y: 0.25, labelHtml: 'M31ぎんが' }
      ],
      stars: [
        {
          id: 'alpheratz',
          x: 0.18, y: 0.66, mag: 2, color: '#d8ecff',
          nameHtml: 'アルフェラッツ', namePlain: 'アルフェラッツ',
          distance: '約97光年',
          descHtml: 'アンドロメダひめの <ruby>頭<rt>あたま</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>！ ペガスス<ruby>座<rt>ざ</rt></ruby>の <ruby>四辺形<rt>しへんけい</rt></ruby>と <ruby>共有<rt>きょうゆう</rt></ruby>しているよ！'
        },
        {
          id: 'delta-and',
          x: 0.35, y: 0.56, mag: 3, color: '#ffd399',
          nameHtml: 'デルタ<ruby>星<rt>せい</rt></ruby>', namePlain: 'デルタ星',
          distance: '約105光年',
          descHtml: 'おひめさまの <ruby>肩<rt>かた</rt></ruby>の あたりの <ruby>星<rt>ほし</rt></ruby>だよ。'
        },
        {
          id: 'mirach',
          x: 0.53, y: 0.48, mag: 2, color: '#ffab6e',
          nameHtml: 'ミラク', namePlain: 'ミラク',
          distance: '約197光年',
          descHtml: '<ruby>赤<rt>あか</rt></ruby>みをおびた 2<ruby>等星<rt>とうせい</rt></ruby>！ ここから <ruby>上<rt>うえ</rt></ruby>をたどると アンドロメダ<ruby>銀河<rt>ぎんが</rt></ruby>だよ！'
        },
        {
          id: 'almach',
          x: 0.78, y: 0.32, mag: 2, color: '#ffca82',
          nameHtml: 'アルマク', namePlain: 'アルマク',
          distance: '約355光年',
          descHtml: '<ruby>オレンジ<rt>おれんじ</rt></ruby>と <ruby>青<rt>あお</rt></ruby>が <ruby>仲良<rt>なかよ</rt></ruby>くならぶ 美しい <ruby>二重星<rt>にじゅうせい</rt></ruby>だよ！'
        },
        {
          id: 'mu-and',
          x: 0.48, y: 0.34, mag: 4, color: '#edf4ff',
          nameHtml: 'ミュー<ruby>星<rt>せい</rt></ruby>', namePlain: 'ミュー星',
          distance: '約130光年',
          descHtml: 'アンドロメダ<ruby>銀河<rt>ぎんが</rt></ruby>を さがすときの <ruby>道案内<rt>みちあんない</rt></ruby>になる <ruby>星<rt>ほし</rt></ruby>だよ！'
        },
        {
          id: 'beta-branch',
          x: 0.62, y: 0.66, mag: 4, color: '#e6f0ff',
          nameHtml: 'パイ<ruby>星<rt>せい</rt></ruby>', namePlain: 'パイ星',
          distance: '約600光年',
          descHtml: 'おひめさまの ひろげた そでの あたりの <ruby>星<rt>ほし</rt></ruby>だよ。'
        }
      ],
      edges: [
        ['alpheratz', 'delta-and'],
        ['delta-and', 'mirach'],
        ['mirach', 'almach'],
        ['mirach', 'mu-and'],
        ['mirach', 'beta-branch']
      ],
      illustration: [
        { points: [[0.18, 0.66], [0.35, 0.56], [0.53, 0.48], [0.78, 0.32]] },
        { points: [[0.53, 0.48], [0.48, 0.34], [0.44, 0.25]] },
        { points: [[0.53, 0.48], [0.62, 0.66], [0.76, 0.70]] },
        { type: 'ellipse', cx: 0.44, cy: 0.24, rx: 0.11, ry: 0.04, rot: -0.45 }
      ],
      summaryHtml: 'ペガスス<ruby>座<rt>ざ</rt></ruby>の かどから ぐーんと のびる <ruby>星座<rt>せいざ</rt></ruby>！ 250<ruby>万光年<rt>まんこうねん</rt></ruby>さきの おとなり「アンドロメダ<ruby>銀河<rt>ぎんが</rt></ruby>」が かくれているよ！',
      findTipHtml: 'ペガスス<ruby>座<rt>ざ</rt></ruby>の「<ruby>秋<rt>あき</rt></ruby>の<ruby>四辺形<rt>しへんけい</rt></ruby>」の <ruby>左上<rt>ひだりうえ</rt></ruby>の <ruby>星<rt>ほし</rt></ruby>アルフェラッツから、2<ruby>等星<rt>とうせい</rt></ruby>が ななめに ならんでいる ところを たどろう！',
      mythHtml: 'カシオペヤの むすめである やさしい おひめさまです。<ruby>海<rt>うみ</rt></ruby>の かいぶつから <ruby>国<rt>くに</rt></ruby>を まもるため <ruby>岩<rt>いわ</rt></ruby>に しばられてしまいましたが、<ruby>勇者<rt>ゆうしゃ</rt></ruby>ペルセウスに たすけられて しあわせに なりました。',
      funFactHtml: 'くらい <ruby>空<rt>そら</rt></ruby>なら、にくがんでも ぼんやり <ruby>見<rt>み</rt></ruby>える「アンドロメダ<ruby>銀河<rt>ぎんが</rt></ruby>」は、<ruby>肉眼<rt>にくがん</rt></ruby>で <ruby>見<rt>み</rt></ruby>える <ruby>一番<rt>いちばん</rt></ruby> <ruby>遠<rt>とお</rt></ruby>い <ruby>天体<rt>てんたい</rt></ruby>だよ！',
      ttsText: 'アンドロメダ座。ペガスス座の四角形のかどからのびるおひめさまの星座だよ。そばには、肉眼でも見える一番遠い天体、アンドロメダ銀河があるんだ。'
    }
  ];

  function getById(id) {
    return CONSTELLATIONS.find(function (c) { return c.id === id; }) || null;
  }

  function getBySeason(seasonId) {
    return CONSTELLATIONS.filter(function (c) { return c.season === seasonId; });
  }

  function getSeason(seasonId) {
    return SEASONS.find(function (s) { return s.id === seasonId; }) || SEASONS[0];
  }

  function getRank(completedCount) {
    let rank = RANKS[0];
    for (let i = 0; i < RANKS.length; i++) {
      if (completedCount >= RANKS[i].min) {
        rank = RANKS[i];
      }
    }
    return rank;
  }

  function getNextRank(completedCount) {
    for (let i = 0; i < RANKS.length; i++) {
      if (completedCount < RANKS[i].min) {
        return RANKS[i];
      }
    }
    return null;
  }

  window.HoshizoraData = {
    SEASONS: SEASONS,
    RANKS: RANKS,
    ASTERISMS: ASTERISMS,
    CONSTELLATIONS: CONSTELLATIONS,
    getById: getById,
    getBySeason: getBySeason,
    getSeason: getSeason,
    getRank: getRank,
    getNextRank: getNextRank
  };
})();
