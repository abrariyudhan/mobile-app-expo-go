import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import { useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    TouchableOpacity,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const REGISTER_USER = gql`
  mutation RegisterUser($newUser: UserInput) {
    registerUser(newUser: $newUser)
  }
`;

export default function RegisterScreen() {
    const navigation = useNavigation();
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mutateRegister, { loading, error }] = useMutation(REGISTER_USER, {
        onCompleted: () => {
            navigation.navigate('LoginScreen');
        },
        onError: (err) => {
            console.error('Register error:', err.message);
        },
    });

    const handleRegister = () => {
        mutateRegister({
            variables: {
                newUser: {
                    username,
                    name,
                    email,
                    password,
                },
            },
        });
    };

    const isDisabled = loading || !name || !username || !email || !password;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <View style={styles.headerSection}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>Join our community today</Text>
                    </View>

                    <View style={styles.formSection}>
                        {error && (
                            <View style={styles.errorBox}>
                                <Text style={styles.errorText}>{error.message}</Text>
                            </View>
                        )}

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Full Name</Text>
                            <TextInput
                                value={name}
                                onChangeText={setName}
                                style={styles.input}
                                placeholder="Enter your full name"
                                placeholderTextColor="#6e6e6e"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Username</Text>
                            <TextInput
                                value={username}
                                style={styles.input}
                                onChangeText={setUsername}
                                placeholder="Choose a username"
                                placeholderTextColor="#6e6e6e"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                value={email}
                                style={styles.input}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor="#6e6e6e"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                value={password}
                                style={styles.input}
                                onChangeText={setPassword}
                                placeholder="Create a password"
                                placeholderTextColor="#6e6e6e"
                                secureTextEntry
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.registerButton, isDisabled && styles.registerButtonDisabled]}
                            onPress={handleRegister}
                            disabled={isDisabled}>
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.registerButtonText}>Register</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account?</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
                            <Text style={styles.loginLink}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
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
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 28,
        justifyContent: 'center',
        paddingVertical: 24,
    },
    headerSection: {
        marginBottom: 36,
        alignItems: 'center',
    },
    backButton: {
        marginBottom: 20,
    },
    backText: {
        color: '#1e309b',
        fontSize: 15,
        fontWeight: '600',
    },
    title: {
        color: '#1a1a1a',
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 10,
    },
    subtitle: {
        color: '#888',
        fontSize: 15,
    },
    formSection: {
        marginBottom: 28,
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
    registerButton: {
        backgroundColor: '#1e309b',
        borderRadius: 28,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 16,
    },
    registerButtonDisabled: {
        backgroundColor: '#ccc',
    },
    registerButtonText: {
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
    loginLink: {
        color: '#1e309b',
        fontSize: 15,
        fontWeight: '700',
        marginLeft: 6,
    },
});
