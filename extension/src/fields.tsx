import * as React from 'react';
import { IColumn, IFrame, Result } from './codegen/types';
import { strings } from './strings';

export interface IOption {
  value: string;
  label: string;
}

export function columnLabel(column: IColumn): string {
  const missing = column.missing ? `, ${strings.missing(column.missing)}` : '';
  return `${column.name} (${strings.kinds[column.kind]}${missing})`;
}

export function columnOptions(frame?: IFrame): IOption[] {
  return (frame?.columns ?? []).map(column => ({
    value: column.name,
    label: columnLabel(column)
  }));
}

export function Select(props: {
  label: string;
  value: string;
  options: IOption[];
  empty?: string;
  onChange: (value: string) => void;
}): JSX.Element {
  const known = props.options.some(o => o.value === props.value);
  return (
    <label className="sl-Field">
      <span>{props.label}</span>
      <select
        aria-label={props.label}
        value={known ? props.value : ''}
        onChange={e => props.onChange(e.target.value)}
      >
        <option value="">{props.empty ?? strings.choose}</option>
        {props.options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextInput(props: {
  label: string;
  value: string;
  hint?: string;
  onChange: (value: string) => void;
}): JSX.Element {
  return (
    <label className="sl-Field">
      <span>{props.label}</span>
      <input
        type="text"
        aria-label={props.label}
        value={props.value}
        placeholder={props.hint}
        spellCheck={false}
        onChange={e => props.onChange(e.target.value)}
      />
    </label>
  );
}

export function Checkbox(props: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): JSX.Element {
  return (
    <label className="sl-Check">
      <input
        type="checkbox"
        checked={props.checked}
        onChange={e => props.onChange(e.target.checked)}
      />
      <span>{props.label}</span>
    </label>
  );
}

/** One action: its fields, the insert button and any messages. */
export function ActionForm(props: {
  title: string;
  generate: () => Result;
  onInsert: (code: string) => void;
  children: React.ReactNode;
}): JSX.Element {
  const [messages, setMessages] = React.useState<string[]>([]);
  const [done, setDone] = React.useState(false);
  const clear = () => {
    setMessages([]);
    setDone(false);
  };
  return (
    <details className="sl-Action">
      <summary>{props.title}</summary>
      <form
        onChange={clear}
        onSubmit={event => {
          event.preventDefault();
          const result = props.generate();
          if ('errors' in result) {
            setDone(false);
            setMessages(result.errors);
          } else {
            setMessages([]);
            setDone(true);
            props.onInsert(result.code);
          }
        }}
      >
        {props.children}
        <button type="submit" className="jp-mod-styled jp-mod-accept">
          {strings.insert}
        </button>
        <div role="status">
          {messages.map(message => (
            <p key={message} className="sl-Error">
              {message}
            </p>
          ))}
          {done && <p className="sl-Note">{strings.inserted}</p>}
        </div>
      </form>
    </details>
  );
}
