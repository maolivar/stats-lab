import { strings } from '../strings';
import {
  formulaName,
  isIdentifier,
  isReserved,
  pyList,
  pyString
} from './python';
import { IColumn, IFrame, Result } from './types';

const { errors: E, comments: C } = strings;

/** Finds columns in a frame and collects messages about the ones that do not fit. */
class Checker {
  readonly errors: string[] = [];
  constructor(private frame: IFrame) {}

  column(name: string, ifEmpty: string): IColumn | undefined {
    if (!name) {
      this.errors.push(ifEmpty);
      return undefined;
    }
    const column = this.frame.columns.find(c => c.name === name);
    if (!column) {
      this.errors.push(E.unknownColumn(name));
    } else if (this.frame.rows > 0 && column.missing === this.frame.rows) {
      this.errors.push(E.allMissing(name));
    }
    return column;
  }

  number(name: string, ifEmpty: string): IColumn | undefined {
    const column = this.column(name, ifEmpty);
    if (column && column.kind !== 'number') {
      this.errors.push(E.notNumeric(name, strings.kinds[column.kind]));
    }
    return column;
  }
}

function hasMissing(columns: (IColumn | undefined)[]): boolean {
  return columns.some(c => c !== undefined && c.missing > 0);
}

export interface IReadCsv {
  path: string;
  variable: string;
}

export function readCsv({ path, variable }: IReadCsv): Result {
  const errors: string[] = [];
  const name = variable.trim();
  if (!path) {
    errors.push(E.noFile);
  }
  if (!name) {
    errors.push(E.noVariable);
  } else if (isReserved(name)) {
    errors.push(E.reservedVariable(name));
  } else if (!isIdentifier(name)) {
    errors.push(E.badVariable(name));
  }
  if (errors.length) {
    return { errors };
  }
  return {
    code: [
      'import pandas as pd',
      '',
      `# ${C.readCsv}`,
      `${name} = pd.read_csv(${pyString(path)})`,
      '',
      `# ${C.showRows}`,
      `${name}.head()`
    ].join('\n')
  };
}

export interface IDescribe {
  frame?: IFrame;
  columns: string[];
  includeText: boolean;
}

export function describe({ frame, columns, includeText }: IDescribe): Result {
  if (!frame) {
    return { errors: [E.noFrame] };
  }
  const unknown = columns.filter(
    name => !frame.columns.some(c => c.name === name)
  );
  if (unknown.length) {
    return { errors: unknown.map(E.unknownColumn) };
  }
  const data = columns.length
    ? `${frame.name}[${pyList(columns)}]`
    : frame.name;
  return {
    code: [
      `# ${includeText ? C.describeAll : C.describe}`,
      `${data}.describe(${includeText ? 'include="all"' : ''})`
    ].join('\n')
  };
}

export interface IScatter {
  frame?: IFrame;
  x: string;
  y: string;
  color: string;
  title: string;
  xLabel: string;
  yLabel: string;
}

export function scatter(o: IScatter): Result {
  if (!o.frame) {
    return { errors: [E.noFrame] };
  }
  const check = new Checker(o.frame);
  const used = [check.number(o.x, E.noX), check.number(o.y, E.noY)];
  if (o.color) {
    used.push(check.column(o.color, ''));
  }
  if (o.x && o.x === o.y) {
    check.errors.push(E.sameColumns);
  }
  if (check.errors.length) {
    return { errors: check.errors };
  }
  const args = [
    `data=${o.frame.name}`,
    `x=${pyString(o.x)}`,
    `y=${pyString(o.y)}`
  ];
  if (o.color) {
    args.push(`hue=${pyString(o.color)}`);
  }
  const lines = [
    'import matplotlib.pyplot as plt',
    'import seaborn as sns',
    '',
    `# ${C.scatter}`
  ];
  if (hasMissing(used)) {
    lines.push(`# ${C.scatterMissing}`);
  }
  lines.push(`sns.scatterplot(${args.join(', ')})`);
  if (o.title.trim()) {
    lines.push(`plt.title(${pyString(o.title.trim())})`);
  }
  if (o.xLabel.trim()) {
    lines.push(`plt.xlabel(${pyString(o.xLabel.trim())})`);
  }
  if (o.yLabel.trim()) {
    lines.push(`plt.ylabel(${pyString(o.yLabel.trim())})`);
  }
  lines.push('plt.show()');
  return { code: lines.join('\n') };
}

export interface IPredictor {
  name: string;
  /** Treat a number as categories. Text and true/false always are. */
  asCategory: boolean;
}

export interface ILinearRegression {
  frame?: IFrame;
  outcome: string;
  predictors: IPredictor[];
}

export function linearRegression(o: ILinearRegression): Result {
  if (!o.frame) {
    return { errors: [E.noFrame] };
  }
  const check = new Checker(o.frame);
  const used = [check.number(o.outcome, E.noOutcome)];
  if (!o.predictors.length) {
    check.errors.push(E.noPredictors);
  }
  const terms = o.predictors.map(({ name, asCategory }) => {
    const column = check.column(name, E.noPredictors);
    used.push(column);
    if (name === o.outcome) {
      check.errors.push(E.outcomeIsPredictor(name));
    }
    if (column?.kind === 'date') {
      check.errors.push(E.datePredictor(name));
    }
    const term = formulaName(name);
    return asCategory || column?.kind !== 'number' ? `C(${term})` : term;
  });
  if (check.errors.length) {
    return { errors: check.errors };
  }
  const formula = `${formulaName(o.outcome)} ~ ${terms.join(' + ')}`;
  const lines = [
    'import statsmodels.formula.api as smf',
    '',
    `# ${C.regression}`
  ];
  if (terms.some(term => term.startsWith('C('))) {
    lines.push(`# ${C.category}`);
  }
  if (
    [o.outcome, ...o.predictors.map(p => p.name)].some(n => !isIdentifier(n))
  ) {
    lines.push(`# ${C.quote}`);
  }
  if (hasMissing(used)) {
    lines.push(`# ${C.regressionMissing}`);
  }
  lines.push(
    `model = smf.ols(${pyString(formula)}, data=${o.frame.name}).fit()`,
    'model.summary()'
  );
  return { code: lines.join('\n') };
}
