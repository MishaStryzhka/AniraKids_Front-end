import {Skeleton, LoadingStatus} from '../design-system/components/Skeleton';
import styled from 'styled-components';
import {designTokens as t} from '../design-system/tokens/designTokens';

export const Grid = styled.ul `
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: ${t.space[6]};
  grid-template-columns: repeat(2, minmax(0, 1fr));
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (max-width: 479px) {
    grid-template-columns: minmax(0, 1fr);
  }
  > li {
    min-inline-size: 0;
    display: grid;
    gap: ${t.space[3]};
    align-content: start;
  }
`;

export function ProductGridSkeleton({count=6, label='Načítání produktů…', home=false}) {
  return <>
    <LoadingStatus>{label}</LoadingStatus>
    <Grid aria-hidden="true">
      {Array.from({length:count}, (_,i) => <li key={i}>
        <div style={{padding: home ? 0 : 1}}><Skeleton $ratio="3 / 4"/></div>
        <Skeleton $width="68%" $height="28px"/>
        <Skeleton $width="44%" $height={home ? '44px' : '26px'}/>
        {!home && <Skeleton $width="57%" $height="26px"/>}
      </li>)}
    </Grid>
  </>;
}
