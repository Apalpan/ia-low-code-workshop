import {Player} from '@remotion/player';
import {ManualToAssistedFlow, OnePatternThreeCases} from './scenes';

export function MotionPlayer({scene}: {scene: 'flow' | 'cases'}) {
  const Component = scene === 'flow' ? ManualToAssistedFlow : OnePatternThreeCases;
  const durationInFrames = scene === 'flow' ? 360 : 450;
  return <div className="motion-player">
    <Player component={Component} durationInFrames={durationInFrames} compositionWidth={1920} compositionHeight={1080} fps={30} controls loop style={{width:'100%', aspectRatio:'16 / 9'}}/>
  </div>;
}
