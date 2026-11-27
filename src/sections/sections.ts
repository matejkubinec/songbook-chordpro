import { ENVIRONMENT_DIRECTIVES, METADATA_DIRECTIVES } from '../constants';
import parseLines from '../lines';
import { Line, Section } from '../types';
import { getValueFromDirective, matchesDirective } from '../utils';
import { parseGridHeader, parseGridRows } from './grid';

type LineSection = Extract<Section, { lines: Line[] }>;

export const parseSections = (content: string): Section[] => {
  const sections: Section[] = [];
  const lines = removeMetadata(content.split('\n'));

  let current: Section = {
    type: 'unknown',
    lines: [],
  };
  let sectionLines = new Array<string>();

  for (const line of lines) {
    const isStart = isStartDirective(line);
    const isEnd = isEndDirective(line);

    if (isStart) {
      current = parseSectionContent(current, sectionLines);

      if (current && isValidSection(current)) {
        sections.push(filterSection(current));
      }

      current = createSection(line);
      sectionLines = [];
    } else if (isEnd) {
      current = parseSectionContent(current, sectionLines);

      if (current && isValidSection(current)) {
        sections.push(filterSection(current));
      }
      current = {
        type: 'unknown',
        lines: [],
      };
      sectionLines = [];
    } else {
      sectionLines.push(line);
    }
  }

  return sections;
};

const isValidSection = (section: Section) => {
  if (section.type === 'unknown') {
    return section.lines.filter((line) => line.blocks.length).length;
  }

  return true;
};

const filterSection = (section: Section): Section => {
  if (section.type === 'grid') {
    return {
      ...section,
      rows: section.rows.filter(
        (row) =>
          row.measures.length || row.leftMargin || row.rightMargin || row.comment
      ),
    };
  }

  return {
    ...section,
    lines: section.lines.filter((line) => line.blocks.length),
  };
};

const parseSectionContent = (
  section: Section,
  sectionLines: string[]
): Section => {
  if (section.type === 'grid') {
    return {
      ...section,
      rows: parseGridRows(sectionLines),
    };
  }

  return {
    ...section,
    lines: parseLines(sectionLines),
  };
};

const createSection = (line: string): Section => {
  const type = getType(line);

  if (type === 'grid') {
    const { label, shape } = parseGridHeader(line);
    return {
      ...(label ? { label } : {}),
      ...(shape ? { shape } : {}),
      type,
      rows: [],
    };
  }

  return {
    title: getValueFromDirective(line),
    type,
    lines: [],
  } as LineSection;
};

const getType = (line: string): Section['type'] => {
  if (matchesDirective(ENVIRONMENT_DIRECTIVES.GridStart, line)) {
    return 'grid';
  }

  if (matchesDirective(ENVIRONMENT_DIRECTIVES.VerseStart, line)) {
    return 'verse';
  }

  if (matchesDirective(ENVIRONMENT_DIRECTIVES.ChorusStart, line)) {
    return 'chorus';
  }

  if (matchesDirective(ENVIRONMENT_DIRECTIVES.BridgeStart, line)) {
    return 'chorus';
  }

  if (matchesDirective(ENVIRONMENT_DIRECTIVES.SectionStart, line)) {
    return 'misc';
  }

  return 'unknown';
};

const removeMetadata = (lines: string[]): string[] => {
  const directives = Object.values(METADATA_DIRECTIVES);
  return lines.filter(
    (line) => !directives.some((directive) => matchesDirective(directive, line))
  );
};

const isStartDirective = (line: string): boolean =>
  matchesDirective(ENVIRONMENT_DIRECTIVES.VerseStart, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.ChorusStart, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.BridgeStart, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.SectionStart, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.GridStart, line) ||
  line.includes('{start_of_');

const isEndDirective = (line: string): boolean =>
  matchesDirective(ENVIRONMENT_DIRECTIVES.VerseEnd, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.ChorusEnd, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.BridgeEnd, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.SectionEnd, line) ||
  matchesDirective(ENVIRONMENT_DIRECTIVES.GridEnd, line) ||
  line.includes('{end_of_');
