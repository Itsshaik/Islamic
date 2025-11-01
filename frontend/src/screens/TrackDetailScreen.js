import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TrackDetailScreen = ({ route }) => {
  const { trackId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Track Detail: {trackId}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  text: {
    fontSize: 18,
    color: '#333',
  },
});

export default TrackDetailScreen;
