import styled, {keyframes} from 'styled-components';
import {designTokens as t} from '../tokens/designTokens';

const sweep = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
`;

export const Skeleton = styled.span.attrs({'aria-hidden': true})<{
  $width?: string;
  $height?: string;
  $ratio?: string;
}>`
  display: block;
  position: relative;
  overflow: hidden;
  inline-size: ${p => p.$width ?? '100%'};
  max-inline-size: 100%;
  block-size: ${p => p.$height ?? (p.$ratio ? 'auto' : '1em')};
  aspect-ratio: ${p => p.$ratio ?? 'auto'};
  border-radius: ${t.radius[2]};
  background: ${t.primitive.color.neutral[200]};
  pointer-events: none;
  @media (prefers-reduced-motion: no-preference) {
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,.48), transparent 80%);
      animation: ${sweep} 1.8s ease-in-out infinite;
    }
  }
`;

export const LoadingStatus = styled.span.attrs({role:'status'})`
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
