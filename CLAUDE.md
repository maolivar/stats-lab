# stats-lab

A static JupyterLite site with a sidebar that writes statistics code for students with little programming experience. There is no LLM, server, database, login or analytics.

## Teaching principles

- Students choose the method and variables, run the code, edit it and interpret it. The sidebar never recommends or preselects a method or a variable.
- "Insert code" adds a cell below the active one. It never runs it and never changes existing cells.
- Generated code is short, idiomatic and commented in plain language. It calls pandas, scipy, statsmodels, scikit-learn, matplotlib and seaborn directly: no helper library or wrapper functions.
- Tests state H0 in a comment and leave the conclusion to the student.
- Notebooks follow: question, prediction, code, result, interpretation. Include exercises where students edit generated code or find a flaw in it.
- Never commit solutions, exams, student data or secrets. The repository and the site are public.

## Architecture

- `extension/`: JupyterLab extension (TypeScript, React), from the official template.
  - `src/strings.ts`: every text a student reads, including comments in generated code.
  - `src/codegen/`: pure functions from form values to code or error messages. No JupyterLab or React imports.
  - `src/kernel.ts`: reads the DataFrames from the kernel. `src/model.ts`: state, refresh and insertion.
  - `src/forms.tsx`, `src/fields.tsx`, `src/sidebar.tsx`: interface.
- `content/`: notebooks and datasets, copied to the site. `scripts/make_data.py` regenerates the datasets.
- `tests/python/` runs every case in `extension/src/__tests__/cases.ts`; `tests/e2e/` is the Playwright test.
- `jupyter_lite_config.json`: build settings. seaborn is not in Pyodide, so the lock addon adds it at build time.

## Commands

See the README. In short: `bash scripts/build.sh`; `jlpm test` in `extension/` before `pytest tests/python`; `npx playwright test` in `tests/e2e/`.

## Things that are easy to break

- **Versions move together.** jupyterlite-core 0.8.7 bundles JupyterLab 4.6.5, and its kernel uses Pyodide 314.0.6. `@jupyterlab/core-meta` must match the bundled JupyterLab exactly, and `tests/python/requirements.txt` must match the Pyodide lockfile.
- The Pyodide kernel ignores `silent` and counts every execution. The probe in `kernel.ts` takes its own execution back out, or `Out[n]` runs ahead of `In [n]`.
- JupyterLab drops a cell that is run before the kernel is ready. The sidebar shows a message until the first probe is answered.
- JupyterLite returns a subfolder without its content unless `contents.get` is called with `{ content: true }`.
- `jupyter lite build` succeeds even if an addon fails. `scripts/build.sh` checks that seaborn and the extension are in `dist/`.
- Set lock options in the config file: on the command line, a single value is rejected.

## Phases

One phase at a time, each approved by the teacher: 1. proof of concept; 2. Data and Tests menus; 3. Plots and Models menus; 4. example notebooks and student guide.
