import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets, SafeAreaProvider } from 'react-native-safe-area-context';

import MainContextProvider from './Context/MainContext';
import OnBoarding from './Screens/onBording';
import HomeScreen from './Screens/HomeScreen';
import Register from './Screens/Register';
import Login from './Screens/Login';
import Events from './Screens/Events';
import Event from './Screens/Event';
import CreateEvent from './Screens/CreateEvent';
import Calendar from './Screens/Calendar';
import Profile from './Screens/Profile';
import EditUser from './Screens/EditUser';
import { colors } from './theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

type IconName = keyof typeof Ionicons.glyphMap;

const tabs: { name: string; label: string; component: any; icon: IconName; iconActive: IconName }[] = [
  { name: 'Events', label: 'Explore', component: Events, icon: 'search-outline', iconActive: 'search' },
  { name: 'Create Event', label: 'Host', component: CreateEvent, icon: 'add-circle-outline', iconActive: 'add-circle' },
  { name: 'Calendar', label: 'My Events', component: Calendar, icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'Profile', label: 'Profile', component: Profile, icon: 'person-circle-outline', iconActive: 'person-circle' },
];

function UserScreens() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopWidth: 0,
          height: 58 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 4,
          ...(Platform.OS === 'android' ? { elevation: 12 } : {}),
        },
      }}
    >
      {tabs.map((t) => (
        <Tab.Screen
          key={t.name}
          name={t.name}
          component={t.component}
          options={{
            tabBarLabel: t.label,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons name={focused ? t.iconActive : t.icon} size={26} color={color} />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.yellow },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <MainContextProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <Stack.Navigator initialRouteName="OnBoarding" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="OnBoarding" component={OnBoarding} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Event" component={Event} />
            <Stack.Screen name="EditUser" component={EditUser} />
            <Stack.Screen name="Users" component={UserScreens} options={{ gestureEnabled: false }} />
          </Stack.Navigator>
        </NavigationContainer>
      </MainContextProvider>
    </SafeAreaProvider>
  );
}
