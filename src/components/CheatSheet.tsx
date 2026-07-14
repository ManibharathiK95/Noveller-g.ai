/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BookOpen, Sparkles, HelpCircle, X, ArrowRight } from "lucide-react";

interface CheatSheetProps {
  onClose?: () => void;
  theme?: "midnight" | "ivory" | "dark" | "slate";
}

export default function CheatSheet({ onClose, theme = "midnight" }: CheatSheetProps) {
  const vowelGuide = [
    { eng: "a", tam: "அ" },
    { eng: "aa / A", tam: "ஆ" },
    { eng: "i", tam: "இ" },
    { eng: "ii / I", tam: "ஈ" },
    { eng: "u", tam: "உ" },
    { eng: "uu / U", tam: "ஊ" },
    { eng: "e", tam: "எ" },
    { eng: "ee / E", tam: "ஏ" },
    { eng: "ai", tam: "ஐ" },
    { eng: "o", tam: "ஒ" },
    { eng: "oo / O", tam: "ஓ" },
    { eng: "au / ou", tam: "ஔ" },
  ];

  const modifierGuide = [
    { eng: "ka", tam: "க" },
    { eng: "kaa", tam: "கா" },
    { eng: "ki", tam: "கி" },
    { eng: "kii", tam: "கீ" },
    { eng: "ku", tam: "கு" },
    { eng: "kuu", tam: "கூ" },
    { eng: "ke", tam: "கெ" },
    { eng: "kee", tam: "கே" },
    { eng: "kai", tam: "கை" },
    { eng: "ko", tam: "கொ" },
    { eng: "koo", tam: "கோ" },
    { eng: "kau", tam: "கௌ" },
    { eng: "k (no vowel)", tam: "க்" },
  ];

  const specialConsonants = [
    { eng: "zh", tam: "ழ (special L - e.g. Thamizh)", desc: "ழ, ழ், ழா" },
    { eng: "lh / L", tam: "ள (heavy L - e.g. vaal)", desc: "ள, ள், ளா" },
    { eng: "R", tam: "ற (hard R - e.g. kaRpa)", desc: "ற, ற், றா" },
    { eng: "N", tam: "ண (three-loop N - e.g. vaNakkam)", desc: "ண, ண், ணா" },
    { eng: "nj", tam: "ஞ (nasal N - e.g. manjal)", desc: "ஞ, ஞ், ஞா" },
    { eng: "ng", tam: "ங (nasal G - e.g. thanga)", desc: "ங, ங், ஙா" },
    { eng: "th", tam: "த (soft T - e.g. thambi)", desc: "த, த், தா" },
    { eng: "t / d", tam: "ட (hard T - e.g. dappa)", desc: "ட, ட், டா" },
    { eng: "sh", tam: "ஷ (Sanskrit Sh)", desc: "ஷ, ேஷ்" },
    { eng: "s", tam: "ஸ (Sanskrit S)", desc: "ஸ, ஸ்" },
    { eng: "j", tam: "ஜ (Sanskrit J)", desc: "ஜ, ஜ்" },
    { eng: "h", tam: "ஹ (Sanskrit H)", desc: "ஹ, ஹ்" },
  ];

  const grammarRules = [
    { eng: "Double letters", tam: "Type consecutively. e.g. 'akka' -> 'அக்க', 'appaa' -> 'அப்பா'." },
    { eng: "Start vs Middle 'n'", tam: "At start, 'n' becomes 'ந' ('nandri' -> 'நன்றி'). In middle, it becomes 'ன' ('avan' -> 'அவன்')." },
    { eng: "Smart Nasal rules", tam: "'n' automatically adapts: 'ng' before g/k, 'nj' before c/j, 'nd' before t/d, 'nth' before th." },
  ];

  const isDark = theme === "dark";

  return (
    <div className={`flex flex-col h-full border-l p-6 overflow-y-auto transition-colors ${
      isDark ? "bg-[#252220] border-[#3D3A37] text-slate-200" : "bg-[#F5F2EB] border-[#E5E2DA] text-[#2D2926]"
    }`}>
      <div className={`flex items-center justify-between pb-4 border-b mb-6 ${
        isDark ? "border-[#3D3A37]" : "border-[#E5E2DA]"
      }`}>
        <div className="flex items-center gap-2">
          <BookOpen className={`w-4 h-4 ${isDark ? "text-amber-400" : "text-[#2D2926]"}`} />
          <h3 className={`font-serif italic font-bold text-sm tracking-widest uppercase ${
            isDark ? "text-amber-100" : "text-[#2D2926]"
          }`}>Tamil Typing Guide</h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`p-1 rounded transition-colors cursor-pointer ${
              isDark ? "hover:bg-[#3D3A37] text-slate-400 hover:text-slate-200" : "hover:bg-white text-[#8C857B] hover:text-[#2D2926]"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Intro */}
      <div className={`p-4 rounded border mb-6 text-xs leading-relaxed ${
        isDark ? "bg-[#1A1816]/60 border-[#3D3A37] text-slate-300" : "bg-white border-[#E5E2DA] text-[#3D3A37]"
      }`}>
        <div className="flex items-start gap-2 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <p className="font-bold uppercase tracking-wider text-[10px] text-amber-600">Phonetic English to Tamil</p>
        </div>
        <p>
          Type phonetically in English, and press <kbd className={`px-1.5 py-0.5 rounded text-[10px] border ${
            isDark ? "bg-[#2D2926] text-slate-300 border-[#3D3A37]" : "bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA]"
          }`}>Space</kbd> or <kbd className={`px-1.5 py-0.5 rounded text-[10px] border ${
            isDark ? "bg-[#2D2926] text-slate-300 border-[#3D3A37]" : "bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA]"
          }`}>Enter</kbd> to convert your active word to Unicode Tamil automatically.
        </p>
        <div className={`mt-3 flex items-center gap-2 font-mono text-[10px] p-2 rounded border ${
          isDark ? "bg-[#1A1816] border-[#3D3A37] text-amber-400" : "bg-[#FAF9F6] border-[#E5E2DA] text-[#2D2926] font-bold"
        }`}>
          <span>ange oru maram</span>
          <ArrowRight className="w-3 h-3" />
          <span>அங்கே ஒரு மரம்</span>
        </div>
      </div>

      {/* Special Mappings */}
      <div className="mb-6">
        <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5 ${
          isDark ? "text-slate-400" : "text-[#8C857B]"
        }`}>
          <span className="w-1 h-1 rounded-full bg-amber-500" /> Special Characters
        </h4>
        <div className={`grid grid-cols-1 gap-1.5 p-3 rounded border ${
          isDark ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
        }`}>
          {specialConsonants.map((item, idx) => (
            <div key={idx} className={`flex justify-between items-center text-xs py-1 border-b last:border-0 ${
              isDark ? "border-[#3D3A37]/30" : "border-[#E5E2DA]/50"
            }`}>
              <span className={`font-mono px-2 py-0.5 rounded border text-[10px] font-semibold ${
                isDark ? "bg-[#1A1816] text-amber-300 border-[#3D3A37]" : "bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA]"
              }`}>
                {item.eng}
              </span>
              <span className={`text-right font-tamil-sans font-semibold ${
                isDark ? "text-slate-300" : "text-[#2D2926]"
              }`}>
                {item.tam}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Independent Vowels */}
      <div className="mb-6">
        <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5 ${
          isDark ? "text-slate-400" : "text-[#8C857B]"
        }`}>
          <span className="w-1 h-1 rounded-full bg-emerald-500" /> Vowels (உயிர்)
        </h4>
        <div className={`grid grid-cols-2 gap-2 p-3 rounded border ${
          isDark ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
        }`}>
          {vowelGuide.map((item, idx) => (
            <div key={idx} className={`flex justify-between items-center text-xs py-1 border-b last:border-0 ${
              isDark ? "border-[#3D3A37]/30" : "border-[#E5E2DA]/50"
            }`}>
              <span className={`font-mono px-1.5 py-0.5 rounded text-[10px] ${
                isDark ? "bg-[#1A1816] text-emerald-400" : "bg-[#FAF9F6] text-emerald-700"
              }`}>{item.eng}</span>
              <span className={`font-tamil-sans font-bold ${
                isDark ? "text-emerald-100" : "text-[#2D2926]"
              }`}>{item.tam}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Syllables Example */}
      <div className="mb-6">
        <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5 ${
          isDark ? "text-slate-400" : "text-[#8C857B]"
        }`}>
          <span className="w-1 h-1 rounded-full bg-sky-500" /> Syllables (உயிர்மெய்)
        </h4>
        <div className={`grid grid-cols-2 gap-2 p-3 rounded border ${
          isDark ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
        }`}>
          {modifierGuide.map((item, idx) => (
            <div key={idx} className={`flex justify-between items-center text-xs py-1 border-b last:border-0 ${
              isDark ? "border-[#3D3A37]/30" : "border-[#E5E2DA]/50"
            }`}>
              <span className={`font-mono px-1.5 py-0.5 rounded text-[10px] ${
                isDark ? "bg-[#1A1816] text-sky-400" : "bg-[#FAF9F6] text-sky-700"
              }`}>{item.eng}</span>
              <span className={`font-tamil-sans font-bold ${
                isDark ? "text-sky-100" : "text-[#2D2926]"
              }`}>{item.tam}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Advanced Rules */}
      <div>
        <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5 ${
          isDark ? "text-slate-400" : "text-[#8C857B]"
        }`}>
          <span className="w-1 h-1 rounded-full bg-purple-500" /> Smart Rules
        </h4>
        <div className="space-y-2.5">
          {grammarRules.map((rule, idx) => (
            <div key={idx} className={`p-3 rounded border text-xs leading-relaxed ${
              isDark ? "bg-[#1A1816]/55 border-[#3D3A37] text-slate-300" : "bg-white border-[#E5E2DA] text-[#3D3A37]"
            }`}>
              <div className="font-bold text-indigo-600 mb-1 uppercase tracking-wider text-[9px]">{rule.eng}</div>
              <div className="font-tamil-sans font-medium">{rule.tam}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
