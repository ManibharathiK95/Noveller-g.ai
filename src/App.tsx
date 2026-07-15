/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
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
  ChevronUp,
  Menu,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  UserCheck,
  Layout,
  Globe
} from "lucide-react";
import { Book, Chapter, Scene, Page, Trilogy, ActiveSelection } from "./types";
import { transliterateText, transliterateWord } from "./transliterate";
import TrilogyTree from "./components/TrilogyTree";
import CheatSheet from "./components/CheatSheet";
import Sidebar from "./components/Sidebar";

// Import Google Drive and Firebase Auth integration helpers
import { User } from "firebase/auth";
import {
  initAuth,
  googleSignIn,
  logoutUser,
  uploadToDrive,
  downloadFromDrive,
  getAccessToken
} from "./auth";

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

  // Tab Wise Rearrange states for laptop and mobile view
  const [activeSidebarTab, setActiveSidebarTab] = useState<"manuscript" | "settings" | "sync">("manuscript");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Collapsible groups inside the sidebar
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

  // Google Authentication and Drive Synchronization states
  const [user, setUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<number | null>(() => {
    const saved = localStorage.getItem("tamil_trilogy_writer_last_synced");
    return saved ? parseInt(saved, 10) : null;
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);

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

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // References for writing textarea and scroll tracking
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSyncTimer = useRef<NodeJS.Timeout | null>(null);

  // Auto-save local state to LocalStorage
  useEffect(() => {
    localStorage.setItem("tamil_trilogy_writer_data", JSON.stringify(trilogy));
  }, [trilogy]);

  // Handle toast timers
  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Firebase auth state initialization listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (u, token) => {
        setUser(u);
        setGoogleToken(token);
      },
      () => {
        setUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Google Sign In Handler
  const handleGoogleLogin = async () => {
    try {
      setIsSyncing(true);
      setSyncError(null);
      setSyncSuccessMessage(null);
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setGoogleToken(result.accessToken);
        showToast(`Signed in as ${result.user.email || "User"}`, "success");
      }
    } catch (err: any) {
      setSyncError(err.message || "Sign in failed");
      showToast(err.message || "Failed to sign in with Google", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Google Sign Out Handler
  const handleGoogleLogout = async () => {
    try {
      setIsSyncing(true);
      await logoutUser();
      setUser(null);
      setGoogleToken(null);
      showToast("Signed out successfully.", "info");
    } catch (err: any) {
      showToast("Sign out failed", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Google Drive Upload Handler (saves trilogy data)
  const handleDriveUpload = async () => {
    if (!googleToken) {
      showToast("Please sign in with Google first.", "error");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to save the current trilogy manuscript to Google Drive? This will overwrite your previously saved copy."
    );
    if (!confirmed) return;

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccessMessage(null);

    try {
      const res = await uploadToDrive(googleToken, trilogy);
      if (res.success) {
        const syncedTime = Date.now();
        setLastSynced(syncedTime);
        localStorage.setItem("tamil_trilogy_writer_last_synced", syncedTime.toString());
        setSyncSuccessMessage("Manuscript saved to Google Drive successfully!");
        showToast("Uploaded to Google Drive!", "success");
      }
    } catch (err: any) {
      setSyncError(err.message || "Drive upload failed.");
      showToast("Failed to save to Google Drive.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // Google Drive Download Handler (restores trilogy data)
  const handleDriveDownload = async () => {
    if (!googleToken) {
      showToast("Please sign in with Google first.", "error");
      return;
    }

    const confirmed = window.confirm(
      "Download manuscript from Google Drive? This will OVERWRITE your current unsaved local changes."
    );
    if (!confirmed) return;

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccessMessage(null);

    try {
      const downloadedTrilogy = await downloadFromDrive(googleToken);
      if (downloadedTrilogy && downloadedTrilogy.books) {
        setTrilogy(downloadedTrilogy);

        // Adjust active selection safely based on loaded data
        const fBook = downloadedTrilogy.books[0];
        const fChapter = fBook.chapters[0] || null;
        const fScene = fChapter?.scenes[0] || null;
        const fPage = fScene?.pages[0] || null;

        setActiveSelection({
          bookId: "book-1",
          chapterId: fChapter ? fChapter.id : null,
          sceneId: fScene ? fScene.id : null,
          pageId: fPage ? fPage.id : null
        });

        const syncedTime = Date.now();
        setLastSynced(syncedTime);
        localStorage.setItem("tamil_trilogy_writer_last_synced", syncedTime.toString());
        setSyncSuccessMessage("Manuscript loaded from Google Drive successfully!");
        showToast("Downloaded from Google Drive!", "success");
      } else {
        throw new Error("Invalid manuscript format found on Google Drive.");
      }
    } catch (err: any) {
      setSyncError(err.message || "Drive download failed.");
      showToast(err.message || "Failed to download from Google Drive.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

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
  const extensions = useMemo(() => [
    StarterKit,
    UnderlineExtension,
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
  ], []);

  const editor = useEditor({
    extensions,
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
    <div className={`flex h-screen w-screen overflow-hidden font-sans transition-colors duration-200 theme-${theme} ${getOuterThemeClass()}`}>
      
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

      {/* MOBILE BACKDROP DRAWER OVERLAY */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      {/* LEFT SIDEBAR PANEL COMPONENT */}
      <Sidebar
        trilogy={trilogy}
        activeSelection={activeSelection}
        setActiveSelection={setActiveSelection}
        user={user}
        googleToken={googleToken}
        isSyncing={isSyncing}
        lastSynced={lastSynced}
        theme={theme}
        setTheme={setTheme}
        fontStyle={fontStyle}
        setFontStyle={setFontStyle}
        fontSize={fontSize}
        setFontSize={setFontSize}
        lineSpacing={lineSpacing}
        setLineSpacing={setLineSpacing}
        showTreeSidebar={showTreeSidebar}
        setShowTreeSidebar={setShowTreeSidebar}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        handleBookChange={handleBookChange}
        handleAddChapter={handleAddChapter}
        handleRenameChapter={handleRenameChapter}
        handleDeleteChapter={handleDeleteChapter}
        handleAddScene={handleAddScene}
        handleRenameScene={handleRenameScene}
        handleDeleteScene={handleDeleteScene}
        handleAddPage={handleAddPage}
        handleRenamePage={handleRenamePage}
        handleDeletePage={handleDeletePage}
        handleGoogleLogin={handleGoogleLogin}
        handleGoogleLogout={handleGoogleLogout}
        handleDriveUpload={handleDriveUpload}
        handleDriveDownload={handleDriveDownload}
        downloadFullTrilogyCompiled={downloadFullTrilogyCompiled}
        getTrilogyWordCount={getTrilogyWordCount}
        getBookWordCount={getBookWordCount}
        updateTrilogyInfo={updateTrilogyInfo}
      />

      {/* RIGHT SIDE WRITING AREA - RIGHT SIDE PAGE ONLY CONSTRAINT */}
      <section className={`flex-1 flex flex-col h-full overflow-hidden ${getThemeClass()} transition-all duration-200 relative`}>
        
        {/* Active Breadcrumb / Mobile Toggle bar */}
        <div className="px-4 py-2.5 border-b flex items-center justify-between text-xs shrink-0 bg-black/10 select-none">
          <div className="flex items-center gap-2 overflow-hidden">
            {/* Mobile Sidebar open hamburger button */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-1.5 hover:bg-black/10 rounded cursor-pointer text-slate-400 hover:text-white"
              title="Open Menu Sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Toggle tree sidebar on desktop */}
            <button
              onClick={() => setShowTreeSidebar(!showTreeSidebar)}
              disabled={isFocusMode}
              className="hidden md:flex p-1.5 hover:bg-black/10 rounded cursor-pointer text-slate-400 hover:text-white items-center gap-1.5 disabled:opacity-40 transition-colors"
              title="Toggle Outliner Sidebar"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </button>

            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-slate-800/40 text-indigo-300 rounded border border-slate-800">
              Active Page
            </span>

            <div className="flex items-center gap-1 text-slate-400 text-[11px] truncate">
              <span className="font-tamil-sans font-medium text-slate-300 truncate max-w-[80px] sm:max-w-[120px]">
                {activeBook.title.split(":")[0]}
              </span>
              {activeChapter && (
                <>
                  <span>/</span>
                  <span className="font-tamil-sans truncate text-slate-300 max-w-[80px] sm:max-w-[120px]">
                    {activeChapter.title.split(":")[0]}
                  </span>
                </>
              )}
              {activePage && (
                <>
                  <span>/</span>
                  <span className="font-tamil-sans font-bold text-indigo-400 truncate max-w-[80px] sm:max-w-[120px]">
                    {activePage.title}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right actions: Word count, focus button */}
          <div className="flex items-center gap-2 shrink-0">
            {activePage && (
              <span className={`text-[9px] px-2 py-1 rounded font-mono font-bold ${
                theme === "dark" ? "bg-white/10 text-white" : "bg-black/15 text-slate-900 border border-slate-300/40"
              }`} title="Page Capacity Bounds">
                Page Chars: {editor ? editor.getText().length : 0} / 4098
              </span>
            )}

            <button
              onClick={() => setIsFocusMode(!isFocusMode)}
              className="p-1.5 hover:bg-black/10 rounded text-slate-400 hover:text-white transition-colors cursor-pointer text-[11px] font-medium flex items-center gap-1"
              title="Toggle Focus Writing Mode (Distraction-Free)"
            >
              {isFocusMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Exit Focus</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">Focus Mode</span>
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
        <div className="flex-1 overflow-y-auto p-1.5 sm:p-4 md:p-8 flex justify-center">
          {activePage ? (
            <div className="w-full max-w-3xl flex flex-col h-full space-y-4">
              
              {/* Editing Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-dashed border-[#8C857B]/30 gap-3 shrink-0">
                <div className="flex flex-col flex-1 min-w-0">
                  {activeScene && (
                    <span className="font-serif italic text-xs text-[#8C857B] mb-1 block tracking-wide">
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
                      className={`font-serif font-light text-lg md:text-xl bg-transparent focus:outline-none border-b border-transparent focus:border-[#8C857B]/50 py-0.5 transition-all font-tamil-serif w-full ${
                        theme === "dark" ? "text-white" : "text-[#2D2926]"
                      }`}
                      placeholder="Page Title"
                    />
                  </div>
                </div>

                {/* Transliteration state display and full page convert trigger */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setTamilMode(!tamilMode)}
                    className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm cursor-pointer border ${
                      tamilMode
                        ? "bg-emerald-600/10 text-emerald-600 border-emerald-600/30"
                        : theme === "dark"
                          ? "bg-white/5 text-[#A69F94] border-[#3D3A37]"
                          : "bg-[#F5F2EB] text-[#8C857B] border-[#E5E2DA]"
                    }`}
                    title="Shortcut: Space convert enabled"
                  >
                    <span className={`w-1 h-1 rounded-full ${tamilMode ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                    <span>{tamilMode ? "Tamil: ON" : "English"}</span>
                  </button>

                  <button
                    onClick={convertEntirePageToTamil}
                    className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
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
                    <div className={`md:hidden p-1.5 rounded border flex items-center justify-between transition-colors shadow-sm ${
                      theme === "dark" ? "bg-[#2D2926]/90 border-[#3D3A37]" : "bg-[#FDFDFD] border-[#E5E2DA]"
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#8C857B]">Tamil:</span>
                        <span className={`text-[9px] font-bold ${tamilMode ? "text-emerald-500" : "text-gray-400"}`}>
                          {tamilMode ? "ON" : "OFF"}
                        </span>
                        <span className="text-[9px] text-gray-300">|</span>
                        <span className="text-[9px] font-bold text-[#8C857B]">Size:</span>
                        <span className="text-xs font-mono font-bold">{fontSize}px</span>
                      </div>
                      <button
                        onClick={() => setIsToolbarCollapsed(false)}
                        className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer border flex items-center gap-1 ${
                          theme === "dark" 
                            ? "bg-[#1C1A17] border-[#3D3A37] text-white hover:bg-white/5" 
                            : "bg-white border-[#E5E2DA] text-[#2D2926] hover:bg-black/5"
                        }`}
                      >
                        <span>Format Tools</span>
                        <ChevronDown className="w-3 h-3 text-[#8C857B]" />
                      </button>
                    </div>
                  )}

                  {/* Full Toolbar (hidden on mobile if collapsed) */}
                  <div className={isToolbarCollapsed ? "hidden md:block" : "block"}>
                    <div className={`p-1.5 rounded border flex flex-wrap gap-1.5 items-center justify-between transition-colors shadow-sm ${
                      theme === "dark" ? "bg-[#2D2926]/90 border-[#3D3A37]" : "bg-[#FDFDFD] border-[#E5E2DA]"
                    }`}>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          onClick={() => editor.chain().focus().toggleBold().run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive("bold")
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Bold (Ctrl+B)"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().toggleItalic().run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive("italic")
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Italic (Ctrl+I)"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => editor.chain().focus().toggleUnderline().run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive("underline")
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Underline (Ctrl+U)"
                        >
                          <Underline className="w-3.5 h-3.5" />
                        </button>

                        <div className={`w-px h-4 mx-1 ${theme === "dark" ? "bg-[#3D3A37]" : "bg-gray-200"}`} />

                        <button
                          onClick={() => editor.chain().focus().setTextAlign("left").run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive({ textAlign: "left" })
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Align Left"
                        >
                          <AlignLeft className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => editor.chain().focus().setTextAlign("center").run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive({ textAlign: "center" })
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Align Center"
                        >
                          <AlignCenter className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => editor.chain().focus().setTextAlign("right").run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive({ textAlign: "right" })
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Align Right"
                        >
                          <AlignRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
                          className={`p-1 rounded transition-all cursor-pointer ${
                            editor.isActive({ textAlign: "justify" })
                              ? theme === "dark" ? "bg-white text-black" : "bg-black text-white"
                              : theme === "dark" ? "text-white/70 hover:bg-white/5" : "text-[#2D2926] hover:bg-black/5"
                          }`}
                          title="Align Justify"
                        >
                          <AlignJustify className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Align formatting collapse button on mobile */}
                      {!isToolbarCollapsed && (
                        <button
                          onClick={() => setIsToolbarCollapsed(true)}
                          className="md:hidden p-1 rounded hover:bg-black/5 text-gray-400 cursor-pointer"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Physical A4 Sheet Container */}
              <div className={`flex-1 min-h-[300px] border relative transition-all duration-300 p-1 sm:p-8 md:p-12 font-serif select-text ${getCanvasBgClass()}`}>
                <div 
                  className={`prose max-w-none focus:outline-none h-full overflow-y-auto ${getTextAreaFontClass()}`}
                  style={{ 
                    fontSize: `${fontSize}px`, 
                    lineHeight: lineSpacing 
                  }}
                >
                  <EditorContent editor={editor} className="tiptap-page h-full min-h-[350px]" />
                </div>
              </div>

              {/* Page Character Counter/Stats Row */}
              <div className="flex items-center justify-between text-[11px] text-[#8C857B] select-none">
                <div>
                  <span>Page words: </span>
                  <span className="font-mono font-bold">{getWordCount(editor ? editor.getHTML() : "")}</span>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={downloadPageAsWord}
                    className="hover:underline cursor-pointer flex items-center gap-1"
                    title="Export current page to MS Word"
                  >
                    <Download className="w-3 h-3 text-indigo-500" />
                    <span>Word (.docx)</span>
                  </button>
                  <button
                    onClick={downloadPageAsPDF}
                    className="hover:underline cursor-pointer flex items-center gap-1"
                    title="Export current page to PDF"
                  >
                    <Download className="w-3 h-3 text-rose-500" />
                    <span>PDF (.pdf)</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <BookOpen className={`w-12 h-12 mb-4 stroke-[1.2] ${theme === "dark" ? "text-slate-600" : "text-[#A69F94]"}`} />
              <h3 className="font-serif italic font-bold text-base mb-2">No Page Selected</h3>
              <p className="text-xs text-gray-500 max-w-sm mb-6 leading-relaxed font-tamil-sans">
                எழுதுவதற்கு இடதுபுறம் உள்ள ஆவணப் பகுதியில் பக்கத்தைத் (Page) தேர்வு செய்யவும் அல்லது புதிய பக்கத்தை உருவாக்கவும்.
              </p>
              {activeBook.chapters.length > 0 ? (
                <div className="flex flex-col gap-2 w-full max-w-xs">
                  <p className="text-[10px] font-bold uppercase text-[#8C857B] tracking-wider mb-1">Create scene inside chapter:</p>
                  <div className="flex flex-wrap gap-1.5 justify-center">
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

        {/* Editorial Mobile Collapse Footer Trigger (if collapsed) */}
        <div className="flex flex-col shrink-0">
          {isFooterCollapsed && (
            <div className={`border-t flex items-center justify-between px-4 py-2 text-xs transition-colors select-none ${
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

          {/* Full Footer Toolbar (shown on desktop or if not collapsed on mobile) */}
          {!isFooterCollapsed && (
            <footer className={`min-h-11 h-auto md:h-11 border-t flex flex-col md:flex-row md:items-center justify-between px-6 py-2 text-xs shrink-0 select-none transition-colors gap-2 ${
              theme === "dark" ? "bg-[#2D2926] text-[#A69F94] border-[#3D3A37]" : "bg-[#F5F2EB] text-[#2D2926] border-[#E5E2DA]"
            }`}>
              
              {/* Left footer details */}
              <div className="flex items-center gap-2 justify-between w-full md:w-auto">
                <div className="flex items-center gap-2">
                  <span className={`font-bold uppercase tracking-widest text-[9px] ${
                    theme === "dark" ? "text-[#A69F94]" : "text-[#8C857B]"
                  }`}>Theme Style:</span>
                  <span className="font-bold uppercase text-[10px] text-amber-500">{theme} theme</span>
                </div>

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
              </div>

              {/* Right typography / cheat details */}
              <div className="flex flex-wrap items-center gap-3 md:gap-5 justify-between md:justify-end w-full md:w-auto">
                <div className="flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 opacity-60" />
                  <span className="font-bold uppercase tracking-wider text-[9px]">
                    Style: {fontStyle === "serif" ? "Tamil Serif" : "Tamil Sans"}
                  </span>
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
          )}
        </div>

      </section>

      {/* Floating / Sliding Collapsible Cheat Sheet Guide */}
      {showCheatSheet && (
        <aside className="w-80 shrink-0 h-full shadow-2xl z-20">
          <CheatSheet onClose={() => setShowCheatSheet(false)} theme={theme} />
        </aside>
      )}

    </div>
  );
}
