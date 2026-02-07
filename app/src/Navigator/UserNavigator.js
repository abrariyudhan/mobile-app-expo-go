import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainNavigator from './MainNavigator.js';
import PostDetail from '../Screens/PostDetail.js';
import AddPost from '../Screens/AddPost.js';
import UserDetail from '../Screens/UserDetail.js';


const Stack = createNativeStackNavigator();

export default function UserNavigator() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}>
            <Stack.Screen name="MainTab" component={MainNavigator} />
            <Stack.Screen name="PostDetail" component={PostDetail} />
            <Stack.Screen name="AddPost" component={AddPost} />
            <Stack.Screen name="UserDetail" component={UserDetail} />
        </Stack.Navigator>
    );
}
