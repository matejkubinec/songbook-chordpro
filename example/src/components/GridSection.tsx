import { FC, Fragment } from 'react';
import {
  GridBar,
  GridCell,
  GridSection as GridSectionType,
} from '../../../src';
import Chord from './Chord';
import './GridSection.css';

interface Props {
  section: GridSectionType;
}

const formatBar = (bar: GridBar): string => {
  const volta = bar.volta ? `${bar.volta}${bar.align ? '>' : ''}` : '';
  return `${bar.symbol}${volta}`;
};

const renderCell = (cell: GridCell, index: number) => {
  switch (cell.type) {
    case 'chord':
      return <Chord key={index} chord={cell.chord} className="grid-chord" />;
    case 'chords':
      return (
        <span key={index} className="grid-cell grid-chords">
          {cell.chords.map((part, partIndex) => (
            <Fragment key={partIndex}>
              {partIndex > 0 && <span className="grid-symbol">~</span>}
              {part === '.' || part === '/' ? (
                <span className="grid-symbol">{part}</span>
              ) : (
                <Chord chord={part} className="grid-chord" />
              )}
            </Fragment>
          ))}
        </span>
      );
    case 'annotation':
      return (
        <span key={index} className="grid-cell grid-annotation">
          {cell.text}
        </span>
      );
    default:
      return (
        <span key={index} className="grid-cell grid-symbol">
          {cell.symbol}
        </span>
      );
  }
};

const GridSection: FC<Props> = ({ section }) => {
  return (
    <div className="grid-section">
      {(section.label || section.shape) && (
        <h5 className="grid-header">
          {section.label}
          {section.shape && (
            <span className="grid-shape">{section.shape.raw}</span>
          )}
        </h5>
      )}
      <div className="grid-rows">
        {section.rows.map((row, rowIndex) => (
          <div key={rowIndex} className="grid-row">
            {row.comment ? (
              <span className="grid-comment">{row.comment}</span>
            ) : (
              <>
                {row.leftMargin && (
                  <span className="grid-margin grid-margin-left">
                    {row.leftMargin}
                  </span>
                )}
                {row.measures.map((measure, measureIndex) => (
                  <span key={measureIndex} className="grid-measure">
                    {measure.startBar && (
                      <span className="grid-bar">
                        {formatBar(measure.startBar)}
                      </span>
                    )}
                    {measure.cells.map(renderCell)}
                    {measure.endBar && (
                      <span className="grid-bar">
                        {formatBar(measure.endBar)}
                      </span>
                    )}
                  </span>
                ))}
                {row.rightMargin && (
                  <span className="grid-margin grid-margin-right">
                    {row.rightMargin}
                  </span>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GridSection;
