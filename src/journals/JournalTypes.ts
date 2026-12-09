export interface JournalCollection {
  sources: JournalCollectionSource[];
  users: JournalCollectionUser[];
}

export type JournalEntrySource = 
  'hollow-knight-journal' 
  | 'hollow-knight-abilities'
  | 'hollow-knight-characters' 
  | 'hollow-knight-charms'
  | 'hollow-knight-silksong-journal'
  | 'hollow-knight-silksong-abilities'
  | 'hollow-knight-silksong-characters'
  | 'hollow-knight-silksong-crests'
  | 'hollow-knight-silksong-tools'
  | 'ryan-gosling-characters';

export interface JournalCollectionSource {
  source: JournalEntrySource;
  totalCount: number;
}

export interface JournalCollectionUser {
  userName: string;
  collectedCount: number;
}

export interface JournalUser {
  sources: JournalUserSource[];
}

export interface JournalUserSource {
  source: JournalEntrySource;
  entries: JournalUserEntry[];
}

export interface JournalUserEntry {
  name: string;
  description: string;
  count: number;
}