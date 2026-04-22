import React, { useState } from 'react';
import { calculateNumericalDivination, HexagramResult, getLineName } from './lib/hexagrams';
import { hexagramData } from './lib/iching_data';
import { Sparkles, RefreshCw, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

/** Get content before 变卦 section for quick view */
function getQuickContent(text: string): string {
  const lines = text.split('\n');
  const result: string[] = [];
  for (const line of lines) {
    if (/变卦/.test(line.trim()) || /哲学含义/.test(line.trim())) break;
    result.push(line);
  }
  return result.join('\n').trim();
}

/** Format content with styled headers */
function Fmt({ text, className = '' }: { text: string; className?: string }) {
  const sectionHeaders = ['白话文解释', '《断易天机》解', '北宋易学家邵雍解', '台湾国学大儒傅佩荣解', '传统解卦'];

  return (
    <div className={className}>
      {text.split('\n').map((line, i) => {
        const t = line.trim();
        if (!t) return <div key={i} className="h-1.5" />;

        const isHeader = sectionHeaders.some(h => t === h) ||
          /^.+卦原文$/.test(t) || /^.+爻辞$/.test(t) ||
          /^第.+卦的哲学含义$/.test(t) || /^.+爻的哲学含义/.test(t) || /^.+变卦$/.test(t);
        if (isHeader) return <div key={i} className="mt-3 mb-1 text-amber-900 font-bold text-[13px] border-b border-amber-200/60 pb-0.5">{t}</div>;

        const sub = t.match(/^(时运|财运|家宅|身体|事业|经商|求名|婚恋|决策|大象|运势)：(.*)$/);
        if (sub) return <div key={i} className="text-[13px] leading-relaxed"><span className="font-semibold text-amber-800">{sub[1]}：</span>{sub[2]}</div>;

        if (t.startsWith('象曰')) return <div key={i} className="text-[13px] text-gray-500 italic">{t}</div>;

        return <div key={i} className="text-[13px] text-gray-700 leading-relaxed">{t}</div>;
      })}
    </div>
  );
}

function App() {
  const [input1, setInput1] = useState('');
  const [input2, setInput2] = useState('');
  const [input3, setInput3] = useState('');
  const [result, setResult] = useState<HexagramResult | null>(null);
  const [showChanged, setShowChanged] = useState(false);

  const calc = () => {
    const [n1, n2, n3] = [parseInt(input1), parseInt(input2), parseInt(input3)];
    if ([n1, n2, n3].some(isNaN)) return;
    setResult(calculateNumericalDivination(n1, n2, n3));
    setShowChanged(false);
  };

  const reset = () => { setInput1(''); setInput2(''); setInput3(''); setResult(null); setShowChanged(false); };

  const hex = result ? hexagramData[result.originalBinary] : null;
  const activeYao = result && hex ? hex.lines[result.changingLines[0]] : null;

  return (
    <div className="min-h-screen bg-[#faf8f4] text-gray-900 font-serif">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-8 sm:py-12">

        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-widest mb-1">数字卦</h1>
          <p className="text-gray-400 text-sm tracking-widest">三数起卦 · 易经断事</p>
        </header>

        {/* Input */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {[
              { label: '下卦', val: input1, set: setInput1 },
              { label: '上卦', val: input2, set: setInput2 },
              { label: '动爻', val: input3, set: setInput3 },
            ].map((f, i) => (
              <div key={i} className="flex-1">
                <label className="block text-[11px] font-bold text-gray-500 mb-1 text-center">{f.label}</label>
                <input type="text" value={f.val} onChange={(e) => f.set(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="三位数"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 font-mono text-center text-lg" />
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            <button onClick={calc} disabled={!(input1 && input2 && input3)}
              className="bg-amber-800 hover:bg-amber-900 disabled:opacity-40 text-white px-8 py-2.5 rounded-full text-sm font-medium tracking-widest transition-all active:scale-95 flex items-center">
              <Sparkles size={15} className="mr-1.5" /> 起卦
            </button>
            {result && (
              <button onClick={reset} className="text-gray-400 hover:text-gray-600 px-4 py-2.5 rounded-full text-sm flex items-center">
                <RefreshCw size={14} className="mr-1" /> 重置
              </button>
            )}
          </div>
        </div>

        {/* Result */}
        {result && hex && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-8">

            {/* Top: Hexagram + Active Yao side by side */}
            <div className="flex flex-col sm:flex-row gap-6 mb-8">
              {/* Hexagram visual */}
              <div className="flex flex-col items-center sm:items-start flex-shrink-0">
                <h2 className="text-xl sm:text-2xl font-bold mb-0.5">{result.originalName}</h2>
                <p className="text-[11px] text-gray-400 mb-3">第{result.changingLines[0] + 1}爻动 → {result.changedName}</p>
                <HexagramVisual binary={result.originalBinary} changingLines={result.changingLines} />
              </div>

              {/* Active Yao quick view (no 变卦 content) */}
              {activeYao && (
                <div className="flex-1 min-w-0 border-l-4 border-red-400 pl-4 sm:pl-5">
                  <div className="text-xs font-bold text-red-600 mb-2">{activeYao.name} · 动爻</div>
                  <Fmt text={getQuickContent(activeYao.content)} />
                </div>
              )}
            </div>

            {/* 卦辞 */}
            <details className="mb-6 group">
              <summary className="cursor-pointer text-sm font-bold text-amber-900 flex items-center gap-1 mb-2 select-none">
                <BookOpen size={14} /> 卦辞详解
                <ChevronDown size={14} className="group-open:rotate-180 transition-transform text-gray-400" />
              </summary>
              <div className="pl-1 border-l-2 border-amber-200 ml-1.5">
                <Fmt text={hex.content} />
              </div>
            </details>

            {/* 六爻 */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-amber-900 mb-3">六爻详解</h3>
              <div className="space-y-3">
                {hex.lines.map((line, i) => {
                  const active = result.changingLines.includes(i);
                  return (
                    <details key={i} open={active} className="group">
                      <summary className={`cursor-pointer select-none px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                        active ? 'bg-red-50 text-red-800 font-bold border border-red-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${active ? 'bg-red-500' : 'bg-gray-300'}`} />
                        {line.name}
                        {active && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded ml-1">动</span>}
                        {line.text && <span className="text-gray-500 font-normal text-xs ml-2 truncate">{line.text.slice(0, 40)}</span>}
                        <ChevronDown size={12} className="ml-auto group-open:rotate-180 transition-transform text-gray-400 flex-shrink-0" />
                      </summary>
                      <div className={`mt-1 px-3 py-3 rounded-b-lg ${active ? 'border-l-2 border-red-300 ml-2' : 'border-l-2 border-gray-200 ml-2'}`}>
                        <Fmt text={line.content} />
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>

            {/* 变卦 */}
            <div className="border-t border-gray-100 pt-4">
              <button onClick={() => setShowChanged(!showChanged)}
                className="text-sm text-gray-500 hover:text-amber-800 flex items-center gap-1 transition-colors">
                变卦：{result.changedName}
                {showChanged ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showChanged && hexagramData[result.changedBinary] && (
                <div className="mt-4">
                  <div className="flex flex-col sm:flex-row gap-6 mb-6">
                    <div className="flex-shrink-0">
                      <HexagramVisual binary={result.changedBinary} changingLines={[]} isChanged />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Fmt text={hexagramData[result.changedBinary].content} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    {hexagramData[result.changedBinary].lines.map((line, i) => (
                      <details key={i}>
                        <summary className="cursor-pointer select-none px-3 py-2 rounded-lg text-sm bg-gray-50 text-gray-600 hover:bg-gray-100 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
                          {line.name}
                          <ChevronDown size={12} className="ml-auto text-gray-400" />
                        </summary>
                        <div className="mt-1 px-3 py-3 border-l-2 border-gray-200 ml-2">
                          <Fmt text={line.content} />
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <footer className="text-center mt-8 text-[10px] text-gray-300">数据来源：zhouyi.cc</footer>
      </div>
    </div>
  );
}

function HexagramVisual({ binary, changingLines, isChanged = false }: { binary: string; changingLines: number[]; isChanged?: boolean }) {
  const rows = [];
  for (let i = 5; i >= 0; i--) {
    const yang = binary[i] === '1';
    const changing = changingLines.includes(i);
    rows.push(
      <div key={i} className="flex items-center gap-2 my-1.5">
        <span className="w-8 text-right text-xs text-gray-400">{getLineName(i, yang)}</span>
        <div className="w-24">
          {yang ? (
            <div className={`w-full h-3 rounded-sm ${changing ? 'bg-red-500' : 'bg-gray-800'}`} />
          ) : (
            <div className="w-full h-3 flex justify-between">
              <div className={`w-[44%] h-full rounded-sm ${changing ? 'bg-red-500' : 'bg-gray-800'}`} />
              <div className={`w-[44%] h-full rounded-sm ${changing ? 'bg-red-500' : 'bg-gray-800'}`} />
            </div>
          )}
        </div>
        {!isChanged && changing && <span className="text-red-500 text-xs">◉</span>}
      </div>
    );
  }
  return <div>{rows}</div>;
}

export default App;
