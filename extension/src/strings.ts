/**
 * Every text a student can read: labels, messages and the comments written in
 * the generated code. To translate the sidebar, translate this file only.
 */
export const strings = {
  title: 'Stats sidebar',
  intro: 'Fill in a form to write code. You choose, run and interpret.',
  refresh: 'Refresh',
  insert: 'Insert code',
  inserted: 'Code added below the active cell. Read it, then run it.',
  choose: 'Choose…',
  none: 'None',
  starting:
    'Python is starting. Wait for this message to go away before you run a cell.',
  noNotebook: 'Open a notebook to use this sidebar.',
  noFrames: 'No DataFrames yet. Read a CSV file and run the cell.',
  readFailed: 'Could not read the variables. Press Refresh to try again.',
  comingSoon: 'The tests arrive in phase 2.',

  menus: { data: 'Data', tests: 'Tests', plots: 'Plots', models: 'Models' },
  actions: {
    readCsv: 'Read CSV',
    describe: 'Describe',
    scatter: 'Scatter plot',
    linearRegression: 'Linear regression'
  },
  fields: {
    file: 'File',
    variable: 'Name for the DataFrame',
    variableHint: 'for example: my_data',
    frame: 'DataFrame',
    columns: 'Columns (leave empty for all)',
    includeText: 'Include columns that are not numbers',
    x: 'X axis',
    y: 'Y axis',
    color: 'Color by (optional)',
    plotTitle: 'Title (optional)',
    xLabel: 'X axis label (optional)',
    yLabel: 'Y axis label (optional)',
    outcome: 'Outcome',
    predictors: 'Predictors',
    asCategory: 'treat as categories'
  },
  kinds: {
    number: 'number',
    text: 'text',
    boolean: 'true/false',
    date: 'date'
  },
  missing: (n: number) => `${n} missing`,
  skippedColumns: (names: string) =>
    `Not listed, because the name is repeated or is not text: ${names}. Rename these columns to use them.`,

  errors: {
    noFile: 'Choose a file.',
    noVariable: 'Write a name for the DataFrame.',
    badVariable: (name: string) =>
      `"${name}" cannot be a Python name. Use letters, numbers and _, and do not start with a number.`,
    reservedVariable: (name: string) =>
      `"${name}" already has a meaning in Python or in this course. Choose another name.`,
    noFrame: 'Choose a DataFrame.',
    noX: 'Choose a column for the X axis.',
    noY: 'Choose a column for the Y axis.',
    noOutcome: 'Choose an outcome.',
    noPredictors: 'Choose at least one predictor.',
    unknownColumn: (name: string) =>
      `The column "${name}" is no longer in the DataFrame. Choose again.`,
    notNumeric: (name: string, kind: string) =>
      `"${name}" has type ${kind}, but a number is needed here.`,
    allMissing: (name: string) => `"${name}" has no values: all are missing.`,
    sameColumns: 'X and Y are the same column. Choose two different ones.',
    outcomeIsPredictor: (name: string) =>
      `"${name}" is the outcome, so it cannot also be a predictor.`,
    datePredictor: (name: string) =>
      `"${name}" is a date. Create a number or a category from it first.`
  },

  comments: {
    readCsv: 'Read the CSV file into a DataFrame',
    showRows: 'Show the first rows to check that it was read correctly',
    describe: 'Summary statistics: count, mean, spread and quartiles',
    describeAll:
      'Summary statistics; NaN means that a statistic does not apply to that column',
    scatter: 'Scatter plot: each point is one row',
    scatterMissing: 'Rows with missing values in these columns are not drawn',
    regression: 'Linear regression: outcome ~ predictors',
    category: 'C() treats a variable as categories',
    quote:
      'Q() is needed when a column name has spaces or symbols, or is a Python word',
    regressionMissing:
      'Rows with missing values are left out: compare "No. Observations" with your number of rows'
  }
};
