import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from './src/Screens/Login.js';
import RegisterScreen from './src/Screens/Register.js';
import UserNavigator from './src/Navigator/UserNavigator.js';
import { ApolloProvider } from '@apollo/client/react';
import client from './src/config/apollo';
import { useEffect, useState } from 'react';
import { AuthContext } from './src/contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';
import { View, Image, StyleSheet } from 'react-native';

const Stack = createNativeStackNavigator();


export default function App() {
  const [isLogin, setIsLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) setIsLogin(true);
    } catch (e) {
      console.log("Gagal mengambil token:", e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Image source={require('./assets/logo.png')} style={styles.logo} resizeMode="contain" />
      </View>
    );
  }

  return (
    <ApolloProvider client={client}>
      <AuthContext.Provider value={{ isLogin, setIsLogin }}>
        <NavigationContainer>
          <Stack.Navigator>
            {isLogin ? (
              <Stack.Screen name="UserNavigator" component={UserNavigator} options={{ headerShown: false }} />
            ) : (
              <Stack.Group screenOptions={{ headerShown: false }}>
                <Stack.Screen name="LoginScreen" component={LoginScreen} />
                <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
              </Stack.Group>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </AuthContext.Provider>
    </ApolloProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e309b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
  },
});