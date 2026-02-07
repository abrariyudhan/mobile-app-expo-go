import { useState, useContext, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { AuthContext } from '../contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';

const GET_USER_BY_ID = gql`
  query GetUserById($_id: ID!) {
    getUserById(_id: $_id) {
      _id
      name
      username
      email
      followersDetail {
        _id
        name
        username
      }
      followingsDetail {
        _id
        name
        username
      }
    }
  }
`;

export default function Profile({ navigation }) {
    const [showSettings, setShowSettings] = useState(false);
    const [userId, setUserId] = useState(null);
    const [activeTab, setActiveTab] = useState('followers');
    const { setIsLogin } = useContext(AuthContext);

    useEffect(() => {
        const getUserId = async () => {
            const token = await SecureStore.getItemAsync('access_token');
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    setUserId(payload._id);
                } catch (err) {
                    console.error('Error decoding token:', err);
                }
            }
        };
        getUserId();
    }, []);

    const { data, loading, error } = useQuery(GET_USER_BY_ID, {
        variables: { _id: userId },
        skip: !userId,
    });

    const handleLogout = async () => {
        setShowSettings(false);
        await SecureStore.deleteItemAsync('access_token');
        setIsLogin(false);
    };

    if (loading || !userId) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#1e309b" />
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error.message}</Text>
                </View>
            </SafeAreaView>
        );
    }

    const user = data?.getUserById;

    return (
        <SafeAreaView style={styles.container}>
            {/* Settings Modal */}
            <Modal visible={showSettings} transparent animationType="fade" onRequestClose={() => setShowSettings(false)}>
                <Pressable style={styles.modalOverlay} onPress={() => setShowSettings(false)}>
                    <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                        <TouchableOpacity style={styles.modalItem} onPress={handleLogout}>
                            <Text style={styles.logoutText}>Log out</Text>
                        </TouchableOpacity>
                        <View style={styles.modalDivider} />
                    </Pressable>
                </Pressable>
            </Modal>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={{ width: 24 }} />
                    <TouchableOpacity onPress={() => setShowSettings(true)}>
                        <Text style={styles.menuIcon}>≡</Text>
                    </TouchableOpacity>
                </View>

                {/* Profile Info */}
                <View style={styles.profileSection}>
                    <View style={styles.profileHeader}>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>{user?.name || 'Unknown'}</Text>
                            <Text style={styles.profileUsername}>{user?.username || 'unknown'}</Text>
                        </View>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || '?'}</Text>
                        </View>
                    </View>

                    {/* Bio placeholder */}
                    <Text style={styles.bio}>{user?.email}</Text>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <Text style={styles.statsText}>
                            {user?.followersDetail?.length || 0} followers · {user?.followingsDetail?.length || 0} following
                        </Text>
                    </View>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'followers' && styles.activeTab]}
                        onPress={() => setActiveTab('followers')}>
                        <Text style={[styles.tabText, activeTab === 'followers' && styles.activeTabText]}>
                            Followers ({user?.followersDetail?.length || 0})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'following' && styles.activeTab]}
                        onPress={() => setActiveTab('following')}>
                        <Text style={[styles.tabText, activeTab === 'following' && styles.activeTabText]}>
                            Following ({user?.followingsDetail?.length || 0})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Users List */}
                <View style={styles.listContainer}>
                    {activeTab === 'followers' ? (
                        user?.followersDetail?.length > 0 ? (
                            user.followersDetail.map((follower) => (
                                <TouchableOpacity
                                    key={follower._id}
                                    style={styles.userItem}
                                    onPress={() => navigation.navigate('UserDetail', { user: follower })}>
                                    <View style={styles.userAvatar}>
                                        <Text style={styles.userAvatarText}>{follower.name?.[0]?.toUpperCase() || '?'}</Text>
                                    </View>
                                    <View style={styles.userInfo}>
                                        <Text style={styles.userName}>{follower.name}</Text>
                                        <Text style={styles.userUsername}>@{follower.username}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No followers yet</Text>
                            </View>
                        )
                    ) : user?.followingsDetail?.length > 0 ? (
                        user.followingDetail.map((following) => (
                            <TouchableOpacity
                                key={following._id}
                                style={styles.userItem}
                                onPress={() => navigation.navigate('UserDetail', { user: following })}>
                                <View style={styles.userAvatar}>
                                    <Text style={styles.userAvatarText}>{following.name?.[0]?.toUpperCase() || '?'}</Text>
                                </View>
                                <View style={styles.userInfo}>
                                    <Text style={styles.userName}>{following.name}</Text>
                                    <Text style={styles.userUsername}>@{following.username}</Text>
                                </View>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>Not following anyone yet</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#fff',
    },
    menuIcon: {
        color: '#1a1a1a',
        fontSize: 26,
    },
    profileSection: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        backgroundColor: '#fff',
        marginBottom: 8,
    },
    profileHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        color: '#1a1a1a',
        fontSize: 24,
        fontWeight: '700',
    },
    profileUsername: {
        color: '#888',
        fontSize: 15,
        marginTop: 4,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#1e309b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '700',
    },
    bio: {
        color: '#333',
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 14,
    },
    statsRow: {
        flexDirection: 'row',
        marginBottom: 18,
    },
    statsText: {
        color: '#888',
        fontSize: 15,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
        paddingVertical: 10,
        alignItems: 'center',
    },
    actionBtnText: {
        color: '#1a1a1a',
        fontSize: 14,
        fontWeight: '600',
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    tab: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#1e309b',
    },
    tabText: {
        color: '#999',
        fontSize: 15,
        fontWeight: '600',
    },
    activeTabText: {
        color: '#1e309b',
    },
    listContainer: {
        backgroundColor: '#fff',
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    userAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#1e309b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userAvatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    userInfo: {
        marginLeft: 12,
        flex: 1,
    },
    userName: {
        color: '#1a1a1a',
        fontSize: 16,
        fontWeight: '600',
    },
    userUsername: {
        color: '#888',
        fontSize: 14,
        marginTop: 2,
    },
    emptyState: {
        paddingVertical: 60,
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    emptyText: {
        color: '#999',
        fontSize: 15,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    errorText: {
        color: '#ff4444',
        fontSize: 14,
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: 34,
    },
    modalItem: {
        paddingVertical: 18,
        alignItems: 'center',
    },
    modalDivider: {
        height: 1,
        backgroundColor: '#f0f0f0',
    },
    logoutText: {
        color: '#ff4444',
        fontSize: 17,
        fontWeight: '600',
    },
    cancelText: {
        color: '#333',
        fontSize: 17,
    },
});
