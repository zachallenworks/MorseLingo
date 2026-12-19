/* MorseLingo — course data
   International Morse code, 15 units, 4 sections. */
(function () {
  'use strict';

  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
    G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
    M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
    S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
    Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
    5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.',
    '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
    '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
    '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.',
    '$': '...-..-', '@': '.--.-.'
  };

  const NATO = {
    A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo',
    F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett',
    K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar',
    P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango',
    U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee',
    Z: 'Zulu'
  };

  const DIGIT_NAMES = {
    0: 'Zero', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four',
    5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine'
  };

  const PUNCT_NAMES = {
    '.': 'Period', ',': 'Comma', '?': 'Question mark', '/': 'Slash',
    '-': 'Hyphen', ':': 'Colon', "'": 'Apostrophe', '"': 'Quotation mark',
    '(': 'Open parenthesis', ')': 'Close parenthesis', '@': 'At sign',
    '!': 'Exclamation mark', '&': 'Ampersand', ';': 'Semicolon',
    '=': 'Equals sign', '+': 'Plus sign', '_': 'Underscore', '$': 'Dollar sign'
  };

  const PROSIGNS = {
    AR: { pattern: '.-.-.', meaning: 'End of message' },
    SK: { pattern: '...-.-', meaning: 'End of contact' },
    BT: { pattern: '-...-', meaning: 'New paragraph / break' },
    KN: { pattern: '-.--.', meaning: 'Go only' },
    SOS: { pattern: '...---...', meaning: 'Distress call' },
    HH: { pattern: '........', meaning: 'Error / correction' },
    KA: { pattern: '-.-.-', meaning: 'Attention' },
    AS: { pattern: '.-...', meaning: 'Wait' }
  };

  const RADIO_TERMS = {
    CQ: 'Calling any station',
    DE: 'From / this is',
    RST: 'Signal report',
    QSL: 'Acknowledged',
    QTH: 'My location is',
    QRM: 'Interference',
    QRN: 'Static noise',
    QSY: 'Change frequency',
    '73': 'Best regards',
    '88': 'Warm wishes',
    '599': 'Perfect signal report',
    '5NN': '599, cut numbers'
  };

  const SECTIONS = [
    { n: 1, name: 'Rookie', title: 'Rookie Signals', blurb: 'Your first dots, dashes and words.', color: '#9c4a6b', dark: '#7e3a56' },
    { n: 2, name: 'Scout', title: 'Signal Scout', blurb: 'The rest of the alphabet, on the air.', color: '#64788a', dark: '#506274' },
    { n: 3, name: 'Operator', title: 'Band Operator', blurb: 'Numbers, punctuation and radio procedure.', color: '#8a7396', dark: '#6f5a7a' },
    { n: 4, name: 'Master', title: 'Master Operator', blurb: 'Real callsigns, real speed, real radio.', color: '#a85a76', dark: '#8a4763' }
  ];

  const UNITS = [
    {
      n: 1, id: 'u1', section: 1, title: 'First Signals', subtitle: 'Meet E, T, I and A.',
      color: '#9c4a6b', dark: '#7e3a56',
      newItems: ['E', 'T', 'I', 'A'],
      words: ['TEA', 'ATE', 'EAT', 'IT', 'TIE', 'AT', 'ETA'],
      lessons: [
        { title: 'E and T', newItems: ['E', 'T'], words: ['TEA', 'ATE', 'EAT'], focus: 'letters' },
        { title: 'I and A', newItems: ['I', 'A'], words: ['IT', 'TIE', 'AT', 'ETA'], focus: 'letters' },
        { title: 'First words', words: ['TEA', 'ATE', 'EAT', 'IT', 'TIE', 'AT'], focus: 'words' },
        { title: 'Ear training', words: ['TEA', 'ATE', 'EAT', 'IT', 'TIE', 'AT'], focus: 'listen' }
      ],
      story: {
        title: 'Tea Time',
        desc: 'Dot makes first contact. It is about tea.',
        lines: [
          { speaker: 'dot', text: 'TEA?' },
          { speaker: 'zara', text: 'YES. TEA.' },
          { speaker: 'dot', text: 'I ATE.' },
          { speaker: 'zara', text: 'I ATE TEA.' }
        ]
      },
      tip: 'A dot lasts one beat and a dash lasts three. Leave one beat between symbols, and three between letters. Say the pattern out loud — rhythm beats counting.'
    },
    {
      n: 2, id: 'u2', section: 1, title: 'On the Air', subtitle: 'N, M, S and U join the party.',
      color: '#8a7396', dark: '#6f5a7a',
      newItems: ['N', 'M', 'S', 'U'],
      words: ['SUN', 'MAN', 'TIME', 'MINT', 'NAME', 'MUST', 'UNIT', 'SAME', 'MEAN', 'NUTS'],
      lessons: [
        { title: 'N and M', newItems: ['N', 'M'], words: ['MAN', 'NAME', 'MEAN'], focus: 'letters' },
        { title: 'S and U', newItems: ['S', 'U'], words: ['SUN', 'UNIT', 'MUST'], focus: 'letters' },
        { title: 'Word station', words: ['SUN', 'TIME', 'MINT', 'NAME', 'SAME', 'MEAN'], focus: 'words' },
        { title: 'Copy that', words: ['SUN', 'MAN', 'TIME', 'MINT', 'MUST', 'UNIT'], focus: 'listen' }
      ],
      story: {
        title: 'Sunrise',
        desc: 'A very short conversation about the sun and tea.',
        lines: [
          { speaker: 'dot', text: 'SUN?' },
          { speaker: 'zara', text: 'SUN. TEA TIME.' },
          { speaker: 'dot', text: 'I MUST EAT.' },
          { speaker: 'zara', text: 'SAME.' }
        ]
      },
      tip: 'M and N are opposites: M is two dashes (--) and N is two dots with a dash (-.). Pause between them so they do not blur together.'
    },
    {
      n: 3, id: 'u3', section: 1, title: 'Rhythm Section', subtitle: 'R, W, D and K add motion.',
      color: '#64788a', dark: '#506274',
      newItems: ['R', 'W', 'D', 'K'],
      words: ['READ', 'WARM', 'DARK', 'TRAIN', 'WATER', 'KIND', 'DREAM', 'MIND', 'MAKE', 'WIDE', 'TAKEN', 'MARKET'],
      lessons: [
        { title: 'R and W', newItems: ['R', 'W'], words: ['READ', 'WARM', 'WAR'], focus: 'letters' },
        { title: 'D and K', newItems: ['D', 'K'], words: ['DARK', 'KIND', 'MIND'], focus: 'letters' },
        { title: 'Words in motion', words: ['TRAIN', 'WATER', 'DREAM', 'READ', 'WARM', 'MAKE'], focus: 'words' },
        { title: 'Rhythm drill', words: ['TRAIN', 'WATER', 'DREAM', 'DARK', 'MARKET', 'KIND'], focus: 'listen' }
      ],
      story: {
        title: 'Night Train',
        desc: 'Reading, dreaming and warm water on a dark train.',
        lines: [
          { speaker: 'dot', text: 'TRAIN?' },
          { speaker: 'zara', text: 'DARK. TRAIN.' },
          { speaker: 'dot', text: 'I READ.' },
          { speaker: 'zara', text: 'I DREAM. WARM WATER.' }
        ]
      },
      tip: 'D is -.. and K is -.-. The first dash is shared; listen for what comes after it. Your ear will start to recognise the shape before you can name it.'
    },
    {
      n: 4, id: 'u4', section: 1, title: 'Good Signals', subtitle: 'G, O, H and V. You can say good night.',
      color: '#a85a76', dark: '#8a4763',
      newItems: ['G', 'O', 'H', 'V'],
      words: ['GOOD', 'HOME', 'HAVE', 'GIVE', 'MOVE', 'GAME', 'NIGHT', 'THING', 'OVER', 'MOVIE', 'HARVEST', 'THINK'],
      lessons: [
        { title: 'G and O', newItems: ['G', 'O'], words: ['GOOD', 'GAME', 'GO'], focus: 'letters' },
        { title: 'H and V', newItems: ['H', 'V'], words: ['HOME', 'HAVE', 'GIVE'], focus: 'letters' },
        { title: 'Home station', words: ['GOOD', 'HOME', 'MOVE', 'NIGHT', 'THING', 'HAVE'], focus: 'words' },
        { title: 'Good night', words: ['GOOD', 'HOME', 'GIVE', 'NIGHT', 'OVER', 'MOVIE'], focus: 'listen' }
      ],
      story: {
        title: 'Home',
        desc: 'A warm exchange before lights out.',
        lines: [
          { speaker: 'dot', text: 'HOME?' },
          { speaker: 'zara', text: 'HOME. GOOD NIGHT.' },
          { speaker: 'dot', text: 'I HAVE TEA.' },
          { speaker: 'zara', text: 'I GIVE TEA. GOOD.' }
        ]
      },
      tip: 'O is three dashes (---) and H is four dots (....). Long runs are easier if you tap them evenly. Keep your hand relaxed.'
    },
    {
      n: 5, id: 'u5', section: 2, title: 'New Wavelengths', subtitle: 'F, L, P and J open the band.',
      color: '#9c4a6b', dark: '#7e3a56',
      newItems: ['F', 'L', 'P', 'J'],
      words: ['HELP', 'FLIP', 'JOLT', 'LEAF', 'PLANE', 'PHONE', 'PILOT', 'JUNGLE', 'LIGHT', 'PLANT', 'FINAL', 'PROFILE'],
      lessons: [
        { title: 'F and L', newItems: ['F', 'L'], words: ['LEAF', 'LIFE', 'FEEL', 'FLIP'], focus: 'letters' },
        { title: 'P and J', newItems: ['P', 'J'], words: ['HELP', 'PLANE', 'JOLT'], focus: 'letters' },
        { title: 'Phone home', words: ['PHONE', 'PILOT', 'PLANE', 'LIGHT', 'HELP', 'PLANT'], focus: 'words' },
        { title: 'Jungle signals', words: ['JUNGLE', 'LEAF', 'FINAL', 'JOLT', 'LIGHT', 'PHONE'], focus: 'listen' }
      ],
      story: {
        title: 'Phone Home',
        desc: 'A call for help from somewhere green.',
        lines: [
          { speaker: 'dot', text: 'HELP?' },
          { speaker: 'zara', text: 'I NEED HELP.' },
          { speaker: 'dot', text: 'PHONE HOME.' },
          { speaker: 'zara', text: 'I AM HOME. GOOD.' }
        ]
      },
      tip: 'F is ..-. and L is .-.. — two patterns that are easy to swap. Send them slowly, then build speed without losing the shape.'
    },
    {
      n: 6, id: 'u6', section: 2, title: 'Making Contact', subtitle: 'B, X, C and Y. Time to call someone.',
      color: '#8a7396', dark: '#6f5a7a',
      newItems: ['B', 'X', 'C', 'Y'],
      words: ['CALL', 'BACK', 'BOY', 'BOX', 'LUCKY', 'COPY', 'BYE', 'CABLE', 'EXACT', 'OXYGEN', 'CYCLE', 'BANJO', 'CHICKEN'],
      lessons: [
        { title: 'B and X', newItems: ['B', 'X'], words: ['BOX', 'BACK', 'EXACT'], focus: 'letters' },
        { title: 'C and Y', newItems: ['C', 'Y'], words: ['CALL', 'COPY', 'BOY'], focus: 'letters' },
        { title: 'Lucky signals', words: ['LUCKY', 'CABLE', 'BYE', 'COPY', 'BACK', 'CYCLE'], focus: 'words' },
        { title: 'Call me', words: ['CALL', 'BACK', 'LUCKY', 'BOX', 'CABLE', 'BYE'], focus: 'listen' }
      ],
      story: {
        title: 'Lucky Box',
        desc: 'There is a box. It is lucky. That is all.',
        lines: [
          { speaker: 'dot', text: 'A BOX?' },
          { speaker: 'zara', text: 'YES. A LUCKY BOX.' },
          { speaker: 'dot', text: 'CALL ME.' },
          { speaker: 'zara', text: 'BYE. GOOD LUCK.' }
        ]
      },
      tip: 'C is -.-. and Y is -.--. Both begin with a dash. C ends with a dot; Y has an extra dash. Listen to the ending.'
    },
    {
      n: 7, id: 'u7', section: 2, title: 'The Full Alphabet', subtitle: 'Z and Q complete all 26 letters.',
      color: '#64788a', dark: '#506274',
      newItems: ['Z', 'Q'],
      words: ['QUIZ', 'ZERO', 'QUICK', 'MAZE', 'CRAZY', 'QUOTE', 'PUZZLE', 'JAZZ', 'SIZE', 'AMAZING', 'QUARTZ', 'ZIGZAG'],
      lessons: [
        { title: 'Z and Q', newItems: ['Z', 'Q'], words: ['ZERO', 'QUIZ', 'SIZE'], focus: 'letters' },
        { title: 'Quick and crazy', words: ['QUICK', 'CRAZY', 'MAZE', 'JAZZ'], focus: 'words' },
        { title: 'Puzzle station', words: ['PUZZLE', 'QUOTE', 'AMAZING', 'QUARTZ', 'ZIGZAG'], focus: 'words' },
        { title: 'All 26', words: ['QUIZ', 'PUZZLE', 'AMAZING', 'JAZZ', 'QUARTZ'], focus: 'listen' }
      ],
      story: {
        title: 'The Quiz',
        desc: 'A quiz, a zero, and a surprise.',
        lines: [
          { speaker: 'dot', text: 'QUICK QUIZ?' },
          { speaker: 'zara', text: 'YES. A QUIZ.' },
          { speaker: 'dot', text: 'ZERO?' },
          { speaker: 'zara', text: 'NO. JAZZ!' }
        ]
      },
      tip: 'Q is --.- and Z is --... The first two dashes are the same. Q ends with a dash-dot; Z ends with two dots. You now know the whole alphabet.'
    },
    {
      n: 8, id: 'u8', section: 2, title: 'Alphabet Review', subtitle: 'Put all 26 letters on the air.',
      color: '#a85a76', dark: '#8a4763',
      newItems: [],
      words: ['THE', 'QUICK', 'BROWN', 'FOX', 'JUMPS', 'OVER', 'LAZY', 'DOG'],
      lessons: [
        { title: 'Pangram, part one', words: ['THE', 'QUICK', 'BROWN', 'FOX'], focus: 'words' },
        { title: 'Pangram, part two', words: ['JUMPS', 'OVER', 'THE', 'LAZY', 'DOG'], focus: 'words' },
        { title: 'Full alphabet', words: ['QUICK', 'BROWN', 'JUMPS', 'LAZY'], focus: 'mixed' },
        { title: 'Copy test', words: ['THE', 'QUICK', 'FOX', 'JUMPS', 'OVER', 'DOG'], focus: 'listen' }
      ],
      story: {
        title: 'The Fox',
        desc: 'The classic pangram, sent across the band.',
        lines: [
          { speaker: 'dot', text: 'THE QUICK BROWN FOX.' },
          { speaker: 'zara', text: 'JUMPS OVER THE LAZY DOG.' },
          { speaker: 'dot', text: 'AMAZING.' },
          { speaker: 'zara', text: 'THE FULL ALPHABET!' }
        ]
      },
      tip: 'A pangram contains every letter, which makes it a perfect copy test. Do not rush: aim for 100% accuracy before speed.'
    },
    {
      n: 9, id: 'u9', section: 3, title: 'Number Stations', subtitle: 'Digits 0–9, callsigns and 73.',
      color: '#9c4a6b', dark: '#7e3a56',
      newItems: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      words: ['73', '88', '599', '5NN', 'K1ABC', 'W2XYZ', 'N0CALL', 'QTH', 'G4QRP', 'VK2DX'],
      lessons: [
        { title: 'One to five', newItems: ['1', '2', '3', '4', '5'], words: ['73', '88', '599', '5NN'], focus: 'numbers' },
        { title: 'Six to zero', newItems: ['6', '7', '8', '9', '0'], words: ['73', '88', '599', 'K1ABC', 'W2XYZ'], focus: 'numbers' },
        { title: 'Number stations', words: ['73', '88', '599', '5NN', 'K1ABC', 'N0CALL'], focus: 'words' },
        { title: 'Callsign copy', words: ['K1ABC', 'W2XYZ', 'N0CALL', 'G4QRP', 'VK2DX'], focus: 'listen' }
      ],
      story: {
        title: 'Number Station',
        desc: 'A signal report and a very friendly 73.',
        lines: [
          { speaker: 'dot', text: 'K1ABC?' },
          { speaker: 'zara', text: 'K1ABC. 599.' },
          { speaker: 'dot', text: '73.' },
          { speaker: 'zara', text: '73. QSL.' }
        ]
      },
      tip: 'Numbers are five symbols each. 1 to 5 begin with dots (1 has one dot, 5 has five); 6 to 0 begin with dashes (6 has one dash, 0 has five). Learn the first symbol and the pattern follows.'
    },
    {
      n: 10, id: 'u10', section: 3, title: 'Punctuation', subtitle: 'Periods, commas, questions and more.',
      color: '#8a7396', dark: '#6f5a7a',
      newItems: ['.', ',', '?', '/', '-', ':', "'", '"', '(', ')', '@'],
      words: ['QTH?', 'NAME, QTH?', 'QSL!', 'HELLO, OM.', 'K1ABC/QRP', '73.'],
      lessons: [
        { title: 'Stop, pause, ask', newItems: ['.', ',', '?'], words: ['QTH?', 'QSL!', '73.'], focus: 'punctuation' },
        { title: 'Slash and friends', newItems: ['/', '-', ':'], words: ['K1ABC/QRP', 'NAME, QTH?'], focus: 'punctuation' },
        { title: 'Quotes and brackets', newItems: ["'", '"', '(', ')', '@'], words: ['QTH?', 'QSL!'], focus: 'punctuation' },
        { title: 'Punctuation in use', words: ['QTH?', 'NAME, QTH?', 'QSL!', 'HELLO, OM.', 'K1ABC/QRP'], focus: 'mixed' }
      ],
      story: {
        title: 'QTH?',
        desc: 'Where are you? A punctuation-heavy check-in.',
        lines: [
          { speaker: 'dot', text: 'QTH?' },
          { speaker: 'zara', text: 'LONDON.' },
          { speaker: 'dot', text: 'QSL?' },
          { speaker: 'zara', text: 'YES!' }
        ]
      },
      tip: 'Punctuation in Morse is long and rhythmic. The question mark (..--..) is one of the most useful. Keep extra space after punctuation so it does not merge with the next word.'
    },
    {
      n: 11, id: 'u11', section: 3, title: 'Prosigns', subtitle: 'AR, SK, SOS and radio shorthand.',
      color: '#64788a', dark: '#506274',
      newItems: ['AR', 'SK', 'BT', 'KN', 'SOS', 'HH', 'CQ', 'DE', 'RST', 'QSL'],
      words: ['AR', 'SK', 'BT', 'KN', 'SOS', 'HH', 'CQ', 'DE', 'RST', 'QSL'],
      lessons: [
        { title: 'Message markers', newItems: ['AR', 'SK', 'BT', 'KN'], words: ['AR', 'SK', 'BT', 'KN'], focus: 'prosigns' },
        { title: 'Distress and error', newItems: ['SOS', 'HH'], words: ['SOS', 'HH', 'AR', 'SK'], focus: 'prosigns' },
        { title: 'Radio shorthand', newItems: ['CQ', 'DE', 'RST', 'QSL'], words: ['CQ', 'DE', 'RST', 'QSL'], focus: 'prosigns' },
        { title: 'Procedure practice', words: ['AR', 'SK', 'SOS', 'CQ', 'DE', 'QSL'], focus: 'mixed' }
      ],
      story: {
        title: 'CQ',
        desc: 'A proper call, and a proper sign-off.',
        lines: [
          { speaker: 'dot', text: 'CQ CQ CQ DE DOT.' },
          { speaker: 'zara', text: 'DOT DE ZARA. AR.' },
          { speaker: 'dot', text: 'ZARA DE DOT. SK.' },
          { speaker: 'zara', text: '73.' }
        ]
      },
      tip: 'A prosign is sent as one continuous character, with no gap between its letters. AR is .-.-. and SK is ...-.-. SOS is ...---... — three dots, three dashes, three dots.'
    },
    {
      n: 12, id: 'u12', section: 3, title: 'Radio Phrases', subtitle: 'Hello, thank you, good luck and 73.',
      color: '#a85a76', dark: '#8a4763',
      newItems: ['HELLO', 'GOOD BYE', 'SEE YOU', 'THANK YOU', 'GOOD LUCK', 'PLEASE'],
      words: ['HELLO', 'GOOD BYE', 'SEE YOU', 'THANK YOU', 'GOOD LUCK', 'PLEASE', 'CQ CQ CQ DE', 'MY CALL IS', '73'],
      lessons: [
        { title: 'Hello and goodbye', newItems: ['HELLO', 'GOOD BYE', 'SEE YOU'], words: ['HELLO', 'GOOD BYE', 'SEE YOU'], focus: 'phrases' },
        { title: 'Thanks and luck', newItems: ['THANK YOU', 'GOOD LUCK', 'PLEASE'], words: ['THANK YOU', 'GOOD LUCK', 'PLEASE'], focus: 'phrases' },
        { title: 'On the air', words: ['CQ CQ CQ DE', 'MY CALL IS', 'HELLO', '73'], focus: 'phrases' },
        { title: 'Ragchew', words: ['HELLO', 'THANK YOU', 'GOOD LUCK', 'SEE YOU', '73'], focus: 'mixed' }
      ],
      story: {
        title: 'Good Luck',
        desc: 'A friendly exchange before the contest starts.',
        lines: [
          { speaker: 'dot', text: 'HELLO, ZARA.' },
          { speaker: 'zara', text: 'GOOD LUCK.' },
          { speaker: 'dot', text: 'THANK YOU.' },
          { speaker: 'zara', text: 'SEE YOU LATER. 73.' }
        ]
      },
      tip: 'Whole phrases are just letters with a little more space. Keep the gap between words about seven beats. A clean “73” is worth a hundred rushed ones.'
    },
    {
      n: 13, id: 'u13', section: 4, title: 'Callsigns', subtitle: 'Copy real call signs at speed.',
      color: '#9c4a6b', dark: '#7e3a56',
      newItems: [],
      words: ['K1ABC', 'W2XYZ', 'G4QRP', 'N0CALL', 'VK2DX', 'JA1ZZ', 'ZL1ABC', 'EA5KB'],
      lessons: [
        { title: 'Prefixes', words: ['K1ABC', 'W2XYZ', 'G4QRP'], focus: 'callsigns' },
        { title: 'Suffixes', words: ['N0CALL', 'VK2DX', 'JA1ZZ'], focus: 'callsigns' },
        { title: 'Copy the call', words: ['ZL1ABC', 'EA5KB', 'K1ABC', 'W2XYZ'], focus: 'listen' },
        { title: 'On the air', words: ['CQ CQ DE K1ABC', 'K1ABC DE W2XYZ', 'QSL 73'], focus: 'mixed' }
      ],
      story: {
        title: 'First Contact',
        desc: 'Two stations meet on the band.',
        lines: [
          { speaker: 'dot', text: 'CQ CQ DE K1ABC.' },
          { speaker: 'zara', text: 'K1ABC DE W2XYZ.' },
          { speaker: 'dot', text: 'W2XYZ DE K1ABC. 599.' },
          { speaker: 'zara', text: 'QSL. 73.' }
        ]
      },
      tip: 'Write callsigns down in one motion: prefix, number, suffix. If you miss a character, do not stop — keep copying and ask for a repeat later. “QSL?” is always allowed.'
    },
    {
      n: 14, id: 'u14', section: 4, title: 'Speed Drill', subtitle: 'Push the tempo. Keep the accuracy.',
      color: '#8a7396', dark: '#6f5a7a',
      newItems: [],
      words: ['SIGNAL', 'RADIO', 'MORSE', 'COPY', 'STATION', 'QUICK', 'BROWN', 'FOX'],
      lessons: [
        { title: 'Faster letters', words: ['SIGNAL', 'RADIO', 'MORSE'], focus: 'listen' },
        { title: 'Faster words', words: ['SIGNAL', 'RADIO', 'MORSE', 'COPY', 'STATION'], focus: 'listen' },
        { title: 'Mixed copy', words: ['K1ABC', '73', 'QSL', 'SIGNAL', 'COPY'], focus: 'mixed' },
        { title: 'Speed test', words: ['QUICK', 'BROWN', 'FOX', 'SIGNAL', 'STATION'], focus: 'listen' }
      ],
      story: {
        title: 'Speed Run',
        desc: 'The pangram, but faster.',
        lines: [
          { speaker: 'dot', text: 'THE QUICK BROWN FOX.' },
          { speaker: 'zara', text: 'JUMPS OVER THE LAZY DOG.' },
          { speaker: 'dot', text: '599.' },
          { speaker: 'zara', text: 'QSL!' }
        ]
      },
      tip: 'Speed comes from recognition, not from tapping faster. Increase the character speed in Settings a little at a time, and keep the gaps generous with Farnsworth spacing.'
    },
    {
      n: 15, id: 'u15', section: 4, title: 'Master Operator', subtitle: 'The final copy. You are on the air.',
      color: '#a85a76', dark: '#8a4763',
      newItems: [],
      words: ['COMMUNICATION', 'UNDERSTAND', 'STATION', 'SIGNAL', 'RADIO', '73', 'SOS', 'NEED HELP', 'QTH?'],
      lessons: [
        { title: 'Full copy', words: ['COMMUNICATION', 'UNDERSTAND', 'STATION'], focus: 'mixed' },
        { title: 'Long words', words: ['COMMUNICATION', 'UNDERSTAND', 'SIGNAL', 'STATION'], focus: 'words' },
        { title: 'Emergency', words: ['SOS', 'NEED HELP', 'QTH?'], focus: 'mixed' },
        { title: 'Final test', words: ['COMMUNICATION', 'SIGNAL', 'RADIO', '73', 'SOS'], focus: 'mixed' }
      ],
      story: {
        title: '73',
        desc: 'The last exchange of the course.',
        lines: [
          { speaker: 'dot', text: 'CQ CQ CQ DE DOT.' },
          { speaker: 'zara', text: 'DOT DE ZARA. GOOD LUCK.' },
          { speaker: 'dot', text: 'THANK YOU. 73.' },
          { speaker: 'zara', text: 'SK.' }
        ]
      },
      tip: 'You have the whole alphabet, the digits, punctuation and procedure. The rest is mileage: a few minutes every day beats one long session. See you on the band. 73.'
    }
  ];

  // Expose the raw data; the engine adds helpers.
  window.MorseContentData = {
    MORSE, NATO, DIGIT_NAMES, PUNCT_NAMES, PROSIGNS, RADIO_TERMS,
    SECTIONS, UNITS
  };
})();
