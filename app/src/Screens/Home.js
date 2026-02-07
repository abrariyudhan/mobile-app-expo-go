import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';

const formatDate = (dateString) => {
    if (!dateString) return '...';

    const date = new Date(isNaN(dateString) ? dateString : parseInt(dateString));

    if (isNaN(date.getTime())) {
        return 'Invalid';
    }

    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;

    return date.toLocaleDateString();
};

const PostItem = ({ item, onPress, onLike, likeLoading }) => {
    const authorName = item.author?.username || 'Unknown';

    return (
        <TouchableOpacity style={styles.postItem} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.postLeft}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{authorName[0]?.toUpperCase()}</Text>
                    </View>
                    <View style={styles.threadLine} />
                </View>
            </View>

            <View style={styles.postRight}>
                <View style={styles.postHeader}>
                    <View style={styles.authorRow}>
                        <Text style={styles.authorName}>{authorName}</Text>
                        <Text style={styles.timestamp}>{formatDate(item.createdAt)}</Text>
                    </View>
                </View>

                <Text style={styles.contentText}>{item.content}</Text>
                {item.tags && item.tags.length > 0 && (
                    <Text style={styles.tagsText}>{item.tags.map(t => `#${t}`).join(' ')}</Text>
                )}

                {item.imgUrl && (
                    <View style={styles.imageContainer}>
                        <Image source={{ uri: item.imgUrl }} style={styles.postImage} resizeMode="cover" />
                    </View>
                )}

                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => onLike(item._id)}
                        disabled={likeLoading}
                    >
                        <Text style={styles.actionIcon}>❤️</Text>
                        <Text style={styles.actionCount}>{item.likes?.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
                        <Text style={styles.actionIcon}>💬</Text>
                        <Text style={styles.actionCount}>{item.comments?.length || 0}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default function Home({ navigation }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [likeLoading, setLikeLoading] = useState(false);

    const fetchPosts = async () => {
        try {
            const token = await SecureStore.getItemAsync('access_token');
            const res = await fetch('http://192.168.1.38:3000/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    query: `
                        query GetAllPost {
                            getAllPost {
                                _id
                                content
                                tags
                                imgUrl
                                author { username }
                                comments { content username createdAt }
                                likes { username }
                                createdAt
                            }
                        }
                    `,
                }),
            });

            const json = await res.json();
            if (json.errors) throw new Error(json.errors[0].message);
            setPosts(json.data.getAllPost || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleLike = async (postId) => {
        setLikeLoading(true);
        try {
            const token = await SecureStore.getItemAsync('access_token');
            await fetch('http://192.168.1.38:3000/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    query: `
                        mutation AddLike($postId: ID!) {
                            addLike(postId: $postId)
                        }
                    `,
                    variables: { postId },
                }),
            });
            fetchPosts();
        } catch (err) {
            console.error('Like error:', err.message);
        } finally {
            setLikeLoading(false);
        }
    };

    if (loading && posts.length === 0) {
        return <ActivityIndicator style={{ flex: 1 }} size="large" color="#1e309b" />;
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Image source={require('../../assets/logo.png')} style={styles.headerLogo} resizeMode="contain" />
            </View>

            {/* What's New Section */}
            <TouchableOpacity
                style={styles.composeRow}
                onPress={() => navigation.navigate('AddPost')}
                activeOpacity={0.7}
            >
                <View style={styles.composeAvatar}>
                    <Text style={styles.composeAvatarText}>+</Text>
                </View>
                <Text style={styles.composePlaceholder}>What's new?</Text>
            </TouchableOpacity>
            {/* --------------------------------------------- */}

            <FlatList
                data={posts}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <PostItem
                        item={item}
                        onPress={() => navigation.navigate('PostDetail', { id: item._id })}
                        onLike={handleLike}
                        likeLoading={likeLoading}
                    />
                )}
                onRefresh={fetchPosts}
                refreshing={loading}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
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
        paddingVertical: 14,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    headerLogo: {
        width: 36,
        height: 36,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    
    // --- Compose Section (What's New) ---
    composeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#fff',
        marginBottom: 8,
    },
    composeAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#eee',
        justifyContent: 'center',
        alignItems: 'center',
    },
    composeAvatarText: {
        color: '#666',
        fontSize: 20,
        fontWeight: '400',
    },
    composePlaceholder: {
        marginLeft: 14,
        color: '#888',
        fontSize: 15,
    },

    // --- Post Item Structure ---
    postItem: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#fff',
    },
    postLeft: {
        marginRight: 12,
        alignItems: 'center',
    },
    avatarContainer: {
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#1e309b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    threadLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#e0e0e0',
        marginTop: 8,
        borderRadius: 1,
    },

    // --- Post Content ---
    postRight: {
        flex: 1,
    },
    postHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    authorName: {
        color: '#1a1a1a',
        fontSize: 15,
        fontWeight: '700',
    },
    timestamp: {
        color: '#999',
        fontSize: 13,
        marginLeft: 8,
    },
    contentText: {
        color: '#333',
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 10,
    },
    tagsText: {
        color: '#1e309b',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 10,
    },
    
    // --- Media & Actions ---
    imageContainer: {
        marginBottom: 12,
        borderRadius: 16,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
        paddingVertical: 4,
    },
    actionIcon: {
        fontSize: 20,
        color: '#666',
    },
    actionCount: {
        color: '#666',
        fontSize: 13,
        marginLeft: 6,
    },
    separator: {
        height: 1,
        backgroundColor: '#f0f0f0',
    },
});