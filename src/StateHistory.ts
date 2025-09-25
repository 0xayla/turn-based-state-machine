import { GameState, GameStateSnapshot } from './GameState';
import { Action } from './index';

export interface HistoryEntry {
  snapshot: GameStateSnapshot;
  action?: Action;
  timestamp: Date;
  id: string;
}

export class StateHistory {
  private history: HistoryEntry[] = [];
  private maxHistorySize: number;
  private currentIndex: number = -1;

  constructor(maxSize: number = 100) {
    if (!this.isValidMaxSize(maxSize)) {
      throw new Error('Max history size must be a positive integer');
    }
    this.maxHistorySize = maxSize;
  }

  saveState(gameState: GameState, action?: Action): string {
    if (!gameState) {
      throw new Error('Game state is required');
    }

    try {
      const entry: HistoryEntry = {
        snapshot: gameState.createSnapshot(),
        action: action ? { ...action } : undefined,
        timestamp: new Date(),
        id: this.generateId()
      };

      // If we're not at the end of history, remove future entries
      if (this.currentIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.currentIndex + 1);
      }

      this.history.push(entry);
      this.currentIndex = this.history.length - 1;

      // Maintain max history size
      if (this.history.length > this.maxHistorySize) {
        const removeCount = this.history.length - this.maxHistorySize;
        this.history = this.history.slice(removeCount);
        this.currentIndex -= removeCount;
      }

      return entry.id;
    } catch (error) {
      throw new Error(`Failed to save state: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  undo(gameState: GameState): boolean {
    if (!this.canUndo()) {
      return false;
    }

    try {
      this.currentIndex--;
      const entry = this.history[this.currentIndex];
      gameState.restoreFromSnapshot(entry.snapshot);
      return true;
    } catch (error) {
      // Restore index on failure
      this.currentIndex++;
      throw new Error(`Failed to undo: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  redo(gameState: GameState): boolean {
    if (!this.canRedo()) {
      return false;
    }

    try {
      this.currentIndex++;
      const entry = this.history[this.currentIndex];
      gameState.restoreFromSnapshot(entry.snapshot);
      return true;
    } catch (error) {
      // Restore index on failure
      this.currentIndex--;
      throw new Error(`Failed to redo: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  getHistorySize(): number {
    return this.history.length;
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  clear(): void {
    this.history = [];
    this.currentIndex = -1;
  }

  getEntryById(id: string): HistoryEntry | undefined {
    if (typeof id !== 'string' || id.length === 0) {
      return undefined;
    }
    return this.history.find(entry => entry.id === id);
  }

  private isValidMaxSize(size: number): boolean {
    return typeof size === 'number' && size > 0 && Number.isInteger(size);
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}