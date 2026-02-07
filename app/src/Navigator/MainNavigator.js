import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Image } from 'react-native';
import Home from '../Screens/Home.js';
import Search from '../Screens/Search.js';
import Profile from '../Screens/Profile.js';

const Tab = createBottomTabNavigator();

const TabIcon = ({ icon, focused }) => (
    <View style={styles.tabItem}>
        <Image source={icon} style={[styles.tabIcon, focused && styles.tabIconFocused]} tintColor={focused ? '#00B900' : '#999'} />
    </View>
);

export default function MainNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarShowLabel: false,
            }}>
            <Tab.Screen
                name="Home"
                component={Home}
                options={{
                    tabBarIcon: ({ focused }) => (
                        <TabIcon icon={require('../../assets/material-symbols-light--home-outline-rounded.png')} focused={focused} />
                    ),
                }}
            />
            <Tab.Screen
                name="Search"
                component={Search}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon icon={require('../../assets/ic--round-search.png')} focused={focused} />,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={Profile}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon icon={require('../../assets/iconamoon--profile-thin.png')} focused={focused} />,
                }}
            />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: '#fff',
        borderTopColor: '#e5e5e5',
        borderTopWidth: 1,
        height: 60,
        paddingBottom: 6,
        paddingTop: 6,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    tabIcon: {
        width: 26,
        height: 26,
        opacity: 0.5,
    },
    tabIconFocused: {
        width: 28,
        height: 28,
        opacity: 1,
    },
});
