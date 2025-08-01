/**
 * Notes List Screen - Beautiful, modern interface for browsing saved inspirations
 * Features gradient background, floating cards, and smooth animations
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  Alert,
  Animated,
  RefreshControl,
  View,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/ThemedText';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StorageService } from '@/services/storage';
import { Note, Tag } from '@/types/Note';

interface NoteItemProps {
  note: Note;
  onPress: (note: Note) => void;
  onDelete: (note: Note) => void;
  colors: any;
}

function NoteItem({ note, onPress, onDelete, colors }: NoteItemProps) {
  const fadeAnim = useMemo(() => new Animated.Value(0), []);
  const scaleAnim = useMemo(() => new Animated.Value(0.95), []);
  
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return `Today ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getRandomIcon = () => {
    const icons = ['bulb-outline', 'star-outline', 'heart-outline', 'flash-outline', 'rocket-outline'];
    return icons[note.id.charCodeAt(0) % icons.length];
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onDelete(note)
        }
      ]
    );
  };

  return (
    <Animated.View 
      style={{ 
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }]
      }}
    >
      <Pressable
        style={[
          styles.noteCard, 
          { 
            backgroundColor: colors.card,
            shadowColor: colors.shadow,
          }
        ]}
        onPress={() => onPress(note)}
        onPressIn={() => {
          Animated.spring(scaleAnim, {
            toValue: 0.98,
            useNativeDriver: true,
          }).start();
        }}
        onPressOut={() => {
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
        }}
        android_ripple={{ color: colors.tint + '15' }}
      >
        {/* Card Header with Icon */}
        <View style={styles.cardHeader}>
          <View style={[styles.noteIcon, { backgroundColor: colors.tint + '15' }]}>
            <Ionicons name={getRandomIcon()} size={18} color={colors.tint} />
          </View>
          <View style={styles.cardHeaderText}>
            <ThemedText style={[styles.notePreview, { color: colors.text }]}>
              {note.content.slice(0, 50)}{note.content.length > 50 ? '...' : ''}
            </ThemedText>
            <ThemedText style={[styles.noteDateHeader, { color: colors.placeholder }]}>
              {formatDate(note.createdAt)}
            </ThemedText>
          </View>
          <Pressable
            style={styles.moreButton}
            onPress={handleDelete}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="ellipsis-horizontal" size={18} color={colors.placeholder} />
          </Pressable>
        </View>

        {/* Card Content */}
        <View style={styles.cardContent}>
          <ThemedText 
            style={[styles.noteText, { color: colors.text }]} 
            numberOfLines={4}
            ellipsizeMode="tail"
          >
            {note.content}
          </ThemedText>
        </View>

        {/* Card Footer with Tags */}
        {note.tags.length > 0 && (
          <View style={styles.cardFooter}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tagsScrollContainer}
            >
              {note.tags.slice(0, 4).map((tag, index) => (
                <View
                  key={index}
                  style={[styles.modernTagChip, { backgroundColor: colors.tint + '12' }]}
                >
                  <ThemedText style={[styles.modernTagText, { color: colors.tint }]}>
                    {tag}
                  </ThemedText>
                </View>
              ))}
              {note.tags.length > 4 && (
                <View style={[styles.moreTagsChip, { backgroundColor: colors.cardSecondary }]}>
                  <ThemedText style={[styles.moreTagsNumber, { color: colors.placeholder }]}>
                    +{note.tags.length - 4}
                  </ThemedText>
                </View>
              )}
            </ScrollView>
          </View>
        )}

        {/* Word count indicator */}
        <View style={[styles.wordCountIndicator, { backgroundColor: colors.cardSecondary }]}>
          <ThemedText style={[styles.wordCountText, { color: colors.placeholder }]}>
            {note.content.length}
          </ThemedText>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function NotesListScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Load data when screen becomes focused
  useFocusEffect(
    useCallback(() => {
      loadNotes();
      loadTags();
    }, [])
  );

  const filterNotes = useCallback(() => {
    console.log('=== FILTER DEBUG ===');
    console.log('Total notes:', notes.length);
    console.log('Notes data:', notes.map(n => ({ id: n.id, content: n.content.slice(0, 50), tags: n.tags })));
    console.log('Search query:', `"${searchQuery}"`);
    console.log('Selected tags:', selectedTags);
    
    let filtered = [...notes];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      console.log('Filtering by query:', `"${query}"`);
      
      filtered = filtered.filter(note => {
        const contentMatch = note.content.toLowerCase().includes(query);
        const tagMatch = note.tags.some(tag => tag.toLowerCase().includes(query));
        console.log(`Note "${note.content.slice(0, 30)}" - content match: ${contentMatch}, tag match: ${tagMatch}`);
        return contentMatch || tagMatch;
      });
      console.log('After search filter:', filtered.length);
    }

    // Filter by selected tags
    if (selectedTags.length > 0) {
      console.log('Filtering by selected tags:', selectedTags);
      filtered = filtered.filter(note => {
        const hasAllTags = selectedTags.every(tag => note.tags.includes(tag));
        console.log(`Note "${note.content.slice(0, 30)}" tags: [${note.tags.join(', ')}] - has all selected: ${hasAllTags}`);
        return hasAllTags;
      });
      console.log('After tag filter:', filtered.length);
    }

    console.log('Final filtered notes:', filtered.length);
    console.log('=== END DEBUG ===');
    setFilteredNotes(filtered);
  }, [notes, searchQuery, selectedTags]);

  // Filter notes when search query or selected tags change
  useEffect(() => {
    filterNotes();
  }, [filterNotes]);

  const loadNotes = async () => {
    try {
      console.log('Loading notes from storage...');
      const loadedNotes = await StorageService.getAllNotes();
      console.log('Loaded notes count:', loadedNotes.length);
      console.log('Loaded notes:', loadedNotes);
      setNotes(loadedNotes);
    } catch (error) {
      console.error('Failed to load notes:', error);
      Alert.alert('Error', 'Failed to load notes');
    }
  };

  const loadTags = async () => {
    try {
      const loadedTags = await StorageService.getAllTags();
      setAvailableTags(loadedTags);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };


  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotes();
    await loadTags();
    setRefreshing(false);
  };

  const handleDeleteNote = async (noteToDelete: Note) => {
    try {
      await StorageService.deleteNote(noteToDelete.id);
      setNotes(prev => prev.filter(note => note.id !== noteToDelete.id));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Failed to delete note:', error);
      Alert.alert('Error', 'Failed to delete note');
    }
  };

  const handleNotePress = (note: Note) => {
    Haptics.selectionAsync();
    Alert.alert(
      'Note Details',
      note.content,
      [
        { text: 'Close', style: 'cancel' }
      ]
    );
  };

  const handleTagToggle = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName)
        ? prev.filter(t => t !== tagName)
        : [...prev, tagName]
    );
    Haptics.selectionAsync();
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={60} color={colors.text + '40'} />
      <ThemedText style={[styles.emptyText, { color: colors.text }]}>
        {searchQuery || selectedTags.length > 0 
          ? 'No notes found matching your filters'
          : 'No notes yet'
        }
      </ThemedText>
      <ThemedText style={[styles.emptySubtext, { color: colors.text }]}>
        {searchQuery || selectedTags.length > 0
          ? 'Try adjusting your search or filters'
          : 'Start capturing your inspirations in the Quick Note tab'
        }
      </ThemedText>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor="transparent" 
        translucent 
      />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={colorScheme === 'dark' 
          ? ['#1a1a1a', '#000000', '#000000'] 
          : ['#F8FAFF', '#E8F4FD', '#F2F2F7']
        }
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Modern Header */}
        <View style={styles.modernHeader}>
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <View style={[styles.headerIcon, { backgroundColor: colors.tint }]}>
                <Ionicons name="library" size={20} color="#ffffff" />
              </View>
              <View>
                <ThemedText style={[styles.headerTitle, { color: colors.text }]}>
                  Your Notes
                </ThemedText>
                <ThemedText style={[styles.headerSubtitle, { color: colors.placeholder }]}>
                  {notes.length} inspiration{notes.length !== 1 ? 's' : ''} captured
                </ThemedText>
              </View>
            </View>
            <Pressable 
              style={[styles.statsCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}
              onPress={() => {
                console.log('=== MANUAL DEBUG ===');
                console.log('Notes state:', notes);
                console.log('Filtered notes state:', filteredNotes);
                console.log('Search query state:', searchQuery);
                console.log('Selected tags state:', selectedTags);
                console.log('Available tags state:', availableTags);
              }}
            >
              <ThemedText style={[styles.statsNumber, { color: colors.tint }]}>
                {notes.length}
              </ThemedText>
              <ThemedText style={[styles.statsLabel, { color: colors.placeholder }]}>
                Total
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* Modern Search Card */}
        <View style={[styles.searchCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <View style={styles.searchRow}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color={colors.placeholder} />
              <TextInput
                style={[styles.modernSearchInput, { color: colors.text }]}
                placeholder="Search your inspirations..."
                placeholderTextColor={colors.placeholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <Pressable 
                  onPress={() => setSearchQuery('')}
                  style={styles.clearSearchButton}
                >
                  <Ionicons name="close-circle" size={18} color={colors.placeholder} />
                </Pressable>
              )}
            </View>
          </View>

          {/* Modern Tags Filter */}
          {availableTags.length > 0 && (
            <View style={styles.modernTagsSection}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.modernTagsContainer}
              >
                {availableTags.map(tag => (
                  <Pressable
                    key={tag.id}
                    style={[
                      styles.modernFilterTag,
                      {
                        backgroundColor: selectedTags.includes(tag.name) ? colors.tint : colors.cardSecondary,
                        borderColor: selectedTags.includes(tag.name) ? colors.tint : colors.borderLight,
                      }
                    ]}
                    onPress={() => handleTagToggle(tag.name)}
                  >
                    <ThemedText
                      style={[
                        styles.modernFilterTagText,
                        { color: selectedTags.includes(tag.name) ? '#ffffff' : colors.text }
                      ]}
                    >
                      {tag.name}
                    </ThemedText>
                    {selectedTags.includes(tag.name) && (
                      <Ionicons name="checkmark" size={14} color="#ffffff" style={{ marginLeft: 4 }} />
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Notes List */}
        <FlatList
          data={filteredNotes}
          keyExtractor={item => item.id}
          renderItem={({ item }) => {
            console.log('Rendering note item:', item.id, item.content.slice(0, 30));
            return (
              <NoteItem
                note={item}
                onPress={handleNotePress}
                onDelete={handleDeleteNote}
                colors={colors}
              />
            );
          }}
          ListEmptyComponent={() => {
            console.log('Showing empty state. Notes:', notes.length, 'Filtered:', filteredNotes.length);
            return renderEmptyState();
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.tint}
            />
          }
          contentContainerStyle={styles.modernListContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  modernHeader: {
    padding: 20,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: '400',
  },
  statsCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 70,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statsNumber: {
    fontSize: 20,
    fontWeight: '700',
  },
  statsLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  searchCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  searchRow: {
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modernSearchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  clearSearchButton: {
    padding: 4,
  },
  modernTagsSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    paddingTop: 16,
  },
  modernTagsContainer: {
    paddingRight: 20,
    gap: 8,
  },
  modernFilterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  modernFilterTagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modernListContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    flexGrow: 1,
  },
  // Modern Note Card Styles
  noteCard: {
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  noteIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  notePreview: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 22,
  },
  noteDateHeader: {
    fontSize: 13,
    fontWeight: '500',
  },
  moreButton: {
    padding: 8,
  },
  cardContent: {
    marginBottom: 16,
  },
  noteText: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '400',
  },
  cardFooter: {
    marginBottom: 0,
  },
  tagsScrollContainer: {
    paddingRight: 20,
    gap: 8,
  },
  modernTagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  modernTagText: {
    fontSize: 13,
    fontWeight: '500',
  },
  moreTagsChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreTagsNumber: {
    fontSize: 12,
    fontWeight: '600',
  },
  wordCountIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  wordCountText: {
    fontSize: 11,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
});
