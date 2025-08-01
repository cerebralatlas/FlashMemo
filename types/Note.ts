/**
 * Core data types for the inspiration notes app
 */

export interface Note {
  id: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface NoteFilters {
  tags?: string[];
  searchQuery?: string;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

export interface AppState {
  notes: Note[];
  tags: Tag[];
  lastModified: Date;
}