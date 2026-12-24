import {
  describe as describeData,
  linearRegression,
  readCsv,
  scatter
} from '../codegen/actions';
import { IFrame, Result } from '../codegen/types';

/** The course dataset, as the sidebar sees it. */
export const sales: IFrame = {
  name: 'sales_data',
  rows: 200,
  skipped: [],
  columns: [
    { name: 'store_id', kind: 'number', missing: 0 },
    { name: 'región', kind: 'text', missing: 0 },
    { name: 'ad spend', kind: 'number', missing: 9 },
    { name: 'price', kind: 'number', missing: 0 },
    { name: 'sales', kind: 'number', missing: 5 }
  ]
};

/** Names chosen to break naive quoting. tests/python builds the same table. */
export const awkward: IFrame = {
  name: 'awkward',
  rows: 12,
  skipped: [],
  columns: [
    { name: `it's "odd"`, kind: 'number', missing: 0 },
    { name: 'back\\slash', kind: 'number', missing: 0 },
    { name: 'class', kind: 'text', missing: 0 },
    { name: 'año', kind: 'number', missing: 0 },
    { name: 'yes/no', kind: 'boolean', missing: 0 },
    { name: 'when', kind: 'date', missing: 0 },
    { name: 'empty', kind: 'number', missing: 12 }
  ]
};

const plain = { color: '', title: '', xLabel: '', yLabel: '' };
const as = (name: string, asCategory = false) => ({ name, asCategory });

/** Every case here is also run in Python: see tests/python/test_generated.py. */
export const cases: Record<string, Result> = {
  read_csv: readCsv({ path: 'data/store_sales.csv', variable: 'sales_data' }),
  describe: describeData({ frame: sales, columns: [], includeText: false }),
  describe_columns: describeData({
    frame: sales,
    columns: ['ad spend', 'región'],
    includeText: true
  }),
  scatter: scatter({ ...plain, frame: sales, x: 'ad spend', y: 'sales' }),
  scatter_options: scatter({
    frame: sales,
    x: 'ad spend',
    y: 'sales',
    color: 'región',
    title: 'Sales and "ads"',
    xLabel: 'Advertising',
    yLabel: 'Sales'
  }),
  regression: linearRegression({
    frame: sales,
    outcome: 'sales',
    predictors: [as('ad spend')]
  }),
  regression_category: linearRegression({
    frame: sales,
    outcome: 'sales',
    predictors: [as('ad spend'), as('price'), as('región')]
  }),
  awkward_scatter: scatter({
    ...plain,
    frame: awkward,
    x: `it's "odd"`,
    y: 'back\\slash',
    color: 'class'
  }),
  awkward_regression: linearRegression({
    frame: awkward,
    outcome: `it's "odd"`,
    predictors: [as('back\\slash'), as('class'), as('yes/no'), as('año', true)]
  })
};
