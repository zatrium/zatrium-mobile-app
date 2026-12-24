import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import LoginOtpScreen from '../screens/auth/LoginOtpScreen';
import SignupOtpScreen from '../screens/auth/SignupOtpScreen';
import SignupDetailsScreen from '../screens/auth/SignupDetailsScreen';
import ChooseRoleScreen from '../screens/auth/ChooseRoleScreen';
import VerifyEmailScreen from '../screens/auth/VerifyEmailScreen';

import HirerHomeScreen from '../screens/hirer/HirerHomeScreen';
import BookingsScreen from '../screens/hirer/BookingsScreen';
import SearchStaffScreen from '../screens/hirer/SearchStaffScreen';
import StaffProfileScreen from '../screens/hirer/StaffProfileScreen';
import AddEventScreen from '../screens/hirer/AddEventScreen';
import MyEventsScreen from '../screens/hirer/MyEventsScreen';
import TeamScreen from '../screens/hirer/TeamScreen';
import CheckoutScreen from '../screens/hirer/CheckoutScreen';
import PaymentsScreen from '../screens/hirer/PaymentsScreen';
import PaymentDetailScreen from '../screens/hirer/PaymentDetailScreen';
import NotificationsScreen from '../screens/hirer/NotificationsScreen';
import SupportScreen from '../screens/hirer/SupportScreen';
import MoreScreen from '../screens/hirer/MoreScreen';
import HirerProfileScreen from '../screens/hirer/HirerProfileScreen';
import BookingDetailScreen from '../screens/hirer/BookingDetailScreen';

import DashboardScreen from '../screens/staff/DashboardScreen';
import ProfileSetupScreen from '../screens/staff/ProfileSetupScreen';
import IdentityScreen from '../screens/staff/profile/IdentityScreen';
import PayoutScreen from '../screens/staff/profile/PayoutScreen';
import EditAboutScreen from '../screens/staff/profile/EditAboutScreen';
import EditRolesScreen from '../screens/staff/profile/EditRolesScreen';
import EditLocationsScreen from '../screens/staff/profile/EditLocationsScreen';
import EditLanguagesScreen from '../screens/staff/profile/EditLanguagesScreen';
import AddLanguageScreen from '../screens/staff/profile/AddLanguageScreen';
import EditNameScreen from '../screens/staff/profile/EditNameScreen';
import ProfilePhotoScreen from '../screens/staff/profile/ProfilePhotoScreen';
import IntroVideoScreen from '../screens/staff/profile/IntroVideoScreen';
import JobDiaryScreen from '../screens/staff/profile/JobDiaryScreen';
import EditWorkModeScreen from '../screens/staff/profile/EditWorkModeScreen';
import LinkAgencyScreen from '../screens/staff/profile/LinkAgencyScreen';
import EditAvailabilityScreen from '../screens/staff/profile/EditAvailabilityScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.primary },
};

function tabOptions(icons) {
  return ({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: '#94A3B8',
    tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    tabBarIcon: ({ color, size, focused }) => {
      const [on, off] = icons[route.name];
      return <Ionicons name={focused ? on : off} size={size} color={color} />;
    },
  });
}

function HirerTabs() {
  return (
    <Tab.Navigator
      screenOptions={tabOptions({
        Home: ['home', 'home-outline'],
        Search: ['search', 'search-outline'],
        Bookings: ['calendar', 'calendar-outline'],
        More: ['menu', 'menu-outline'],
      })}
    >
      <Tab.Screen name="Home" component={HirerHomeScreen} />
      <Tab.Screen name="Search" component={SearchStaffScreen} options={{ tabBarLabel: 'Find staff' }} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}

function StaffTabs() {
  // Same two areas as the website: Dashboard and Profile
  return (
    <Tab.Navigator
      initialRouteName="Profile" // after login staff land on Profile, same as the website
      screenOptions={tabOptions({
        Dashboard: ['grid', 'grid-outline'],
        Profile: ['person', 'person-outline'],
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Profile" component={ProfileSetupScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, booting } = useAuth();

  if (booting) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="LoginOtp" component={LoginOtpScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="ChooseRole" component={ChooseRoleScreen} />
            <Stack.Screen name="SignupOtp" component={SignupOtpScreen} />
            <Stack.Screen name="SignupDetails" component={SignupDetailsScreen} />
          </>
        ) : !user.email_verified ? (
          <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
        ) : user.role === 'staff' ? (
          <>
            <Stack.Screen name="StaffTabs" component={StaffTabs} />
            <Stack.Screen name="Identity" component={IdentityScreen} />
            <Stack.Screen name="Payout" component={PayoutScreen} />
            <Stack.Screen name="EditAbout" component={EditAboutScreen} />
            <Stack.Screen name="EditRoles" component={EditRolesScreen} />
            <Stack.Screen name="EditLocations" component={EditLocationsScreen} />
            <Stack.Screen name="EditLanguages" component={EditLanguagesScreen} />
            <Stack.Screen name="AddLanguage" component={AddLanguageScreen} />
            <Stack.Screen name="EditName" component={EditNameScreen} />
            <Stack.Screen name="ProfilePhoto" component={ProfilePhotoScreen} />
            <Stack.Screen name="IntroVideo" component={IntroVideoScreen} />
            <Stack.Screen name="JobDiary" component={JobDiaryScreen} />
            <Stack.Screen name="EditWorkMode" component={EditWorkModeScreen} />
            <Stack.Screen name="EditAvailability" component={EditAvailabilityScreen} />
            <Stack.Screen name="LinkAgency" component={LinkAgencyScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="HirerTabs" component={HirerTabs} />
            <Stack.Screen name="AddEvent" component={AddEventScreen} />
            <Stack.Screen name="StaffProfile" component={StaffProfileScreen} />
            <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
            <Stack.Screen name="MyEvents" component={MyEventsScreen} />
            <Stack.Screen name="Team" component={TeamScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="Replace" component={SearchStaffScreen} />
            <Stack.Screen name="Payments" component={PaymentsScreen} />
            <Stack.Screen name="PaymentDetail" component={PaymentDetailScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="HirerProfile" component={HirerProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
