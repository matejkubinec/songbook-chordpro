import {
  GridBar,
  GridBarSymbol,
  GridCell,
  GridMeasure,
  GridRow,
  GridShape,
} from '../types';

const BAR_SYMBOLS = new Set<string>([
  '|',
  '||',
  '|.',
  '||.',
  '|:',
  ':|',
  ':|:',
  '{',
  '}',
]);

const VOLTA_BAR_REGEX = /^(:?\|)(\d+)(>?)$/;
const GRID_HEADER_REGEX = /^\{(?:start_of_grid|sog)(?:\s*:\s*|\s+)?(.*?)\}$/i;
const GRID_SHAPE_REGEX = /^(?:(\d+)\+)?(\d+)(?:x(\d+))?(?:\+(\d+))?$/;
const COMMENT_DIRECTIVE_REGEX =
  /^\{(?:comment|c|comment_italic|ci|comment_box|cb)\s*:\s*(.*?)\}$/i;
const ATTRIBUTE_REGEX = /\b(shape|label)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

export const parseGridHeader = (
  line: string
): { label?: string; shape?: GridShape } => {
  const match = line.trim().match(GRID_HEADER_REGEX);
  const rawArgs = match?.[1]?.trim();

  if (!rawArgs) {
    return {};
  }

  let shape: GridShape | undefined;
  let label: string | undefined;
  let hasAttributes = false;

  const remainder = rawArgs
    .replace(ATTRIBUTE_REGEX, (_full, key: string, dq?: string, sq?: string) => {
      hasAttributes = true;
      const val = (dq ?? sq ?? '').trim();
      const lowerKey = key.toLowerCase();

      if (lowerKey === 'shape') {
        shape = parseGridShape(val);
      } else if (lowerKey === 'label' && val) {
        label = val;
      }

      return '';
    })
    .trim();

  if (remainder) {
    const parts = remainder.split(/\s+/);
    const maybeShape = parseGridShape(parts[0]);

    if (!shape && maybeShape) {
      shape = maybeShape;
      const restLabel = parts.slice(1).join(' ').trim();
      if (!label && restLabel) {
        label = restLabel;
      }
    } else if (!label && !hasAttributes) {
      label = remainder;
    } else if (!label && remainder) {
      label = remainder;
    }
  }

  return {
    ...(label ? { label } : {}),
    ...(shape ? { shape } : {}),
  };
};

export const parseGridShape = (value: string): GridShape | undefined => {
  const trimmed = value.trim();
  const match = trimmed.match(GRID_SHAPE_REGEX);

  if (!match) {
    return undefined;
  }

  const [, leftStr, firstStr, secondStr, rightStr] = match;
  const first = Number(firstStr);
  const second = secondStr !== undefined ? Number(secondStr) : undefined;
  const leftMargin = leftStr !== undefined ? Number(leftStr) : undefined;
  const rightMargin = rightStr !== undefined ? Number(rightStr) : undefined;

  const bars = second !== undefined ? first : undefined;
  const beats = second;
  const cells = second !== undefined ? first * second : first;

  return {
    cells,
    ...(bars !== undefined ? { bars } : {}),
    ...(beats !== undefined ? { beats } : {}),
    ...(leftMargin !== undefined ? { leftMargin } : {}),
    ...(rightMargin !== undefined ? { rightMargin } : {}),
    raw: trimmed,
  };
};

export const parseGridRows = (lines: string[]): GridRow[] => {
  const rows: GridRow[] = [];

  for (const line of lines) {
    const row = parseGridRow(line);
    if (row) {
      rows.push(row);
    }
  }

  return rows;
};

const parseGridRow = (line: string): GridRow | undefined => {
  const trimmed = line.trim();

  if (!trimmed || trimmed.startsWith('#')) {
    return undefined;
  }

  const commentMatch = trimmed.match(COMMENT_DIRECTIVE_REGEX);
  if (commentMatch) {
    const comment = commentMatch[1].trim();
    return comment ? { measures: [], comment } : undefined;
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const barIndices: number[] = [];

  tokens.forEach((token, index) => {
    if (isBarToken(token)) {
      barIndices.push(index);
    }
  });

  if (barIndices.length === 0) {
    return {
      measures: [],
      leftMargin: trimmed,
    };
  }

  const firstBar = barIndices[0];
  const lastBar = barIndices[barIndices.length - 1];
  const leftMargin =
    firstBar > 0 ? tokens.slice(0, firstBar).join(' ') : undefined;

  if (barIndices.length === 1) {
    const cells = tokens.slice(firstBar + 1).map(parseGridCell);
    return {
      ...(leftMargin ? { leftMargin } : {}),
      measures: [
        {
          startBar: parseBarToken(tokens[firstBar]),
          cells,
        },
      ],
    };
  }

  const rightMargin =
    lastBar < tokens.length - 1
      ? tokens.slice(lastBar + 1).join(' ')
      : undefined;

  const measures: GridMeasure[] = [];

  for (let i = 0; i < barIndices.length - 1; i++) {
    const startIdx = barIndices[i];
    const nextIdx = barIndices[i + 1];
    const isLastMeasure = i === barIndices.length - 2;

    measures.push({
      startBar: parseBarToken(tokens[startIdx]),
      cells: tokens.slice(startIdx + 1, nextIdx).map(parseGridCell),
      ...(isLastMeasure ? { endBar: parseBarToken(tokens[lastBar]) } : {}),
    });
  }

  return {
    ...(leftMargin ? { leftMargin } : {}),
    ...(rightMargin ? { rightMargin } : {}),
    measures,
  };
};

const isBarToken = (token: string): boolean =>
  BAR_SYMBOLS.has(token) || VOLTA_BAR_REGEX.test(token);

const parseBarToken = (token: string): GridBar => {
  const volta = token.match(VOLTA_BAR_REGEX);

  if (volta) {
    return {
      symbol: volta[1] as GridBarSymbol,
      volta: volta[2],
      ...(volta[3] ? { align: true } : {}),
    };
  }

  return { symbol: token as GridBarSymbol };
};

const parseGridCell = (token: string): GridCell => {
  if (token === '.') {
    return { type: 'space', symbol: '.' };
  }

  if (token === '/') {
    return { type: 'slash', symbol: '/' };
  }

  if (token === '%') {
    return { type: 'repeat1', symbol: '%' };
  }

  if (token === '%%') {
    return { type: 'repeat2', symbol: '%%' };
  }

  if (token.startsWith('*') && token.length > 1) {
    return { type: 'annotation', text: token.slice(1) };
  }

  if (token.includes('~')) {
    return {
      type: 'chords',
      chords: token.split('~').filter(Boolean),
    };
  }

  return { type: 'chord', chord: token };
};
