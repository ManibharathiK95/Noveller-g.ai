import React, { useState } from "react";
import { User } from "firebase/auth";
import {
  Book as BookIcon,
  BookOpen,
  Cloud,
  FileText,
  Download,
  Settings,
  Type,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  TrendingUp,
  Layout,
  HelpCircle,
  UserCheck,
  RefreshCw,
  LogOut,
  Save
} from "lucide-react";
import { Trilogy, ActiveSelection, Book } from "../types";
import TrilogyTree from "./TrilogyTree";
import CheatSheet from "./CheatSheet";

interface SidebarProps {
  trilogy: Trilogy;
  activeSelection: ActiveSelection;
  setActiveSelection: React.Dispatch<React.SetStateAction<ActiveSelection>>;
  user: User | null;
  googleToken: string | null;
  isSyncing: boolean;
  lastSynced: number | null;
  theme: "midnight" | "ivory" | "dark" | "slate";
  setTheme: React.Dispatch<React.SetStateAction<"midnight" | "ivory" | "dark" | "slate">>;
  fontStyle: "serif" | "sans";
  setFontStyle: React.Dispatch<React.SetStateAction<"serif" | "sans">>;
  fontSize: number;
  setFontSize: React.Dispatch<React.SetStateAction<number>>;
  lineSpacing: string;
  setLineSpacing: React.Dispatch<React.SetStateAction<string>>;
  showTreeSidebar: boolean;
  setShowTreeSidebar: React.Dispatch<React.SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  
  handleBookChange: (bookId: string) => void;
  handleAddChapter: () => void;
  handleRenameChapter: (chapterId: string, newTitle: string) => void;
  handleDeleteChapter: (chapterId: string) => void;
  handleAddScene: (chapterId: string) => void;
  handleRenameScene: (chapterId: string, sceneId: string, newTitle: string) => void;
  handleDeleteScene: (chapterId: string, sceneId: string) => void;
  handleAddPage: (chapterId: string, sceneId: string) => void;
  handleRenamePage: (chapterId: string, sceneId: string, pageId: string, newTitle: string) => void;
  handleDeletePage: (chapterId: string, sceneId: string, pageId: string) => void;
  
  handleGoogleLogin: () => Promise<void>;
  handleGoogleLogout: () => Promise<void>;
  handleDriveUpload: () => Promise<void>;
  handleDriveDownload: () => Promise<void>;
  downloadFullTrilogyCompiled: () => void;
  getTrilogyWordCount: () => number;
  getBookWordCount: (book: Book) => number;
  updateTrilogyInfo: (title: string, author: string) => void;
}

export default function Sidebar({
  trilogy,
  activeSelection,
  setActiveSelection,
  user,
  googleToken,
  isSyncing,
  lastSynced,
  theme,
  setTheme,
  fontStyle,
  setFontStyle,
  fontSize,
  setFontSize,
  lineSpacing,
  setLineSpacing,
  showTreeSidebar,
  setShowTreeSidebar,
  mobileSidebarOpen,
  setMobileSidebarOpen,
  handleBookChange,
  handleAddChapter,
  handleRenameChapter,
  handleDeleteChapter,
  handleAddScene,
  handleRenameScene,
  handleDeleteScene,
  handleAddPage,
  handleRenamePage,
  handleDeletePage,
  handleGoogleLogin,
  handleGoogleLogout,
  handleDriveUpload,
  handleDriveDownload,
  downloadFullTrilogyCompiled,
  getTrilogyWordCount,
  getBookWordCount,
  updateTrilogyInfo
}: SidebarProps) {
  const [activeSidebarTab, setActiveSidebarTab] = useState<"manuscript" | "settings" | "sync">("manuscript");
  const [collapsedGroups, setCollapsedGroups] = useState<{ [key: string]: boolean }>({
    identity: false,
    books: false,
    outliner: false,
    compilestats: false,
    aesthetics: false,
    geometry: false,
    guide: true,
    account: false,
    drive: false
  });

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getOuterThemeClass = () => {
    switch (theme) {
      case "midnight":
        return "bg-[#FAF9F6] text-[#2D2926]";
      case "ivory":
        return "bg-[#F3EFE3] text-[#2D2926]";
      case "dark":
        return "bg-[#1C1A17] text-[#FAF9F6]";
      case "slate":
        return "bg-[#F9F9F9] text-[#111111]";
    }
  };

  const renderCollapsibleGroup = (key: string, title: string, icon: React.ReactNode, children: React.ReactNode) => {
    const isCollapsed = collapsedGroups[key];
    return (
      <div className={`border-b transition-colors ${theme === "dark" ? "border-[#3D3A37]" : "border-[#E5E2DA]"}`}>
        <button
          onClick={() => toggleGroup(key)}
          className="w-full flex items-center justify-between p-3 text-left font-serif text-xs uppercase tracking-wider font-bold hover:bg-black/5"
        >
          <div className="flex items-center gap-2">
            {icon}
            <span>{title}</span>
          </div>
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {!isCollapsed && <div className="p-3 space-y-3">{children}</div>}
      </div>
    );
  };

  const activeBook = trilogy.books.find((b) => b.id === activeSelection.bookId)!;

  return (
    <aside
      className={`fixed md:relative inset-y-0 left-0 z-50 md:z-10 w-80 md:w-85 shrink-0 flex flex-col h-full border-r transition-all duration-300 transform md:transform-none ${
        mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      } ${
        !showTreeSidebar ? "md:hidden" : "md:flex"
      } ${
        theme === "dark" ? "bg-[#252220] border-[#3D3A37] text-[#FAF9F6]" : "bg-[#F5F2EB] border-[#E5E2DA] text-[#2D2926]"
      }`}
    >
      {/* Sidebar Header: Brand Name */}
      <div className={`p-4 border-b flex items-center justify-between transition-colors shrink-0 ${
        theme === "dark" ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white/60 border-[#E5E2DA]"
      }`}>
        <div className="flex items-center gap-2">
          <BookIcon className={`w-4 h-4 ${theme === "dark" ? "text-amber-500" : "text-[#2D2926]"}`} />
          <span className="font-serif italic font-black text-xs uppercase tracking-widest">Trilogy Workspace</span>
        </div>
        {/* Close button on Mobile */}
        <button
          onClick={() => setMobileSidebarOpen(false)}
          className="md:hidden p-1 hover:bg-black/5 rounded cursor-pointer"
        >
          <ChevronDown className="w-4 h-4 rotate-90" />
        </button>
      </div>

      {/* Tab wise Navigation bar inside left sidebar */}
      <div className={`flex border-b shrink-0 transition-colors ${
        theme === "dark" ? "border-[#3D3A37] bg-[#1A1816]/20" : "bg-[#FAF9F6] border-[#E5E2DA]"
      }`}>
        <button
          onClick={() => setActiveSidebarTab("manuscript")}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 border-b-2 transition-all cursor-pointer ${
            activeSidebarTab === "manuscript"
              ? "border-amber-500 text-amber-500 font-black"
              : theme === "dark" ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-[#2D2926]"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Manuscript</span>
        </button>
        <button
          onClick={() => setActiveSidebarTab("settings")}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 border-b-2 transition-all cursor-pointer ${
            activeSidebarTab === "settings"
              ? "border-amber-500 text-amber-500 font-black"
              : theme === "dark" ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-[#2D2926]"
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Options</span>
        </button>
        <button
          onClick={() => setActiveSidebarTab("sync")}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 border-b-2 transition-all cursor-pointer ${
            activeSidebarTab === "sync"
              ? "border-amber-500 text-amber-500 font-black"
              : theme === "dark" ? "border-transparent text-slate-400 hover:text-white" : "border-transparent text-slate-500 hover:text-[#2D2926]"
          }`}
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>Google Sync</span>
        </button>
      </div>

      {/* Sidebar Content Area with Collapsible Accordion Groups */}
      <div className="flex-1 overflow-y-auto">
        {activeSidebarTab === "manuscript" && (
          <div className="flex flex-col h-full">
            {/* GROUP 1: Identity & Novel details */}
            {renderCollapsibleGroup(
              "identity",
              "Trilogy Info",
              <FileText className="w-3.5 h-3.5 text-amber-600" />,
              <div className="space-y-2.5">
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider opacity-60 block mb-1">Trilogy Title</label>
                  <input
                    type="text"
                    value={trilogy.title}
                    onChange={(e) => updateTrilogyInfo(e.target.value, trilogy.author)}
                    className={`font-serif font-bold text-sm bg-transparent focus:outline-none border rounded px-2.5 py-1.5 transition-all font-tamil-serif w-full ${
                      theme === "dark" ? "text-white border-[#3D3A37] focus:border-[#FAF9F6]/40 bg-[#1A1816]/30" : "text-[#2D2926] border-[#E5E2DA] focus:border-[#2D2926]/40 bg-white"
                    }`}
                    placeholder="Trilogy Title"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider opacity-60 block mb-1">Author Name</label>
                  <input
                    type="text"
                    value={trilogy.author}
                    onChange={(e) => updateTrilogyInfo(trilogy.title, e.target.value)}
                    className={`font-serif text-sm bg-transparent focus:outline-none border rounded px-2.5 py-1.5 font-tamil-serif w-full ${
                      theme === "dark" ? "text-[#FAF9F6]/80 border-[#3D3A37] focus:border-[#FAF9F6]/40 bg-[#1A1816]/30" : "text-[#2D2926]/80 border-[#E5E2DA] focus:border-[#2D2926]/40 bg-white"
                    }`}
                    placeholder="Author Name"
                  />
                </div>
              </div>
            )}

            {/* GROUP 2: Book Selectors */}
            {renderCollapsibleGroup(
              "books",
              "Select Book",
              <BookIcon className="w-3.5 h-3.5 text-indigo-500" />,
              <div className="space-y-1.5">
                {trilogy.books.map((book) => {
                  const isActive = activeSelection.bookId === book.id;
                  const wCount = getBookWordCount(book);
                  return (
                    <button
                      key={book.id}
                      onClick={() => handleBookChange(book.id)}
                      className={`w-full px-3 py-2 rounded text-[10px] font-bold uppercase tracking-wider transition-all text-left flex items-center justify-between border cursor-pointer ${
                        isActive
                          ? theme === "dark"
                            ? "bg-white text-[#2D2926] border-white shadow-sm"
                            : "bg-[#2D2926] text-white border-[#2D2926] shadow-sm"
                          : theme === "dark"
                            ? "text-[#A69F94] border-[#3D3A37] hover:text-white bg-[#1A1816]/20"
                            : "text-[#8C857B] border-[#E5E2DA] hover:text-[#2D2926] bg-white/60"
                      }`}
                    >
                      <span className="truncate font-tamil-sans max-w-[150px]">{book.title}</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        isActive
                          ? theme === "dark" ? "bg-black/10 text-[#2D2926]" : "bg-white/20 text-white"
                          : theme === "dark" ? "bg-white/5 text-[#A69F94]" : "bg-[#F5F2EB] text-[#8C857B]"
                      }`}>
                        {wCount} w
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* GROUP 3: Hierarchy Tree (Outline) */}
            <div className={`border-b transition-colors ${theme === "dark" ? "border-[#3D3A37]" : "border-[#E5E2DA]"}`}>
              <button
                onClick={() => toggleGroup("outliner")}
                className="w-full flex items-center justify-between p-3 text-left font-serif text-xs uppercase tracking-wider font-bold hover:bg-black/5"
              >
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                  <span>Outline Outliner</span>
                </div>
                {collapsedGroups.outliner ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {!collapsedGroups.outliner && (
                <div className="h-[380px] overflow-hidden">
                  <TrilogyTree
                    activeBook={activeBook}
                    activeSelection={activeSelection}
                    onSelect={(sel) => setActiveSelection((prev) => ({ ...prev, ...sel }))}
                    onAddChapter={handleAddChapter}
                    onRenameChapter={handleRenameChapter}
                    onDeleteChapter={handleDeleteChapter}
                    onAddScene={handleAddScene}
                    onRenameScene={handleRenameScene}
                    onDeleteScene={handleDeleteScene}
                    onAddPage={handleAddPage}
                    onRenamePage={handleRenamePage}
                    onDeletePage={handleDeletePage}
                    theme={theme}
                  />
                </div>
              )}
            </div>

            {/* GROUP 4: Word Count & Compilation Export */}
            {renderCollapsibleGroup(
              "compilestats",
              "Compile & Statistics",
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />,
              <div className="space-y-3">
                <div className={`p-3 rounded border text-xs select-none ${
                  theme === "dark" ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[#8C857B] font-bold uppercase tracking-wider text-[9px]">Trilogy Total:</span>
                    <span className="font-mono font-black text-xs">{getTrilogyWordCount()} words</span>
                  </div>
                  {lastSynced && (
                    <div className="text-[9px] text-[#8C857B] font-medium mt-1.5 flex items-center justify-between border-t border-dashed border-gray-400/20 pt-1">
                      <span>Last Save:</span>
                      <span className="font-mono">{new Date(lastSynced).toLocaleTimeString()}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={downloadFullTrilogyCompiled}
                  className={`w-full py-2.5 rounded text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm border ${
                    theme === "dark" ? "bg-[#2D2926] border-[#3D3A37] text-white hover:bg-[#3D3A37]" : "bg-white border-[#E5E2DA] text-[#2D2926] hover:bg-[#FAF9F6]"
                  }`}
                  title="Download Compiled Novel Trilogy as Markdown (.md)"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Compile Entire Trilogy</span>
                </button>
              </div>
            )}
          </div>
        )}

        {activeSidebarTab === "settings" && (
          <div>
            {/* GROUP 1: Aesthetics */}
            {renderCollapsibleGroup(
              "aesthetics",
              "Aesthetics & Theme",
              <Layout className="w-3.5 h-3.5 text-indigo-500" />,
              <div className="space-y-3">
                {/* Theme Select buttons */}
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider opacity-60 block mb-1.5">Visual Theme</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setTheme("midnight")}
                      className={`px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border cursor-pointer text-center ${
                        theme === "midnight"
                          ? "bg-[#2D2926] text-white border-transparent shadow-sm"
                          : "bg-white text-[#2D2926] border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      Paper
                    </button>
                    <button
                      onClick={() => setTheme("ivory")}
                      className={`px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border cursor-pointer text-center ${
                        theme === "ivory"
                          ? "bg-[#2D2926] text-white border-transparent shadow-sm"
                          : "bg-white text-[#2D2926] border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      Cream
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border cursor-pointer text-center ${
                        theme === "dark"
                          ? "bg-white text-[#2D2926] border-transparent shadow-sm"
                          : "bg-transparent text-[#FAF9F6] border-[#3D3A37] hover:bg-[#1A1816]/30"
                      }`}
                    >
                      Ink
                    </button>
                    <button
                      onClick={() => setTheme("slate")}
                      className={`px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all border cursor-pointer text-center ${
                        theme === "slate"
                          ? "bg-[#2D2926] text-white border-transparent shadow-sm"
                          : "bg-white text-[#2D2926] border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      Minimal
                    </button>
                  </div>
                </div>

                {/* Typography Selector */}
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider opacity-60 block mb-1.5">Font Style</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFontStyle("serif")}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase border rounded transition-all cursor-pointer text-center ${
                        fontStyle === "serif"
                          ? "border-amber-500 text-amber-500 bg-amber-500/5 font-black"
                          : "border-transparent text-gray-500 hover:text-black hover:bg-gray-100/50"
                      }`}
                    >
                      Serif Style
                    </button>
                    <button
                      onClick={() => setFontStyle("sans")}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase border rounded transition-all cursor-pointer text-center ${
                        fontStyle === "sans"
                          ? "border-amber-500 text-amber-500 bg-amber-500/5 font-black"
                          : "border-transparent text-gray-500 hover:text-black hover:bg-gray-100/50"
                      }`}
                    >
                      Sans Style
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* GROUP 2: Text Geometry */}
            {renderCollapsibleGroup(
              "geometry",
              "Text Settings",
              <Type className="w-3.5 h-3.5 text-teal-600" />,
              <div className="space-y-3">
                {/* Font Size slider */}
                <div>
                  <div className="flex justify-between items-center mb-1 text-[10px] font-bold uppercase text-slate-500">
                    <span>Font Size</span>
                    <span className="font-mono">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="14"
                    max="30"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 h-1 bg-black/10 rounded cursor-pointer"
                  />
                </div>

                {/* Line spacing selector */}
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider opacity-60 block mb-1">Line Spacing</label>
                  <select
                    value={lineSpacing}
                    onChange={(e) => setLineSpacing(e.target.value)}
                    className={`w-full px-2.5 py-1.5 border rounded text-xs focus:outline-none focus:border-amber-500 ${
                      theme === "dark" ? "bg-[#1A1816] border-[#3D3A37] text-white" : "bg-white border-[#E5E2DA] text-[#2D2926]"
                    }`}
                  >
                    <option value="1.2">Single (1.2)</option>
                    <option value="1.5">Standard Editorial (1.5)</option>
                    <option value="2.0">Double (2.0)</option>
                  </select>
                </div>
              </div>
            )}

            {/* GROUP 3: Tamil Typing Guide */}
            {renderCollapsibleGroup(
              "guide",
              "Tamil Typing Guide",
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />,
              <div className="max-h-[300px] overflow-y-auto rounded border p-1 bg-white/50">
                <CheatSheet onClose={() => {}} theme={theme} />
              </div>
            )}
          </div>
        )}

        {activeSidebarTab === "sync" && (
          <div className="flex flex-col h-full">
            {/* GROUP 1: Email Auth Login */}
            {renderCollapsibleGroup(
              "account",
              "Google Account Login",
              <UserCheck className="w-3.5 h-3.5 text-indigo-500" />,
              <div className="space-y-3">
                {!user ? (
                  <div className="text-center py-4 px-2">
                    <p className="text-[11px] text-gray-500 mb-3.5 leading-relaxed font-tamil-sans">
                      Google கணக்கு மூலம் உள்நுழைந்து, உங்களது நாவல் அத்தியாயங்களை நேரடியாக கூகுள் டிரைவில் பாதுகாப்பாக சேமியுங்கள்.
                    </p>
                    <button
                      onClick={handleGoogleLogin}
                      disabled={isSyncing}
                      className="w-full py-2.5 px-4 bg-white hover:bg-gray-50 border border-gray-300 rounded shadow-sm flex items-center justify-center gap-2.5 text-xs font-bold text-gray-700 cursor-pointer transition-colors disabled:opacity-40"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#EA4335"
                          d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.579-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.111C18.281 1.09 15.42 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.795-.085-1.4-.195-1.925H12.24z"
                        />
                      </svg>
                      <span>Sign in with Google</span>
                    </button>
                  </div>
                ) : (
                  <div className={`p-3 rounded border text-xs ${
                    theme === "dark" ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
                  }`}>
                    <div className="flex items-center gap-3 mb-3">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt="Profile"
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full border border-amber-500/50 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center shrink-0">
                          {user.email?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="overflow-hidden min-w-0">
                        <p className="font-bold truncate text-[11px]">{user.displayName || "Google User"}</p>
                        <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleGoogleLogout}
                      disabled={isSyncing}
                      className="w-full py-1.5 px-3 border border-dashed hover:border-rose-400 text-[10px] font-bold text-rose-500 hover:bg-rose-500/5 uppercase tracking-wider rounded transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* GROUP 2: Google Drive Storage Controls */}
            {renderCollapsibleGroup(
              "drive",
              "Google Drive Sync",
              <Cloud className="w-3.5 h-3.5 text-teal-600" />,
              <div className="space-y-3">
                {!googleToken ? (
                  <div className="p-3 text-center rounded border border-dashed border-gray-400/30 text-[10px] text-gray-400 leading-relaxed font-medium">
                    Drive Sync is locked. Sign in with Google above to unlock!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleDriveUpload}
                        disabled={isSyncing}
                        className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase tracking-wider rounded transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-40"
                        title="Save Trilogy Data to Google Drive"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Upload</span>
                      </button>
                      <button
                        onClick={handleDriveDownload}
                        disabled={isSyncing}
                        className="py-2.5 px-3 bg-[#2D2926] hover:bg-[#3D3A37] text-white font-bold text-[10px] uppercase tracking-wider rounded transition-colors shadow-sm border border-gray-700/20 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-40"
                        title="Download Trilogy Data from Google Drive"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                        <span>Download</span>
                      </button>
                    </div>

                    <div className={`p-2.5 rounded border text-[10px] select-none ${
                      theme === "dark" ? "bg-[#1A1816]/40 border-[#3D3A37] text-[#A69F94]" : "bg-white border-[#E5E2DA] text-[#8C857B]"
                    }`}>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-bold">Google Drive Connected</span>
                      </div>
                      {lastSynced && (
                        <div className="mt-1 font-medium text-[9px] opacity-80">
                          Last Synced: {new Date(lastSynced).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
