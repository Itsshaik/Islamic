import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { tracksAPI, recitersAPI, albumsAPI } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { usePlayer } from '../context/PlayerContext';

const SearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('tracks');
  const { playTrack } = usePlayer();

  const handleSearch = async (searchQuery) => {
    setQuery(searchQuery);
    if (searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      let res;
      if (activeTab === 'tracks') {
        res = await tracksAPI.search(searchQuery);
      } else if (activeTab === 'reciters') {
        res = await recitersAPI.search(searchQuery);
      } else {
        res = await albumsAPI.search(searchQuery);
      }
      setResults(res.data.results || res.data);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const TrackItem = ({ track }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => playTrack(track)}
    >
      <View style={styles.resultIcon}>
        <Ionicons name="musical-note" size={24} color="#2E7D32" />
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle}>{track.title}</Text>
        <Text style={styles.resultSubtitle}>{track.reciter?.name}</Text>
      </View>
    </TouchableOpacity>
  );

  const ReciterItem = ({ reciter }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => navigation.navigate('ReciterDetail', { reciterId: reciter.id })}
    >
      <View style={styles.resultIcon}>
        <Ionicons name="person" size={24} color="#2E7D32" />
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle}>{reciter.name}</Text>
        <Text style={styles.resultSubtitle}>{reciter.country}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  const AlbumItem = ({ album }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => navigation.navigate('AlbumDetail', { albumId: album.id })}
    >
      <View style={styles.resultIcon}>
        <Ionicons name="disc" size={24} color="#2E7D32" />
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle}>{album.title}</Text>
        <Text style={styles.resultSubtitle}>{album.reciter?.name}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  const renderItem = ({ item }) => {
    if (activeTab === 'tracks') {
      return <TrackItem track={item} />;
    } else if (activeTab === 'reciters') {
      return <ReciterItem reciter={item} />;
    } else {
      return <AlbumItem album={item} />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tracks, reciters, albums..."
          placeholderTextColor="#999"
          value={query}
          onChangeText={handleSearch}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tracks' && styles.activeTab]}
          onPress={() => {
            setActiveTab('tracks');
            if (query.length >= 2) handleSearch(query);
          }}
        >
          <Text style={[styles.tabText, activeTab === 'tracks' && styles.activeTabText]}>
            Tracks
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'reciters' && styles.activeTab]}
          onPress={() => {
            setActiveTab('reciters');
            if (query.length >= 2) handleSearch(query);
          }}
        >
          <Text style={[styles.tabText, activeTab === 'reciters' && styles.activeTabText]}>
            Reciters
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'albums' && styles.activeTab]}
          onPress={() => {
            setActiveTab('albums');
            if (query.length >= 2) handleSearch(query);
          }}
        >
          <Text style={[styles.tabText, activeTab === 'albums' && styles.activeTabText]}>
            Albums
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E7D32" />
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.resultsList}
          ListEmptyComponent={
            query.length >= 2 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={64} color="#CCC" />
                <Text style={styles.emptyText}>No results found</Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    margin: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingHorizontal: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#2E7D32',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#2E7D32',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultsList: {
    padding: 15,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  resultIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
});

export default SearchScreen;
