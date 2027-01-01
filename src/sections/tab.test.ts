import parseSong from '../song';
import { Section } from '../types';
import { parseSections } from './sections';

type TabSection = Extract<Section, { type: 'tab' }>;

const parseTabSections = (content: string): TabSection[] =>
  parseSections(content).map((section) => {
    if (section.type !== 'tab') {
      throw new Error(`Expected tab section, got ${section.type}`);
    }

    return section;
  });

describe('Tab sections:', () => {
  it('parses start_of_tab / end_of_tab and preserves verbatim tab lines', () => {
    const content = `
{start_of_tab}
  e|---0---2---3---|
  B|---1---3---0---|
  G|---0---2---0---|
  D|---2---0---0---|
  A|---3-------2---|
  E|-----------3---|
{end_of_tab}
`.trim();

    const sections = parseTabSections(content);

    expect(sections).toEqual([
      {
        type: 'tab',
        title: undefined,
        lines: [
          '  e|---0---2---3---|',
          '  B|---1---3---0---|',
          '  G|---0---2---0---|',
          '  D|---2---0---0---|',
          '  A|---3-------2---|',
          '  E|-----------3---|',
        ],
      },
    ]);
  });

  it('parses short sot / eot directives with title', () => {
    const content = `
{sot: Main riff}
e|---0h2p0---|
B|---------3-|
{eot}
`.trim();

    const sections = parseTabSections(content);

    expect(sections).toEqual([
      {
        type: 'tab',
        title: 'Main riff',
        lines: ['e|---0h2p0---|', 'B|---------3-|'],
      },
    ]);
  });

  it('parses title containing colons and label attribute', () => {
    const withColon = parseTabSections(`
{start_of_tab: Intro: Acoustic}
e|--0--|
{end_of_tab}
`.trim());

    expect(withColon[0].title).toBe('Intro: Acoustic');

    const withLabel = parseTabSections(`
{start_of_tab label="Solo"}
e|--5--7--|
{end_of_tab}
`.trim());

    expect(withLabel[0].title).toBe('Solo');
  });

  it('trims leading/trailing blank lines while preserving internal blank lines', () => {
    const content = [
      '{start_of_tab: Riff}',
      '',
      'e|--0--2--|',
      'B|--1--3--|',
      '',
      'e|--3--5--|',
      'B|--0--1--|',
      '',
      '{end_of_tab}',
    ].join('\n');

    const sections = parseTabSections(content);

    expect(sections).toEqual([
      {
        type: 'tab',
        title: 'Riff',
        lines: ['e|--0--2--|', 'B|--1--3--|', '', 'e|--3--5--|', 'B|--0--1--|'],
      },
    ]);
  });

  it('strips trailing CR characters from CRLF inputs', () => {
    const content = '{start_of_tab: Intro}\r\ne|--0--|\r\nB|--1--|\r\n{end_of_tab}';

    const sections = parseTabSections(content);

    expect(sections).toEqual([
      {
        type: 'tab',
        title: 'Intro',
        lines: ['e|--0--|', 'B|--1--|'],
      },
    ]);
  });

  it('handles empty tab blocks', () => {
    const sections = parseTabSections('{start_of_tab}\n{end_of_tab}');

    expect(sections).toEqual([
      {
        type: 'tab',
        title: undefined,
        lines: [],
      },
    ]);
  });

  it('does not treat brackets inside tabs as chords in parseSong', () => {
    const song = parseSong(`
{start_of_verse: Verse}
[Am][C]
{end_of_verse}
{start_of_tab: Riff}
[G] e|--0--2--3--|
[Em] B|--1--3--0--|
{end_of_tab}
`.trim());

    expect(song.sections.map((section) => section.type)).toEqual([
      'verse',
      'tab',
    ]);
    expect(song.chords).toEqual(['Am', 'C']);
  });
});
