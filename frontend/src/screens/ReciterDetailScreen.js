import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { recitersAPI } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { Ionicons } from '@expo/vector-icons';

const ReciterDetailScreen = ({ route, navigation }) => {
  const { reciterId } = route.params;
  const [reciter, setReciter] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    loadData();
  }, [reciterId]);

  const loadData = async () => {
    try {
      const [reciterRes, tracksRes, albumsRes] = await Promise.all([
        recitersAPI.getById(reciterId),
        recitersAPI.getTracks(reciterId),
        recitersAPI.getAlbums(reciterId),
      ]);
      setReciter(reciterRes.data);
      setTracks(tracksRes.data.results || tracksRes.data);
      setAlbums(albumsRes.data.results || albumsRes.data);
    } catch (error) {
      console.error('Error loading reciter:', error);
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={60} color="#2E7D32" />
        </View>
        <Text style={styles.name}>{reciter?.name}</Text>
        {reciter?.name_arabic && (
          <Text style={styles.nameArabic}>{reciter.name_arabic}</Text>
        )}
        {reciter?.country && (
          <Text style={styles.country}>{reciter.country}</Text>
        )}
      </View>

      {reciter?.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Biography</Text>
          <Text style={styles.bio}>{reciter.bio}</Text>
        </View>
      )}

      {albums.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Albums ({albums.length})</Text>
          {albums.map((album) => (
            <TouchableOpacity
              key={album.id}
              style={styles.albumItem}
              onPress={() => navigation.navigate('AlbumDetail', { albumId: album.id })}
            >
              <View style={styles.albumIcon}>
                <Ionicons name="disc" size={20} color="#2E7D32" />
              </View>
              <View style={styles.albumInfo}>
                <Text style={styles.albumTitle}>{album.title}</Text>
                {album.release_date && (
                  <Text style={styles.albumYear}>{new Date(album.release_date).getFullYear()}</Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tracks ({tracks.length})</Text>
        {tracks.map((track) => (
          <TouchableOpacity
            key={track.id}
            style={styles.trackItem}
            onPress={() => playTrack(track)}
          >
            <View style={styles.trackIcon}>
              <Ionicons name="musical-note" size={20} color="#2E7D32" />
            </View>
            <View style={styles.trackInfo}>
              <Text style={styles.trackTitle}>{track.title}</Text>
              <Text style={styles.trackDuration}>{Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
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
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  nameArabic: {
    fontSize: 20,
    color: '#E8F5E9',
    marginBottom: 5,
  },
  country: {
    fontSize: 16,
    color: '#E8F5E9',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  bio: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  trackIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  trackDuration: {
    fontSize: 14,
    color: '#666',
  },
  albumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  albumIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  albumInfo: {
    flex: 1,
  },
  albumTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  albumYear: {
    fontSize: 14,
    color: '#666',
  },
});

export default ReciterDetailScreen;
