import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { albumsAPI } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { Ionicons } from '@expo/vector-icons';

const AlbumDetailScreen = ({ route }) => {
  const { albumId } = route.params;
  const [album, setAlbum] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    loadData();
  }, [albumId]);

  const loadData = async () => {
    try {
      const [albumRes, tracksRes] = await Promise.all([
        albumsAPI.getById(albumId),
        albumsAPI.getTracks(albumId),
      ]);
      setAlbum(albumRes.data);
      setTracks(tracksRes.data.results || tracksRes.data);
    } catch (error) {
      console.error('Error loading album:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.albumCover}>
          <Ionicons name="disc" size={80} color="#2E7D32" />
        </View>
        <Text style={styles.albumTitle}>{album?.title}</Text>
        {album?.title_arabic && (
          <Text style={styles.albumTitleArabic}>{album.title_arabic}</Text>
        )}
        <Text style={styles.reciterName}>{album?.reciter?.name}</Text>
        {album?.release_date && (
          <Text style={styles.releaseDate}>
            Released: {new Date(album.release_date).getFullYear()}
          </Text>
        )}
      </View>

      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.trackItem}
            onPress={() => playTrack(item)}
          >
            <Text style={styles.trackNumber}>{item.track_number || '—'}</Text>
            <View style={styles.trackInfo}>
              <Text style={styles.trackTitle}>{item.title}</Text>
              <Text style={styles.trackDuration}>
                {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
              </Text>
            </View>
            <Ionicons name="play-circle-outline" size={24} color="#2E7D32" />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#2E7D32',
    padding: 30,
    alignItems: 'center',
  },
  albumCover: {
    width: 200,
    height: 200,
    borderRadius: 15,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  albumTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
    textAlign: 'center',
  },
  albumTitleArabic: {
    fontSize: 18,
    color: '#E8F5E9',
    marginBottom: 5,
  },
  reciterName: {
    fontSize: 18,
    color: '#E8F5E9',
    marginBottom: 5,
  },
  releaseDate: {
    fontSize: 14,
    color: '#E8F5E9',
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  trackNumber: {
    width: 30,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  trackInfo: {
    flex: 1,
    marginHorizontal: 15,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  trackDuration: {
    fontSize: 14,
    color: '#666',
  },
});

export default AlbumDetailScreen;
