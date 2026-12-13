import {Skeleton} from '../../../design-system/components/Skeleton';
import {useSiteSettings, useSiteNavigation} from '../../../siteSettings/SiteSettingsProvider';
import styled from 'styled-components';
import { NavigationLink } from '../../../design-system/components/NavigationLink';
import { designTokens as t } from '../../../design-system/tokens/designTokens';
import { type PrimaryNavigationKey } from '../../../navigation/routes';

const Nav = styled.nav`
  min-inline-size: 0;
`;
const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: center;
  gap: ${t.space[2]};
  white-space: nowrap;
`;

export function DesktopPrimaryNavigation({ currentPrimaryNavigation }: { currentPrimaryNavigation: PrimaryNavigationKey | null }) {
  const navigationItems=useSiteNavigation();
  const {loading}=useSiteSettings();
  return (
    <Nav aria-label="Hlavní navigace">
      <List>
        {loading ? [78, 88, 72, 81].map(width => <li key={width} aria-hidden="true">
          <Skeleton $width={width+'px'} $height="14px"/>
        </li>) : navigationItems.map(item => (
          <li key={item.key}>
            <NavigationLink
              variant="navigation"
              to={item.to}
              aria-current={item.key === currentPrimaryNavigation ? 'page' : undefined}
            >
              {item.label}
            </NavigationLink>
          </li>
        ))}
      </List>
    </Nav>
  );
}
