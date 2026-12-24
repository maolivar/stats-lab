import * as React from 'react';
import {
  describe,
  linearRegression,
  readCsv,
  scatter
} from './codegen/actions';
import { IFrame } from './codegen/types';
import {
  ActionForm,
  Checkbox,
  columnLabel,
  columnOptions,
  Select,
  TextInput
} from './fields';
import { strings } from './strings';

const { actions: A, fields: F } = strings;

export interface IFormProps {
  frames: IFrame[];
  files: string[];
  onInsert: (code: string) => void;
}

/** The DataFrame dropdown, shared by every form that needs one. */
function useFrame(
  frames: IFrame[],
  onChange: () => void
): [IFrame | undefined, JSX.Element] {
  const [name, setName] = React.useState('');
  const frame = frames.find(f => f.name === name);
  return [
    frame,
    <>
      <Select
        label={F.frame}
        value={name}
        options={frames.map(f => ({ value: f.name, label: f.name }))}
        onChange={value => {
          setName(value);
          onChange();
        }}
      />
      {!frames.length && <p className="sl-Note">{strings.noFrames}</p>}
      {!!frame?.skipped.length && (
        <p className="sl-Note">
          {strings.skippedColumns([...new Set(frame.skipped)].join(', '))}
        </p>
      )}
    </>
  ];
}

export function ReadCsvForm({ files, onInsert }: IFormProps): JSX.Element {
  const [path, setPath] = React.useState('');
  const [variable, setVariable] = React.useState('');
  return (
    <ActionForm
      title={A.readCsv}
      onInsert={onInsert}
      generate={() =>
        readCsv({ path: files.includes(path) ? path : '', variable })
      }
    >
      <Select
        label={F.file}
        value={path}
        options={files.map(f => ({ value: f, label: f }))}
        onChange={setPath}
      />
      <TextInput
        label={F.variable}
        value={variable}
        hint={F.variableHint}
        onChange={setVariable}
      />
    </ActionForm>
  );
}

export function DescribeForm({ frames, onInsert }: IFormProps): JSX.Element {
  const [columns, setColumns] = React.useState<string[]>([]);
  const [includeText, setIncludeText] = React.useState(false);
  const [frame, frameField] = useFrame(frames, () => setColumns([]));
  return (
    <ActionForm
      title={A.describe}
      onInsert={onInsert}
      generate={() => describe({ frame, columns, includeText })}
    >
      {frameField}
      {frame && (
        <fieldset>
          <legend>{F.columns}</legend>
          {frame.columns.map(column => (
            <Checkbox
              key={column.name}
              label={columnLabel(column)}
              checked={columns.includes(column.name)}
              onChange={checked =>
                setColumns(
                  checked
                    ? [...columns, column.name]
                    : columns.filter(name => name !== column.name)
                )
              }
            />
          ))}
        </fieldset>
      )}
      <Checkbox
        label={F.includeText}
        checked={includeText}
        onChange={setIncludeText}
      />
    </ActionForm>
  );
}

export function ScatterForm({ frames, onInsert }: IFormProps): JSX.Element {
  const [x, setX] = React.useState('');
  const [y, setY] = React.useState('');
  const [color, setColor] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [xLabel, setXLabel] = React.useState('');
  const [yLabel, setYLabel] = React.useState('');
  const [frame, frameField] = useFrame(frames, () => {
    setX('');
    setY('');
    setColor('');
  });
  const options = columnOptions(frame);
  return (
    <ActionForm
      title={A.scatter}
      onInsert={onInsert}
      generate={() => scatter({ frame, x, y, color, title, xLabel, yLabel })}
    >
      {frameField}
      <Select label={F.x} value={x} options={options} onChange={setX} />
      <Select label={F.y} value={y} options={options} onChange={setY} />
      <Select
        label={F.color}
        value={color}
        options={options}
        empty={strings.none}
        onChange={setColor}
      />
      <TextInput label={F.plotTitle} value={title} onChange={setTitle} />
      <TextInput label={F.xLabel} value={xLabel} onChange={setXLabel} />
      <TextInput label={F.yLabel} value={yLabel} onChange={setYLabel} />
    </ActionForm>
  );
}

export function LinearRegressionForm({
  frames,
  onInsert
}: IFormProps): JSX.Element {
  const [outcome, setOutcome] = React.useState('');
  const [names, setNames] = React.useState<string[]>([]);
  const [categories, setCategories] = React.useState<string[]>([]);
  const [frame, frameField] = useFrame(frames, () => {
    setOutcome('');
    setNames([]);
    setCategories([]);
  });
  const toggle = (list: string[], name: string, on: boolean) =>
    on ? [...list, name] : list.filter(item => item !== name);
  return (
    <ActionForm
      title={A.linearRegression}
      onInsert={onInsert}
      generate={() =>
        linearRegression({
          frame,
          outcome,
          predictors: names.map(name => ({
            name,
            asCategory: categories.includes(name)
          }))
        })
      }
    >
      {frameField}
      <Select
        label={F.outcome}
        value={outcome}
        options={columnOptions(frame)}
        onChange={setOutcome}
      />
      {frame && (
        <fieldset>
          <legend>{F.predictors}</legend>
          {frame.columns.map(column => (
            <React.Fragment key={column.name}>
              <Checkbox
                label={columnLabel(column)}
                checked={names.includes(column.name)}
                onChange={on => setNames(toggle(names, column.name, on))}
              />
              {column.kind === 'number' && names.includes(column.name) && (
                <div className="sl-Indent">
                  <Checkbox
                    label={F.asCategory}
                    checked={categories.includes(column.name)}
                    onChange={on =>
                      setCategories(toggle(categories, column.name, on))
                    }
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </fieldset>
      )}
    </ActionForm>
  );
}
