export type Metadata = {
  title?: string;
  subtitle?: string;
  artist?: string;
  album?: string;
  year?: string;
  key?: string;
  time?: string;
  tempo?: string;
  duration?: string;
  capo?: string;
  meta?: string;
};

export type Block = {
  chord: string;
  lyric: string;
};

export type LineType = 'mixed' | 'lyrics-only' | 'chords-only';

export type Line = {
  blocks: Block[];
  type: LineType;
};

export type GridBarSymbol =
  | '|'
  | '||'
  | '|.'
  | '||.'
  | '|:'
  | ':|'
  | ':|:'
  | '{'
  | '}';

export type GridBar = {
  symbol: GridBarSymbol;
  volta?: string;
  align?: boolean;
};

export type GridCell =
  | { type: 'chord'; chord: string }
  | { type: 'chords'; chords: string[] }
  | { type: 'space'; symbol: '.' }
  | { type: 'slash'; symbol: '/' }
  | { type: 'repeat1'; symbol: '%' }
  | { type: 'repeat2'; symbol: '%%' }
  | { type: 'annotation'; text: string };

export type GridMeasure = {
  startBar?: GridBar;
  cells: GridCell[];
  endBar?: GridBar;
};

export type GridRow = {
  measures: GridMeasure[];
  leftMargin?: string;
  rightMargin?: string;
  comment?: string;
};

export type GridShape = {
  cells: number;
  bars?: number;
  beats?: number;
  leftMargin?: number;
  rightMargin?: number;
  raw: string;
};

export type GridSection = {
  label?: string;
  shape?: GridShape;
  rows: GridRow[];
};

export type TabSection = {
  title?: string;
  lines: string[];
};

export type ChorusSection = {
  title?: string;
  lines: Line[];
};

export type VerseSection = {
  title?: string;
  lines: Line[];
};

export type BridgeSection = {
  title?: string;
  lines: Line[];
};

export type UnknownSection = {
  title?: string;
  lines: Line[];
};

export type MiscSection = {
  title?: string;
  lines: Line[];
};

export type Section =
  | ({ type: 'chorus' } & ChorusSection)
  | ({ type: 'verse' } & VerseSection)
  | ({ type: 'bridge' } & BridgeSection)
  | ({ type: 'misc' } & MiscSection)
  | ({ type: 'unknown' } & UnknownSection)
  | ({ type: 'grid' } & GridSection)
  | ({ type: 'tab' } & TabSection);

export type Song = {
  meta: Metadata;
  chords: string[];
  sections: Array<Section>;
};
