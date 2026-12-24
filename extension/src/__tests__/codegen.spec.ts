import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import {
  describe as describeData,
  linearRegression,
  readCsv,
  scatter
} from '../codegen/actions';
import { formulaName, isIdentifier, pyString } from '../codegen/python';
import { Result } from '../codegen/types';
import { strings } from '../strings';
import { awkward, cases, sales } from './cases';

const E = strings.errors;
const errors = (r: Result) => ('errors' in r ? r.errors : []);
const noText = { color: '', title: '', xLabel: '', yLabel: '' };

describe('python helpers', () => {
  it('recognizes Python names', () => {
    expect(['a', 'año', '_x1'].every(isIdentifier)).toBe(true);
    expect(['1a', 'a b', 'class', '', 'a-b'].some(isIdentifier)).toBe(false);
  });
  it('escapes strings', () => {
    expect(pyString('a"b\\c\n')).toBe('"a\\"b\\\\c\\n"');
  });
  it('quotes only the formula names that need it', () => {
    expect(formulaName('región')).toBe('región');
    expect(formulaName('ad spend')).toBe("Q('ad spend')");
    expect(formulaName('class')).toBe("Q('class')");
  });
});

describe('generated code', () => {
  it.each(Object.entries(cases))('%s', (_, result) => {
    expect(errors(result)).toEqual([]);
    expect(result).toMatchSnapshot();
  });
  it('is saved for the Python tests', () => {
    const folder = join(__dirname, '../../../tests/generated');
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'cases.json'), JSON.stringify(cases, null, 2));
  });
});

describe('messages', () => {
  it('asks for what is missing', () => {
    expect(errors(readCsv({ path: '', variable: ' ' }))).toEqual([
      E.noFile,
      E.noVariable
    ]);
    expect(
      errors(
        describeData({ frame: undefined, columns: [], includeText: false })
      )
    ).toEqual([E.noFrame]);
    expect(errors(scatter({ ...noText, frame: sales, x: '', y: '' }))).toEqual([
      E.noX,
      E.noY
    ]);
    expect(
      errors(linearRegression({ frame: sales, outcome: '', predictors: [] }))
    ).toEqual([E.noOutcome, E.noPredictors]);
  });
  it('rejects DataFrame names that are invalid or taken', () => {
    const name = (variable: string) =>
      errors(readCsv({ path: 'a.csv', variable }));
    expect(name('my data')).toEqual([E.badVariable('my data')]);
    expect(name('class')).toEqual([E.reservedVariable('class')]);
    expect(name('pd')).toEqual([E.reservedVariable('pd')]);
  });
  it('explains wrong types, repeated, empty and unknown columns', () => {
    expect(
      errors(scatter({ ...noText, frame: sales, x: 'región', y: 'sales' }))
    ).toEqual([E.notNumeric('región', 'text')]);
    expect(
      errors(scatter({ ...noText, frame: sales, x: 'sales', y: 'sales' }))
    ).toEqual([E.sameColumns]);
    expect(
      errors(scatter({ ...noText, frame: awkward, x: 'empty', y: 'año' }))
    ).toEqual([E.allMissing('empty')]);
    expect(
      errors(scatter({ ...noText, frame: sales, x: 'gone', y: 'sales' }))
    ).toEqual([E.unknownColumn('gone')]);
    const model = (name: string) =>
      errors(
        linearRegression({
          frame: awkward,
          outcome: 'año',
          predictors: [{ name, asCategory: false }]
        })
      );
    expect(model('año')).toEqual([E.outcomeIsPredictor('año')]);
    expect(model('when')).toEqual([E.datePredictor('when')]);
  });
});
