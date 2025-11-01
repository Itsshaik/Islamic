import React, { createContext, useState, useContext, useRef } from 'react';
import { Audio } from 'expo-av';

const PlayerContext = createContext({});

export const PlayerProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const sound = useRef(null);

  const playTrack = async (track) => {
    try {
      if (sound.current) {
        await sound.current.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: track.audio_file },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      sound.current = newSound;
      setCurrentTrack(track);
      setIsPlaying(true);
    } catch (error) {
      console.error('Error playing track:', error);
    }
  };

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);

      if (status.didJustFinish) {
        setIsPlaying(false);
      }
    }
  };

  const togglePlayPause = async () => {
    if (sound.current) {
      if (isPlaying) {
        await sound.current.pauseAsync();
      } else {
        await sound.current.playAsync();
      }
    }
  };

  const seekTo = async (value) => {
    if (sound.current) {
      await sound.current.setPositionAsync(value);
    }
  };

  const skipForward = async () => {
    if (sound.current) {
      const newPosition = Math.min(position + 10000, duration);
      await sound.current.setPositionAsync(newPosition);
    }
  };

  const skipBackward = async () => {
    if (sound.current) {
      const newPosition = Math.max(position - 10000, 0);
      await sound.current.setPositionAsync(newPosition);
    }
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        position,
        duration,
        playTrack,
        togglePlayPause,
        seekTo,
        skipForward,
        skipBackward,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
