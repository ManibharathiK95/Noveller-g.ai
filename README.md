# Tamil Trilogy Writer - Noveller-g.ai

A polished, full-featured web application designed for drafting novels, trilogy planning, character trees, and live Tamil phonetical transliteration.

## 🚀 How to deploy and run on GitHub Pages

This repository is fully configured to deploy automatically to **GitHub Pages** using a custom **GitHub Actions** workflow. Follow these simple steps to make your site live and work perfectly:

### Step 1: Enable GitHub Actions Permissions on Your Repository
By default, GitHub may restrict third-party workflows from writing deployments. To allow the workflow to run:
1. Open your repository on GitHub (e.g., `https://github.com/manibharathik95/Noveller-g.ai`).
2. Go to **Settings** (the gear icon on the top tab bar).
3. In the left-side menu, click on **Actions** -> **General**.
4. Scroll down to **Workflow permissions**.
5. Select **Read and write permissions**.
6. Click **Save**.

### Step 2: Configure GitHub Pages to use GitHub Actions
1. While still in **Settings**, click on **Pages** in the left sidebar (under the "Code and automation" section).
2. Under **Build and deployment**, look for **Source**.
3. Change the dropdown from "Deploy from a branch" to **GitHub Actions**.

### Step 3: Trigger the Deploy
1. Push your latest code changes to GitHub (specifically to the `main` or `master` branch).
2. Click on the **Actions** tab on your GitHub repository page.
3. You will see a workflow named **"Deploy static content to Pages"** running automatically!
4. Once it finishes successfully, your site will be live at:
   `https://manibharathik95.github.io/Noveller-g.ai/`

---

## 🛠️ Features Built-In for GitHub Pages Compatibility

1. **Relative Paths (`base: "./"`)**: Assets, CSS, and JS routes are bundled relatively, resolving broken image or script loading errors typical in sub-folder URLs on GitHub Pages.
2. **CORS-Enabled Server Sync**: Since GitHub Pages is a static client and cannot run Node/Express backend scripts directly, we implemented a CORS-friendly link to our Cloud Run backend service. Your Cloud Syncing data will upload and download flawlessly.
3. **Automated CI/CD**: You no longer need to manually compile, build, or commit the `dist/` directory. GitHub takes care of compilation, optimization, and deployment safely on every single commit.
