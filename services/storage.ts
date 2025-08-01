/**
 * Local storage service using AsyncStorage for data persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, Tag, AppState } from '../types/Note';

const STORAGE_KEYS = {
  NOTES: '@flashmemo:notes',
  TAGS: '@flashmemo:tags',
  APP_STATE: '@flashmemo:app_state',
} as const;

/**
 * Generate a unique ID for notes and tags
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Storage service for managing notes and tags
 */
export class StorageService {
  /**
   * Save a note to local storage
   */
  static async saveNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Promise<Note> {
    try {
      const newNote: Note = {
        id: generateId(),
        ...note,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const existingNotes = await this.getAllNotes();
      const updatedNotes = [newNote, ...existingNotes];
      
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedNotes));
      return newNote;
    } catch (error) {
      throw new Error(`Failed to save note: ${error}`);
    }
  }

  /**
   * Update an existing note
   */
  static async updateNote(id: string, updates: Partial<Pick<Note, 'content' | 'tags'>>): Promise<Note> {
    try {
      const existingNotes = await this.getAllNotes();
      const noteIndex = existingNotes.findIndex(note => note.id === id);
      
      if (noteIndex === -1) {
        throw new Error('Note not found');
      }

      const updatedNote: Note = {
        ...existingNotes[noteIndex],
        ...updates,
        updatedAt: new Date(),
      };

      existingNotes[noteIndex] = updatedNote;
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(existingNotes));
      
      return updatedNote;
    } catch (error) {
      throw new Error(`Failed to update note: ${error}`);
    }
  }

  /**
   * Delete a note by ID
   */
  static async deleteNote(id: string): Promise<void> {
    try {
      const existingNotes = await this.getAllNotes();
      const filteredNotes = existingNotes.filter(note => note.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(filteredNotes));
    } catch (error) {
      throw new Error(`Failed to delete note: ${error}`);
    }
  }

  /**
   * Get all notes from storage
   */
  static async getAllNotes(): Promise<Note[]> {
    try {
      const notesData = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
      console.log('Raw notes data from storage:', notesData);
      if (!notesData) return [];
      
      const notes = JSON.parse(notesData);
      console.log('Parsed notes:', notes);
      
      // Convert date strings back to Date objects
      const convertedNotes = notes.map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt),
      }));
      
      console.log('Converted notes:', convertedNotes);
      return convertedNotes;
    } catch (error) {
      throw new Error(`Failed to load notes: ${error}`);
    }
  }

  /**
   * Search notes by content
   */
  static async searchNotes(query: string): Promise<Note[]> {
    try {
      const allNotes = await this.getAllNotes();
      const searchTerm = query.toLowerCase().trim();
      
      if (!searchTerm) return allNotes;
      
      return allNotes.filter(note => 
        note.content.toLowerCase().includes(searchTerm) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    } catch (error) {
      throw new Error(`Failed to search notes: ${error}`);
    }
  }

  /**
   * Filter notes by tags
   */
  static async filterNotesByTags(tagNames: string[]): Promise<Note[]> {
    try {
      const allNotes = await this.getAllNotes();
      
      if (tagNames.length === 0) return allNotes;
      
      return allNotes.filter(note =>
        tagNames.every(tagName => note.tags.includes(tagName))
      );
    } catch (error) {
      throw new Error(`Failed to filter notes: ${error}`);
    }
  }

  /**
   * Save a new tag
   */
  static async saveTag(tag: Omit<Tag, 'id' | 'createdAt'>): Promise<Tag> {
    try {
      const newTag: Tag = {
        id: generateId(),
        ...tag,
        createdAt: new Date(),
      };

      const existingTags = await this.getAllTags();
      
      // Check if tag name already exists
      if (existingTags.some(t => t.name.toLowerCase() === newTag.name.toLowerCase())) {
        throw new Error('Tag name already exists');
      }
      
      const updatedTags = [...existingTags, newTag];
      await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(updatedTags));
      
      return newTag;
    } catch (error) {
      throw new Error(`Failed to save tag: ${error}`);
    }
  }

  /**
   * Get all tags from storage
   */
  static async getAllTags(): Promise<Tag[]> {
    try {
      const tagsData = await AsyncStorage.getItem(STORAGE_KEYS.TAGS);
      if (!tagsData) return [];
      
      const tags = JSON.parse(tagsData);
      return tags.map((tag: any) => ({
        ...tag,
        createdAt: new Date(tag.createdAt),
      }));
    } catch (error) {
      throw new Error(`Failed to load tags: ${error}`);
    }
  }

  /**
   * Delete a tag and remove it from all notes
   */
  static async deleteTag(tagName: string): Promise<void> {
    try {
      // Remove tag from all notes
      const allNotes = await this.getAllNotes();
      const updatedNotes = allNotes.map(note => ({
        ...note,
        tags: note.tags.filter(tag => tag !== tagName),
        updatedAt: new Date(),
      }));
      
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedNotes));
      
      // Remove tag from tags list
      const allTags = await this.getAllTags();
      const filteredTags = allTags.filter(tag => tag.name !== tagName);
      await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(filteredTags));
    } catch (error) {
      throw new Error(`Failed to delete tag: ${error}`);
    }
  }

  /**
   * Clear all data (useful for development/testing)
   */
  static async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.NOTES,
        STORAGE_KEYS.TAGS,
        STORAGE_KEYS.APP_STATE,
      ]);
    } catch (error) {
      throw new Error(`Failed to clear data: ${error}`);
    }
  }
}