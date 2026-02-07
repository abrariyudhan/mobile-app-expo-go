import { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    FlatList,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';

const GET_POST_BY_ID = gql`
    query GetPostById($_id: ID!) {
        getPostById(_id: $_id) {
            _id
            content
            tags
            imgUrl
            author {
                username
            }
            comments {
                content
                username
                createdAt
            }
            likes {
                username
            }
            createdAt
        }
    }
`;

const ADD_COMMENT = gql`
  mutation AddComment($postId: ID!, $content: String!) {
    addComment(postId: $postId, newComment: { content: $content })
  }
`;

export default function PostDetail({ route }) {
    const { id } = route.params; 
    const [comment, setComment] = useState('');

    const { data, loading, error, refetch } = useQuery(GET_POST_BY_ID, {
        variables: { _id: id },
    });

    const [addCommentMutation, { loading: commentLoading }] = useMutation(ADD_COMMENT, {
        onCompleted: () => {
            setComment('');
            refetch(); 
        },
        onError: (err) => {
            Alert.alert("Error", err.message);
        }
    });

    const handleComment = () => {
        if (!comment.trim()) {
            Alert.alert("Peringatan", "Komentar tidak boleh kosong");
            return;
        }
        addCommentMutation({
            variables: {
                postId: id,
                content: comment
            }
        });
    };

    if (loading) return (
        <View style={styles.center}>
            <ActivityIndicator size="large" color="#1e309b" />
        </View>
    );

    if (error) return (
        <View style={styles.center}>
            <Text style={{ color: 'red' }}>Error: {error.message}</Text>
        </View>
    );

    const post = data.getPostById;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <FlatList
                    data={post?.comments || []}
                    keyExtractor={(item, index) => index.toString()}
                    ListHeaderComponent={() => (
                        <View style={styles.postSection}>
                            {/* Header Post */}
                            <View style={styles.userInfo}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>
                                        {post?.author?.username?.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <Text style={styles.username}>{post?.author?.username}</Text>
                            </View>

                            {/* Konten Post */}
                            <Text style={styles.postContent}>{post?.content}</Text>
                            
                            {post?.imgUrl && (
                                <Image source={{ uri: post.imgUrl }} style={styles.postImage} />
                            )}

                            {post?.tags && post.tags.length > 0 && (
                                <Text style={styles.tags}>
                                    {post.tags.map(tag => `#${tag} `)}
                                </Text>
                            )}

                            <View style={styles.statsRow}>
                                <Text style={styles.statsText}>{post?.likes?.length || 0} Likes</Text>
                                <Text style={styles.statsText}>{post?.comments?.length || 0} Comments</Text>
                            </View>

                            <View style={styles.divider} />
                            <Text style={styles.commentHeader}>Comments</Text>
                        </View>
                    )}
                    renderItem={({ item }) => (
                        <View style={styles.commentCard}>
                            <Text style={styles.commentUser}>{item.username}</Text>
                            <Text style={styles.commentText}>{item.content}</Text>
                        </View>
                    )}
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyComment}>Belum ada komentar.</Text>
                    )}
                />

                {/* Bagian Input Komentar */}
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Tulis komentar..."
                        value={comment}
                        onChangeText={setComment}
                        multiline
                    />
                    <TouchableOpacity 
                        onPress={handleComment}
                        disabled={commentLoading || !comment.trim()}
                        style={[styles.sendButton, (!comment.trim() || commentLoading) && styles.disabledButton]}
                    >
                        {commentLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.sendButtonText}>Kirim</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    // --- Layout Utama ---
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    // --- Bagian Post Utama ---
    postSection: {
        padding: 16,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1e309b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    username: {
        marginLeft: 10,
        fontWeight: '700',
        fontSize: 16,
        color: '#1a1a1a',
    },
    postContent: {
        fontSize: 16,
        lineHeight: 22,
        color: '#333',
        marginBottom: 10,
    },
    postImage: {
        width: '100%',
        height: 250,
        borderRadius: 12,
        marginBottom: 10,
    },
    tags: {
        color: '#1e309b',
        fontWeight: '500',
        marginBottom: 10,
    },

    // --- Statistik & Divider ---
    statsRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    statsText: {
        marginRight: 15,
        color: '#666',
        fontSize: 13,
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 10,
    },

    // --- Bagian Komentar ---
    commentHeader: {
        fontWeight: 'bold',
        fontSize: 15,
        marginBottom: 10,
        color: '#1a1a1a',
    },
    commentCard: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    commentUser: {
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 2,
        color: '#1a1a1a',
    },
    commentText: {
        fontSize: 14,
        color: '#444',
        lineHeight: 20,
    },
    emptyComment: {
        textAlign: 'center',
        marginTop: 20,
        color: '#999',
    },

    // --- Input Komentar (Sticky Bottom) ---
    inputWrapper: {
        flexDirection: 'row',
        padding: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        alignItems: 'flex-end',
        backgroundColor: '#fff',
    },
    textInput: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 8,
        maxHeight: 100,
        color: '#333',
        fontSize: 15,
    },
    sendButton: {
        marginLeft: 10,
        backgroundColor: '#1e309b',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#ccc',
    },
    sendButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
});