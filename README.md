# Orbit

A student opportunity finder for Cosmo Hacks. A five-step quiz personalizes web matches and a curated catalog of scholarships, internships and learning resources. Students can save opportunities and track preparation tasks in their browser.

![Orbit student quiz](Orbit-preview.png)

## Offline demo

Download [Orbit.html](Orbit.html) and open it in a browser with JavaScript enabled for catalog-only mode. For web search, run the server below. The page includes the quiz, a 15-entry catalog and the planner. The newsletter choice is saved locally. No email is sent.

See the [frontend guide](orbit/README.md) for the demo walkthrough, build instructions and browser tests.

## Run Orbit with web search

The server hosts both the dashboard and its API. Orbit checks `/api/status` and requests matches from `/api/search` after the quiz, on Search or Enter, and when preferences, category or filters change. A standalone HTML file or a static website serves only the catalog.

Use Python 3.12 and a virtual environment. From the project root on Linux or macOS, run the following commands.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r orbit/requirements.txt --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu
python orbit/setup_models.py
python -m uvicorn server:app --app-dir orbit --host 127.0.0.1 --port 3000
```

The setup script downloads about 515 MB of model files from Hugging Face and checks their SHA-256 digests. If your platform lacks a compatible llama-cpp-python wheel, installation may require a C++ compiler and CMake.

Open [Orbit](http://127.0.0.1:3000/). Complete the quiz or skip it, enter “NASA internships” and press Enter. A successful lookup displays up to four web results, a source excerpt when available and a suggested question when generation succeeds. Check the source link, try bookmarking a result, and add it to My plan. Web matches appear before other catalog matches. The catalog stays usable if retrieval fails.

The API receives the submitted search, category, school level, goals, interests and skills. Nickname, newsletter choice and saved items stay in local browser storage. The quiz influences ranking. It cannot establish eligibility. Confirm all terms with providers.

To test the API separately, use another terminal.

```sh
curl http://127.0.0.1:3000/api/status
curl -X POST http://127.0.0.1:3000/api/search \
  -H 'Content-Type: application/json' \
  -d '{"q":"NASA internships","kind":2,"level":"High school senior","topics":["Technology"],"skills":["Coding"]}'
```

Use kind 0 for all results, 1 for scholarships, 2 for internships or 3 for learning resources. The service starts with seed pages and refreshes a selection of public directories and sitemaps in the background every six hours. Initial indexing can take a few minutes. Indexed URLs are candidates, not a count of open opportunities.

MiniLM ranks candidates and retrieved passages. Qwen selects a supporting excerpt and can generate a follow-up question. Check the linked sources for eligibility and deadlines. Pages can be outdated, and results may include third-party directories. Search coverage is limited to configured sites.

Optional Brave Search integration uses the server environment variable `BRAVE_SEARCH_API_KEY`. When enabled, it sends the search query and category to Brave. Keep keys out of Git and avoid personal details in search queries.

## Checks

With Playwright and Chromium installed, run `python orbit/test.py` and `python orbit/test_retrieval.py` from the repository root. These tests use the built HTML and simulated API responses. After model setup, run `python orbit/test_constraints.py` to check the exclusion rules.

This is a local development service without user authentication. The repository includes the model downloader and application code. Model weights, downloaded pages, index caches and installed packages are excluded.
