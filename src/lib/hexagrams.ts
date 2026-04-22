export const HEXAGRAMS: Record<string, string> = {
  '000000': '坤为地',
  '000001': '山地剥',
  '000010': '水地比',
  '000011': '风地观',
  '000100': '雷地豫',
  '000101': '火地晋',
  '000110': '泽地萃',
  '000111': '天地否',
  '100000': '地雷复',
  '100001': '山雷颐',
  '100010': '水雷屯',
  '100011': '风雷益',
  '100100': '震为雷',
  '100101': '火雷噬嗑',
  '100110': '泽雷随',
  '100111': '天雷无妄',
  '010000': '地水师',
  '010001': '山水蒙',
  '010010': '坎为水',
  '010011': '风水涣',
  '010100': '雷水解',
  '010101': '火水未济',
  '010110': '泽水困',
  '010111': '天水讼',
  '110000': '地泽临',
  '110001': '山泽损',
  '110010': '水泽节',
  '110011': '风泽中孚',
  '110100': '雷泽归妹',
  '110101': '火泽睽',
  '110110': '兑为泽',
  '110111': '天泽履',
  '001000': '地山谦',
  '001001': '艮为山',
  '001010': '水山蹇',
  '001011': '风山渐',
  '001100': '雷山小过',
  '001101': '火山旅',
  '001110': '泽山咸',
  '001111': '天山遁',
  '101000': '地火明夷',
  '101001': '山火贲',
  '101010': '水火既济',
  '101011': '风火家人',
  '101100': '雷火丰',
  '101101': '离为火',
  '101110': '泽火革',
  '101111': '天火同人',
  '011000': '地风升',
  '011001': '山风蛊',
  '011010': '水风井',
  '011011': '巽为风',
  '011100': '雷风恒',
  '011101': '火风鼎',
  '011110': '泽风大过',
  '011111': '天风姤',
  '111000': '地天泰',
  '111001': '山天大畜',
  '111010': '水天需',
  '111011': '风天小畜',
  '111100': '雷天大壮',
  '111101': '火天大有',
  '111110': '泽天夬',
  '111111': '乾为天',
};

export type LineValue = 6 | 7 | 8 | 9;

export interface HexagramResult {
  originalBinary: string;
  originalName: string;
  changedBinary: string;
  changedName: string;
  changingLines: number[];
  reading: string;
}

export function getLineName(index: number, isYang: boolean) {
  const positionNames = ['初', '二', '三', '四', '五', '上'];
  const typeName = isYang ? '九' : '六';
  if (index === 0) return `初${typeName}`;
  if (index === 5) return `上${typeName}`;
  return `${typeName}${positionNames[index]}`;
}

export function calculateNumericalDivination(num1: number, num2: number, num3: number): HexagramResult {
  // Trigram mapping based on Fuxi Bagua
  // 1: 乾 (111), 2: 兑 (110 - bottom-yang, middle-yang, top-yin - wait, visually: ☰ is 111, ☱ is 110)
  // Let's use string representation: rightmost is top, leftmost is bottom?
  // Wait, in my mapping '000001' is 山地剥 (Earth=000 bottom, Mountain=001 top). So index 0 is bottom.
  // 乾: 111
  // 兑: 110 (bottom 1, middle 1, top 0)
  // 离: 101 (bottom 1, middle 0, top 1)
  // 震: 100 (bottom 1, middle 0, top 0)
  // 巽: 011 (bottom 0, middle 1, top 1)
  // 坎: 010 (bottom 0, middle 1, top 0)
  // 艮: 001 (bottom 0, middle 0, top 1)
  // 坤: 000
  const trigrams: Record<number, string> = {
    1: '111', 2: '110', 3: '101', 4: '100',
    5: '011', 6: '010', 7: '001', 8: '000'
  };

  const upper = num1 % 8 || 8;
  const lower = num2 % 8 || 8;
  const changingLine = (num3 % 6 || 6) - 1; // 0-indexed (0 is bottom line)

  const originalBinary = trigrams[lower] + trigrams[upper];
  const changingLines = [changingLine];

  let changedBinary = '';
  for (let i = 0; i < 6; i++) {
    if (i === changingLine) {
      changedBinary += originalBinary[i] === '1' ? '0' : '1';
    } else {
      changedBinary += originalBinary[i];
    }
  }

  const originalName = HEXAGRAMS[originalBinary] || '未知';
  const changedName = HEXAGRAMS[changedBinary] || '未知';
  const isYang = originalBinary[changingLine] === '1';
  const lineName = getLineName(changingLine, isYang);

  const reading = `本卦有一爻变，以本卦【${originalName}】的【${lineName}】爻辞为断。`;

  return {
    originalBinary,
    originalName,
    changedBinary,
    changedName,
    changingLines,
    reading
  };
}
