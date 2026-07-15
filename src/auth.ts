/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";
import { Trilogy } from "./types";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Add required Google Drive and user info scopes
provider.addScope("https://www.googleapis.com/auth/drive.file");
provider.addScope("https://www.googleapis.com/auth/userinfo.email");
provider.addScope("https://www.googleapis.com/auth/userinfo.profile");

// Cache the access token in memory
let cachedAccessToken: string | null = null;
let isSigningIn = false;

/**
 * Initialize Firebase auth listener.
 */
export const initAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user && cachedAccessToken) {
      onAuthSuccess(user, cachedAccessToken);
    } else {
      // If we don't have a cached token (e.g. after a page reload), we need the user to log in again
      cachedAccessToken = null;
      onAuthFailure();
    }
  });
};

/**
 * Sign in with Google Popup to obtain OAuth token
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to get Google Drive access token from login.");
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error("Google login failed:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Return currently cached token
 */
export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

/**
 * Log out
 */
export const logoutUser = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

/**
 * Search for the existing manuscript file on Google Drive
 */
export const findManuscriptFile = async (token: string): Promise<string | null> => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=name='tamil_trilogy_writer_manuscript.json'+and+trashed=false&fields=files(id,name)`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("Failed to search Google Drive files");
    }

    const result = await response.json();
    if (result.files && result.files.length > 0) {
      return result.files[0].id;
    }
    return null;
  } catch (error) {
    console.error("Error searching manuscript on Drive:", error);
    throw error;
  }
};

/**
 * Upload manuscript to Google Drive.
 * Handles both creating a new file or updating an existing one.
 */
export const uploadToDrive = async (
  token: string,
  trilogyData: Trilogy
): Promise<{ success: boolean; fileId: string }> => {
  try {
    // 1. Search for existing file
    const existingFileId = await findManuscriptFile(token);

    if (existingFileId) {
      // 2. Perform simple update (PATCH)
      const response = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(trilogyData)
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update manuscript on Google Drive.");
      }

      return { success: true, fileId: existingFileId };
    } else {
      // 3. Create a brand new file using multipart upload
      const metadata = {
        name: "tamil_trilogy_writer_manuscript.json",
        mimeType: "application/json"
      };

      const boundary = "trilogy_writer_upload_boundary_314159";
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const multipartRequestBody =
        delimiter +
        "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
        JSON.stringify(metadata) +
        delimiter +
        "Content-Type: application/json\r\n\r\n" +
        JSON.stringify(trilogyData) +
        closeDelimiter;

      const response = await fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/related; boundary=${boundary}`
          },
          body: multipartRequestBody
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create manuscript on Google Drive.");
      }

      const fileResult = await response.json();
      return { success: true, fileId: fileResult.id };
    }
  } catch (error) {
    console.error("Error uploading to Google Drive:", error);
    throw error;
  }
};

/**
 * Download manuscript from Google Drive
 */
export const downloadFromDrive = async (token: string): Promise<Trilogy> => {
  try {
    // 1. Find the file
    const fileId = await findManuscriptFile(token);
    if (!fileId) {
      throw new Error("No existing manuscript file found on your Google Drive. Upload one first!");
    }

    // 2. Download content (alt=media)
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("Failed to download manuscript file from Google Drive.");
    }

    const data = await response.json();
    return data as Trilogy;
  } catch (error) {
    console.error("Error downloading from Google Drive:", error);
    throw error;
  }
};
