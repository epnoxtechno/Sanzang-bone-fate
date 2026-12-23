import type { Gender, WeightTierEntry } from '../types/chenggu';

export interface TraditionalAnnotation {
  classicLabelZh?: string;
  classicLabelEn?: string;
  poemTextZh: string;
  poemTextEn: string;
  annotationZh: string;
  annotationEn: string;
  verifiedSanzang5?: boolean;
}

/**
 * Exact verbatim reference texts verified from m.sanzang5.com/chenggusuanming.php
 * screenshots (3.0 liang / 30 qian, 5.4 liang / 54 qian, and 5.5 liang / 55 qian).
 */
const VERBATIM_SANZANG5: Record<number, { male: TraditionalAnnotation; female: TraditionalAnnotation }> = {
  30: {
    male: {
      classicLabelZh: '三两 · 称骨歌',
      classicLabelEn: '3.0 Liang · Classic Song',
      poemTextZh: '劳劳碌碌苦中求，东奔西走何日休，若使终身勤与俭，老来稍可免忧愁。',
      poemTextEn: 'Through restless roads and honest toil, the feet move brisk from town to town; yet lifelong thrift and patient hands keep silver years serene and free.',
      annotationZh:
        '此命为人多才多能，心机为巧，祖业凋零，离乡别井可成家业，兄弟少力，驳杂多端，出外有贵人扶持，一生无刑克，无大难，只是救人无功，恩中招怨，重义轻才，易聚易散，早年不能聚财，三十三岁方知劳苦，凡事顺意，三十八、九、四十岁称心如意，三子送终，寿元六十九，死于三月中。',
      annotationEn:
        'Classic annotation describes a resourceful, multi-talented person who builds independently away from home with help from mentors outside. Generous toward others yet prone to letting wealth disperse early; diligence brings smoother years around 38–40 and calm later decades (traditional lifespan note: 69).',
      verifiedSanzang5: true,
    },
    female: {
      classicLabelZh: '三两 · 女命原注',
      classicLabelEn: '3.0 Liang · Female Edition',
      poemTextZh: '此命推来比郎强，婚姻大事碍无妨，中年走过坎坷运，末年渐比先强。',
      poemTextEn: 'Stronger in spirit than her counterpart, marriage encounters no lasting block; past midlife’s uneven crossings, later seasons outshine the start.',
      annotationZh:
        '此命为人性躁，心直口快，有才识，博学渊源，善不欺恶不怕，做事有始有终，但财运不佳，姊妹六亲少力。自作主张有外财，初限二十五六起有四五年不顺，三十二一有好运交，如铁树开花，中限三十八岁有一险，四十外方古镜重现，明月再圆，五十四五未隔明月又被乌云侵，七十岁运有好转，福禄同放光，夫君天配可方，寿元八十二岁。',
      annotationEn:
        'Classic annotation notes a candid, learned, fearless woman who finishes what she starts, with little aid from siblings. Early bumps around 25–26 give way to a turning tide near 32, a test around 38, renewed clarity after 40, and bright warmth in later years (traditional lifespan note: 82).',
      verifiedSanzang5: true,
    },
  },
  54: {
    male: {
      classicLabelZh: '五两四钱 · 一生清闲之命',
      classicLabelEn: '5.4 Liang · Life of Quiet Ease',
      poemTextZh: '此命推来厚且清，诗书满腹看功成，丰衣足食自然稳，正是人间有福人。',
      poemTextEn: 'Deep yet clear the spirit stands, verse and learning crown the work; plentiful bread arrives in peace, marking a truly fortunate soul.',
      annotationZh:
        '此命为人灵巧，胸襟通达，志气高强，少年勤学有功名，年轻欠利，腹中多谋，有礼有义，有才能，做事勤俭，一生福禄无亏，与人干事反为不美，亲朋戚友，四海春风，中限光耀门庭，见善不欺，逢恶不怕，事有始终，吉人天相，四海扬名，成家立业，安然到老，高楼大厦，妻宫硬无刑，子息三人，只一子送终，寿元七十七，卒于春光中。',
      annotationEn:
        'Classic annotation praises a nimble, open-minded, principled scholar whose early study bears honor and steady plenty. Independent work shines brighter than partnerships; midlife raises family renown and secure comfort (traditional lifespan note: 77).',
      verifiedSanzang5: true,
    },
    female: {
      classicLabelZh: '五两四钱 · 女命原注',
      classicLabelEn: '5.4 Liang · Female Edition',
      poemTextZh: '学问高强运强，谋事求财大吉祥，交易出行大得意，是非口舌皆无妨。',
      poemTextEn: 'High learning meets bright fortune; ventures and journeys thrive auspiciously, and passing gossip leaves no lasting mark.',
      annotationZh:
        '八字虽说女命，便比男强十分，移他功名在后，后世福禄光中堂，敬老怜贫，婚姻成时行人至，走失得寻有消息，意中出外有小发达，中限平平，四十七八交末运，一生福禄不缺，夫君各皆硬有克，该有三子，只一子送终，寿元五十五岁，过此六十七岁，腊月一去不回。',
      annotationEn:
        'Classic annotation describes remarkable drive, compassion, and good timing in travel and enterprise. Steady midlife opens smoothly into comfortable later luck around 47–48 without lacking provision (traditional lifespan note: 55–67).',
      verifiedSanzang5: true,
    },
  },
  55: {
    male: {
      classicLabelZh: '五两五钱 · 少年奋斗，晚年富贵之命',
      classicLabelEn: '5.5 Liang · Striving Youth, Prosperous Dusk',
      poemTextZh: '走马扬鞭争名利，少年作事费筹谋，一朝福禄源源至，富贵荣华显六亲。',
      poemTextEn: 'Reins lift bright toward wide renown, young years measure every turn; then suddenly the springs burst forth, blessing home and kin alike.',
      annotationZh:
        '此命为人灵巧机巧，初限尚不聚财，只是虚名虚利，财来财去，一生勤于学，自有功名，有衣禄，福星照命，中限交来可称心，求谋如意，出外有人恭敬，一生受贵，要问其他消息，事后兴家发达，壮年滔滔财源旺，滚滚利顺来，迎春花正发，微风细雨生，四十九交末运，移花接木桂花香，夫妻百年同偕老，寿元八十之外，福禄荣昌，卒于春光之中。',
      annotationEn:
        'Classic annotation describes a clever, diligent achiever whose early efforts bring experience before lasting wealth. Respect abroad and surging prosperity flourish in midlife, turning into serene longevity and family honor past 49 (traditional lifespan note: 80+).',
      verifiedSanzang5: true,
    },
    female: {
      classicLabelZh: '五两五钱 · 女命原注',
      classicLabelEn: '5.5 Liang · Female Edition',
      poemTextZh: '吉祥平安量高，女命求财任逍遥，交易婚姻大有意，夫君在外有音耗。',
      poemTextEn: 'Auspicious peace and generous measure; wealth flows freely at ease, with warm harmony in trade, marriage, and distant tidings.',
      annotationZh:
        '此命推为心机灵巧，能说会讲，吃喝让人，性情急躁则周围虚利，财来财去一场空，口舌得意家宅平安，春花正发，微风细雨生，四十七交末运，移花接木桂花香，夫君同偕老，寿元六十岁，子孙里振。',
      annotationEn:
        'Classic annotation notes an articulate, hospitable spirit whose direct nature thrives best when guarded against haste. Calm steadiness secures household peace and blooming late luck around 47 (traditional lifespan note: 60+, flourishing descendants).',
      verifiedSanzang5: true,
    },
  },
};

export function getTraditionalAnnotation(
  entry: WeightTierEntry,
  gender: Gender
): TraditionalAnnotation {
  const exact = VERBATIM_SANZANG5[entry.weightQian];
  if (exact) {
    return gender === 'male' ? exact.male : exact.female;
  }

  const reading = gender === 'male' ? entry.male : entry.female;
  return {
    classicLabelZh: `${gender === 'male' ? '男命' : '女命'}原注`,
    classicLabelEn: `${gender === 'male' ? 'Male' : 'Female'} Traditional Note`,
    poemTextZh: reading.poemZh.join(''),
    poemTextEn: reading.poemEn.join(' '),
    annotationZh: `${reading.summaryZh}${reading.lifePathZh}${reading.wealthZh}${reading.careerZh}${reading.marriageZh}${reading.longevityZh}`,
    annotationEn: `${reading.summaryEn} ${reading.lifePathEn} ${reading.longevityEn}`,
    verifiedSanzang5: false,
  };
}
