import { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

const CREATE_POST = gql`
  mutation AddPost($newPost: PostInput) {
    addPost(newPost: $newPost) 
  }
`;

const GET_POST = gql`
    query GetAllPosts {
        getAllPosts {
            _id
            content
            tags
            imgUrl
            authorId
            author {
                name
            }
            comments {
                content
                username
                createdAt
                updatedAt
            }
            likes {
                username
                createdAt
                updatedAt
            }
            createdAt
            updatedAt
        }
    }
`;

export default function AddPost({ navigation }) {
    const [content, setContent] = useState('');
    const [tags, setTags] = useState('');
    const [imgUrl, setImgUrl] = useState('');

    const [mutateCreatePost, { loading }] = useMutation(CREATE_POST, {
        refetchQueries: [{ query: GET_POST }],
        onCompleted: () => {
            Alert.alert('Success', 'Post created successfully!', [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                },
            ]);
        },
        onError: (err) => {
            Alert.alert('Error', err.message);
        },
    });

    const handlePost = () => {
        if (!content.trim()) {
            Alert.alert('Error', 'Please write something to post');
            return;
        }

        const tagsArray = tags
            .split(',')
            .map((tag) => tag.trim())
            .filter((tag) => tag !== '');

        mutateCreatePost({
            variables: {
                newPost: {
                    content: content.trim(),
                    imgUrl: imgUrl.trim() || null,
                    tags: tagsArray.length > 0 ? tagsArray.join(',') : null,
                },
            },
        });
    };

    const charCount = content.length;
    const maxChars = 500;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Create Post</Text>
                </View>
                <TouchableOpacity
                    style={[styles.postButton, (!content.trim() || loading) && styles.postButtonDisabled]}
                    onPress={handlePost}
                    disabled={!content.trim() || loading}
                    activeOpacity={0.8}>
                    {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.postButtonText}>Share</Text>}
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
                <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {/* Main Content Card */}
                    <View style={styles.contentCard}>
                        <View style={styles.inputSection}>
                            <View style={styles.inputWrapper}>
                                <TextInput
                                    style={styles.contentInput}
                                    placeholder="Share your thoughts..."
                                    placeholderTextColor="#5a5a5a"
                                    multiline
                                    value={content}
                                    onChangeText={setContent}
                                    maxLength={maxChars}
                                    autoFocus
                                />
                                <View style={styles.charCountContainer}>
                                    <Text style={[styles.charCount, charCount > maxChars * 0.9 && styles.charCountWarning]}>
                                        {charCount}/{maxChars}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Details Section */}
                    <View style={styles.detailsCard}>
                        <Text style={styles.sectionTitle}> Details</Text>

                        {/* Tags Input */}
                        <View style={styles.fieldContainer}>
                            <View style={styles.labelRow}>
                                <Text style={styles.fieldLabel}>Tags</Text>
                            </View>
                            <TextInput
                                style={styles.textInput}
                                placeholder="technology, coding, react..."
                                placeholderTextColor="#5a5a5a"
                                value={tags}
                                onChangeText={setTags}
                            />
                        </View>

                        {/* Image URL Input */}
                        <View style={styles.fieldContainer}>
                            <View style={styles.labelRow}>
                                <Text style={styles.fieldLabel}>Image URL</Text>
                                <Text style={styles.optionalBadge}>Optional</Text>
                            </View>
                            <TextInput
                                style={styles.textInput}
                                placeholder="https://example.com/image.jpg"
                                placeholderTextColor="#5a5a5a"
                                value={imgUrl}
                                onChangeText={setImgUrl}
                                keyboardType="url"
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Image Preview */}
                        {imgUrl.trim() && (
                            <View style={styles.imagePreviewContainer}>
                                <Image source={{ uri: imgUrl }} style={styles.imagePreview} resizeMode="cover" />
                            </View>
                        )}
                    </View>

                    {/* Tags Preview */}
                    {tags.trim() && (
                        <View style={styles.previewCard}>
                            <Text style={styles.sectionTitle}>🔖 Tag Preview</Text>
                            <View style={styles.tagsPreview}>
                                {tags
                                    .split(',')
                                    .map((tag) => tag.trim())
                                    .filter((tag) => tag !== '')
                                    .map((tag, index) => (
                                        <View key={index} style={styles.tagChip}>
                                            <Text style={styles.tagText}>#{tag}</Text>
                                        </View>
                                    ))}
                            </View>
                        </View>
                    )}

                    <View style={styles.bottomPadding} />
                </ScrollView>
            </KeyboardAvoidingView>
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
    backButton: {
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
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    postButton: {
        backgroundColor: '#1e309b',
        paddingHorizontal: 22,
        paddingVertical: 10,
        borderRadius: 20,
        minWidth: 80,
        alignItems: 'center',
    },
    postButtonDisabled: {
        backgroundColor: '#ccc',
    },
    postButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        flex: 1,
        padding: 16,
    },
    contentCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    inputSection: {
        flexDirection: 'row',
    },
    avatarContainer: {
        position: 'relative',
    },
    avatarSmall: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#1e309b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarGlow: {
        display: 'none',
    },
    avatarText: {
        fontSize: 18,
        color: '#fff',
        fontWeight: '700',
    },
    inputWrapper: {
        flex: 1,
    },
    contentInput: {
        color: '#333',
        fontSize: 16,
        lineHeight: 24,
        minHeight: 130,
        textAlignVertical: 'top',
    },
    charCountContainer: {
        alignItems: 'flex-end',
        marginTop: 10,
    },
    charCount: {
        color: '#999',
        fontSize: 13,
    },
    charCountWarning: {
        color: '#ff4444',
    },
    detailsCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    sectionTitle: {
        color: '#1a1a1a',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 18,
    },
    fieldContainer: {
        marginBottom: 18,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    fieldIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    fieldLabel: {
        color: '#666',
        fontSize: 14,
        fontWeight: '500',
    },
    optionalBadge: {
        marginLeft: 8,
        color: '#999',
        fontSize: 12,
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
    },
    textInput: {
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: '#333',
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    imagePreviewContainer: {
        marginTop: 14,
        borderRadius: 14,
        overflow: 'hidden',
    },
    imagePreview: {
        width: '100%',
        height: 180,
        borderRadius: 14,
        backgroundColor: '#f0f0f0',
    },
    previewCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    tagsPreview: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    tagChip: {
        backgroundColor: '#e8f5e9',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginRight: 10,
        marginBottom: 10,
    },
    tagText: {
        color: '#1e309b',
        fontSize: 14,
        fontWeight: '600',
    },
    bottomPadding: {
        height: 40,
    },
});
