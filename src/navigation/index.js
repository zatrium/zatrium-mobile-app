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
import NewRequirementScreen from '../screens/hirer/NewRequirementScreen';
import StaffPickScreen from '../screens/hirer/StaffPickScreen';
import BookingDetailScreen from '../screens/hirer/BookingDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';

import JobsScreen from '../screens/staff/JobsScreen';
import MyWorkScreen from '../screens/staff/MyWorkScreen';
import AssignmentDetailScreen from '../screens/staff/AssignmentDetailScreen';
import PayoutsScreen from '../screens/staff/PayoutsScreen';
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
import EditAvailabilityScreen from '../screens/staff/profile/EditAvailabilityScreen';
import { completion } from '../utils/profile';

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
        Bookings: ['calendar', 'calendar-outline'],
        Profile: ['person', 'person-outline'],
      })}
    >
      <Tab.Screen name="Home" component={HirerHomeScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function StaffTabs() {
  const { user } = useAuth();
  // If the profile is incomplete, open the profile-setup screen right after login
  const initial = completion(user).score < 100 ? 'Profile' : 'Jobs';
  return (
    <Tab.Navigator
      initialRouteName={initial}
      screenOptions={tabOptions({
        Jobs: ['briefcase', 'briefcase-outline'],
        MyWork: ['checkmark-done-circle', 'checkmark-done-circle-outline'],
        Payouts: ['wallet', 'wallet-outline'],
        Profile: ['person', 'person-outline'],
      })}
    >
      <Tab.Screen name="Jobs" component={JobsScreen} options={{ title: 'Find work' }} />
      <Tab.Screen name="MyWork" component={MyWorkScreen} options={{ title: 'My work' }} />
      <Tab.Screen name="Payouts" component={PayoutsScreen} />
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
            <Stack.Screen name="AssignmentDetail" component={AssignmentDetailScreen} />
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
          </>
        ) : (
          <>
            <Stack.Screen name="HirerTabs" component={HirerTabs} />
            <Stack.Screen name="NewRequirement" component={NewRequirementScreen} />
            <Stack.Screen name="StaffPick" component={StaffPickScreen} />
            <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
