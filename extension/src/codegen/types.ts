export type ColumnKind = 'number' | 'text' | 'boolean' | 'date';

export interface IColumn {
  name: string;
  kind: ColumnKind;
  missing: number;
}

export interface IFrame {
  name: string;
  rows: number;
  columns: IColumn[];
  /** Columns the sidebar cannot offer: repeated names or names that are not text. */
  skipped: string[];
}

/** Either code to insert, or messages that explain what to fix in the form. */
export type Result = { code: string } | { errors: string[] };
