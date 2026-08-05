import {Composition} from 'remotion';
import {ManualToAssistedFlow, OnePatternThreeCases} from './scenes';

export function RemotionRoot() {
  return <>
    <Composition id="ManualToAssistedFlow" component={ManualToAssistedFlow} durationInFrames={360} fps={30} width={1920} height={1080}/>
    <Composition id="OnePatternThreeCases" component={OnePatternThreeCases} durationInFrames={450} fps={30} width={1920} height={1080}/>
  </>;
}
