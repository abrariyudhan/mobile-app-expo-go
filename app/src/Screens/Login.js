import { useNavigation } from '@react-navigation/native';
import { useContext, useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../contexts/AuthContext';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import * as SecureStore from 'expo-secure-store';

const LOGIN_USER = gql`
  mutation LoginUser($userLogin: LoginInput) {
    loginUser(userLogin: $userLogin) {
      message
      token
    }
  }
`;

export default function LoginScreen() {
    const navigation = useNavigation();
    const { setIsLogin } = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [mutateLogin, { loading, error }] = useMutation(LOGIN_USER, {
        onCompleted: async (result) => {
            await SecureStore.setItemAsync('access_token', result.loginUser.token);
            setIsLogin(true);
        },
        onError: (err) => {
            console.error('Login error:', err.message);
        },
    });

    const handleLogin = () => {
        mutateLogin({
            variables: {
                userLogin: {
                    email,
                    password,
                },
            },
        });
    };

    const isDisabled = loading || !email || !password;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
                <View style={styles.logoSection}>
                    <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
                    <Text style={styles.tagline}>Connect with your friends</Text>
                </View>

                <View style={styles.formSection}>
                    {error && (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error.message}</Text>
                        </View>
                    )}

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            value={email}
                            style={styles.input}
                            onChangeText={setEmail}
                            placeholder="Enter your email"
                            placeholderTextColor="#6e6e6e"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            value={password}
                            style={styles.input}
                            onChangeText={setPassword}
                            placeholder="Enter your password"
                            placeholderTextColor="#6e6e6e"
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, isDisabled && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={isDisabled}>
                        {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.loginButtonText}>Login</Text>}
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Don't have an account?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('RegisterScreen')}>
                        <Text style={styles.registerLink}>Register</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        paddingHorizontal: 28,
        justifyContent: 'center',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 50,
    },
    logo: {
        width: 110,
        height: 110,
        marginBottom: 16,
    },
    tagline: {
        color: '#888',
        fontSize: 15,
    },
    formSection: {
        marginBottom: 32,
    },
    errorBox: {
        backgroundColor: '#fff0f0',
        padding: 14,
        borderRadius: 12,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: '#ffcccc',
    },
    errorText: {
        color: '#ff4444',
        fontSize: 14,
        textAlign: 'center',
    },
    inputContainer: {
        marginBottom: 14,
    },
    label: {
        color: '#666',
        fontSize: 14,
        marginBottom: 8,
        marginLeft: 4,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        paddingHorizontal: 18,
        paddingVertical: 16,
        color: '#333',
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    loginButton: {
        backgroundColor: '#1e309b',
        borderRadius: 28,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 16,
    },
    loginButtonDisabled: {
        backgroundColor: '#ccc',
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        color: '#888',
        fontSize: 15,
    },
    registerLink: {
        color: '#1e309b',
        fontSize: 15,
        fontWeight: '700',
        marginLeft: 6,
    },
});
