/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Book as BookIcon,
  BookOpen,
  Cloud,
  CloudLightning,
  CloudOff,
  Download,
  Eye,
  FileText,
  HelpCircle,
  Maximize2,
  Minimize2,
  RefreshCw,
  Save,
  Settings,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Type,
  Wifi,
  WifiOff,
  LogOut,
  FolderOpen,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Book, Chapter, Scene, Page, Trilogy, ActiveSelection } from "./types";
import { transliterateText, transliterateWord } from "./transliterate";
import TrilogyTree from "./components/TrilogyTree";
import CheatSheet from "./components/CheatSheet";

// Tiptap Rich-Text Editor imports
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExtension from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";

// Export & formatting libraries
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph, TextRun, AlignmentType } from "docx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Helper to generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 11);

// Helper to count words (supports both Latin and Tamil character groups)
const getWordCount = (text: string): number => {
  if (!text) return 0;
  // Strip HTML tags
  const cleanText = text.replace(/<[^>]*>/g, " ");
  // Match groups of non-whitespace characters
  const words = cleanText.trim().match(/\S+/g);
  return words ? words.length : 0;
};

// Initial state creator for a brand new trilogy
const createInitialTrilogy = (): Trilogy => {
  const initialPageId = generateId();
  const initialSceneId = generateId();
  const initialChapterId = generateId();

  const tutorialContent = `தமிழுக்கு தட்டச்சு செய்ய தொடங்கவும்! (Start typing in Tamil!)

இங்கே தட்டச்சு செய்யும்போது, தமிழ் ஒலிபெயர்ப்பு இயல்பாக வேலை செய்யும். (Phonetic Tamil transliteration works natively when writing here.)

எடுத்துக்காட்டாக:
- "maram" -> மரம்
- "thamizh" -> தமிழ்
- "vanakkam" -> வணக்கம்
- "ange oru maram irunthathu" -> அங்கே ஒரு மரம் இருந்தது

தட்டச்சு வழிகாட்டி (Typing Cheat Sheet) வலது பக்கத்தில் உள்ள "வழிகாட்டி" பொத்தானை கிளிக் செய்வதன் மூலம் பார்க்கலாம்.

அமைப்புகள் (Settings):
1. எழுத்துரு அளவு (Font Size) மற்றும் எழுத்துரு பாணி (Font Style - Serif/Sans) மாற்றலாம்.
2. பல்வேறு பின்னணி கருப்பொருள்கள் (Themes) தேர்வு செய்யலாம்.
3. பல சாதனங்களில் (iOS / Windows) உங்கள் தரவை ஒத்திசைக்க "ஒத்திசைவு" (Sync to Cloud) வசதியைப் பயன்படுத்தலாம்.

இடதுபுற ஆவண அமைப்பில் (Manuscript Outliner) நீங்கள் விரும்பும் எண்ணிக்கையில் அத்தியாயங்கள், காட்சிகள் மற்றும் பக்கங்களை உருவாக்கி நிர்வகிக்கலாம்.`;

  const b1Chapters: Chapter[] = [
    {
      id: initialChapterId,
      title: "அத்தியாயம் 1: விடியலின் அழைப்பு",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      scenes: [
        {
          id: initialSceneId,
          title: "காட்சி 1: ஆற்றங்கரை",
          createdAt: Date.now(),
          updatedAt: Date.now(),
          pages: [
            {
              id: initialPageId,
              title: "பக்கம் 1: புதிய தொடக்கம்",
              content: tutorialContent,
              wordCount: getWordCount(tutorialContent),
              createdAt: Date.now(),
              updatedAt: Date.now()
            }
          ]
        }
      ]
    }
  ];

  const books: Book[] = [
    {
      id: "book-1",
      title: "முதல் பாகம்: விடியலின் கதவுகள் (Book I)",
      chapters: b1Chapters,
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: "book-2",
      title: "இரண்டாம் பாகம்: நிழல்களின் போர் (Book II)",
      chapters: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: "book-3",
      title: "மூன்றாம் பாகம்: செங்கோலின் முடிசூட்டு (Book III)",
      chapters: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  ];

  return {
    id: generateId(),
    title: "புதிய காவியம் (The New Epic Trilogy)",
    author: "தமிழ் எழுத்தாளர்",
    books,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
};

export default function App() {
  // Trilogy State
  const [trilogy, setTrilogy] = useState<Trilogy>(() => {
    const local = localStorage.getItem("tamil_trilogy_writer_data");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.error("Error parsing local trilogy state, resetting", e);
      }
    }
    return createInitialTrilogy();
  });

  // Selection state
  const [activeSelection, setActiveSelection] = useState<ActiveSelection>(() => {
    const firstBook = trilogy.books[0];
    const firstChapter = firstBook.chapters[0] || null;
    const firstScene = firstChapter?.scenes[0] || null;
    const firstPage = firstScene?.pages[0] || null;

    return {
      bookId: "book-1",
      chapterId: firstChapter ? firstChapter.id : null,
      sceneId: firstScene ? firstScene.id : null,
      pageId: firstPage ? firstPage.id : null
    };
  });

  // Editor styling settings
  const [fontStyle, setFontStyle] = useState<"serif" | "sans">("serif");
  const [fontSize, setFontSize] = useState<number>(18);
  const [theme, setTheme] = useState<"midnight" | "ivory" | "dark" | "slate">("midnight");
  const [tamilMode, setTamilMode] = useState<boolean>(true);
  const [lineSpacing, setLineSpacing] = useState<string>("1.5");
  const [linesPerPage, setLinesPerPage] = useState<number>(35);
  const [autoAdjustLines, setAutoAdjustLines] = useState<boolean>(true);

  // Auto-calculate ideal lines per page based on font size and line spacing
  const getRecommendedLinesPerPage = (size: number, spacing: string): number => {
    let lines = 35;
    if (size > 18) {
      lines -= Math.round((size - 18) / 1.5);
    } else if (size < 18) {
      lines += Math.round((18 - size) / 1.5);
    }
    const spacingNum = parseFloat(spacing);
    if (spacingNum > 1.5) {
      lines -= Math.round((spacingNum - 1.5) * 10);
    } else if (spacingNum < 1.5) {
      lines += Math.round((1.5 - spacingNum) * 10);
    }
    return Math.max(30, Math.min(40, lines));
  };

  useEffect(() => {
    if (autoAdjustLines) {
      setLinesPerPage(getRecommendedLinesPerPage(fontSize, lineSpacing));
    }
  }, [fontSize, lineSpacing, autoAdjustLines]);

  // Layout states
  const [showTreeSidebar, setShowTreeSidebar] = useState<boolean>(true);
  const [showCheatSheet, setShowCheatSheet] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // Synchronization states
  const [syncKey, setSyncKey] = useState<string>(() => {
    return localStorage.getItem("tamil_trilogy_writer_sync_key") || "";
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<number | null>(() => {
    const saved = localStorage.getItem("tamil_trilogy_writer_last_synced");
    return saved ? parseInt(saved, 10) : null;
  });
  const [autoSync, setAutoSync] = useState<boolean>(() => {
    return localStorage.getItem("tamil_trilogy_writer_auto_sync") === "true";
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);

  const [customApiUrl, setCustomApiUrl] = useState<string>(() => {
    return localStorage.getItem("tamil_trilogy_writer_api_url") || "";
  });
  const [showServerInput, setShowServerInput] = useState<boolean>(false);

  // Collapsible toolbar states for optimal mobile writing experience
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState<boolean>(() => {
    return typeof window !== "undefined" ? window.innerWidth < 768 : false;
  });
  const [isToolbarCollapsed, setIsToolbarCollapsed] = useState<boolean>(() => {
    return typeof window !== "undefined" ? window.innerWidth < 768 : false;
  });
  const [isFooterCollapsed, setIsFooterCollapsed] = useState<boolean>(() => {
    return typeof window !== "undefined" ? window.innerWidth < 768 : false;
  });

  // Get active API server URL
  const getApiUrl = (endpoint: string): string => {
    if (customApiUrl.trim()) {
      const trimmedBase = customApiUrl.trim().replace(/\/+$/, "");
      return `${trimmedBase}${endpoint}`;
    }
    // Relative path is always correct since Express serves both frontend and backend API on the same port
    return endpoint;
  };

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // References for writing textarea and scroll tracking
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSyncTimer = useRef<NodeJS.Timeout | null>(null);

  // Auto-save local state to LocalStorage
  useEffect(() => {
    localStorage.setItem("tamil_trilogy_writer_data", JSON.stringify(trilogy));
  }, [trilogy]);

  // Synchronize configuration parameters to local storage
  useEffect(() => {
    localStorage.setItem("tamil_trilogy_writer_sync_key", syncKey);
  }, [syncKey]);

  useEffect(() => {
    localStorage.setItem("tamil_trilogy_writer_auto_sync", autoSync ? "true" : "false");
  }, [autoSync]);

  // Handle toast timers
  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Auto-sync mechanism
  useEffect(() => {
    if (autoSync && syncKey.trim()) {
      // Clear previous timer
      if (autoSyncTimer.current) {
        clearInterval(autoSyncTimer.current);
      }
      
      // Auto save to cloud every 30 seconds of active changes
      autoSyncTimer.current = setInterval(() => {
        performCloudSyncUpload(false);
      }, 30000);
    } else {
      if (autoSyncTimer.current) {
        clearInterval(autoSyncTimer.current);
      }
    }

    return () => {
      if (autoSyncTimer.current) {
        clearInterval(autoSyncTimer.current);
      }
    };
  }, [autoSync, syncKey, trilogy]);

  // Active state selectors
  const activeBook = trilogy.books.find((b) => b.id === activeSelection.bookId)!;
  
  const activeChapter = activeBook.chapters.find((c) => c.id === activeSelection.chapterId) || null;
  const activeScene = activeChapter?.scenes.find((s) => s.id === activeSelection.sceneId) || null;
  const activePage = activeScene?.pages.find((p) => p.id === activeSelection.pageId) || null;

  // References for keeping state fresh in Tiptap event handlers (prevents stale closures)
  const tamilModeRef = useRef(tamilMode);
  const activeSelectionRef = useRef(activeSelection);
  const activePageRef = useRef(activePage);
  const linesPerPageRef = useRef(linesPerPage);

  useEffect(() => {
    tamilModeRef.current = tamilMode;
  }, [tamilMode]);

  useEffect(() => {
    activeSelectionRef.current = activeSelection;
    activePageRef.current = activePage;
  }, [activeSelection, activePage]);

  useEffect(() => {
    linesPerPageRef.current = linesPerPage;
  }, [linesPerPage]);

  // Initialize Tiptap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: activePage ? activePage.content : "",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      
      // Update page content in state safely
      const freshSel = activeSelectionRef.current;
      if (!freshSel.chapterId || !freshSel.sceneId || !freshSel.pageId) return;

      setTrilogy((prev) => {
        const updatedBooks = prev.books.map((book) => {
          if (book.id !== freshSel.bookId) return book;

          const updatedChapters = book.chapters.map((chapter) => {
            if (chapter.id !== freshSel.chapterId) return chapter;

            const updatedScenes = chapter.scenes.map((scene) => {
              if (scene.id !== freshSel.sceneId) return scene;

              const updatedPages = scene.pages.map((page) => {
                if (page.id !== freshSel.pageId) return page;

                return {
                  ...page,
                  content: html,
                  wordCount: getWordCount(html),
                  updatedAt: Date.now()
                };
              });

              return { ...scene, pages: updatedPages, updatedAt: Date.now() };
            });

            return { ...chapter, scenes: updatedScenes, updatedAt: Date.now() };
          });

          return { ...book, chapters: updatedChapters, updatedAt: Date.now() };
        });

        return { ...prev, books: updatedBooks, updatedAt: Date.now() };
      });

      // Auto-rearranging / page overflow split logic (customizable linesPerPage OR 4098 character limit)
      const text = editor.getText();
      const lines = text.split("\n");
      const targetLinesLimit = linesPerPageRef.current;
      const charLimit = 4098;

      if (lines.length > targetLinesLimit) {
        const keptLines = lines.slice(0, targetLinesLimit).join("\n");
        const overflowLines = lines.slice(targetLinesLimit).join("\n");

        const overflowHTML = overflowLines
          .split("\n")
          .map((line) => `<p>${line}</p>`)
          .join("");

        const keptHTML = keptLines
          .split("\n")
          .map((line) => `<p>${line}</p>`)
          .join("");

        if (freshSel.chapterId && freshSel.sceneId && freshSel.pageId) {
          handleSplitPage(
            freshSel.chapterId,
            freshSel.sceneId,
            freshSel.pageId,
            keptHTML,
            overflowHTML
          );
        }
      } else if (text.length > charLimit) {
        // Split exactly at 4098 characters to guarantee page capacity bounds
        const keptText = text.substring(0, charLimit);
        const overflowText = text.substring(charLimit);

        const keptHTML = keptText
          .split("\n")
          .map((line) => `<p>${line}</p>`)
          .join("");

        const overflowHTML = overflowText
          .split("\n")
          .map((line) => `<p>${line}</p>`)
          .join("");

        if (freshSel.chapterId && freshSel.sceneId && freshSel.pageId) {
          handleSplitPage(
            freshSel.chapterId,
            freshSel.sceneId,
            freshSel.pageId,
            keptHTML,
            overflowHTML
          );
        }
      }
    },
    editorProps: {
      handleKeyDown(view, event) {
        if (!tamilModeRef.current) return false;
        const char = event.key;
        if (char === " " || char === "Enter" || char === "." || char === "," || char === "?" || char === "!") {
          const { state, dispatch } = view;
          const { selection } = state;
          if (!selection.empty) return false;

          const $from = selection.$from;
          const pos = $from.pos;
          const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, undefined);

          const lastWordMatch = textBefore.match(/([a-zA-Z]+)$/);
          if (lastWordMatch) {
            const englishWord = lastWordMatch[1];
            const wordStartOffset = lastWordMatch.index!;
            const wordStartPos = pos - (textBefore.length - wordStartOffset);

            const tamilWord = transliterateWord(englishWord);

            const tr = state.tr.replaceWith(wordStartPos, pos, state.schema.text(tamilWord));
            dispatch(tr);
            return false;
          }
        }
        return false;
      },
    },
  });

  // Sync editor content with selected page
  useEffect(() => {
    if (editor && activePage) {
      const currentContent = editor.getHTML();
      if (currentContent !== activePage.content && editor.getText() !== activePage.content) {
        editor.commands.setContent(activePage.content || "<p></p>");
      }
    }
  }, [activeSelection.pageId, editor]);

  // Perform full fetch sync from cloud
  const performCloudSyncDownload = async () => {
    if (!syncKey.trim()) {
      setSyncError("Please enter a valid Sync Key first.");
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccessMessage(null);

    try {
      const response = await fetch(getApiUrl(`/api/sync/${encodeURIComponent(syncKey.trim())}`));
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to download synchronized data from cloud.");
      }

      const cloudData = await response.json();
      
      // Merge/replace data
      if (cloudData.books) {
        setTrilogy(cloudData);
        
        // Adjust active selection safely
        const fBook = cloudData.books[0];
        const fChapter = fBook.chapters[0] || null;
        const fScene = fChapter?.scenes[0] || null;
        const fPage = fScene?.pages[0] || null;

        setActiveSelection({
          bookId: "book-1",
          chapterId: fChapter ? fChapter.id : null,
          sceneId: fScene ? fScene.id : null,
          pageId: fPage ? fPage.id : null
        });

        const syncedTime = cloudData.syncedAt || Date.now();
        setLastSynced(syncedTime);
        localStorage.setItem("tamil_trilogy_writer_last_synced", syncedTime.toString());
        setSyncSuccessMessage("Manuscript synced down from cloud successfully!");
        showToast("Synchronized from cloud!", "success");
      } else {
        throw new Error("Invalid manuscript payload received.");
      }
    } catch (e: any) {
      console.error(e);
      setSyncError(e.message || "Cloud connection failure.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Perform upload sync to cloud
  const performCloudSyncUpload = async (showUIMessage: boolean = true) => {
    if (!syncKey.trim()) {
      if (showUIMessage) setSyncError("Please enter a valid Sync Key first.");
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    if (showUIMessage) setSyncSuccessMessage(null);

    try {
      const response = await fetch(getApiUrl(`/api/sync/${encodeURIComponent(syncKey.trim())}`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(trilogy)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to sync manuscript to cloud.");
      }

      const resData = await response.json();
      const syncedTime = resData.syncedAt || Date.now();
      setLastSynced(syncedTime);
      localStorage.setItem("tamil_trilogy_writer_last_synced", syncedTime.toString());
      if (showUIMessage) {
        setSyncSuccessMessage("Manuscript synchronized up to cloud successfully!");
        showToast("Synchronized to cloud!", "success");
      }
    } catch (e: any) {
      console.error(e);
      if (showUIMessage) setSyncError(e.message || "Cloud upload failure.");
    } finally {
      setIsSyncing(false);
    }
  };

  // State modification actions

  // Update trilogy overall details
  const updateTrilogyInfo = (title: string, author: string) => {
    setTrilogy((prev) => ({
      ...prev,
      title,
      author,
      updatedAt: Date.now()
    }));
  };

  // Update active page writing content
  const updatePageContent = (newContent: string) => {
    if (!activeSelection.chapterId || !activeSelection.sceneId || !activeSelection.pageId) return;

    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((book) => {
        if (book.id !== activeSelection.bookId) return book;

        const updatedChapters = book.chapters.map((chapter) => {
          if (chapter.id !== activeSelection.chapterId) return chapter;

          const updatedScenes = chapter.scenes.map((scene) => {
            if (scene.id !== activeSelection.sceneId) return scene;

            const updatedPages = scene.pages.map((page) => {
              if (page.id !== activeSelection.pageId) return page;

              return {
                ...page,
                content: newContent,
                wordCount: getWordCount(newContent),
                updatedAt: Date.now()
              };
            });

            return { ...scene, pages: updatedPages, updatedAt: Date.now() };
          });

          return { ...chapter, scenes: updatedScenes, updatedAt: Date.now() };
        });

        return { ...book, chapters: updatedChapters, updatedAt: Date.now() };
      });

      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });
  };

  // Split page upon A4 overflow (approx 45 lines)
  const handleSplitPage = (chapterId: string, sceneId: string, pageId: string, keepContent: string, overflowContent: string) => {
    const newId = generateId();

    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          const updatedScenes = c.scenes.map((s) => {
            if (s.id !== sceneId) return s;

            // Find current page index
            const pageIndex = s.pages.findIndex((p) => p.id === pageId);
            if (pageIndex === -1) return s;

            // Update current page content
            const currentPage = s.pages[pageIndex];
            const updatedCurrentPage = {
              ...currentPage,
              content: keepContent,
              wordCount: getWordCount(keepContent),
              updatedAt: Date.now()
            };

            // Create next page with overflow
            const nextPageIndex = s.pages.length + 1;
            const newPage: Page = {
              id: newId,
              title: `பக்கம் ${nextPageIndex}: புதிய பக்கம்`,
              content: overflowContent,
              wordCount: getWordCount(overflowContent),
              createdAt: Date.now(),
              updatedAt: Date.now()
            };

            // Insert next page right after current page
            const updatedPages = [...s.pages];
            updatedPages[pageIndex] = updatedCurrentPage;
            updatedPages.splice(pageIndex + 1, 0, newPage);

            // Renumber all subsequent pages sequentially (பக்கம் 1, பக்கம் 2, ...)
            const renumberedPages = updatedPages.map((p, idx) => {
              if (p.title.startsWith("பக்கம் ")) {
                const titleParts = p.title.split(":");
                const suffix = titleParts.slice(1).join(":");
                return {
                  ...p,
                  title: `பக்கம் ${idx + 1}:${suffix || " புதிய பக்கம்"}`
                };
              }
              return p;
            });

            return {
              ...s,
              pages: renumberedPages,
              updatedAt: Date.now()
            };
          });
          return { ...c, scenes: updatedScenes, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Automatically navigate to the newly created overflow page
    setActiveSelection((prev) => ({
      ...prev,
      pageId: newId
    }));

    showToast("Page overflowed! Created next page", "info");
  };

  // Add Chapter to active book
  const handleAddChapter = () => {
    const newId = generateId();
    const count = activeBook.chapters.length + 1;
    const newChapter: Chapter = {
      id: newId,
      title: `அத்தியாயம் ${count}: புதிய அத்தியாயம்`,
      scenes: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        return {
          ...b,
          chapters: [...b.chapters, newChapter],
          updatedAt: Date.now()
        };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Automatically select the newly created chapter
    setActiveSelection((prev) => ({
      ...prev,
      chapterId: newId,
      sceneId: null,
      pageId: null
    }));

    showToast("New chapter created", "info");
  };

  // Rename Chapter
  const handleRenameChapter = (chapterId: string, newTitle: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          return { ...c, title: newTitle, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });
  };

  // Delete Chapter
  const handleDeleteChapter = (chapterId: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        return {
          ...b,
          chapters: b.chapters.filter((c) => c.id !== chapterId),
          updatedAt: Date.now()
        };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Reset selection if active
    if (activeSelection.chapterId === chapterId) {
      setActiveSelection((prev) => ({
        ...prev,
        chapterId: null,
        sceneId: null,
        pageId: null
      }));
    }

    showToast("Chapter deleted", "error");
  };

  // Add Scene to Chapter
  const handleAddScene = (chapterId: string) => {
    const newId = generateId();
    const ch = activeBook.chapters.find((c) => c.id === chapterId)!;
    const count = ch.scenes.length + 1;
    const newScene: Scene = {
      id: newId,
      title: `காட்சி ${count}: புதிய காட்சி`,
      pages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          return {
            ...c,
            scenes: [...c.scenes, newScene],
            updatedAt: Date.now()
          };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Select the new scene
    setActiveSelection((prev) => ({
      ...prev,
      chapterId,
      sceneId: newId,
      pageId: null
    }));

    showToast("New scene created", "info");
  };

  // Rename Scene
  const handleRenameScene = (chapterId: string, sceneId: string, newTitle: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          const updatedScenes = c.scenes.map((s) => {
            if (s.id !== sceneId) return s;
            return { ...s, title: newTitle, updatedAt: Date.now() };
          });
          return { ...c, scenes: updatedScenes, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });
  };

  // Delete Scene
  const handleDeleteScene = (chapterId: string, sceneId: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          return {
            ...c,
            scenes: c.scenes.filter((s) => s.id !== sceneId),
            updatedAt: Date.now()
          };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Reset selection if active
    if (activeSelection.sceneId === sceneId) {
      setActiveSelection((prev) => ({
        ...prev,
        sceneId: null,
        pageId: null
      }));
    }

    showToast("Scene deleted", "error");
  };

  // Add Page to Scene
  const handleAddPage = (chapterId: string, sceneId: string) => {
    const newId = generateId();
    const ch = activeBook.chapters.find((c) => c.id === chapterId)!;
    const sc = ch.scenes.find((s) => s.id === sceneId)!;
    const count = sc.pages.length + 1;

    const newPage: Page = {
      id: newId,
      title: `பக்கம் ${count}: புதிய பக்கம்`,
      content: "",
      wordCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          const updatedScenes = c.scenes.map((s) => {
            if (s.id !== sceneId) return s;
            return {
              ...s,
              pages: [...s.pages, newPage],
              updatedAt: Date.now()
            };
          });
          return { ...c, scenes: updatedScenes, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Select the new page and focus it
    setActiveSelection((prev) => ({
      ...prev,
      chapterId,
      sceneId,
      pageId: newId
    }));

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);

    showToast("New page created", "info");
  };

  // Rename Page
  const handleRenamePage = (chapterId: string, sceneId: string, pageId: string, newTitle: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          const updatedScenes = c.scenes.map((s) => {
            if (s.id !== sceneId) return s;
            const updatedPages = s.pages.map((p) => {
              if (p.id !== pageId) return p;
              return { ...p, title: newTitle, updatedAt: Date.now() };
            });
            return { ...s, pages: updatedPages, updatedAt: Date.now() };
          });
          return { ...c, scenes: updatedScenes, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });
  };

  // Delete Page
  const handleDeletePage = (chapterId: string, sceneId: string, pageId: string) => {
    setTrilogy((prev) => {
      const updatedBooks = prev.books.map((b) => {
        if (b.id !== activeSelection.bookId) return b;
        const updatedChapters = b.chapters.map((c) => {
          if (c.id !== chapterId) return c;
          const updatedScenes = c.scenes.map((s) => {
            if (s.id !== sceneId) return s;
            return {
              ...s,
              pages: s.pages.filter((p) => p.id !== pageId),
              updatedAt: Date.now()
            };
          });
          return { ...c, scenes: updatedScenes, updatedAt: Date.now() };
        });
        return { ...b, chapters: updatedChapters, updatedAt: Date.now() };
      });
      return { ...prev, books: updatedBooks, updatedAt: Date.now() };
    });

    // Reset selection if active
    if (activeSelection.pageId === pageId) {
      setActiveSelection((prev) => ({
        ...prev,
        pageId: null
      }));
    }

    showToast("Page deleted", "error");
  };

  // Typing event captures for live Tamil Phonetic Transliteration
  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!tamilMode) return;

    const char = e.key;

    // Trigger conversion on word breaks: Space, Enter, or common punctuation
    if (char === " " || char === "Enter" || char === "." || char === "," || char === "?" || char === "!") {
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const val = textarea.value;

      // Find the start of the word preceding the cursor position
      let wordStart = start - 1;
      while (wordStart >= 0 && /^[a-zA-Z]+$/.test(val.charAt(wordStart))) {
        wordStart--;
      }
      wordStart++; // Re-align to actual first character of the word

      const englishWord = val.slice(wordStart, start);

      if (englishWord && /^[a-zA-Z]+$/.test(englishWord)) {
        e.preventDefault(); // Intercept default key insertion

        const tamilWord = transliterateWord(englishWord);
        const appendix = char;

        const newValue = val.slice(0, wordStart) + tamilWord + appendix + val.slice(start);
        updatePageContent(newValue);

        // Reposition caret right after the appended characters
        const newCaretPos = wordStart + tamilWord.length + appendix.length;
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(newCaretPos, newCaretPos);
        }, 0);
      }
    }
  };

  // Convert entire page/selection to Tamil if they wish
  const convertEntirePageToTamil = () => {
    if (!activePage) return;
    if (confirm("This will convert all English/Latin syllables in this page to Tamil phonetically. Continue?")) {
      const converted = transliterateText(activePage.content);
      updatePageContent(converted);
      if (editor) {
        editor.commands.setContent(converted);
      }
      showToast("Converted whole page!", "success");
    }
  };

  // Word counting summaries across the hierarchy
  const getSceneWordCount = (scene: Scene): number => {
    return scene.pages.reduce((acc, p) => acc + p.wordCount, 0);
  };

  const getChapterWordCount = (chapter: Chapter): number => {
    return chapter.scenes.reduce((acc, s) => acc + getSceneWordCount(s), 0);
  };

  const getBookWordCount = (book: Book): number => {
    return book.chapters.reduce((acc, c) => acc + getChapterWordCount(c), 0);
  };

  const getTrilogyWordCount = (): number => {
    return trilogy.books.reduce((acc, b) => acc + getBookWordCount(b), 0);
  };

  // Export functions
  const downloadPageAsText = () => {
    if (!activePage) return;
    // Strip HTML for plain text export
    const plainText = activePage.content.replace(/<[^>]*>/g, "\n").replace(/\n+/g, "\n").trim();
    const element = document.createElement("a");
    const file = new Blob([plainText], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${activePage.title.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showToast("Downloaded text file", "success");
  };

  const downloadPageAsWord = async () => {
    if (!activePage) return;
    try {
      const plainText = editor ? editor.getText() : activePage.content.replace(/<[^>]*>/g, "\n");
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: activePage.title,
                  bold: true,
                  size: 28, // 14pt
                  font: "Georgia",
                })
              ],
              spacing: { after: 200 },
              alignment: AlignmentType.CENTER,
            }),
            ...plainText.split("\n").map((line) => {
              return new Paragraph({
                children: [
                  new TextRun({
                    text: line,
                    size: 24, // 12pt
                    font: "Georgia",
                  })
                ],
                spacing: { after: 120 },
              });
            }),
          ],
        }],
      });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${activePage.title.replace(/\s+/g, "_")}.docx`);
      showToast("Page saved as Word document!", "success");
    } catch (e) {
      console.error(e);
      showToast("Failed to save Word document", "error");
    }
  };

  const downloadPageAsPDF = async () => {
    if (!activePage) return;
    try {
      const element = document.querySelector(".tiptap-page") as HTMLElement;
      if (!element) {
        showToast("Paper element not found", "error");
        return;
      }
      
      const canvas = await html2canvas(element, {
        scale: 2, // Sharp high-DPI quality
        useCORS: true,
        backgroundColor: theme === "dark" ? "#2D2926" : "#ffffff",
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      
      // A4 dimensions: 210mm x 297mm
      pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
      pdf.save(`${activePage.title.replace(/\s+/g, "_")}.pdf`);
      showToast("Page saved as PDF!", "success");
    } catch (e) {
      console.error(e);
      showToast("Failed to save PDF", "error");
    }
  };

  const downloadFullTrilogyCompiled = () => {
    let output = `# ${trilogy.title}\nBy ${trilogy.author}\n\n`;
    trilogy.books.forEach((book, bIdx) => {
      output += `## ${book.title}\n\n`;
      if (book.chapters.length === 0) {
        output += `*No chapters in this book.*\n\n`;
      }
      book.chapters.forEach((chapter) => {
        output += `### ${chapter.title}\n\n`;
        chapter.scenes.forEach((scene) => {
          output += `#### ${scene.title}\n\n`;
          scene.pages.forEach((page) => {
            // Strip HTML tags for clean markdown compiling
            const cleanContent = page.content.replace(/<[^>]*>/g, "\n").replace(/\n+/g, "\n").trim();
            output += `${cleanContent}\n\n---\n\n`;
          });
        });
      });
    });

    const element = document.createElement("a");
    const file = new Blob([output], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${trilogy.title.replace(/\s+/g, "_")}_Full_Trilogy.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showToast("Compiled Trilogy downloaded!", "success");
  };

  // Switch Active Book
  const handleBookChange = (bookId: string) => {
    const nextBook = trilogy.books.find((b) => b.id === bookId)!;
    const firstChapter = nextBook.chapters[0] || null;
    const firstScene = firstChapter?.scenes[0] || null;
    const firstPage = firstScene?.pages[0] || null;

    setActiveSelection({
      bookId,
      chapterId: firstChapter ? firstChapter.id : null,
      sceneId: firstScene ? firstScene.id : null,
      pageId: firstPage ? firstPage.id : null
    });
  };

  // Determine Editor background styling
  const getThemeClass = () => {
    switch (theme) {
      case "midnight": // Editorial Paper
        return "bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA]";
      case "ivory": // Booklet Cream
        return "bg-[#F3EFE3] text-[#2D2926] border-[#E5E2DA]";
      case "dark": // Charcoal Night
        return "bg-[#1C1A17] text-[#FAF9F6] border-[#3D3A37]";
      case "slate": // Minimal White
        return "bg-[#F9F9F9] text-[#111111] border-[#E5E5E5]";
    }
  };

  const getCanvasBgClass = () => {
    switch (theme) {
      case "midnight":
        return "bg-white text-[#2D2926] border-[#E5E2DA] shadow-sm";
      case "ivory":
        return "bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA] shadow-sm";
      case "dark":
        return "bg-[#2D2926] text-[#FAF9F6] border-[#3D3A37] shadow-lg";
      case "slate":
        return "bg-white text-[#111111] border-[#E5E5E5] shadow-sm";
    }
  };

  const getTextAreaFontClass = () => {
    let font = fontStyle === "serif" ? "font-tamil-serif leading-relaxed" : "font-tamil-sans leading-relaxed";
    return `${font}`;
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

  return (
    <div className={`flex flex-col h-screen overflow-hidden font-sans transition-colors duration-200 theme-${theme} ${getOuterThemeClass()}`}>
      
      {/* Dynamic Toast Notifications */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded shadow-lg text-xs font-semibold animate-fade-in border transition-all ${
          theme === "dark" 
            ? "bg-[#2D2926] border-[#3D3A37] text-[#FAF9F6]" 
            : "bg-white border-[#E5E2DA] text-[#2D2926]"
        }`}>
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Header & Settings Ribbons (Collapsible on Mobile) */}
      <div className="flex flex-col shrink-0">
        {/* Minimal Mobile Header (shown only when collapsed on mobile) */}
        {isHeaderCollapsed && (
          <div className={`md:hidden flex items-center justify-between px-4 py-2 border-b transition-all ${
            theme === "dark" ? "bg-[#1C1A17] border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
          }`}>
            <div className="flex items-center gap-2 overflow-hidden">
              <BookIcon className={`w-3.5 h-3.5 shrink-0 ${theme === "dark" ? "text-slate-400" : "text-[#8C857B]"}`} />
              <span className={`font-serif font-bold text-xs truncate ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>
                {trilogy.title || "Untitled Trilogy"}
              </span>
              <span className="text-[10px] text-gray-400 font-mono shrink-0">/</span>
              <span className={`font-tamil-sans font-medium text-xs truncate text-[#8C857B]`}>
                {activeBook.title}
              </span>
            </div>
            <button
              onClick={() => setIsHeaderCollapsed(false)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all border ${
                theme === "dark" 
                  ? "bg-[#2D2926] border-[#3D3A37] text-white hover:bg-[#3D3A37]" 
                  : "bg-white border-[#E5E2DA] text-[#2D2926] hover:bg-gray-50 shadow-sm"
              }`}
            >
              <span>Menu</span>
              <ChevronDown className="w-3 h-3 text-[#8C857B] animate-bounce" />
            </button>
          </div>
        )}

        {/* Full Header Panel */}
        <div className={isHeaderCollapsed ? "hidden md:block" : "block"}>
          {/* Top Header Bar */}
          <header className={`flex flex-col md:flex-row md:items-center justify-between px-8 py-4 border-b shrink-0 gap-4 transition-colors ${
            theme === "dark" ? "bg-[#1C1A17] border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded text-white shadow-sm transition-colors ${
                theme === "dark" ? "bg-[#3D3A37]" : "bg-[#2D2926]"
              }`}>
                <BookIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={trilogy.title}
                    onChange={(e) => updateTrilogyInfo(e.target.value, trilogy.author)}
                    className={`font-serif font-black tracking-tight text-lg md:text-xl bg-transparent focus:outline-none border-b border-transparent focus:border-[#8C857B] px-1 py-0.5 transition-all font-tamil-serif w-64 md:w-80 ${
                      theme === "dark" ? "text-white" : "text-[#2D2926]"
                    }`}
                    placeholder="Trilogy Title"
                  />
                </div>
                <div className="flex items-center gap-1 text-[11px] pl-1.5">
                  <span className={theme === "dark" ? "text-[#A69F94]" : "text-[#8C857B]"}>By</span>
                  <input
                    type="text"
                    value={trilogy.author}
                    onChange={(e) => updateTrilogyInfo(trilogy.title, e.target.value)}
                    className={`bg-transparent focus:outline-none border-b border-transparent focus:border-[#8C857B] px-1 py-0.5 font-tamil-serif font-medium w-40 text-xs italic ${
                      theme === "dark" ? "text-[#FAF9F6]/80" : "text-[#2D2926]/80"
                    }`}
                    placeholder="Author Name"
                  />
                </div>
              </div>
            </div>

            {/* Cloud Sync & Workspace Controllers */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Cloud Sync Section */}
              <div className={`flex flex-wrap items-center gap-2 p-1 rounded text-xs border ${
                theme === "dark" ? "bg-[#2D2926] border-[#3D3A37]" : "bg-[#F5F2EB] border-[#E5E2DA]"
              }`}>
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-mono ${
                    theme === "dark" ? "bg-[#1C1A17] text-[#FAF9F6]" : "bg-white text-[#2D2926]"
                  }`}>
                    <Cloud className="w-3.5 h-3.5 text-[#8C857B]" />
                    <input
                      type="text"
                      value={syncKey}
                      onChange={(e) => setSyncKey(e.target.value.toUpperCase())}
                      placeholder="SYNC KEY"
                      className="bg-transparent border-none outline-none w-24 text-center text-[10px] tracking-wider placeholder-slate-400 font-bold"
                    />
                  </div>

                  <button
                    onClick={() => setShowServerInput(!showServerInput)}
                    className={`p-1.5 rounded transition-all cursor-pointer ${
                      customApiUrl.trim()
                        ? "text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20"
                        : theme === "dark" ? "text-[#A69F94] hover:bg-white/5" : "text-[#8C857B] hover:bg-black/5"
                    }`}
                    title="Configure Sync Server URL (Useful for GitHub Pages)"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                </div>

                {showServerInput && (
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-mono ${
                    theme === "dark" ? "bg-[#1C1A17] text-[#FAF9F6] border border-[#3D3A37]" : "bg-white text-[#2D2926] border border-[#E5E2DA]"
                  }`}>
                    <span className="text-[9px] uppercase font-bold text-[#8C857B]">Server:</span>
                    <input
                      type="text"
                      value={customApiUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomApiUrl(val);
                        localStorage.setItem("tamil_trilogy_writer_api_url", val);
                      }}
                      placeholder="Default (Auto-Detect)"
                      className="bg-transparent border-none outline-none text-[10px] w-44 placeholder-slate-400 font-mono"
                    />
                  </div>
                )}

                <button
                  onClick={() => performCloudSyncUpload(true)}
                  disabled={isSyncing || !syncKey.trim()}
                  className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1 ${
                    theme === "dark" ? "bg-[#3D3A37] text-white hover:bg-[#55504B]" : "bg-white text-[#2D2926] hover:bg-[#FAF9F6] shadow-sm"
                  }`}
                  title="Save Manuscript to Cloud"
                >
                  <Save className="w-3 h-3" />
                  <span>Upload</span>
                </button>

                <button
                  onClick={performCloudSyncDownload}
                  disabled={isSyncing || !syncKey.trim()}
                  className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1 ${
                    theme === "dark" ? "bg-[#3D3A37] text-white hover:bg-[#55504B]" : "bg-white text-[#2D2926] hover:bg-[#FAF9F6] shadow-sm"
                  }`}
                  title="Download Manuscript from Cloud"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
                  <span>Download</span>
                </button>

                {/* Sync Status Badge */}
                <div className={`hidden md:flex items-center px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider gap-1.5 ${
                  theme === "dark" ? "bg-[#1C1A17] text-[#A69F94]" : "bg-white text-[#8C857B] shadow-sm"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${syncKey.trim() ? "bg-emerald-500" : "bg-amber-500"}`} />
                  <span>{syncKey.trim() ? "Cloud Enabled" : "Offline"}</span>
                </div>
              </div>

              {/* Compile Compilation Export */}
              <button
                onClick={downloadFullTrilogyCompiled}
                className={`px-3 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer shadow-sm border ${
                  theme === "dark" ? "bg-[#2D2926] border-[#3D3A37] text-white hover:bg-[#3D3A37]" : "bg-white border-[#E5E2DA] text-[#2D2926] hover:bg-[#FAF9F6]"
                }`}
                title="Download Compiled Novel Trilogy as Markdown (.md)"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden md:inline">Compile Trilogy</span>
              </button>
            </div>
          </header>

          {/* Trilogy Book Selector Toolbar */}
          <div className={`px-8 py-3 border-b flex flex-col md:flex-row md:items-center justify-between shrink-0 gap-3 transition-colors ${
            theme === "dark" ? "bg-[#1A1816]/75 border-[#3D3A37]" : "bg-[#FAF9F6]/80 border-[#E5E2DA]"
          }`}>
            <div className="flex items-center gap-1 overflow-x-auto">
              {trilogy.books.map((book) => {
                const isActive = activeSelection.bookId === book.id;
                const wCount = getBookWordCount(book);
                return (
                  <button
                    key={book.id}
                    onClick={() => handleBookChange(book.id)}
                    className={`px-4 py-2 rounded text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 border ${
                      isActive
                        ? theme === "dark"
                          ? "bg-white text-[#2D2926] border-white shadow-sm"
                          : "bg-[#2D2926] text-white border-[#2D2926] shadow-sm"
                        : theme === "dark"
                          ? "text-[#A69F94] border-transparent hover:text-white"
                          : "text-[#8C857B] border-transparent hover:text-[#2D2926]"
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    <span className="font-tamil-sans">{book.title}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                      isActive
                        ? theme === "dark" ? "bg-black/10 text-[#2D2926]" : "bg-white/20 text-white"
                        : theme === "dark" ? "bg-white/5 text-[#A69F94]" : "bg-[#F5F2EB] text-[#8C857B]"
                    }`}>
                      {wCount} words
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Global Statistics */}
            <div className="flex flex-wrap items-center gap-3">
              <div className={`flex items-center gap-3 text-[11px] font-medium px-3 py-1.5 rounded select-none ${
                theme === "dark" ? "bg-white/5 text-[#FAF9F6]/80" : "bg-white text-[#8C857B]"
              }`}>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#8C857B]">Trilogy Total:</span>
                  <span className={`font-mono font-bold text-xs ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>{getTrilogyWordCount()} words</span>
                </div>
                {lastSynced && (
                  <div className="hidden lg:flex items-center gap-1 opacity-60">
                    <span>Sync:</span>
                    <span className="font-mono">{new Date(lastSynced).toLocaleTimeString()}</span>
                  </div>
                )}
              </div>

              {/* Mobile collapse arrow button */}
              <button
                onClick={() => setIsHeaderCollapsed(true)}
                className={`md:hidden px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all border w-full sm:w-auto justify-center ${
                  theme === "dark"
                    ? "bg-[#2D2926] border-[#3D3A37] text-[#A69F94] hover:text-white"
                    : "bg-white border-[#E5E2DA] text-[#8C857B] hover:text-[#2D2926] shadow-sm"
                }`}
                title="Collapse Header Settings"
              >
                <span>Collapse Ribbon</span>
                <ChevronUp className="w-3.5 h-3.5 animate-pulse" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Outliner Sidebar (Trilogy Manuscript Tree) */}
        {showTreeSidebar && !isFocusMode && (
          <aside className={`w-72 shrink-0 h-full flex flex-col z-10 transition-colors border-r ${
            theme === "dark" ? "border-[#3D3A37]" : "border-[#E5E2DA]"
          }`}>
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
          </aside>
        )}

        {/* Editor Central Canvas */}
        <section className={`flex-1 flex flex-col h-full overflow-hidden ${getThemeClass()} transition-all duration-200`}>
          
          {/* Active Breadcrumb / Status Row */}
          <div className="px-4 py-2.5 border-b flex items-center justify-between text-xs shrink-0 bg-black/10">
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-slate-800/40 text-indigo-300 rounded border border-slate-800">
                Active Node
              </span>
              <div className="flex items-center gap-1 text-slate-400 text-[11px] truncate">
                <span className="font-tamil-sans font-medium text-slate-300">{activeBook.title.split(":")[0]}</span>
                {activeChapter && (
                  <>
                    <span>/</span>
                    <span className="font-tamil-sans truncate text-slate-300">{activeChapter.title.split(":")[0]}</span>
                  </>
                )}
                {activeScene && (
                  <>
                    <span>/</span>
                    <span className="font-tamil-sans truncate text-slate-300">{activeScene.title.split(":")[0]}</span>
                  </>
                )}
                {activePage && (
                  <>
                    <span>/</span>
                    <span className="font-tamil-sans font-bold text-indigo-400 truncate">{activePage.title}</span>
                  </>
                )}
              </div>
            </div>

            {/* Sidebar toggle and focus triggers */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setShowTreeSidebar(!showTreeSidebar)}
                disabled={isFocusMode}
                className="p-1.5 hover:bg-black/20 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-[11px] font-medium flex items-center gap-1 disabled:opacity-40"
                title="Toggle Left Outliner Sidebar"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{showTreeSidebar ? "Hide Outliner" : "Show Outliner"}</span>
              </button>

              <button
                onClick={() => setIsFocusMode(!isFocusMode)}
                className="p-1.5 hover:bg-black/20 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-[11px] font-medium flex items-center gap-1"
                title="Toggle Focus Writing Mode (Distraction-Free)"
              >
                {isFocusMode ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Exit Focus</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Focus Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sync status alert / diagnostics box */}
          {(syncError || syncSuccessMessage) && (
            <div className={`mx-6 mt-4 p-3 rounded-lg text-xs flex justify-between items-center shrink-0 border ${
              syncError 
                ? "bg-rose-950/20 text-rose-300 border-rose-900/60" 
                : "bg-emerald-950/20 text-emerald-300 border-emerald-900/60"
            }`}>
              <div className="flex items-center gap-2">
                <CloudLightning className="w-4 h-4" />
                <span>{syncError || syncSuccessMessage}</span>
              </div>
              <button 
                onClick={() => { setSyncError(null); setSyncSuccessMessage(null); }}
                className="font-bold underline hover:no-underline ml-4 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Main Writing Canvas Workspace */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-12 flex justify-center">
            {activePage ? (
              <div className="w-full max-w-3xl flex flex-col h-full space-y-5">
                
                {/* Editing Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-dashed border-[#8C857B]/30 gap-4 shrink-0">
                  <div className="flex flex-col flex-1 min-w-0">
                    {activeScene && (
                      <span className="font-serif italic text-xs text-[#8C857B] mb-1.5 block tracking-wide">
                        {activeChapter?.title.split(":")[0]} &mdash; {activeScene?.title.split(":")[0]}
                      </span>
                    )}
                    <div className="flex items-center gap-2 w-full">
                      <FileText className={`w-4 h-4 shrink-0 ${theme === "dark" ? "text-slate-500" : "text-[#8C857B]"}`} />
                      <input
                        type="text"
                        value={activePage.title}
                        onChange={(e) => {
                          if (activeSelection.chapterId && activeSelection.sceneId) {
                            handleRenamePage(activeSelection.chapterId, activeSelection.sceneId, activePage.id, e.target.value);
                          }
                        }}
                        className={`font-serif font-light text-xl md:text-2xl bg-transparent focus:outline-none border-b border-transparent focus:border-[#8C857B]/50 py-0.5 transition-all font-tamil-serif w-full ${
                          theme === "dark" ? "text-white" : "text-[#2D2926]"
                        }`}
                        placeholder="Page Title"
                      />
                    </div>
                  </div>

                  {/* Transliteration state display and full page convert trigger */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Tamil Transliteration toggle pill */}
                    <button
                      onClick={() => setTamilMode(!tamilMode)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm cursor-pointer border ${
                        tamilMode
                          ? "bg-emerald-600/10 text-emerald-600 border-emerald-600/30"
                          : theme === "dark"
                            ? "bg-white/5 text-[#A69F94] border-[#3D3A37]"
                            : "bg-[#F5F2EB] text-[#8C857B] border-[#E5E2DA]"
                      }`}
                      title="Shortcut: Space convert enabled"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${tamilMode ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                      <span>{tamilMode ? "Tamil Translit: ON" : "English Mode"}</span>
                    </button>

                    <button
                      onClick={convertEntirePageToTamil}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                        theme === "dark"
                          ? "bg-[#2D2926] hover:bg-[#3D3A37] text-white border-[#3D3A37]"
                          : "bg-white hover:bg-[#FAF9F6] text-[#2D2926] border-[#E5E2DA]"
                      }`}
                      title="Convert pasted English text to Tamil phonetically"
                    >
                      Transliterate Page
                    </button>
                  </div>
                </div>

                {/* Tiptap Rich Text Toolbar (Collapsible on Mobile) */}
                {editor && (
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {/* Collapsed Compact State on Mobile */}
                    {isToolbarCollapsed && (
                      <div className={`md:hidden p-2 rounded border flex items-center justify-between transition-colors shadow-sm ${
                        theme === "dark" ? "bg-[#2D2926]/90 border-[#3D3A37]" : "bg-[#FDFDFD] border-[#E5E2DA]"
                      }`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C857B]">Tamil:</span>
                          <span className={`text-[10px] font-bold ${tamilMode ? "text-emerald-500" : "text-gray-400"}`}>
                            {tamilMode ? "ON" : "OFF"}
                          </span>
                          <span className="text-[10px] text-gray-300">|</span>
                          <span className="text-[10px] font-bold text-[#8C857B]">Size:</span>
                          <span className="text-xs font-mono font-bold">{fontSize}px</span>
                        </div>
                        <button
                          onClick={() => setIsToolbarCollapsed(false)}
                          className={`px-2.5 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer border flex items-center gap-1.5 ${
                            theme === "dark" 
                              ? "bg-[#1C1A17] border-[#3D3A37] text-white hover:bg-white/5" 
                              : "bg-white border-[#E5E2DA] text-[#2D2926] hover:bg-black/5"
                          }`}
                        >
                          <span>Format Tools</span>
                          <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
                        </button>
                      </div>
                    )}

                    {/* Full Toolbar (hidden on mobile if collapsed) */}
                    <div className={isToolbarCollapsed ? "hidden md:block" : "block"}>
                      <div className={`p-2 rounded border flex flex-wrap gap-2 items-center justify-between transition-colors shadow-sm ${
                        theme === "dark" ? "bg-[#2D2926]/90 border-[#3D3A37]" : "bg-[#FDFDFD] border-[#E5E2DA]"
                      }`}>
                        <div className="flex flex-wrap items-center gap-1">
                          {/* Bold button */}
                          <button
                            onClick={() => editor.chain().focus().toggleBold().run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive("bold")
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Bold (Ctrl+B)"
                          >
                            <Bold className="w-4 h-4" />
                          </button>
                          
                          {/* Italic button */}
                          <button
                            onClick={() => editor.chain().focus().toggleItalic().run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive("italic")
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Italic (Ctrl+I)"
                          >
                            <Italic className="w-4 h-4" />
                          </button>

                          {/* Underline button */}
                          <button
                            onClick={() => editor.chain().focus().toggleUnderline().run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive("underline")
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Underline (Ctrl+U)"
                          >
                            <Underline className="w-4 h-4" />
                          </button>

                          <div className={`w-px h-5 mx-1 ${theme === "dark" ? "bg-[#3D3A37]" : "bg-gray-200"}`} />

                          {/* Align Left */}
                          <button
                            onClick={() => editor.chain().focus().setTextAlign("left").run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive({ textAlign: "left" })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Align Left"
                          >
                            <AlignLeft className="w-4 h-4" />
                          </button>

                          {/* Align Center */}
                          <button
                            onClick={() => editor.chain().focus().setTextAlign("center").run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive({ textAlign: "center" })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Align Center"
                          >
                            <AlignCenter className="w-4 h-4" />
                          </button>

                          {/* Align Right */}
                          <button
                            onClick={() => editor.chain().focus().setTextAlign("right").run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive({ textAlign: "right" })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Align Right"
                          >
                            <AlignRight className="w-4 h-4" />
                          </button>

                          {/* Align Justify */}
                          <button
                            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
                            className={`p-1.5 rounded transition-all cursor-pointer ${
                              editor.isActive({ textAlign: "justify" })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Align Justify"
                          >
                            <AlignJustify className="w-4 h-4" />
                          </button>

                          <div className={`w-px h-5 mx-1 ${theme === "dark" ? "bg-[#3D3A37]" : "bg-gray-200"}`} />

                          {/* Heading 1 */}
                          <button
                            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                            className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                              editor.isActive("heading", { level: 1 })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Heading 1"
                          >
                            H1
                          </button>

                          {/* Heading 2 */}
                          <button
                            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                            className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                              editor.isActive("heading", { level: 2 })
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Heading 2"
                          >
                            H2
                          </button>

                          {/* Paragraph */}
                          <button
                            onClick={() => editor.chain().focus().setParagraph().run()}
                            className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                              editor.isActive("paragraph")
                                ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                                : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                            }`}
                            title="Paragraph Text"
                          >
                            P
                          </button>

                          <div className={`w-px h-5 mx-1 ${theme === "dark" ? "bg-[#3D3A37]" : "bg-gray-200"}`} />

                          {/* Font Size Select */}
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] uppercase tracking-wider text-[#8C857B] font-bold">Font:</span>
                            <select
                              value={fontSize}
                              onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                              className={`text-xs rounded border px-1.5 py-0.5 focus:outline-none cursor-pointer ${
                                theme === "dark"
                                  ? "bg-[#1C1A17] border-[#3D3A37] text-white"
                                  : "bg-white border-[#E5E2DA] text-[#2D2926]"
                              }`}
                            >
                              <option value="14">14px</option>
                              <option value="16">16px</option>
                              <option value="18">18px</option>
                              <option value="20">20px</option>
                              <option value="22">22px</option>
                              <option value="24">24px</option>
                              <option value="26">26px</option>
                              <option value="28">28px</option>
                            </select>
                          </div>

                          {/* Line Spacing Select */}
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] uppercase tracking-wider text-[#8C857B] font-bold">Spacing:</span>
                            <select
                              value={lineSpacing}
                              onChange={(e) => setLineSpacing(e.target.value)}
                              className={`text-xs rounded border px-1.5 py-0.5 focus:outline-none cursor-pointer ${
                                theme === "dark"
                                  ? "bg-[#1C1A17] border-[#3D3A37] text-white"
                                  : "bg-white border-[#E5E2DA] text-[#2D2926]"
                              }`}
                            >
                              <option value="1.0">Single (1.0)</option>
                              <option value="1.15">1.15</option>
                              <option value="1.3">1.3</option>
                              <option value="1.5">1.5</option>
                              <option value="1.65">1.65</option>
                              <option value="1.8">1.8 (Novel)</option>
                              <option value="2.0">Double (2.0)</option>
                            </select>
                          </div>

                          {/* Lines/Page Select */}
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] uppercase tracking-wider text-[#8C857B] font-bold">Lines/Pg:</span>
                            <select
                              value={linesPerPage}
                              onChange={(e) => {
                                setLinesPerPage(parseInt(e.target.value, 10));
                                setAutoAdjustLines(false);
                              }}
                              className={`text-xs rounded border px-1.5 py-0.5 focus:outline-none cursor-pointer ${
                                theme === "dark"
                                  ? "bg-[#1C1A17] border-[#3D3A37] text-white"
                                  : "bg-white border-[#E5E2DA] text-[#2D2926]"
                              }`}
                            >
                              <option value="30">30 lines</option>
                              <option value="32">32 lines</option>
                              <option value="35">35 lines</option>
                              <option value="38">38 lines</option>
                              <option value="40">40 lines</option>
                            </select>
                            <button
                              onClick={() => setAutoAdjustLines(!autoAdjustLines)}
                              className={`px-1 py-0.5 rounded text-[8px] font-bold uppercase transition-all cursor-pointer ${
                                autoAdjustLines
                                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                  : "bg-slate-500/10 text-slate-500 border border-slate-500/20"
                              }`}
                              title="Auto-adjust lines limit on font size or spacing changes"
                            >
                              {autoAdjustLines ? "Auto" : "Manual"}
                            </button>
                          </div>
                        </div>

                        {/* Single-Page Page level export functions */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={downloadPageAsWord}
                            className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
                              theme === "dark" 
                                ? "bg-sky-950/40 text-sky-300 border border-sky-900/40 hover:bg-sky-900/40" 
                                : "bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100"
                            }`}
                            title="Save active A4 page as MS Word Document (.docx)"
                          >
                            <span>Word</span>
                          </button>

                          <button
                            onClick={downloadPageAsPDF}
                            className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
                              theme === "dark" 
                                ? "bg-rose-950/40 text-rose-300 border border-rose-900/40 hover:bg-rose-900/40" 
                                : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                            }`}
                            title="Save active A4 page as PDF (.pdf)"
                          >
                            <span>PDF</span>
                          </button>

                          <button
                            onClick={downloadPageAsText}
                            className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
                              theme === "dark" 
                                ? "bg-slate-800 text-slate-300 hover:bg-slate-700" 
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                            title="Save active A4 page as plain text (.txt)"
                          >
                            <span>Text</span>
                          </button>

                          {/* Mobile collapse arrow button */}
                          {!isToolbarCollapsed && (
                            <button
                              onClick={() => setIsToolbarCollapsed(true)}
                              className={`md:hidden px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors border ${
                                theme === "dark" 
                                  ? "bg-slate-800 text-slate-300 border-[#3D3A37] hover:bg-slate-700" 
                                  : "bg-slate-100 text-slate-700 border-[#E5E2DA] hover:bg-slate-200"
                              }`}
                              title="Collapse Toolbar"
                            >
                              <span>Collapse</span>
                              <ChevronUp className="w-3.5 h-3.5 animate-pulse" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* A4 Paper Canvas */}
                <div className="overflow-x-auto w-full flex justify-center py-2">
                  <div 
                    className={`tiptap-page relative flex flex-col transition-all duration-200 ${getTextAreaFontClass()}`}
                    style={{ lineHeight: lineSpacing }}
                    data-page-number={activeBook.chapters
                      .find((c) => c.id === activeSelection.chapterId)
                      ?.scenes.find((s) => s.id === activeSelection.sceneId)
                      ?.pages.findIndex((p) => p.id === activePage.id)! + 1 || 1
                    }
                  >
                    <EditorContent 
                      editor={editor} 
                      className={`flex-1 w-full outline-none focus:outline-none writing-canvas ${
                        theme === "dark" ? "text-[#FAF9F6]" : "text-[#2D2926]"
                      }`}
                      style={{ fontSize: `${fontSize}px` }}
                    />
                  </div>
                </div>

                {/* Floating Action / Metadata stats bar */}
                <div className={`mt-2 pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 select-none ${
                  theme === "dark" ? "border-[#3D3A37] text-[#A69F94]" : "border-[#E5E2DA] text-[#8C857B]"
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/5 ${
                      theme === "dark" ? "bg-white/5 text-white" : "bg-[#FAF9F6] text-[#2D2926]"
                    }`}>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#8C857B]">Page Words:</span>
                      <span className="font-mono font-bold text-sm">{activePage.wordCount}</span>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/5 ${
                      theme === "dark" ? "bg-white/5 text-white" : "bg-[#FAF9F6] text-[#2D2926]"
                    }`}>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#8C857B]">Page Chars:</span>
                      <span className="font-mono font-bold text-sm">{(activePage.content || "").replace(/<[^>]*>/g, "").length}/4098</span>
                    </div>
                    {activeScene && (
                      <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider">Scene:</span>
                        <span className={`font-mono text-xs ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>{getSceneWordCount(activeScene)}</span>
                      </div>
                    )}
                    {activeChapter && (
                      <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider">Chapter:</span>
                        <span className={`font-mono text-xs ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>{getChapterWordCount(activeChapter)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-mono text-[10px] tracking-tight px-2 py-1 rounded ${
                      theme === "dark" ? "bg-white/5" : "bg-[#FAF9F6]"
                    }`}>
                      Est. Reading: {Math.max(1, Math.ceil(activePage.wordCount / 200))} min
                    </span>
                  </div>
                </div>

              </div>
            ) : (
              <div className={`flex flex-col items-center justify-center py-24 px-6 text-center max-w-md w-full h-full my-auto ${
                theme === "dark" ? "text-[#FAF9F6]/60" : "text-[#8C857B]"
              }`}>
                <FileText className={`w-12 h-12 mb-4 stroke-[1.5] ${theme === "dark" ? "text-[#3D3A37]" : "text-[#E5E2DA]"}`} />
                <h3 className={`font-serif italic font-semibold text-xl mb-2 ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>No active page selected</h3>
                <p className={`text-xs mb-8 leading-relaxed ${theme === "dark" ? "text-[#A69F94]" : "text-[#8C857B]"}`}>
                  Select an existing page from the Manuscript on the left, or create a new chapter to begin drafting.
                </p>
                {activeBook.chapters.length > 0 ? (
                  <div className="space-y-3 w-full">
                    <p className="text-[10px] font-bold uppercase tracking-widest">Add scenes/pages to write:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {activeBook.chapters.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => {
                            handleAddScene(ch.id);
                          }}
                          className={`px-3 py-1.5 border border-dashed rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            theme === "dark"
                              ? "border-[#FAF9F6]/20 hover:bg-[#FAF9F6]/5 text-[#FAF9F6]"
                              : "border-[#8C857B] hover:bg-[#FAF9F6] text-[#2D2926]"
                          }`}
                        >
                          + Scene in {ch.title.split(":")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleAddChapter}
                    className="px-6 py-2.5 bg-[#2D2926] hover:bg-[#3D3A37] text-white text-xs font-bold uppercase tracking-widest shadow transition-all cursor-pointer"
                  >
                    Create Chapter 1
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Editorial Footer / Toolbar (Collapsible on Mobile) */}
          <div className="flex flex-col shrink-0">
            {/* Collapsed Compact State on Mobile */}
            {isFooterCollapsed && (
              <div className={`md:hidden border-t flex items-center justify-between px-4 py-2 text-xs transition-colors select-none ${
                theme === "dark" ? "bg-[#2D2926] text-[#A69F94] border-[#3D3A37]" : "bg-[#F5F2EB] text-[#2D2926] border-[#E5E2DA]"
              }`}>
                <div className="flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 opacity-60" />
                  <span className="font-bold uppercase tracking-widest text-[9px] text-[#8C857B]">Style:</span>
                  <span className={`text-[10px] font-bold uppercase ${theme === "dark" ? "text-white" : "text-[#2D2926]"}`}>
                    {theme} &middot; {fontStyle} &middot; {fontSize}px
                  </span>
                </div>
                <button
                  onClick={() => setIsFooterCollapsed(false)}
                  className={`px-2.5 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer border flex items-center gap-1 bg-white hover:bg-gray-50 text-[#2D2926] shadow-sm ${
                    theme === "dark" ? "bg-[#1C1A17] border-[#3D3A37] text-white hover:bg-white/5" : ""
                  }`}
                >
                  <span>Footer Controls</span>
                  <ChevronUp className="w-3 h-3 text-[#8C857B] animate-bounce" />
                </button>
              </div>
            )}

            {/* Full Footer */}
            <div className={isFooterCollapsed ? "hidden md:block" : "block"}>
              <footer className={`min-h-12 h-auto md:h-12 border-t flex flex-col md:flex-row md:items-center justify-between px-8 py-3 text-xs shrink-0 select-none transition-colors gap-3 ${
                theme === "dark" ? "bg-[#2D2926] text-[#A69F94] border-[#3D3A37]" : "bg-[#F5F2EB] text-[#2D2926] border-[#E5E2DA]"
              }`}>
                
                {/* Visual themes picker */}
                <div className="flex items-center gap-2 justify-between w-full md:w-auto">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold uppercase tracking-widest text-[9px] ${
                      theme === "dark" ? "text-[#A69F94]" : "text-[#8C857B]"
                    }`}>Theme:</span>
                    <div className={`flex items-center gap-1 p-0.5 rounded border ${
                      theme === "dark" ? "bg-[#1C1A17] border-[#3D3A37]" : "bg-white border-[#E5E2DA]"
                    }`}>
                      <button
                        onClick={() => setTheme("midnight")}
                        className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          theme === "midnight"
                            ? "bg-[#2D2926] text-white"
                            : "text-[#8C857B] hover:text-[#2D2926]"
                        }`}
                      >
                        Paper
                      </button>
                      <button
                        onClick={() => setTheme("ivory")}
                        className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          theme === "ivory"
                            ? "bg-[#2D2926] text-white"
                            : "text-[#8C857B] hover:text-[#2D2926]"
                        }`}
                      >
                        Cream
                      </button>
                      <button
                        onClick={() => setTheme("dark")}
                        className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          theme === "dark"
                            ? "bg-white text-[#2D2926]"
                            : "text-[#8C857B] hover:text-[#2D2926]"
                        }`}
                      >
                        Ink
                      </button>
                      <button
                        onClick={() => setTheme("slate")}
                        className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          theme === "slate"
                            ? "bg-[#2D2926] text-white"
                            : "text-[#8C857B] hover:text-[#2D2926]"
                        }`}
                      >
                        Minimal
                      </button>
                    </div>
                  </div>

                  {/* Mobile collapse arrow button inside full footer */}
                  {!isFooterCollapsed && (
                    <button
                      onClick={() => setIsFooterCollapsed(true)}
                      className={`md:hidden px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all border ${
                        theme === "dark"
                          ? "bg-white/5 border-[#3D3A37] text-white"
                          : "bg-white border-[#E5E2DA] text-[#2D2926] shadow-sm hover:bg-gray-50"
                      }`}
                    >
                      <span>Collapse</span>
                      <ChevronDown className="w-3 h-3 text-[#8C857B]" />
                    </button>
                  )}
                </div>

                {/* Typography Controls & Helper Toggle */}
                <div className="flex flex-wrap items-center gap-4 md:gap-6 justify-between md:justify-end w-full md:w-auto">
                  
                  {/* Serif vs Sans Serif Font style */}
                  <div className="flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 opacity-60" />
                    <button
                      onClick={() => setFontStyle(fontStyle === "serif" ? "sans" : "serif")}
                      className={`font-bold uppercase tracking-wider text-[9px] hover:underline cursor-pointer ${
                        theme === "dark" ? "text-white hover:text-white" : "text-[#2D2926] hover:text-black"
                      }`}
                    >
                      {fontStyle === "serif" ? "Type: Serif" : "Type: Sans"}
                    </button>
                  </div>

                  {/* Slider Font Size */}
                  <div className="flex items-center gap-2">
                    <span className={`font-bold uppercase tracking-widest text-[9px] ${
                      theme === "dark" ? "text-[#A69F94]" : "text-[#8C857B]"
                    }`}>Size:</span>
                    <input
                      type="range"
                      min="14"
                      max="30"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                      className="w-16 md:w-24 accent-current h-0.5 bg-black/10 rounded cursor-pointer"
                    />
                    <span className="font-mono text-[10px] font-bold w-6">{fontSize}px</span>
                  </div>

                  {/* Typing Guide Button */}
                  <button
                    onClick={() => setShowCheatSheet(!showCheatSheet)}
                    className={`p-1 px-3 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all border ${
                      showCheatSheet
                        ? theme === "dark" ? "bg-white text-[#2D2926] border-white" : "bg-[#2D2926] text-white border-[#2D2926]"
                        : theme === "dark"
                          ? "bg-transparent text-[#A69F94] border-[#3D3A37] hover:text-white"
                          : "bg-transparent text-[#8C857B] border-[#E5E2DA] hover:text-[#2D2926]"
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Typing Guide</span>
                  </button>
                </div>
              </footer>
            </div>
          </div>

        </section>

        {/* Floating / Sliding Collapsible Cheat Sheet Guide */}
        {showCheatSheet && (
          <aside className="w-80 shrink-0 h-full shadow-2xl z-20">
            <CheatSheet onClose={() => setShowCheatSheet(false)} theme={theme} />
          </aside>
        )}

      </main>
    </div>
  );
}
