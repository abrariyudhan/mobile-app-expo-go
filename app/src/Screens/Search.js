import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gql } from '@apollo/client';
import { useLazyQuery } from '@apollo/client/react';

const SEARCH_USERS = gql`
  query SearchUsers($search: String) {
    searchUsers(search: $search) {
      _id
      name
      username
      email
      followersDetail {
        _id
        username
      }
      followingsDetail {
        _id
        username
      }
    }
  }
`;

const UserItem = ({ item, onPress }) => {
    return (
        <TouchableOpacity style={styles.userItem} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{item.name?.[0]?.toUpperCase() || '?'}</Text>
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.username}</Text>
                <Text style={styles.userFullName}>{item.name}</Text>
            </View>
            <TouchableOpacity style={styles.followBtn}>
                <Text style={styles.followBtnText}>Follow</Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );
};

export default function Search({ navigation }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [searched, setSearched] = useState(false);

    const [searchUsers, { data, loading }] = useLazyQuery(SEARCH_USERS, {
        fetchPolicy: 'network-only',
    });

    const users = data?.searchUsers || [];

    const handleSearch = (text) => {
        setSearchQuery(text);
        if (text.trim().length >= 2) {
            setSearched(true);
            searchUsers({ variables: { search: text.trim() } });
        } else {
            setSearched(false);
        }
    };

    const handleClear = () => {
        setSearchQuery('');
        setSearched(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchHeader}>
                <View style={styles.searchBar}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search"
                        placeholderTextColor="#666"
                        value={searchQuery}
                        onChangeText={handleSearch}
                        autoCapitalize="none"
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                            <Text style={styles.clearIcon}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Results */}
            <View style={styles.content}>
                {loading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#1e309b" />
                    </View>
                ) : searched && users.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <Text style={styles.emptyText}>No results for "{searchQuery}"</Text>
                    </View>
                ) : !searched ? (
                    <View style={styles.centerContainer}>
                        <Text style={styles.hintText}>Search for people</Text>
                    </View>
                ) : (
                    <FlatList
                        data={users}
                        keyExtractor={(item) => item._id}
                        renderItem={({ item }) => (
                            <UserItem item={item} onPress={() => navigation.navigate('UserDetail', { user: item })} />
                        )}
                        showsVerticalScrollIndicator={false}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    searchHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 40,
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        color: '#333',
        fontSize: 16,
        padding: 0,
    },
    clearBtn: {
        padding: 4,
    },
    clearIcon: {
        color: '#999',
        fontSize: 16,
    },
    content: {
        flex: 1,
    },
    separator: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginLeft: 72,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#fff',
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
        flex: 1,
        marginLeft: 14,
    },
    userName: {
        color: '#1a1a1a',
        fontSize: 16,
        fontWeight: '700',
    },
    userFullName: {
        color: '#888',
        fontSize: 14,
        marginTop: 3,
    },
    followBtn: {
        backgroundColor: '#1e309b',
        borderRadius: 18,
        paddingHorizontal: 18,
        paddingVertical: 8,
    },
    followBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    emptyText: {
        color: '#888',
        fontSize: 15,
    },
    hintText: {
        color: '#bbb',
        fontSize: 15,
    },
});
