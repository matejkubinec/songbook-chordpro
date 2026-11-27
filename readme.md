# Songbook Chordpro

Simple typescript library for parsing songs in chordpro format.  
You can view the package on [npm](https://npmjs.com/package/songbook-chordpro).

For a react component that uses the library see: [songbook-chordpro-view](https://github.com/matejkubinec/songbook-chordpro-view).

## Installation

Using npm:

```bash
npm i songbook-chordpro
```

Using yarn:

```bash
yarn add songbook-chordpro

```

## Usage

To parse the chordpro string to a common format use:

```ts
import parseSong from 'songbook-chordpro';

const content = '...chordpro string';

const song = parseSong(content);
```

### Grid sections

ChordPro grid environments (`{start_of_grid}` / `{sog}` … `{end_of_grid}` / `{eog}`) are parsed as structured `grid` sections with optional `label`, `shape`, row margins, comments, and `measures` containing `startBar`, `cells`, and `endBar`:

```ts
import parseSong from 'songbook-chordpro';

const song = parseSong(`
{start_of_grid shape="1+4x4+1" label="Intro"}
A |: Am . . . | C~G . / . :| 2x
{end_of_grid}
`.trim());

const grid = song.sections[0];

if (grid.type === 'grid') {
  console.log(grid.label);
  // 'Intro'

  console.log(grid.shape);
  // { cells: 16, bars: 4, beats: 4, leftMargin: 1, rightMargin: 1, raw: '1+4x4+1' }

  console.log(grid.rows[0]);
  // {
  //   leftMargin: 'A',
  //   rightMargin: '2x',
  //   measures: [
  //     {
  //       startBar: { symbol: '|:' },
  //       cells: [
  //         { type: 'chord', chord: 'Am' },
  //         { type: 'space', symbol: '.' },
  //         { type: 'space', symbol: '.' },
  //         { type: 'space', symbol: '.' },
  //       ],
  //     },
  //     {
  //       startBar: { symbol: '|' },
  //       cells: [
  //         { type: 'chords', chords: ['C', 'G'] },
  //         { type: 'space', symbol: '.' },
  //         { type: 'slash', symbol: '/' },
  //         { type: 'space', symbol: '.' },
  //       ],
  //       endBar: { symbol: ':|' },
  //     },
  //   ],
  // }
}
```

## License

[MIT](./license.txt)
