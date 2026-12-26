# Orbit

A student opportunity finder for Cosmo Hacks. A five-step quiz personalizes a catalog of scholarships, internships and learning resources. Students can save opportunities and track preparation tasks in their browser.

![Orbit student quiz](Orbit-preview.png)

## Run the demo

Download [Orbit.html](Orbit.html) and open it in a browser with JavaScript enabled. The page includes the quiz, a 15-entry catalog and the planner. The newsletter choice is saved locally. No email is sent.

See the [frontend guide](orbit/README.md) for the demo walkthrough, build instructions and browser tests.

## Run the retrieval service

The current dashboard searches the built-in catalog. The web retrieval and generation service is available separately through its HTTP API. The page does not call it yet.

Use Python 3.12 and a virtual environment. From the project root on Linux or macOS, run the following commands.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r orbit/requirements.txt --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu
python orbit/setup_models.py
python -m uvicorn server:app --app-dir orbit --host 127.0.0.1 --port 3000
```

The setup script downloads about 515 MB of model files from Hugging Face and checks their SHA-256 digests. If your platform lacks a compatible llama-cpp-python wheel, installation may require a C++ compiler and CMake.

Open [the demo](http://127.0.0.1:3000/) or try the API from another terminal.

```sh
curl http://127.0.0.1:3000/api/status
curl -X POST http://127.0.0.1:3000/api/search \
  -H 'Content-Type: application/json' \
  -d '{"q":"NASA internships","kind":2,"level":"High school senior","topics":["Technology"],"skills":["Coding"]}'
```

Use kind 0 for all results, 1 for scholarships, 2 for internships or 3 for learning resources. The service starts with seed pages and refreshes a selection of public directories and sitemaps in the background every six hours. Initial indexing can take a few minutes. Indexed URLs are candidates, not a count of open opportunities.

MiniLM ranks candidates and retrieved passages. Qwen selects a supporting excerpt and can generate a follow-up question. Check the linked sources for eligibility and deadlines. Pages can be outdated, and results may include third-party directories. Search coverage is limited to configured sites.

Optional Brave Search integration uses the server environment variable `BRAVE_SEARCH_API_KEY`. When enabled, it sends the search query and category to Brave. Keep keys out of Git and avoid personal details in search queries.

This is a local development service without user authentication. The repository includes the model downloader and application code. Model weights, downloaded pages, index caches and installed packages are excluded.
