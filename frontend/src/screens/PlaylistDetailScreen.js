import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { playlistsAPI } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { Ionicons } from '@expo/vector-icons';

const PlaylistDetailScreen = ({ route, navigation }) => {
  const { playlistId } = route.params;
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { playTrack } = usePlayer();

  useEffect(() => {
    loadPlaylist();
  }, [playlistId]);

  const loadPlaylist = async () => {
    try {
      const res = await playlistsAPI.getById(playlistId);
      setPlaylist(res.data);
      setName(res.data.name);
      setDescription(res.data.description || '');
    } catch (error) {
      console.error('Error loading playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      await playlistsAPI.update(playlistId, { name, description });
      setEditing(false);
      loadPlaylist();
      Alert.alert('Success', 'Playlist updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update playlist');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Playlist',
      'Are you sure you want to delete this playlist?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await playlistsAPI.delete(playlistId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete playlist');
            }
          },
        },
      ]
    );
  };

  const handleRemoveTrack = async (trackId) => {
    try {
      await playlistsAPI.removeTrack(playlistId, trackId);
      loadPlaylist();
    } catch (error) {
      Alert.alert('Error', 'Failed to remove track');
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
        {editing ? (
          <View style={styles.editForm}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Playlist name"
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              multiline
            />
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.playlistName}>{playlist?.name}</Text>
            {playlist?.description && (
              <Text style={styles.playlistDescription}>{playlist.description}</Text>
            )}
            <Text style={styles.trackCount}>{playlist?.tracks?.length || 0} tracks</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => setEditing(true)}>
                <Ionicons name="create-outline" size={24} color="#2E7D32" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={24} color="#E53935" />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <FlatList
        data={playlist?.tracks || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.trackItem}
            onPress={() => playTrack(item)}
          >
            <View style={styles.trackIcon}>
              <Ionicons name="musical-note" size={24} color="#2E7D32" />
            </View>
            <View style={styles.trackInfo}>
              <Text style={styles.trackTitle}>{item.title}</Text>
              <Text style={styles.trackSubtitle}>{item.reciter?.name}</Text>
            </View>
            <TouchableOpacity onPress={() => handleRemoveTrack(item.id)}>
              <Ionicons name="remove-circle-outline" size={24} color="#E53935" />
            </TouchableOpacity>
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
    padding: 20,
  },
  playlistName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  playlistDescription: {
    fontSize: 16,
    color: '#E8F5E9',
    marginBottom: 10,
  },
  trackCount: {
    fontSize: 14,
    color: '#E8F5E9',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 15,
  },
  actionButton: {
    marginRight: 15,
  },
  editForm: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 15,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  trackIcon: {
    width: 50,
    height: 50,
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
    marginBottom: 4,
  },
  trackSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});

export default PlaylistDetailScreen;
