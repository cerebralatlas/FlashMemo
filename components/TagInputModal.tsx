/**
 * Cross-platform tag input modal component
 * Provides a consistent experience on both iOS and Android
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from './ThemedText';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

interface TagInputModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (tagName: string) => void;
}

export default function TagInputModal({ visible, onClose, onSubmit }: TagInputModalProps) {
  const [tagName, setTagName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textInputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    if (visible) {
      // Reset form
      setTagName('');
      setIsSubmitting(false);
      
      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Focus input after a short delay
      setTimeout(() => {
        textInputRef.current?.focus();
      }, 100);
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.9);
    }
  }, [visible, fadeAnim, scaleAnim]);

  const handleSubmit = async () => {
    const trimmedName = tagName.trim();
    if (!trimmedName) return;

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      await onSubmit(trimmedName);
      handleClose();
    } catch {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const commonTags = ['Work', 'Life', 'Ideas', 'Important', 'Todo', 'Dreams'];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />
        
        <Animated.View 
          style={[
            styles.modal,
            { 
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <ThemedText style={[styles.title, { color: colors.text }]}>
              Create New Tag
            </ThemedText>
            <Pressable
              style={[styles.closeButton, { backgroundColor: colors.cardSecondary }]}
              onPress={handleClose}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>

          {/* Input */}
          <View style={[styles.inputContainer, { borderColor: colors.borderLight }]}>
            <TextInput
              ref={textInputRef}
              style={[styles.textInput, { color: colors.text }]}
              value={tagName}
              onChangeText={setTagName}
              placeholder="Enter tag name..."
              placeholderTextColor={colors.placeholder}
              maxLength={20}
              autoCapitalize="words"
              onSubmitEditing={handleSubmit}
              blurOnSubmit={false}
            />
          </View>

          {/* Quick Tags */}
          <View style={styles.quickTagsSection}>
            <ThemedText style={[styles.quickTagsTitle, { color: colors.text }]}>
              Quick Tags
            </ThemedText>
            <View style={styles.quickTags}>
              {commonTags.map((tag) => (
                <Pressable
                  key={tag}
                  style={[
                    styles.quickTag,
                    { 
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.borderLight,
                    }
                  ]}
                  onPress={() => {
                    setTagName(tag);
                    textInputRef.current?.focus();
                  }}
                >
                  <ThemedText style={[styles.quickTagText, { color: colors.text }]}>
                    {tag}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Pressable
              style={[styles.cancelButton, { backgroundColor: colors.cardSecondary }]}
              onPress={handleClose}
            >
              <ThemedText style={[styles.cancelButtonText, { color: colors.text }]}>
                Cancel
              </ThemedText>
            </Pressable>
            
            <Pressable
              style={[
                styles.submitButton,
                { 
                  backgroundColor: tagName.trim() ? colors.tint : colors.cardSecondary,
                  opacity: isSubmitting ? 0.7 : 1,
                }
              ]}
              onPress={handleSubmit}
              disabled={!tagName.trim() || isSubmitting}
            >
              <ThemedText style={[
                styles.submitButtonText,
                { color: tagName.trim() ? '#ffffff' : colors.placeholder }
              ]}>
                {isSubmitting ? 'Creating...' : 'Create Tag'}
              </ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    borderWidth: 2,
    borderRadius: 12,
    marginBottom: 24,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  textInput: {
    fontSize: 16,
    paddingVertical: 12,
    minHeight: 44,
  },
  quickTagsSection: {
    marginBottom: 24,
  },
  quickTagsTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  quickTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickTagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});