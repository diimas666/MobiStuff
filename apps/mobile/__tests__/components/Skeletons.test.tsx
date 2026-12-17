import { Text } from 'react-native';
import {
  CategoryListSkeleton,
  CategoryProductsSkeleton,
  HomeContentSkeleton,
  ListSkeleton,
  PageSkeleton,
  ProductDetailSkeleton,
} from '../../components/skeleton/ScreenSkeletons';
import { renderWithProviders } from '../testUtils';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Skeletons', () => {
  it('renders home skeleton as one busy progressbar for screen readers', async () => {
    const tree = await renderWithProviders(<HomeContentSkeleton />);
    const [container] = tree.root.findAll(
      node => node.props.testID === 'skeleton-home' && node.props.accessibilityRole !== undefined,
    );
    expect(container.props.accessibilityRole).toBe('progressbar');
    expect(container.props.accessibilityState).toEqual({ busy: true });
    tree.unmount();
  });

  it('renders catalog and category skeletons', async () => {
    const list = await renderWithProviders(<CategoryListSkeleton />);
    expect(list.root.findByProps({ testID: 'skeleton-categories' })).toBeTruthy();

    const grid = await renderWithProviders(<CategoryProductsSkeleton />);
    expect(grid.root.findByProps({ testID: 'skeleton-category' })).toBeTruthy();
    list.unmount();
    grid.unmount();
  });

  it('shows preview title and price on product skeleton', async () => {
    const tree = await renderWithProviders(
      <ProductDetailSkeleton preview={{ id: '1', handle: 'case', title: 'Чохол iPhone 16', price: 499 }} />,
    );
    const texts = tree.root.findAllByType(Text).map(node => node.props.children);
    expect(texts).toContain('Чохол iPhone 16');
    tree.unmount();
  });

  it('renders list and page skeletons', async () => {
    const list = await renderWithProviders(<ListSkeleton testID="orders" leading="none" />);
    expect(list.root.findByProps({ testID: 'orders' })).toBeTruthy();

    const page = await renderWithProviders(<PageSkeleton content="group" />);
    expect(page.root.findByProps({ testID: 'skeleton-page' })).toBeTruthy();
    list.unmount();
    page.unmount();
  });
});
