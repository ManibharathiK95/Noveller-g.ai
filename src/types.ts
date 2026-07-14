/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Page {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface Scene {
  id: string;
  title: string;
  pages: Page[];
  createdAt: number;
  updatedAt: number;
}

export interface Chapter {
  id: string;
  title: string;
  scenes: Scene[];
  createdAt: number;
  updatedAt: number;
}

export interface Book {
  id: string; // "book-1", "book-2", "book-3"
  title: string;
  chapters: Chapter[];
  createdAt: number;
  updatedAt: number;
}

export interface Trilogy {
  id: string;
  title: string;
  author: string;
  books: Book[];
  createdAt: number;
  updatedAt: number;
}

export interface ActiveSelection {
  bookId: string; // "book-1", "book-2", "book-3"
  chapterId: string | null;
  sceneId: string | null;
  pageId: string | null;
}

export interface TransliterationMapping {
  [key: string]: string;
}

export interface ConsonantMapping {
  base: string;
  pure: string;
}
