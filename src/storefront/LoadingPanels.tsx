import {LoadingStatus, Skeleton} from '../design-system/components/Skeleton';
import {Columns, Panel, Stack} from './storefrontStyles';

export function DetailSkeleton({label}: {label:string}) {
  return <Panel>
    <LoadingStatus>{label}</LoadingStatus>
    <Skeleton $width="55%" $height="28px"/>
    <Skeleton $width="38%"/>
    <Skeleton $width="30%"/>
    <Skeleton $height="160px"/>
    <Skeleton $width="65%"/>
  </Panel>;
}

export function HistorySkeleton({label}: {label:string}) {
  return <Stack>
    <LoadingStatus>{label}</LoadingStatus>
    <Skeleton $width="140px" $height="26px"/>
    {[0,1,2].map(i => <Panel key={i}>
      <Skeleton $width="35%"/><Skeleton $width="62%" $height="28px"/>
      <Skeleton $width="40%"/><Skeleton $width="52%"/><Skeleton $width="45%"/>
      <Skeleton $width="190px" $height="44px"/>
    </Panel>)}
  </Stack>;
}

export function FormSkeleton({label}: {label:string}) {
  return <Stack>
    <LoadingStatus>{label}</LoadingStatus>
    <Skeleton $width="40%" $height="28px"/>
    {[0,1,2,3,4].map(i => <Stack key={i}>
      <Skeleton $width="25%"/><Skeleton $height="48px"/>
    </Stack>)}
  </Stack>;
}

export function BookingSkeleton() {
  return <Columns>
    <Stack>
      <Skeleton $width="25%" $height="44px"/>
      <Skeleton $height="120px"/>
      <Skeleton $height="48px"/>
      <Skeleton $width="46%" $height="28px"/>
      <Skeleton $height="320px"/>
    </Stack>
    <FormSkeleton label="Načítáme možnosti pronájmu…"/>
  </Columns>;
}
