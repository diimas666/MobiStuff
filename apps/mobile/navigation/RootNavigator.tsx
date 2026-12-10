import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import { BrandScreen } from '../screens/BrandScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { ProductScreen } from '../screens/ProductScreen';
import { PartnersScreen } from '../screens/PartnersScreen';
import { DropshippingScreen } from '../screens/DropshippingScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        freezeOnBlur: true,
      }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="Product"
        component={ProductScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Brand"
        component={BrandScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen name="Partners" component={PartnersScreen} />
      <Stack.Screen name="Dropshipping" component={DropshippingScreen} />
    </Stack.Navigator>
  );
}
