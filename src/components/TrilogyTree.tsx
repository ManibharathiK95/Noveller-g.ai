/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Book,
  FolderOpen,
  Folder,
  FileText,
  Plus,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  BookOpen
} from "lucide-react";
import { Book as BookType, Chapter, Scene, Page, ActiveSelection } from "../types";

interface TrilogyTreeProps {
  activeBook: BookType;
  activeSelection: ActiveSelection;
  onSelect: (selection: Partial<ActiveSelection>) => void;
  onAddChapter: () => void;
  onRenameChapter: (chapterId: string, newTitle: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onAddScene: (chapterId: string) => void;
  onRenameScene: (chapterId: string, sceneId: string, newTitle: string) => void;
  onDeleteScene: (chapterId: string, sceneId: string) => void;
  onAddPage: (chapterId: string, sceneId: string) => void;
  onRenamePage: (chapterId: string, sceneId: string, pageId: string, newTitle: string) => void;
  onDeletePage: (chapterId: string, sceneId: string, pageId: string) => void;
  theme: "midnight" | "ivory" | "dark" | "slate";
}

export default function TrilogyTree({
  activeBook,
  activeSelection,
  onSelect,
  onAddChapter,
  onRenameChapter,
  onDeleteChapter,
  onAddScene,
  onRenameScene,
  onDeleteScene,
  onAddPage,
  onRenamePage,
  onDeletePage,
  theme
}: TrilogyTreeProps) {
  // Collapsed states for Chapters and Scenes
  const [collapsedChapters, setCollapsedChapters] = useState<{ [id: string]: boolean }>({});
  const [collapsedScenes, setCollapsedScenes] = useState<{ [id: string]: boolean }>({});

  // Inline editing states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const toggleChapter = (chapterId: string) => {
    setCollapsedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const toggleScene = (sceneId: string) => {
    setCollapsedScenes((prev) => ({ ...prev, [sceneId]: !prev[sceneId] }));
  };

  const startEditing = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditingText(currentTitle);
  };

  const handleRenameSubmit = (type: "chapter" | "scene" | "page", ids: { chapterId?: string; sceneId?: string; pageId?: string }) => {
    if (!editingText.trim()) return;

    if (type === "chapter" && ids.chapterId) {
      onRenameChapter(ids.chapterId, editingText);
    } else if (type === "scene" && ids.chapterId && ids.sceneId) {
      onRenameScene(ids.chapterId, ids.sceneId, editingText);
    } else if (type === "page" && ids.chapterId && ids.sceneId && ids.pageId) {
      onRenamePage(ids.chapterId, ids.sceneId, ids.pageId, editingText);
    }

    setEditingId(null);
  };

  const isDark = theme === "dark";

  return (
    <div className={`flex flex-col h-full border-r transition-colors ${
      isDark ? "bg-[#252220] border-[#3D3A37] text-[#FAF9F6]" : "bg-[#F5F2EB] border-[#E5E2DA] text-[#2D2926]"
    }`}>
      {/* Header and Add Chapter Button */}
      <div className={`p-4 border-b flex items-center justify-between transition-colors ${
        isDark ? "bg-[#1A1816]/40 border-[#3D3A37]" : "bg-white/60 border-[#E5E2DA]"
      }`}>
        <div className="flex items-center gap-2">
          <BookOpen className={`w-4 h-4 ${isDark ? "text-[#FAF9F6]" : "text-[#2D2926]"}`} />
          <h2 className="font-serif italic font-bold text-xs uppercase tracking-widest">Manuscript</h2>
        </div>
        <button
          onClick={onAddChapter}
          className={`px-3 py-1.5 border border-dashed text-[10px] font-bold uppercase tracking-widest rounded transition-all cursor-pointer ${
            isDark 
              ? "border-[#FAF9F6]/40 text-[#FAF9F6] hover:bg-[#FAF9F6]/10" 
              : "border-[#8C857B] text-[#8C857B] hover:bg-white/50"
          }`}
          title="Add New Chapter"
        >
          <Plus className="w-3 h-3 inline mr-1" />
          <span>Chapter</span>
        </button>
      </div>

      {/* Hierarchy Tree */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 select-none">
        {activeBook.chapters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Folder className={`w-8 h-8 mb-2 stroke-[1.5] ${isDark ? "text-[#55504B]" : "text-[#A69F94]"}`} />
            <p className="text-xs font-semibold mb-3">No chapters created yet</p>
            <button
              onClick={onAddChapter}
              className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 border border-dashed rounded transition-all cursor-pointer ${
                isDark ? "border-[#FAF9F6]/30 text-white hover:bg-white/5" : "border-[#8C857B] text-[#8C857B] hover:bg-white"
              }`}
            >
              Create Chapter 1
            </button>
          </div>
        ) : (
          activeBook.chapters.map((chapter) => {
            const isChapterCollapsed = collapsedChapters[chapter.id];
            const isChapterSelected = activeSelection.chapterId === chapter.id && !activeSelection.sceneId && !activeSelection.pageId;

            return (
              <div key={chapter.id} className="space-y-1">
                {/* Chapter Row */}
                <div
                  className={`group flex items-center justify-between p-2 rounded transition-all border cursor-pointer ${
                    isChapterSelected 
                      ? isDark
                        ? "bg-[#2D2926] border-[#3D3A37] text-white shadow-sm font-bold"
                        : "bg-white border-[#E5E2DA] text-[#2D2926] shadow-sm font-bold"
                      : isDark
                        ? "bg-[#1A1816]/30 border-transparent text-[#A69F94] hover:text-white hover:bg-[#1A1816]/60"
                        : "bg-transparent border-transparent text-[#8C857B] hover:text-[#2D2926] hover:bg-[#FAF9F6]"
                  }`}
                  onClick={() => onSelect({ chapterId: chapter.id, sceneId: null, pageId: null })}
                >
                  <div className="flex items-center gap-2 overflow-hidden min-w-0 flex-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleChapter(chapter.id);
                      }}
                      className={`p-0.5 rounded transition-colors ${isDark ? "text-[#55504B] hover:text-[#A69F94]" : "text-[#A69F94] hover:text-[#2D2926]"}`}
                    >
                      {isChapterCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {isChapterCollapsed ? (
                      <Folder className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    ) : (
                      <FolderOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}

                    {editingId === chapter.id ? (
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => handleRenameSubmit("chapter", { chapterId: chapter.id })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRenameSubmit("chapter", { chapterId: chapter.id });
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                        className={`border rounded px-1.5 text-xs w-full focus:outline-none py-0.5 font-tamil-sans ${
                          isDark ? "bg-[#1A1816] border-[#3D3A37] text-white" : "bg-white border-[#E5E2DA] text-[#2D2926]"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="font-semibold text-xs truncate font-tamil-sans" title={chapter.title}>
                        {chapter.title}
                      </span>
                    )}
                  </div>

                  {/* Actions (Hover) */}
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0 ml-2 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddScene(chapter.id);
                        if (isChapterCollapsed) toggleChapter(chapter.id);
                      }}
                      className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-[#FAF9F6]/80" : "hover:bg-[#FAF9F6] text-[#8C857B] hover:text-[#2D2926]"}`}
                      title="Add Scene"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => startEditing(chapter.id, chapter.title, e)}
                      className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-[#FAF9F6]/80" : "hover:bg-[#FAF9F6] text-[#8C857B] hover:text-[#2D2926]"}`}
                      title="Rename"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete chapter "${chapter.title}" and all its scenes/pages?`)) {
                          onDeleteChapter(chapter.id);
                        }
                      }}
                      className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-rose-400 hover:text-rose-300" : "hover:bg-rose-50 text-rose-600"}`}
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Scenes list under Chapter */}
                {!isChapterCollapsed && (
                  <div className={`pl-4 border-l ml-3.5 space-y-1.5 py-1 ${
                    isDark ? "border-[#3D3A37]" : "border-[#D4D0C5]"
                  }`}>
                    {chapter.scenes.length === 0 ? (
                      <div className={`py-1.5 pl-4 text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-[#55504B]" : "text-[#A69F94]"}`}>
                        No scenes in this chapter
                      </div>
                    ) : (
                      chapter.scenes.map((scene) => {
                        const isSceneCollapsed = collapsedScenes[scene.id];
                        const isSceneSelected = activeSelection.sceneId === scene.id && !activeSelection.pageId;

                        return (
                          <div key={scene.id} className="space-y-1">
                            {/* Scene Row */}
                            <div
                              className={`group flex items-center justify-between p-1.5 rounded transition-all border cursor-pointer ${
                                isSceneSelected 
                                  ? isDark
                                    ? "bg-[#2D2926] border-[#3D3A37] text-white font-semibold"
                                    : "bg-white border-[#E5E2DA] text-[#2D2926] font-semibold shadow-sm"
                                  : isDark
                                    ? "hover:bg-[#3D3A37]/35 border-transparent text-[#A69F94] hover:text-white"
                                    : "hover:bg-[#FAF9F6] border-transparent text-[#8C857B] hover:text-[#2D2926]"
                              }`}
                              onClick={() => onSelect({ chapterId: chapter.id, sceneId: scene.id, pageId: null })}
                            >
                              <div className="flex items-center gap-1.5 overflow-hidden min-w-0 flex-1 pl-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleScene(scene.id);
                                  }}
                                  className={`p-0.5 rounded transition-colors ${isDark ? "text-[#55504B] hover:text-[#A69F94]" : "text-[#A69F94] hover:text-[#2D2926]"}`}
                                >
                                  {isSceneCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                                <Sparkles className={`w-3 h-3 shrink-0 ${isSceneSelected ? "text-indigo-600" : "text-[#8C857B] opacity-60"}`} />

                                {editingId === scene.id ? (
                                  <input
                                    type="text"
                                    value={editingText}
                                    onChange={(e) => setEditingText(e.target.value)}
                                    onBlur={() => handleRenameSubmit("scene", { chapterId: chapter.id, sceneId: scene.id })}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleRenameSubmit("scene", { chapterId: chapter.id, sceneId: scene.id });
                                      if (e.key === "Escape") setEditingId(null);
                                    }}
                                    autoFocus
                                    className={`border rounded px-1.5 text-xs w-full focus:outline-none py-0.5 font-tamil-sans ${
                                      isDark ? "bg-[#1A1816] border-[#3D3A37] text-white" : "bg-white border-[#E5E2DA] text-[#2D2926]"
                                    }`}
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                ) : (
                                  <span className="text-[11px] truncate font-tamil-sans" title={scene.title}>
                                    {scene.title}
                                  </span>
                                )}
                              </div>

                              {/* Actions (Hover) */}
                              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 shrink-0 ml-1.5 transition-opacity">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddPage(chapter.id, scene.id);
                                    if (isSceneCollapsed) toggleScene(scene.id);
                                  }}
                                  className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-[#FAF9F6]/80" : "hover:bg-[#FAF9F6] text-[#8C857B] hover:text-[#2D2926]"}`}
                                  title="Add Page"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => startEditing(scene.id, scene.title, e)}
                                  className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-[#FAF9F6]/80" : "hover:bg-[#FAF9F6] text-[#8C857B] hover:text-[#2D2926]"}`}
                                  title="Rename"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm(`Delete scene "${scene.title}" and all its pages?`)) {
                                      onDeleteScene(chapter.id, scene.id);
                                    }
                                  }}
                                  className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-rose-400 hover:text-rose-300" : "hover:bg-rose-50 text-rose-600"}`}
                                  title="Delete"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Pages list under Scene */}
                            {!isSceneCollapsed && (
                              <div className={`pl-4 border-l ml-3.5 space-y-1 py-0.5 ${
                                isDark ? "border-[#3D3A37]" : "border-[#D4D0C5]"
                              }`}>
                                {scene.pages.length === 0 ? (
                                  <div className={`py-1 pl-4 text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-[#55504B]" : "text-[#A69F94]"}`}>
                                    No pages
                                  </div>
                                ) : (
                                  scene.pages.map((page) => {
                                    const isPageSelected = activeSelection.pageId === page.id;

                                    return (
                                      <div
                                        key={page.id}
                                        className={`group flex items-center justify-between p-1 rounded transition-all border cursor-pointer ${
                                          isPageSelected 
                                            ? isDark
                                              ? "bg-[#2D2926] border-[#3D3A37] text-white font-medium"
                                              : "bg-white border-[#E5E2DA] text-[#2D2926] font-medium shadow-sm"
                                            : isDark
                                              ? "hover:bg-[#3D3A37]/20 border-transparent text-[#A69F94]/80 hover:text-white"
                                              : "hover:bg-[#FAF9F6] border-transparent text-[#8C857B] hover:text-[#2D2926]"
                                        }`}
                                        onClick={() =>
                                          onSelect({
                                            chapterId: chapter.id,
                                            sceneId: scene.id,
                                            pageId: page.id
                                          })
                                        }
                                      >
                                        <div className="flex items-center gap-1.5 overflow-hidden min-w-0 flex-1 pl-2">
                                          <FileText className={`w-3 h-3 shrink-0 ${isPageSelected ? "text-indigo-600" : "text-[#8C857B]/60"}`} />

                                          {editingId === page.id ? (
                                            <input
                                              type="text"
                                              value={editingText}
                                              onChange={(e) => setEditingText(e.target.value)}
                                              onBlur={() =>
                                                handleRenameSubmit("page", {
                                                  chapterId: chapter.id,
                                                  sceneId: scene.id,
                                                  pageId: page.id
                                                })
                                              }
                                              onKeyDown={(e) => {
                                                if (e.key === "Enter")
                                                  handleRenameSubmit("page", {
                                                    chapterId: chapter.id,
                                                    sceneId: scene.id,
                                                    pageId: page.id
                                                  });
                                                if (e.key === "Escape") setEditingId(null);
                                              }}
                                              autoFocus
                                              className={`border rounded px-1.5 text-xs w-full focus:outline-none py-0.5 font-tamil-sans ${
                                                isDark ? "bg-[#1A1816] border-[#3D3A37] text-white" : "bg-white border-[#E5E2DA] text-[#2D2926]"
                                              }`}
                                              onClick={(e) => e.stopPropagation()}
                                            />
                                          ) : (
                                            <span className="text-[11px] truncate font-tamil-sans" title={page.title}>
                                              {page.title}
                                            </span>
                                          )}
                                        </div>

                                        {/* Actions (Hover) */}
                                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 shrink-0 ml-1.5 transition-opacity">
                                          <button
                                            onClick={(e) => startEditing(page.id, page.title, e)}
                                            className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-[#FAF9F6]/80" : "hover:bg-[#FAF9F6] text-[#8C857B] hover:text-[#2D2926]"}`}
                                            title="Rename"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              if (confirm(`Delete page "${page.title}"?`)) {
                                                onDeletePage(chapter.id, scene.id, page.id);
                                              }
                                            }}
                                            className={`p-1 rounded ${isDark ? "hover:bg-[#3D3A37] text-rose-400 hover:text-rose-300" : "hover:bg-rose-50 text-rose-600"}`}
                                            title="Delete"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Persistent Add Chapter Footer */}
      <div className={`p-4 border-t transition-colors ${isDark ? "border-[#3D3A37]" : "border-[#E5E2DA]"}`}>
        <button
          onClick={onAddChapter}
          className={`w-full py-2.5 border border-dashed text-[10px] font-bold uppercase tracking-widest rounded transition-all cursor-pointer text-center block ${
            isDark 
              ? "border-[#FAF9F6]/30 text-[#FAF9F6]/80 hover:bg-[#FAF9F6]/5 hover:text-white" 
              : "border-[#8C857B] text-[#8C857B] hover:bg-white/50 hover:text-[#2D2926]"
          }`}
        >
          + Add Chapter
        </button>
      </div>
    </div>
  );
}
