import {
  CommonActions,
  type EventArg,
  type NavigationProp,
} from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { TabParamList } from './types';

type CategoriesTabRoute = RouteProp<TabParamList, 'Categories'>;

function getCategoriesStackKey(route: CategoriesTabRoute) {
  return route.state?.key ?? route.key;
}

/**
 * Стек «Каталогу» треба скинути до списку, якщо він показує не список.
 * Промо-банер або плитка на головній відкривають категорію одразу
 * (стек [Category], index 0): її теж скидаємо, інакше «Усі» біля
 * «Категорії» та вкладка «Каталог» показували стару категорію.
 */
export function hasDeepCategoriesStack(route: CategoriesTabRoute) {
  const stackIndex = route.state?.index ?? 0;
  const stackRoutes = route.state?.routes ?? [];
  const firstRouteName = stackRoutes[0]?.name;

  return (
    stackIndex > 0 ||
    stackRoutes.length > 1 ||
    (firstRouteName !== undefined && firstRouteName !== 'CategoriesList')
  );
}

export function resetCategoriesStackToList(
  navigation: NavigationProp<TabParamList>,
  route: CategoriesTabRoute,
) {
  navigation.dispatch({
    ...CommonActions.reset({
      index: 0,
      routes: [{ name: 'CategoriesList' }],
    }),
    target: getCategoriesStackKey(route),
  });
}

export function createCategoriesTabListeners({
  navigation,
  route,
}: {
  navigation: NavigationProp<TabParamList>;
  route: CategoriesTabRoute;
}) {
  return {
    tabPress: (event: EventArg<'tabPress', true>) => {
      if (!hasDeepCategoriesStack(route)) {
        return;
      }

      event.preventDefault();
      resetCategoriesStackToList(navigation, route);
    },
    blur: () => {
      if (!hasDeepCategoriesStack(route)) {
        return;
      }

      resetCategoriesStackToList(navigation, route);
    },
  };
}

export function openPromoCategory(
  navigation: NavigationProp<TabParamList>,
  params: {
    category: { id: string; title: string; image?: string };
    subcategorySlug?: string;
    subcategoryTitle?: string;
    onSaleOnly?: boolean;
  },
) {
  navigation.dispatch(
    CommonActions.navigate({
      name: 'Categories',
      params: {
        screen: 'Category',
        params,
      },
    }),
  );
}

/** «Усі» біля «Категорії» на головній: завжди список категорій */
export function openCategoriesList(navigation: NavigationProp<TabParamList>) {
  navigation.dispatch(
    CommonActions.navigate({
      name: 'Categories',
      params: { screen: 'CategoriesList' },
    }),
  );
}
