import { GameState } from './GameState';

export interface StateSnapshot {
  id: string;
  state: GameState;
  timestamp: number;
  description?: string;
}

export class StateHistory {
  private snapshots: StateSnapshot[] = [];
  private maxSnapshots: number;

  constructor(maxSnapshots: number = 50) {
    this.maxSnapshots = maxSnapshots;
  }

  saveSnapshot(state: GameState, description?: string): string {
    const snapshot: StateSnapshot = {
      id: this.generateId(),
      state: this.deepClone(state),
      timestamp: Date.now(),
      description
    };

    this.snapshots.push(snapshot);

    // Maintain max snapshots limit
    if (this.snapshots.length > this.maxSnapshots) {
      this.snapshots.shift();
    }

    return snapshot.id;
  }

  getSnapshot(id: string): StateSnapshot | null {
    return this.snapshots.find(snapshot => snapshot.id === id) || null;
  }

  getLatestSnapshot(): StateSnapshot | null {
    return this.snapshots.length > 0 ? this.snapshots[this.snapshots.length - 1] : null;
  }

  getAllSnapshots(): StateSnapshot[] {
    return [...this.snapshots];
  }

  rollbackTo(id: string): GameState | null {
    const snapshot = this.getSnapshot(id);
    if (!snapshot) {
      return null;
    }

    // Remove all snapshots after the target snapshot
    const targetIndex = this.snapshots.findIndex(s => s.id === id);
    if (targetIndex !== -1) {
      this.snapshots.splice(targetIndex + 1);
    }

    return this.deepClone(snapshot.state);
  }

  undoLast(): GameState | null {
    if (this.snapshots.length < 2) {
      return null;
    }

    // Remove the latest snapshot and return the previous one
    this.snapshots.pop();
    const previousSnapshot = this.snapshots[this.snapshots.length - 1];
    
    return this.deepClone(previousSnapshot.state);
  }

  clear(): void {
    this.snapshots = [];
  }

  getSnapshotCount(): number {
    return this.snapshots.length;
  }

  private generateId(): string {
    return `snapshot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }
}