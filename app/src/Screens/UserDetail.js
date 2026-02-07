import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';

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

const FOLLOW_USER = gql`
  mutation FollowUser($followingId: ID!) {
    followUser(followingId: $followingId)
  }
`;


export default function UserDetail({ route, navigation }) {
    const { user } = route.params;
    const [activeTab, setActiveTab] = useState('followers');

    const { data, loading, refetch } = useQuery(GET_USER_BY_ID, {
        variables: { _id: user._id },
    });

    const [followUser, { loading: followLoading }] = useMutation(FOLLOW_USER, {
        onCompleted: () => {
            Alert.alert('Success', `You are now following ${user.username}!`);
            refetch();
        },
        onError: (err) => {
            Alert.alert('Error', err.message);
        },
    });

    const handleFollow = () => {
        followUser({ variables: { followingId: user._id } });
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#1e309b" />
                </View>
            </SafeAreaView>
        );
    }

    const displayUser = data?.getUserById || user;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Profile Info */}
                <View style={styles.profileSection}>
                    <View style={styles.profileHeader}>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>{displayUser.name}</Text>
                            <Text style={styles.profileUsername}>{displayUser.username}</Text>
                        </View>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{displayUser.name?.[0]?.toUpperCase() || '?'}</Text>
                        </View>
                    </View>

                    <Text style={styles.bio}>{displayUser.email}</Text>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <Text style={styles.statsText}>
                            {displayUser?.followersDetail?.length || 0} followers · {displayUser?.followingsDetail?.length || 0} following
                        </Text>
                    </View>

                    {/* Follow Button */}
                    <TouchableOpacity style={styles.followBtn} onPress={handleFollow} disabled={followLoading} activeOpacity={0.8}>
                        {followLoading ? <ActivityIndicator size="small" color="#000" /> : <Text style={styles.followBtnText}>Follow</Text>}
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'followers' && styles.activeTab]}
                        onPress={() => setActiveTab('followers')}>
                        <Text style={[styles.tabText, activeTab === 'followers' && styles.activeTabText]}>
                            Followers ({displayUser?.followersDetail?.length || 0})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'following' && styles.activeTab]}
                        onPress={() => setActiveTab('following')}>
                        <Text style={[styles.tabText, activeTab === 'following' && styles.activeTabText]}>
                            Following ({displayUser?.followingsDetail?.length || 0})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Users List */}
                <View style={styles.listContainer}>
                    {activeTab === 'followers' ? (
                        displayUser?.followersDetail?.length > 0 ? (
                            displayUser.followersDetail.map((follower) => (
                                <TouchableOpacity
                                    key={follower._id}
                                    style={styles.userItem}
                                    onPress={() => navigation.push('UserDetail', { user: follower })}>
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
                    ) : displayUser?.followingsDetail?.length > 0 ? (
                        displayUser.followingsDetail.map((following) => (
                            <TouchableOpacity
                                key={following._id}
                                style={styles.userItem}
                                onPress={() => navigation.push('UserDetail', { user: following })}>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backIcon: {
        color: '#1e309b',
        fontSize: 26,
        fontWeight: '600',
    },
    content: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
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
    followBtn: {
        backgroundColor: '#1e309b',
        borderRadius: 24,
        paddingVertical: 12,
        alignItems: 'center',
    },
    followBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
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
});
