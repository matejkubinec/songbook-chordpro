import { FC } from 'react';
import './Chord.css';

interface Props {
  chord: string;
  className?: string;
}

const Chord: FC<Props> = ({ chord, className }) => {
  if (!chord) {
    return null;
  }

  return (
    <span className={className ? `chord ${className}` : 'chord'}>{chord}</span>
  );
};

export default Chord;
