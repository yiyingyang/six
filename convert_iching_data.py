#!/usr/bin/env python3
"""
将易经六十四卦知识库 Markdown 文件转换为 TypeScript 数据文件。
"""

import re
import json
from pathlib import Path

# Binary mapping for hexagram names (from hexagrams.ts)
HEXAGRAM_BINARY = {
    '坤为地': '000000', '山地剥': '000001', '水地比': '000010', '风地观': '000011',
    '雷地豫': '000100', '火地晋': '000101', '泽地萃': '000110', '天地否': '000111',
    '地雷复': '100000', '山雷颐': '100001', '水雷屯': '100010', '风雷益': '100011',
    '震为雷': '100100', '火雷噬嗑': '100101', '泽雷随': '100110', '天雷无妄': '100111',
    '地水师': '010000', '山水蒙': '010001', '坎为水': '010010', '风水涣': '010011',
    '雷水解': '010100', '火水未济': '010101', '泽水困': '010110', '天水讼': '010111',
    '地泽临': '110000', '山泽损': '110001', '水泽节': '110010', '风泽中孚': '110011',
    '雷泽归妹': '110100', '火泽睽': '110101', '兑为泽': '110110', '天泽履': '110111',
    '地山谦': '001000', '艮为山': '001001', '水山蹇': '001010', '风山渐': '001011',
    '雷山小过': '001100', '火山旅': '001101', '泽山咸': '001110', '天山遁': '001111',
    '地火明夷': '101000', '山火贲': '101001', '水火既济': '101010', '风火家人': '101011',
    '雷火丰': '101100', '离为火': '101101', '泽火革': '101110', '天火同人': '101111',
    '地风升': '011000', '山风蛊': '011001', '水风井': '011010', '巽为风': '011011',
    '雷风恒': '011100', '火风鼎': '011101', '泽风大过': '011110', '天风姤': '011111',
    '地天泰': '111000', '山天大畜': '111001', '水天需': '111010', '风天小畜': '111011',
    '雷天大壮': '111100', '火天大有': '111101', '泽天夬': '111110', '乾为天': '111111',
}


def parse_markdown(md_path: str) -> dict:
    """Parse the I Ching markdown knowledge base into structured data."""
    with open(md_path, 'r', encoding='utf-8') as f:
        content = f.read()

    hexagrams = {}
    
    # Split by hexagram sections
    hex_sections = re.split(r'^## 第(\d+)卦\s+(.+)$', content, flags=re.MULTILINE)
    
    for i in range(1, len(hex_sections), 3):
        num = int(hex_sections[i])
        name = hex_sections[i + 1].strip()
        body = hex_sections[i + 2]
        
        hexagram = parse_hexagram_section(name, body)
        hexagram['number'] = num
        hexagrams[name] = hexagram
    
    return hexagrams


def parse_hexagram_section(name: str, body: str) -> dict:
    """Parse a single hexagram section."""
    result = {
        'name': name,
        'title': '',
        'description': '',
        'sections': {},
        'lines': []
    }
    
    # Split into main content and line interpretations
    parts = body.split('### 爻辞详解', 1)
    main_content = parts[0]
    line_content = parts[1] if len(parts) > 1 else ''
    
    # Extract main content sections
    main_text = main_content.strip()
    
    # Get title if present
    title_match = re.search(r'\*\*(.+?)\*\*', main_text)
    if title_match:
        result['title'] = title_match.group(1)
    
    # Extract all content as description
    # Remove markdown formatting for clean text
    clean_lines = []
    for line in main_text.split('\n'):
        line = line.strip()
        if line and not line.startswith('**') and line != '---':
            clean_lines.append(line)
    
    result['description'] = '\n'.join(clean_lines)
    
    # Parse line interpretations
    if line_content:
        result['lines'] = parse_lines(line_content)
    
    return result


def parse_lines(line_content: str) -> list:
    """Parse the six line interpretations."""
    lines = []
    
    # Match only exact yao headers like "初九爻辞", "九二爻辞", etc.
    # These are always on their own line in the markdown
    line_sections = re.split(
        r'^((?:初[九六]|[九六][二三四五]|上[九六])爻辞)\s*$',
        line_content,
        flags=re.MULTILINE
    )
    
    for i in range(1, len(line_sections), 2):
        header = line_sections[i]
        body = line_sections[i + 1] if i + 1 < len(line_sections) else ''
        
        # Extract the key content
        body = body.strip()
        
        # Split at next --- separator (which separates lines)
        body_parts = body.split('---')
        line_body = body_parts[0].strip()
        
        line_data = extract_line_data(header, line_body)
        lines.append(line_data)
    
    # Only keep the first 6 lines (some pages have extra philosophical sections)
    return lines[:6]


def extract_line_data(header: str, body: str) -> dict:
    """Extract data for a single line (爻)."""
    result = {
        'name': header.replace('爻辞', '').strip(),
        'text': '',
        'explanation': '',
        'guidance': '',
        'full_content': ''
    }
    
    lines = body.split('\n')
    clean_lines = []
    
    for line in lines:
        stripped = line.strip()
        if stripped and stripped != '---':
            clean_lines.append(stripped)
    
    # First significant line is usually the original text
    # Look for the 爻辞 original text
    original_text = ''
    explanation = []
    
    in_original = True
    for line in clean_lines:
        if in_original:
            if line.startswith('象曰') or line.startswith('白话文解释'):
                in_original = False
                explanation.append(line)
            else:
                if original_text:
                    original_text += line
                else:
                    original_text = line
        else:
            explanation.append(line)
    
    result['text'] = original_text
    result['full_content'] = '\n'.join(clean_lines)
    result['explanation'] = '\n'.join(explanation)
    
    return result


def generate_typescript(hexagrams: dict) -> str:
    """Generate the TypeScript data file."""
    
    ts_lines = []
    ts_lines.append('export interface LineData {')
    ts_lines.append('  name: string;')
    ts_lines.append('  text: string;')
    ts_lines.append('  content: string;')
    ts_lines.append('}')
    ts_lines.append('')
    ts_lines.append('export interface HexagramData {')
    ts_lines.append('  number: number;')
    ts_lines.append('  name: string;')
    ts_lines.append('  content: string;')
    ts_lines.append('  lines: LineData[];')
    ts_lines.append('}')
    ts_lines.append('')
    ts_lines.append('export const hexagramData: Record<string, HexagramData> = {')
    
    for name, hex_data in sorted(hexagrams.items(), key=lambda x: x[1]['number']):
        binary = HEXAGRAM_BINARY.get(name)
        if not binary:
            print(f"  ⚠️ 未找到卦名映射: {name}")
            continue
        
        # Build description content
        description = hex_data['description']
        
        # Build lines
        lines_data = []
        for line in hex_data['lines']:
            lines_data.append({
                'name': line['name'],
                'text': line['text'],
                'content': line['full_content']
            })
        
        hex_obj = {
            'number': hex_data['number'],
            'name': name,
            'content': description,
            'lines': lines_data
        }
        
        ts_lines.append(f'  "{binary}": {json.dumps(hex_obj, ensure_ascii=False, indent=4)},')
    
    ts_lines.append('};')
    ts_lines.append('')
    
    return '\n'.join(ts_lines)


def main():
    md_path = '/Users/sherryy/Videos/紫薇/易经六十四卦详解.md'
    output_path = '/Users/sherryy/src/tools/six/src/lib/iching_data.ts'
    
    print("📖 解析易经知识库...")
    hexagrams = parse_markdown(md_path)
    print(f"  ✅ 解析到 {len(hexagrams)} 个卦")
    
    # Check coverage
    found = 0
    missing = []
    for name in HEXAGRAM_BINARY:
        if name in hexagrams:
            found += 1
        else:
            missing.append(name)
    
    print(f"  📊 匹配: {found}/64")
    if missing:
        print(f"  ⚠️ 缺失: {missing}")
    
    print("📝 生成 TypeScript 数据文件...")
    ts_content = generate_typescript(hexagrams)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(ts_content)
    
    size = Path(output_path).stat().st_size
    print(f"  ✅ 输出: {output_path} ({size/1024:.0f} KB)")
    
    # Print stats
    for name, data in sorted(hexagrams.items(), key=lambda x: x[1]['number']):
        line_count = len(data['lines'])
        if line_count != 6:
            print(f"  ⚠️ {name}: {line_count} 爻 (应为6)")


if __name__ == '__main__':
    main()
