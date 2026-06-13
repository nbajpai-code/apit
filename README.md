# API Tools Resources Hub

A comprehensive reference dashboard, interactive request sandbox, and comparison matrix for major API development and testing tools: **curl**, **Postman**, **Apache JMeter**, **ReadyAPI (SmartBear)**, and **Bruno**.

Designed to be hosted directly on **GitHub Pages** from this repository.

## Features

- **Interactive Request Builder & Code Generator**: Input an API method, endpoint URL, headers, and request body, and instantly generate syntax-correct snippets for:
  - **cURL**: Command line syntax with dynamic flags.
  - **Postman**: Importable v2.1 Collection JSON format.
  - **Apache JMeter**: XML-formatted `<HTTPSamplerProxy>` configuration snippets and header manager blocks.
  - **ReadyAPI**: Custom Groovy script assertions for functional validations and CLI testrunner configurations.
  - **Bruno**: Git-friendly `.bru` markup syntax blocks.
- **Categorized Tool Cheatsheets**: In-depth overviews of each tool containing sample scripts, primary usage pros and cons, and target environments.
- **Interactive Comparison Matrix**: An easy-to-read, searchable grid highlighting capabilities, license models, Git-friendliness, interfaces, and scripting capabilities.
- **Dynamic Search & Filtering**: Instantly search features across cards and comparison charts. Filter cards by categories (CLI, GUI, Hybrid).

## How to Set Up GitHub Pages Hosting

Once this repository is pushed to your GitHub account (`nbajpai-code/apit`), you can easily host it on GitHub Pages:

1. Navigate to your repository page: `https://github.com/nbajpai-code/apit`.
2. Click on **Settings** in the top navigation tab.
3. On the left sidebar, click on **Pages** (under the "Code and automation" section).
4. Under **Build and deployment**:
   - Source: Select **Deploy from a branch**.
   - Branch: Select **main** (or your primary branch name) and the folder **/** (root).
5. Click **Save**.
6. GitHub will build the site and provide a URL (usually `https://nbajpai-code.github.io/apit/`) within 1-2 minutes.

## Running Locally

Since the dashboard is built with vanilla HTML5, CSS3, and JavaScript, you can run it locally without installing any web frameworks:

### Option 1: Direct File Open
Simply double-click the `index.html` file or open it directly in any modern web browser.

### Option 2: Local Web Server
For a cleaner workflow, run a simple local web server in the project folder:

**Python 3:**
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

**Node.js (npx):**
```bash
npx serve .
```
Then visit `http://localhost:3000` in your browser.

## License

This project is licensed under the MIT License. Feel free to clone, modify, and distribute it!
