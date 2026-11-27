import { FC } from 'react';
import type { Section as SectionType } from '../../../src';
import GridSection from './GridSection';
import SectionLine from './Line';

interface Props {
  section: SectionType;
}

const Section: FC<Props> = ({ section }) => {
  if (section.type === 'grid') {
    return <GridSection section={section} />;
  }

  return (
    <div>
      <h5>{section.title}</h5>
      {section.lines.map((line, index) => (
        <SectionLine key={index} line={line} />
      ))}
    </div>
  );
};

export default Section;
