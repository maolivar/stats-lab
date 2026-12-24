# stats-lab

A notebook for learning statistics with Python, with a sidebar that writes code through point-and-click forms. Students still choose the method and the variables, run the code, edit it and interpret the results.

**Site:** <https://www.marcelo-olivares.net/stats-lab/lab/index.html?path=advertising-and-sales.ipynb>

Everything runs in the browser with [JupyterLite](https://jupyterlite.readthedocs.io) and Pyodide. There is no server, login or tracking.

## For students

- Your work is saved **only in your browser**, on your computer. Download the notebook (File > Download) to keep it or hand it in.
- If you clear the site data, or use a private window, your work is lost.
- The first run takes a while, because Python and its libraries are downloaded.
- If you already edited a notebook, you keep your version when the course publishes a new one. To get the new one, download yours, then delete it in the file browser.

## Set up and build

You need Python 3.11 or later, Python 3.14 for the tests, and Node 24.

```bash
bash scripts/build.sh                  # builds the site into dist/, with its own .venv
python3 -m http.server 8000 -d dist    # open http://localhost:8000
```

Use `PYTHON=python3.13 bash scripts/build.sh` if your default Python is older than 3.11.

## Tests

```bash
# 1. Code generation. This also writes tests/generated/cases.json
source .venv/bin/activate
(cd extension && jlpm test && jlpm lint:check)

# 2. Run the generated code with the library versions of Pyodide
python3.14 -m venv .venv-test
.venv-test/bin/pip install -r tests/python/requirements.txt
.venv-test/bin/pytest tests/python

# 3. Use the built site in real browsers
cd tests/e2e
npm ci && npx playwright install
npx playwright test
SITE_URL=https://www.marcelo-olivares.net/stats-lab/ npx playwright test   # the published site
```

## Size of the first visit

`node tests/e2e/measure-load.mjs https://www.marcelo-olivares.net/stats-lab/` measures the published site with an empty cache. In December 2026 the page needed 2 MB, reading a CSV file 20 MB, and loading statsmodels and seaborn as well 51 MB.

## Deployment

- **GitHub Pages:** each push to `main` runs the tests and publishes the site (`.github/workflows/site.yml`). In the repository settings, Pages must use "GitHub Actions" as its source.
- **Vercel (backup):** import the repository in Vercel. `vercel.json` has the build settings.

## Add a dataset

1. Add a function with a fixed seed to `scripts/make_data.py`, and save its result in the main block.
2. Run `.venv-test/bin/python scripts/make_data.py`.
3. Commit the CSV file in `content/data/`. The sidebar finds it by itself.

Everything in `content/` is public. Do not add solutions, exams or student data.

## Add a sidebar action

1. Add its texts to `extension/src/strings.ts`.
2. Write a function in `extension/src/codegen/actions.ts` that takes the form values and returns code or error messages.
3. Add cases to `extension/src/__tests__/cases.ts`. They run in Python automatically; check the key results in `tests/python/test_generated.py`.
4. Add a form to `extension/src/forms.tsx`, and place it in a menu in `extension/src/sidebar.tsx`.
