// The music, written for this game: chords, tune and drums of fourteen songs, and the rule that turns them into notes. Shared with check.mjs.
// A tune is one word group per bar; G4.3 is the note G4 for three eighths, r.2 a rest of two.
globalThis.SONGS = [
  {
    id: 'yard',
    n: '햇살 드는 마당',
    s: '피아노, 기타. 빨래 널기 좋은 오전',
    bpm: 86,
    beats: 4,
    lead: 'piano',
    comp: 'guitar',
    way: 'arp',
    form: 'A A+ B A+ C',
    A: [
      'G|D/F#|Em7|Cadd9|G/B|Am7|D7sus4|D7',
      'B4.3 D5.1 G4.4|A4.3 D5.1 F#4.4|G4.2 B4.2 E5.3 D5.1|D5.2 C5.2 G4.4|B4.3 D5.1 G5.4|E5.2 C5.2 A4.3 B4.1|C5.2 A4.2 G4.2 A4.2|A4.6 r.2',
    ],
    B: [
      'Em7|Bm7|Cmaj7|G|Am7|Bm7|Cmaj7|D7sus4',
      'E5.4 G5.2 F#5.2|D5.6 B4.2|C5.2 E5.2 G5.3 E5.1|D5.6 r.2|C5.2 D5.1 C5.1 A4.4|D5.2 E5.1 D5.1 B4.4|E5.3 D5.1 C5.2 B4.2|A4.6 r.2',
    ],
    C: ['Cmaj7|D7|G|G', 'E5.2 D5.2 B4.2 G4.2|A4.3 B4.1 A4.4|G4.8|r.8'],
  },
  {
    id: 'walk',
    n: '느티나무 산책길',
    s: '마림바랑 뜯는 현. 걸음이 빨라져요',
    bpm: 104,
    beats: 4,
    swing: 1,
    lead: 'marimba',
    comp: 'pizz',
    way: 'oom',
    form: 'A A+ B A+ B+',
    A: [
      'F|Dm7|Gm7|C7|F|A7|Dm7:Gm7|C7',
      'A4.2 C5.2 F5.1 E5.1 D5.2|C5.3 A4.1 F4.4|G4.2 A#4.2 D5.1 C5.1 A#4.2|C5.4 r.4|A4.2 C5.2 F5.1 G5.1 A5.2|G5.3 E5.1 C#5.4|D5.2 F5.2 D5.1 A#4.1 G4.2|C5.4 r.4',
    ],
    B: [
      'A#maj7|C7|Am7|Dm7|Gm7|C7|F|F',
      'D5.2 D5.1 C5.1 A#4.4|E5.2 E5.1 D5.1 C5.4|C5.2 E5.2 G5.3 E5.1|F5.4 D5.2 A4.2|A#4.2 D5.2 G5.2 F5.2|E5.3 D5.1 C5.2 G4.2|F4.2 A4.2 C5.4|F5.2 r.6',
    ],
  },
  {
    id: 'rain',
    n: '비 오는 창가',
    s: '느린 왈츠 피아노. 빗소리랑 같이 틀기',
    bpm: 84,
    beats: 3,
    lead: 'piano',
    comp: 'harp',
    way: 'arp',
    form: 'A B+ A+ B',
    A: [
      'Dm|A#maj7|F|C|Gm7|Dm|Em7b5|A7|Dm|A#maj7|F|C|Gm7|A7|Dm|Dm',
      'F5.4 E5.2|D5.6|C5.4 A4.2|G4.6|A#4.4 D5.2|F5.2 E5.2 D5.2|G4.2 A#4.2 D5.2|C#5.6|F5.4 G5.2|A5.6|A5.2 F5.2 C5.2|E5.6|D5.4 A#4.2|C#5.2 E5.2 G5.2|F5.6|r.2 D5.4',
    ],
    B: [
      'A#maj7|C|Am7|Dm7|Gm7|C7|Fmaj7|A7',
      'D5.2 F5.2 A5.2|G5.6|E5.2 G5.2 E5.2|F5.6|D5.2 G5.2 F5.2|E5.4 C5.2|A5.4 E5.2|E5.4 C#5.2',
    ],
  },
  {
    id: 'beach',
    n: '바닷가 오후',
    s: '기타, 마림바, 엇박. 파도 소리랑 같이 틀기',
    bpm: 98,
    beats: 4,
    lead: 'marimba',
    comp: 'guitar',
    way: 'bossa',
    form: 'A A+ B A B+',
    A: [
      'Dmaj7|Dmaj7|Em7|A7|F#m7|Bm7|Em7|A7',
      'r.2 F#5.1 E5.2 D5.1 A4.2|C#5.3 D5.3 r.2|r.2 G5.1 F#5.2 E5.1 B4.2|C#5.3 E5.3 r.2|r.2 A5.1 F#5.2 E5.1 C#5.2|D5.3 F#5.3 r.2|G5.2 F#5.1 E5.2 D5.1 B4.2|C#5.3 A4.3 r.2',
    ],
    B: [
      'Gmaj7|A7|F#m7|Bm7|Gmaj7|A7|Dmaj7|A7sus4',
      'B4.3 D5.3 F#5.2|E5.3 C#5.3 A4.2|A4.3 C#5.3 E5.2|D5.6 r.2|B4.3 D5.3 G5.2|G5.2 F#5.1 E5.3 C#5.2|D5.6 A4.2|D5.2 E5.4 r.2',
    ],
  },
  {
    id: 'sleep',
    n: '잠든 강아지',
    s: '오르골, 하프. 졸려요',
    bpm: 66,
    beats: 3,
    lead: 'box',
    comp: 'harp',
    way: 'arp',
    soft: 1,
    form: 'A B A B+',
    A: [
      'C|G/B|Am|Em|F|C/E|Dm7|G7',
      'G4.2 C5.2 E5.2|D5.4 B4.2|C5.2 E5.2 A4.2|G4.6|A4.2 C5.2 F5.2|E5.4 C5.2|D5.2 C5.2 A4.2|B4.6',
    ],
    B: [
      'F|G|Em7|Am|Dm7|G7|C|C',
      'F5.4 E5.1 D5.1|D5.2 B4.2 G4.2|G5.4 E5.2|C5.6|D5.2 F5.2 E5.1 D5.1|B4.2 D5.2 G4.2|C5.6|r.6',
    ],
  },
  {
    id: 'lamp',
    n: '가로등 저녁',
    s: '스윙 피아노. 집에 가는 길',
    bpm: 74,
    beats: 4,
    swing: 1,
    lead: 'piano',
    comp: 'guitar',
    way: 'slow',
    form: 'A A+ B A+',
    A: [
      'A#maj7|Gm7|Cm7|F7|Dm7|G7|Cm7:F7|A#maj7',
      'D5.3 F5.1 A5.4|G5.3 F5.1 D5.4|D#5.3 G5.1 C5.4|D#5.2 C5.2 A4.4|F5.3 A5.1 C5.4|B4.2 D5.2 F5.3 D5.1|D#5.2 G5.2 F5.1 D#5.1 C5.2|D5.6 r.2',
    ],
    B: [
      'D#maj7|Dm7|Cm7|A#maj7|D#maj7|Dm7:G7|Cm7|F7sus4',
      'G5.4 F5.2 D5.2|F5.4 D5.2 A4.2|D#5.2 D5.2 C5.2 G4.2|A#4.6 r.2|G5.4 A#5.2 G5.2|A5.2 F5.2 G5.2 B4.2|C5.2 D#5.2 G5.4|F5.4 D#5.2 C5.2',
    ],
  },
  // the livelier ones: drums are one letter per half eighth, x hard, o soft; low names the bass, walk its steps: [eighth, chord tone or '8' octave, 'n' just under the next root]
  {
    id: 'market',
    vol: 0.85,
    n: '장날 아침',
    s: '밴조, 기타, 쿵작쿵작',
    bpm: 124,
    beats: 4,
    lead: 'banjo',
    comp: 'steel',
    way: 'oom',
    form: 'A A+ B A B+',
    drum: { thud: 'x.......x.......', brush: '....x.......x.o.', hat: '..o...o...o...o.' },
    A: [
      'G|G|C|G|G|Em|A7|D7',
      'D5.1 B4.1 G4.1 B4.1 D5.2 G5.2|E5.1 D5.1 B4.1 D5.1 G4.4|E5.1 C5.1 G4.1 C5.1 E5.2 G5.2|D5.3 B4.1 D5.4|D5.1 B4.1 G4.1 B4.1 D5.2 G5.2|G5.1 E5.1 B4.1 E5.1 G5.2 E5.2|E5.1 C#5.1 A4.1 C#5.1 E5.1 F#5.1 G5.2|F#5.2 D5.2 A4.4',
    ],
    B: [
      'C|G|D7|G|C|G|D7|G',
      'E5.2 G5.2 E5.1 D5.1 C5.2|D5.2 B4.2 D5.4|F#5.1 E5.1 D5.1 C5.1 A4.2 C5.2|B4.1 C5.1 D5.2 G4.4|E5.2 G5.2 A5.1 G5.1 E5.2|D5.2 G5.2 B4.4|A4.1 B4.1 C5.1 E5.1 F#5.2 A5.2|G5.3 D5.1 G5.2 r.2',
    ],
  },
  {
    id: 'run',
    vol: 0.66,
    n: '달려라, 멍멍',
    s: '실로폰, 기타, 드럼. 뛰는 날',
    bpm: 146,
    beats: 4,
    lead: 'xylo',
    comp: 'steel',
    way: 'strum',
    low: 'round',
    walk: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
      [5, 0],
      [6, 2],
      [7, 2],
    ],
    form: 'A A+ B A+ B+',
    drum: { kick: 'x.....x.x.......', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.o.' },
    A: [
      'D|A/C#|Bm|G|D|A|G|A',
      'F#5.2 F#5.1 G5.1 A5.2 F#5.2|E5.2 E5.1 F#5.1 E5.2 C#5.2|D5.2 D5.1 E5.1 F#5.2 D5.2|B4.3 D5.1 G5.4|F#5.2 F#5.1 G5.1 A5.2 D5.2|C#5.1 D5.1 E5.2 A5.2 E5.2|D5.2 B4.1 D5.1 G5.2 F#5.1 E5.1|E5.6 r.2',
    ],
    B: [
      'G|A|F#m|Bm|G|A|D|D',
      'B5.2 A5.1 G5.1 D5.4|C#5.2 E5.1 A5.1 E5.4|F#5.2 A5.2 C#5.2 A5.2|B4.1 D5.1 F#5.2 B5.4|B5.2 A5.1 G5.1 D5.2 G5.2|E5.1 F#5.1 G5.1 A5.1 C#5.2 E5.2|F#5.2 A5.2 D5.4|D5.6 r.2',
    ],
  },
  {
    id: 'groove',
    vol: 0.8,
    n: '골목 그루브',
    s: '전자 피아노, 손뼉, 통통 튀는 베이스',
    bpm: 104,
    beats: 4,
    lead: 'epiano',
    comp: 'mute',
    way: 'stab',
    low: 'round',
    walk: [
      [0, 0],
      [1.5, 0],
      [3, '8'],
      [5, 2],
      [6, 0],
      [7, '8'],
    ],
    form: 'A A+ B A+',
    drum: { kick: 'x..o..x...x.....', snare: '....x..o.o..x...', clap: '............x...', hat: 'x.x.x.xxx.x.x.x.' },
    A: [
      'Em7|A7|Em7|A7|Cmaj7|Bm7|Em7|Em7',
      'E5.1 G5.2 E5.1 D5.2 B4.2|C#5.1 E5.2 G5.1 E5.4|B4.1 D5.2 E5.1 G5.2 B5.2|A5.2 G5.1 E5.1 C#5.4|E5.1 G5.2 B5.1 G5.4|F#5.1 D5.2 B4.1 D5.2 F#5.2|G5.2 F#5.1 E5.1 D5.1 B4.1 D5.2|E5.4 r.4',
    ],
    B: [
      'Am7|D7|Gmaj7|Cmaj7|Am7|Bm7|Em7|Em7',
      'C5.2 E5.2 G5.2 A5.2|F#5.2 E5.1 D5.1 C5.4|B4.2 D5.2 F#5.3 G5.1|E5.6 r.2|C5.1 E5.2 A5.1 G5.4|F#5.2 D5.2 A5.3 F#5.1|G5.2 E5.2 B4.4|E5.2 r.6',
    ],
  },
  {
    id: 'island',
    vol: 0.82,
    n: '섬마을 잔치',
    s: '스틸 드럼, 엇박 기타. 동네잔치',
    bpm: 112,
    beats: 4,
    lead: 'pan',
    comp: 'guitar',
    way: 'off',
    low: 'round',
    walk: [
      [0, 0],
      [3, 2],
      [4, 0],
      [6, 2],
    ],
    form: 'A A+ B A B+',
    drum: {
      thud: 'x.....o.x.....o.',
      rim: '......x.....x...',
      bell: 'o.....o.....o...',
      tam: '..o...o...o...o.',
      hat: 'o.ooo.ooo.ooo.oo',
    },
    A: [
      'F|A#|C7|F|F|A#|C7|F',
      'C5.1 F5.2 A5.1 C6.2 A5.2|A#5.2 A5.1 F5.1 D5.4|E5.1 G5.2 A#5.1 G5.2 E5.2|F5.3 C5.1 A5.4|C5.1 F5.2 A5.1 C6.2 A5.2|D6.2 A#5.1 A5.1 F5.4|G5.1 A5.1 A#5.1 G5.1 E5.2 C5.2|F5.4 r.4',
    ],
    B: [
      'Dm|Am|A#|C7|Dm|Am|A#:C7|F',
      'A5.2 F5.1 D5.2 F5.1 A5.2|C6.2 A5.1 E5.1 A5.4|D5.2 F5.2 A#5.2 F5.2|G5.3 E5.1 C5.4|A5.2 F5.1 D5.2 F5.1 A5.2|E5.2 A5.2 C6.4|A#5.2 F5.2 G5.2 E5.2|F5.5 r.3',
    ],
  },
  {
    id: 'cafe',
    vol: 0.8,
    n: '고양이 찻집',
    s: '비브라폰 재즈',
    bpm: 138,
    beats: 4,
    swing: 1,
    lead: 'vibes',
    comp: 'piano',
    way: 'charl',
    walk: [
      [0, 0],
      [2, 1],
      [4, 2],
      [6, 'n'],
    ],
    form: 'A A+ B A+',
    drum: { brush: '....x.......x..o', hat: 'x...x..ox...x..o', thud: 'o.......o.......' },
    A: [
      'Cmaj7|A7|Dm7|G7|Em7|A7|Dm7|G7',
      'E5.1 G5.2 B5.1 G5.2 E5.2|C#5.3 E5.1 G5.4|F5.1 A5.2 C6.1 A5.2 F5.2|D5.3 F5.1 B4.4|G5.2 B5.2 D5.2 E5.2|C#5.2 E5.1 G5.1 A5.4|F5.2 E5.1 D5.1 A4.4|B4.2 D5.2 F5.2 D5.2',
    ],
    B: [
      'Fmaj7|Fmaj7|Em7|A7|Dm7|G7|Cmaj7|Cmaj7',
      'A5.3 C6.1 E5.4|F5.2 E5.1 C5.1 A4.4|G5.3 B5.1 D5.4|E5.2 C#5.1 A4.1 G5.4|F5.2 A5.2 C6.3 A5.1|B5.2 G5.1 F5.1 D5.4|E5.6 r.2|r.8',
    ],
  },
  {
    id: 'arcade',
    vol: 0.64,
    n: '문방구 오락기',
    s: '뿅뿅 8비트',
    bpm: 150,
    beats: 4,
    lead: 'chip',
    comp: 'mute',
    way: 'roll',
    low: 'round',
    walk: [
      [0, 0],
      [1, '8'],
      [2, 0],
      [3, '8'],
      [4, 0],
      [5, '8'],
      [6, 0],
      [7, '8'],
    ],
    form: 'A A+ B A+ B+',
    drum: { kick: 'x...x...x...x...', snare: '....x.......x.xo', hat: '..x...x...x...x.' },
    A: [
      'Am|F|C|G|Am|F|G|Am',
      'A5.1 E5.1 C5.1 E5.1 A5.2 C6.2|A5.2 F5.1 C5.1 F5.4|G5.1 E5.1 C5.1 E5.1 G5.2 E5.2|D5.2 G5.1 B5.1 D5.4|A5.1 E5.1 C5.1 E5.1 A5.2 C6.2|C6.2 A5.1 F5.1 C5.4|B4.1 D5.1 G5.1 B5.1 G5.2 D5.2|A5.4 r.4',
    ],
    B: [
      'F|G|Em|Am|F|G|A|A',
      'C5.2 F5.2 A5.4|B5.2 G5.2 D5.4|G5.2 E5.1 B4.1 E5.4|C5.2 E5.1 A5.1 C6.4|A5.1 G5.1 F5.1 C5.1 F5.2 A5.2|B5.1 A5.1 G5.1 D5.1 G5.2 B5.2|C#5.2 E5.2 A5.4|A5.6 r.2',
    ],
  },
  {
    id: 'beat',
    n: '옥상 밤공기',
    s: '느린 힙합 드럼, 전자 피아노',
    bpm: 82,
    beats: 4,
    swing: 1,
    lead: 'vibes',
    comp: 'epiano',
    way: 'hold',
    low: 'round',
    walk: [
      [0, 0],
      [3, 0],
      [5, 2],
      [7, 'n'],
    ],
    form: 'A A+ B A+',
    drum: { kick: 'x.....x...x.....', snare: '....x.......x...', rim: '.......o........', hat: 'x.o.x.o.x.o.x.oo' },
    A: [
      'Fmaj7|Em7|Dm7|Cmaj7|Fmaj7|Em7|Dm7|G7sus4',
      'r.2 A5.1 G5.1 E5.4|r.2 G5.1 E5.1 D5.2 B4.2|r.2 F5.1 E5.1 C5.4|E5.3 D5.1 B4.4|r.2 C5.1 E5.1 A5.4|G5.2 E5.2 B4.4|D5.2 F5.1 A5.1 C5.4|D5.6 r.2',
    ],
    B: [
      'Am7|Dm7|G7|Cmaj7|Fmaj7|Dm7|Em7|Am7',
      'C5.2 E5.1 G5.1 A5.4|A5.2 F5.2 D5.4|B4.2 D5.1 F5.1 G5.4|E5.6 r.2|A5.2 G5.1 E5.1 C5.4|F5.2 D5.2 A4.4|G5.2 E5.1 D5.1 B4.4|A4.6 r.2',
    ],
  },
  {
    id: 'dance',
    vol: 0.8,
    n: '덩실덩실 마당',
    s: '굿거리장단',
    bpm: 162,
    beats: 6,
    lead: 'koto',
    comp: 'pizz',
    way: 'jang',
    walk: [
      [0, 0],
      [6, 0],
      [9, 1],
    ],
    form: 'A A+ B A B+',
    drum: {
      low: 'x...........x...........',
      tom: '......o.x.........o.x.o.',
      rim: '....x.....x.....x.....x.',
      tam: 'x...........o...........',
    },
    A: [
      'E5|E5|A5|E5|E5|G5|A5|E5',
      'E5.3 G5.2 A5.1 B5.3 A5.2 G5.1|E5.2 D5.1 B4.3 E5.6|A5.3 G5.2 E5.1 A5.3 B5.3|B5.2 A5.1 G5.3 E5.6|E5.3 G5.2 A5.1 B5.3 D6.3|D6.2 B5.1 G5.3 D5.6|E5.2 G5.1 A5.3 E5.3 D5.3|E5.9 r.3',
    ],
    B: [
      'A5|A5|E5|E5|G5|A5|E5|E5',
      'A5.2 B5.1 A5.3 E5.3 G5.3|A5.6 E5.6|B5.2 A5.1 G5.3 E5.3 G5.3|B4.6 E5.6|G5.2 A5.1 B5.3 D6.3 B5.3|A5.3 G5.2 E5.1 A5.6|B5.2 A5.1 G5.2 E5.1 B4.2 D5.1 E5.3|E5.9 r.3',
    ],
  },
];
{
  const PC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
    Q = {
      '': [0, 4, 7],
      5: [0, 7],
      m: [0, 3, 7],
      7: [0, 4, 7, 10],
      maj7: [0, 4, 7, 11],
      m7: [0, 3, 7, 10],
      add9: [0, 2, 4, 7],
      '7sus4': [0, 5, 7, 10],
      m7b5: [0, 3, 6, 10],
    },
    // which chord tone (counted from the lowest) sounds on which eighth of the bar
    WAYS = {
      arp: {
        4: [
          [0, 0],
          [1, 1],
          [2, 2],
          [3, 3],
          [4, 2],
          [5, 1],
          [6, 2],
          [7, 3],
        ],
        3: [
          [0, 0],
          [1, 1],
          [2, 2],
          [3, 3],
          [4, 2],
          [5, 1],
        ],
      },
      oom: {
        4: [
          [2, '*'],
          [6, '*'],
        ],
      },
      bossa: {
        4: [
          [0, '*'],
          [3, '*'],
          [5, 2],
          [6, '*'],
        ],
      },
      slow: {
        4: [
          [0, 0],
          [1, 1],
          [2, '*'],
          [5, 2],
          [6, '*'],
        ],
      },
      strum: {
        4: [
          [0, '*'],
          [2, '*'],
          [3, '*'],
          [5, '*'],
          [6, '*'],
          [7, '*'],
        ],
      },
      stab: {
        4: [
          [0, '*'],
          [1.5, '*'],
          [3, '*'],
          [6.5, '*'],
        ],
      },
      off: {
        4: [
          [1, '*'],
          [3, '*'],
          [5, '*'],
          [7, '*'],
        ],
      },
      charl: {
        4: [
          [0, '*'],
          [3, '*'],
        ],
      },
      hold: {
        4: [
          [0, '*'],
          [5, '*'],
        ],
      },
      roll: { 4: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3].map((n, k) => [k / 2, n]) },
      jang: {
        6: [
          [0, '*'],
          [3, 0],
          [5, 1],
          [6, '*'],
          [9, 0],
          [11, 1],
        ],
      },
    };
  globalThis.noteOf = (s) => {
    const [, p, o] = s.match(/^([A-G]#?)(\d)$/);
    return PC.indexOf(p) + 12 * (+o + 1);
  };
  globalThis.chordOf = (s) => {
    const [, r, q, b] = s.match(/^([A-G]#?)([^/]*)(?:\/(.+))?$/),
      root = PC.indexOf(r);
    return { root, low: b ? PC.indexOf(b) : root, pcs: Q[q].map((i) => (root + i) % 12) };
  };
  // every note of one round of a song: [time in eighths, part, midi, length, loudness], in order of time
  globalThis.scoreOf = (s) => {
    const out = [],
      len = s.beats * 2;
    let t = 0;
    for (const f of s.form.split(' ')) {
      const [ch, tune] = s[f[0]].map((x) => x.split('|')),
        full = f.endsWith('+');
      ch.forEach((c, i) => {
        const L = c.split(':').map(chordOf),
          at = (k) => L[((k * L.length) / len) | 0];
        const low = (c) => 31 + ((c.low - (31 % 12) + 12) % 12);
        for (const [k, n] of s.walk || []) {
          const c = at(k),
            next = chordOf(ch[(i + 1) % ch.length].split(':')[0]);
          out.push([
            t + k,
            'bass',
            n == 'n' ? low(next) - 1 : low(c) + (n == '8' ? 12 : (c.pcs[n] - c.pcs[0] + 12) % 12),
            s.way == 'hold' ? 2.4 : 1.6,
            k ? 0.62 : 0.8,
          ]);
        }
        for (const d in s.drum)
          [...s.drum[d]].forEach((x, k) => x != '.' && out.push([t + k / 2, 'drum', d, 1, x == 'x' ? 0.8 : 0.4]));
        if (s.drum && i == ch.length - 1 && s.beats == 4)
          for (const k of [6, 6.5, 7, 7.5]) out.push([t + k, 'drum', k < 7 ? 'tom' : 'low', 1, 0.4 + k / 20]);
        if (!s.walk)
          L.forEach((c, j) => {
            const a = t + (j * len) / L.length,
              b = low(c);
            out.push([a, 'bass', b, (len / L.length) * 0.9, s.soft ? 0.5 : 0.8]);
            if (!s.soft && L.length == 1 && s.beats == 4 && s.way != 'slow')
              out.push([
                a + 4 + (s.way == 'bossa' ? -1 : 0),
                'bass',
                b + (c.pcs.includes((c.low + 7) % 12) ? 7 : 0),
                2.5,
                0.55,
              ]);
          });
        // close voicing inside one octave, so neighbouring chords move by small steps
        for (const [k, n] of WAYS[s.way][s.beats]) {
          const v = at(k)
            .pcs.map((p) => 52 + ((p - (52 % 12) + 12) % 12))
            .sort((a, b) => a - b);
          if (n == '*') v.forEach((m, q) => out.push([t + k + q * 0.06, 'comp', m, s.way == 'hold' ? 3.2 : 1.4, 0.34]));
          else out.push([t + k, 'comp', n < v.length ? v[n] : v[n % v.length] + 12, 3, k ? 0.4 : 0.5]);
        }
        let a = t;
        for (const w of tune[i].split(' ')) {
          const [n, d] = w.split('.');
          if (n != 'r') {
            const m = noteOf(n);
            out.push([a, 'lead', m, +d, (a - t) % 4 ? 0.8 : 0.95]);
            if (full && +d > 1) out.push([a, 'echo', m + (m > 76 ? 0 : 12), +d, 0.22]);
          }
          a += +d;
        }
        t += len;
      });
    }
    return { notes: out.sort((a, b) => a[0] - b[0]), len: t };
  };
}
// what suits the moment: a list, played in turn, calm and lively by turns
globalThis.songsFor = (region, { kind, mood }) =>
  kind == 'rain'
    ? ['rain', 'cafe', 'lamp', 'beat']
    : mood == 'night'
      ? ['lamp', 'beat', 'sleep', 'cafe']
      : mood == 'dusk'
        ? ['groove', 'lamp', 'cafe', 'yard']
        : region == 'sea'
          ? ['island', 'beach', 'run', 'yard', 'arcade']
          : region == 'city'
            ? ['groove', 'walk', 'arcade', 'cafe', 'run']
            : ['market', 'yard', 'dance', 'walk', 'run'];
globalThis.SOUND0 = {
  on: true,
  music: 0.55,
  fx: 0.7,
  voice: 0.7,
  nature: 0.5,
  song: 'auto',
  lead: '',
  pace: 1,
  tune: true,
};
globalThis.LEADS = [
  ['', '곡에 맞게'],
  ['piano', '피아노'],
  ['guitar', '기타'],
  ['harp', '하프'],
  ['marimba', '마림바'],
  ['kalimba', '칼림바'],
  ['box', '오르골'],
  ['epiano', '전자 피아노'],
  ['vibes', '비브라폰'],
  ['banjo', '밴조'],
  ['pan', '스틸 드럼'],
  ['chip', '8비트'],
];
globalThis.PACES = [
  [0.85, '느긋하게'],
  [1, '보통'],
  [1.15, '경쾌하게'],
];
globalThis.cleanSound = (q) => {
  const o = { ...SOUND0 };
  for (const k of ['music', 'fx', 'voice', 'nature']) if (q?.[k] >= 0 && q[k] <= 1) o[k] = +q[k];
  for (const k of ['on', 'tune']) if (typeof q?.[k] == 'boolean') o[k] = q[k];
  if (SONGS.some((s) => s.id == q?.song)) o.song = q.song;
  if (LEADS.some((l) => l[0] === q?.lead)) o.lead = q.lead;
  if (PACES.some((p) => p[0] === q?.pace)) o.pace = q.pace;
  return o;
};
// what the ground under a step is made of
globalThis.groundOf = (V, k, x, z) => {
  const inside = ([a, b, w, d]) => x >= a && x <= a + w && z >= b && z <= b + d,
    zone = (id) => {
      const q = V.zones.find((q) => q.id == id);
      return !!q && inside([q.x, q.z, q.w, q.d]);
    };
  if (V.bridges?.some(inside) || ((zone('pier') || zone('port')) && z > 42)) return 'wood';
  if (V.ground) return V.roads.some(inside) ? V.path : V.ground;
  if (k == 'city')
    return zone('ground') || zone('dogrun')
      ? 'lawn'
      : V.roads.some(inside) || x < 37.2 || z < 25.4 || z > 56
        ? 'stone'
        : 'lawn';
  if (k == 'sea' && z >= 32) return zone('dock') ? 'stone' : 'sand';
  const r = V.roads.find(inside);
  return !r ? 'lawn' : k == 'sea' && z >= 16 ? 'wood' : 'gravel';
};
