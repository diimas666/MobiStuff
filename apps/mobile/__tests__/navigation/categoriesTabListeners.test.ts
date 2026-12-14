import {
  createCategoriesTabListeners,
  hasDeepCategoriesStack,
  openCategoriesList,
} from '../../navigation/categoriesTabListeners';

const stackRoute = (names: string[], index = names.length - 1) =>
  ({
    key: 'Categories-tab',
    name: 'Categories',
    state: {
      key: 'categories-stack',
      index,
      routes: names.map(name => ({ key: name, name })),
    },
  }) as any;

describe('categories tab stack', () => {
  it('treats a category opened straight from Home (promo banner) as deep', () => {
    expect(hasDeepCategoriesStack(stackRoute(['Category']))).toBe(true);
  });

  it('keeps the plain list as is', () => {
    expect(hasDeepCategoriesStack(stackRoute(['CategoriesList']))).toBe(false);
    expect(hasDeepCategoriesStack({ key: 'k', name: 'Categories' } as any)).toBe(false);
  });

  it('resets to the list on blur after a promo banner', () => {
    const navigation = { dispatch: jest.fn() } as any;
    const listeners = createCategoriesTabListeners({
      navigation,
      route: stackRoute(['Category']),
    });
    listeners.blur();
    expect(navigation.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'RESET',
        target: 'categories-stack',
        payload: expect.objectContaining({ routes: [{ name: 'CategoriesList' }] }),
      }),
    );
  });

  it('«Усі» on Home opens the categories list', () => {
    const navigation = { dispatch: jest.fn() } as any;
    openCategoriesList(navigation);
    expect(navigation.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'NAVIGATE',
        payload: expect.objectContaining({
          name: 'Categories',
          params: { screen: 'CategoriesList' },
        }),
      }),
    );
  });
});
