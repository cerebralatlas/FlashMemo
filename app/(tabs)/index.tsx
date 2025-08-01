/**
 * Quick Note Input Screen - Beautiful, minimalist interface for capturing inspiration
 * Features gradient background, floating input, and smooth animations
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Pressable,
  ScrollView,
  View,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/ThemedText';
import TagInputModal from '@/components/TagInputModal';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { StorageService } from '@/services/storage';
import { Tag } from '@/types/Note';


export default function QuickNoteScreen() {
  const [noteContent, setNoteContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  
  const textInputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Load available tags when screen mounts
  useEffect(() => {
    loadAvailableTags();
  }, []);

  // Focus input when screen becomes active
  useFocusEffect(
    React.useCallback(() => {
      // Animate screen entrance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Focus input after a short delay to ensure smooth animation
      const timer = setTimeout(() => {
        textInputRef.current?.focus();
      }, 300);

      return () => {
        clearTimeout(timer);
        fadeAnim.setValue(0);
        scaleAnim.setValue(0.95);
      };
    }, [fadeAnim, scaleAnim])
  );

  const loadAvailableTags = async () => {
    try {
      const tags = await StorageService.getAllTags();
      setAvailableTags(tags);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const handleSaveNote = async () => {
    if (!noteContent.trim()) {
      Alert.alert('Empty Note', 'Please write something before saving.');
      return;
    }

    setIsSaving(true);
    
    try {
      // Haptic feedback for save action
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      await StorageService.saveNote({
        content: noteContent.trim(),
        tags: selectedTags,
      });

      // Success animation
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      // Clear form
      setNoteContent('');
      setSelectedTags([]);
      
      // Show success message
      Alert.alert('Success', 'Your inspiration has been saved!', [
        { 
          text: 'OK', 
          onPress: () => textInputRef.current?.focus() 
        }
      ]);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to save note. Please try again.');
      console.error('Failed to save note:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTagToggle = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName)
        ? prev.filter(t => t !== tagName)
        : [...prev, tagName]
    );
    Haptics.selectionAsync();
  };

  const handleNewTag = () => {
    setShowTagModal(true);
    Haptics.selectionAsync();
  };

  const handleCreateTag = async (tagName: string) => {
    try {
      const newTag = await StorageService.saveTag({
        name: tagName,
        color: colors.tint,
      });
      setAvailableTags(prev => [...prev, newTag]);
      setSelectedTags(prev => [...prev, newTag.name]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to create tag. It may already exist.');
      throw error;
    }
  };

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
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.View 
            style={[
              styles.content,
              { 
                opacity: fadeAnim,
                transform: [{ 
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0]
                  })
                }]
              }
            ]}
          >
            {/* Floating Header */}
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <View style={[styles.timeIndicator, { backgroundColor: colors.tint }]}>
                  <Ionicons name="bulb" size={16} color="#ffffff" />
                </View>
                <View style={styles.headerStats}>
                  <ThemedText style={[styles.greetingText, { color: colors.text }]}>
                    {new Date().getHours() < 12 ? 'Good Morning' : 
                     new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening'}
                  </ThemedText>
                  <ThemedText style={[styles.inspirationText, { color: colors.placeholder }]}>
                    Ready to capture your next idea?
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Floating Input Card */}
            <View style={[styles.inputCard, { 
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
            }]}>
              <View style={styles.inputHeader}>
                <ThemedText style={[styles.inputTitle, { color: colors.text }]}>
                  Your Inspiration
                </ThemedText>
                <View style={[styles.wordCount, { backgroundColor: colors.cardSecondary }]}>
                  <ThemedText style={[styles.wordCountText, { color: colors.placeholder }]}>
                    {noteContent.length}
                  </ThemedText>
                </View>
              </View>
              
              <TextInput
                ref={textInputRef}
                style={[styles.textInput, { color: colors.text }]}
                value={noteContent}
                onChangeText={setNoteContent}
                placeholder="What inspired you today? Write your thoughts here..."
                placeholderTextColor={colors.placeholder}
                multiline
                textAlignVertical="top"
                autoFocus={false}
                blurOnSubmit={false}
              />
            </View>

            {/* Tags Section */}
            <View style={styles.tagsSection}>
              <View style={styles.tagsSectionHeader}>
                <ThemedText style={[styles.tagsSectionTitle, { color: colors.text }]}>
                  Tags
                </ThemedText>
                <Pressable 
                  style={[styles.addTagButton, { backgroundColor: colors.tint }]}
                  onPress={handleNewTag}
                >
                  <Ionicons name="add" size={18} color="#ffffff" />
                </Pressable>
              </View>
              
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tagsScrollContent}
              >
                {availableTags.map(tag => (
                  <Pressable
                    key={tag.id}
                    style={[
                      styles.tagChip,
                      { 
                        backgroundColor: selectedTags.includes(tag.name) ? colors.tint : colors.cardSecondary,
                        borderColor: selectedTags.includes(tag.name) ? colors.tint : colors.borderLight,
                      }
                    ]}
                    onPress={() => handleTagToggle(tag.name)}
                  >
                    <ThemedText 
                      style={[
                        styles.tagChipText,
                        { color: selectedTags.includes(tag.name) ? '#ffffff' : colors.text }
                      ]}
                    >
                      {tag.name}
                    </ThemedText>
                    {selectedTags.includes(tag.name) && (
                      <Ionicons name="checkmark" size={14} color="#ffffff" style={styles.tagCheckmark} />
                    )}
                  </Pressable>
                ))}
                {availableTags.length === 0 && (
                  <View style={[styles.emptyTags, { backgroundColor: colors.cardSecondary }]}>
                    <ThemedText style={[styles.emptyTagsText, { color: colors.placeholder }]}>
                      No tags yet. Tap + to create one!
                    </ThemedText>
                  </View>
                )}
              </ScrollView>
            </View>

            {/* Floating Save Button */}
            <View style={styles.saveButtonContainer}>
              <Pressable
                style={[
                  styles.saveButton,
                  { 
                    backgroundColor: noteContent.trim() ? colors.tint : colors.cardSecondary,
                    shadowColor: colors.shadow,
                    opacity: isSaving ? 0.7 : 1 
                  }
                ]}
                onPress={handleSaveNote}
                disabled={isSaving || !noteContent.trim()}
              >
                <Animated.View style={styles.saveButtonContent}>
                  {isSaving ? (
                    <View style={styles.loadingContainer}>
                      <Animated.View style={[styles.loadingDot, styles.loadingDot1]} />
                      <Animated.View style={[styles.loadingDot, styles.loadingDot2]} />
                      <Animated.View style={[styles.loadingDot, styles.loadingDot3]} />
                    </View>
                  ) : (
                    <>
                      <Ionicons 
                        name="arrow-up" 
                        size={24} 
                        color={noteContent.trim() ? '#ffffff' : colors.placeholder}
                      />
                    </>
                  )}
                </Animated.View>
              </Pressable>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Tag Input Modal */}
      <TagInputModal
        visible={showTagModal}
        onClose={() => setShowTagModal(false)}
        onSubmit={handleCreateTag}
      />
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
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 30,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timeIndicator: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  headerStats: {
    flex: 1,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 2,
  },
  inspirationText: {
    fontSize: 16,
    fontWeight: '400',
  },
  inputCard: {
    borderRadius: 24,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
    overflow: 'hidden',
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  inputTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  wordCount: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 40,
    alignItems: 'center',
  },
  wordCountText: {
    fontSize: 14,
    fontWeight: '500',
  },
  textInput: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    fontSize: 17,
    lineHeight: 26,
    minHeight: 160,
    maxHeight: 300,
  },
  tagsSection: {
    marginBottom: 32,
  },
  tagsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tagsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  addTagButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tagsScrollContent: {
    paddingRight: 20,
    gap: 12,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  tagChipText: {
    fontSize: 15,
    fontWeight: '500',
  },
  tagCheckmark: {
    marginLeft: 2,
  },
  emptyTags: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyTagsText: {
    fontSize: 15,
    fontStyle: 'italic',
  },
  saveButtonContainer: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    zIndex: 10,
  },
  saveButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  saveButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
  },
  loadingDot1: {
    opacity: 0.4,
  },
  loadingDot2: {
    opacity: 0.7,
  },
  loadingDot3: {
    opacity: 1,
  },
});
