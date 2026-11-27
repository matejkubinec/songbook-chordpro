import { GridRow } from '../types';
import { parseSections } from './sections';

const getGrid = (content: string) => {
  const section = parseSections(content)[0];

  if (section.type !== 'grid') {
    throw new Error('Expected grid section');
  }

  return section;
};

describe('Grid sections:', () => {
  it('parses simple grid with legacy shape', () => {
    const grid = getGrid(`
{start_of_grid 4x4}
| C | G | B | F |
{end_of_grid}
`.trim());

    const expectedRows: GridRow[] = [
      {
        measures: [
          {
            startBar: { symbol: '|' },
            cells: [{ type: 'chord', chord: 'C' }],
          },
          {
            startBar: { symbol: '|' },
            cells: [{ type: 'chord', chord: 'G' }],
          },
          {
            startBar: { symbol: '|' },
            cells: [{ type: 'chord', chord: 'B' }],
          },
          {
            startBar: { symbol: '|' },
            cells: [{ type: 'chord', chord: 'F' }],
            endBar: { symbol: '|' },
          },
        ],
      },
    ];

    expect(grid.label).toBeUndefined();
    expect(grid.shape).toEqual({
      cells: 16,
      bars: 4,
      beats: 4,
      raw: '4x4',
    });
    expect(grid.rows).toEqual(expectedRows);
  });

  it('parses multi-row grid with placeholders and double bars', () => {
    const grid = getGrid(`
{start_of_grid}
|| Am . . . | C . . . | D  . . . | F  . . . |
|  Am . . . | C . . . | E  . . . | E  . . . |
|  Am . . . | C . . . | D  . . . | F  . . . |
|  Am . . . | E . . . | Am . . . | Am . . . ||
{end_of_grid}
`.trim());

    expect(grid.rows).toHaveLength(4);
    expect(grid.rows[0].measures).toHaveLength(4);
    expect(grid.rows[0].measures[0]).toEqual({
      startBar: { symbol: '||' },
      cells: [
        { type: 'chord', chord: 'Am' },
        { type: 'space', symbol: '.' },
        { type: 'space', symbol: '.' },
        { type: 'space', symbol: '.' },
      ],
    });
    expect(grid.rows[3].measures[3].endBar).toEqual({ symbol: '||' });
  });

  it('parses abbreviated directives', () => {
    const grid = getGrid(`
{sog}
| C |
{eog}
`.trim());

    expect(grid.rows).toEqual([
      {
        measures: [
          {
            startBar: { symbol: '|' },
            cells: [{ type: 'chord', chord: 'C' }],
            endBar: { symbol: '|' },
          },
        ],
      },
    ]);
  });

  it('parses attribute syntax for shape and label', () => {
    const [doubleQuoted, singleQuoted] = parseSections(`
{start_of_grid shape="1+4x4+2" label="Intro"}
| C . . . |
{end_of_grid}
{sog label='Outro' shape='1+16+1'}
| G . . . |
{end_of_grid}
`);

    expect(doubleQuoted.type).toBe('grid');
    if (doubleQuoted.type === 'grid') {
      expect(doubleQuoted.label).toBe('Intro');
      expect(doubleQuoted.shape).toEqual({
        cells: 16,
        bars: 4,
        beats: 4,
        leftMargin: 1,
        rightMargin: 2,
        raw: '1+4x4+2',
      });
    }

    expect(singleQuoted.type).toBe('grid');
    if (singleQuoted.type === 'grid') {
      expect(singleQuoted.label).toBe('Outro');
      expect(singleQuoted.shape).toEqual({
        cells: 16,
        leftMargin: 1,
        rightMargin: 1,
        raw: '1+16+1',
      });
    }
  });

  it('parses colon labels, shape-only values, and combined legacy shape + label', () => {
    const [labeled, shaped, combined] = parseSections(`
{start_of_grid: Intro}
| C |
{end_of_grid}
{start_of_grid: 4x4+1}
| G |
{end_of_grid}
{start_of_grid: 1+4x4 Verse Grid}
| Am |
{end_of_grid}
`);

    expect(labeled.type === 'grid' ? labeled.label : undefined).toBe('Intro');
    expect(labeled.type === 'grid' ? labeled.shape : undefined).toBeUndefined();

    expect(shaped.type === 'grid' ? shaped.label : undefined).toBeUndefined();
    expect(shaped.type === 'grid' ? shaped.shape : undefined).toEqual({
      cells: 16,
      bars: 4,
      beats: 4,
      rightMargin: 1,
      raw: '4x4+1',
    });

    expect(combined.type === 'grid' ? combined.label : undefined).toBe(
      'Verse Grid'
    );
    expect(combined.type === 'grid' ? combined.shape : undefined).toEqual({
      cells: 16,
      bars: 4,
      beats: 4,
      leftMargin: 1,
      raw: '1+4x4',
    });
  });

  it('parses left and right margins, barless text rows, and comments', () => {
    const grid = getGrid(`
{start_of_grid shape="1+4x4+1"}
# source comment ignored
Intro   |: Am . . . | C . . . :| Play 2x
{comment: Bridge transition}
Slowly fade out
Coda    |  Am . . . ||.
{end_of_grid}
`.trim());

    expect(grid.rows).toEqual([
      {
        leftMargin: 'Intro',
        rightMargin: 'Play 2x',
        measures: [
          {
            startBar: { symbol: '|:' },
            cells: [
              { type: 'chord', chord: 'Am' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
            ],
          },
          {
            startBar: { symbol: '|' },
            cells: [
              { type: 'chord', chord: 'C' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
            ],
            endBar: { symbol: ':|' },
          },
        ],
      },
      {
        measures: [],
        comment: 'Bridge transition',
      },
      {
        measures: [],
        leftMargin: 'Slowly fade out',
      },
      {
        leftMargin: 'Coda',
        measures: [
          {
            startBar: { symbol: '|' },
            cells: [
              { type: 'chord', chord: 'Am' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
              { type: 'space', symbol: '.' },
            ],
            endBar: { symbol: '||.' },
          },
        ],
      },
    ]);
  });

  it('parses reference-style barlines, voltas, repeats, subdivisions, and annotations', () => {
    const grid = getGrid(`
{start_of_grid}
|: C~G . / | % *Fine | %% C~. |1 D~C :|2> |.
{ Am . . . }
{end_of_grid}
`.trim());

    expect(grid.rows[0]).toEqual({
      measures: [
        {
          startBar: { symbol: '|:' },
          cells: [
            { type: 'chords', chords: ['C', 'G'] },
            { type: 'space', symbol: '.' },
            { type: 'slash', symbol: '/' },
          ],
        },
        {
          startBar: { symbol: '|' },
          cells: [
            { type: 'repeat1', symbol: '%' },
            { type: 'annotation', text: 'Fine' },
          ],
        },
        {
          startBar: { symbol: '|' },
          cells: [
            { type: 'repeat2', symbol: '%%' },
            { type: 'chords', chords: ['C', '.'] },
          ],
        },
        {
          startBar: { symbol: '|', volta: '1' },
          cells: [{ type: 'chords', chords: ['D', 'C'] }],
        },
        {
          startBar: { symbol: ':|', volta: '2', align: true },
          cells: [],
          endBar: { symbol: '|.' },
        },
      ],
    });

    expect(grid.rows[1]).toEqual({
      measures: [
        {
          startBar: { symbol: '{' },
          cells: [
            { type: 'chord', chord: 'Am' },
            { type: 'space', symbol: '.' },
            { type: 'space', symbol: '.' },
            { type: 'space', symbol: '.' },
          ],
          endBar: { symbol: '}' },
        },
      ],
    });
  });

  it('keeps line sections and grid sections on their own shapes', () => {
    const sections = parseSections(`
{start_of_verse}
Verse text
{end_of_verse}
{start_of_grid}
| C |
{end_of_grid}
`.trim());

    const [verse, grid] = sections;

    expect(verse.type).toBe('verse');
    expect('lines' in verse).toBe(true);
    expect('rows' in verse).toBe(false);

    expect(grid.type).toBe('grid');
    expect('rows' in grid).toBe(true);
    expect('lines' in grid).toBe(false);
  });
});
