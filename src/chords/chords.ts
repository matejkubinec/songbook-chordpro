import { GridCell, Section } from '../types';

const getUsedChords = (sections: Section[]): string[] => {
  const chords = sections.flatMap((section) => {
    if (section.type === 'grid') {
      return section.rows.flatMap((row) =>
        row.measures.flatMap((measure) =>
          measure.cells.flatMap(getGridCellChords)
        )
      );
    }

    if (section.type === 'tab') {
      return [];
    }

    return section.lines.flatMap((line) =>
      line.blocks.map((block) => block.chord)
    );
  });
  const distinct = Array.from(new Set(chords));
  return distinct.sort();
};

const getGridCellChords = (cell: GridCell): string[] => {
  if (cell.type === 'chord') {
    return [cell.chord];
  }

  if (cell.type === 'chords') {
    return cell.chords.filter(
      (chord) => chord !== '.' && chord !== '/' && !chord.startsWith('*')
    );
  }

  return [];
};

export default getUsedChords;
