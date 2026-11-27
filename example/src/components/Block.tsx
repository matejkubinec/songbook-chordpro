import { FC } from 'react';
import { Block } from '../../../src';
import './Block.css';
import Chord from './Chord';

interface Props {
  block: Block;
}

const LineBlock: FC<Props> = ({ block }) => {
  return (
    <div className="block">
      <Chord chord={block.chord} />
      <div className="lyric">{block.lyric || ' '}</div>
    </div>
  );
};

export default LineBlock;
