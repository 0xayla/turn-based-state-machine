export interface GameAction {
  type: string;
  playerId: string;
  payload: any;
  timestamp: number;
}

export interface GameStateSnapshot {
  turnNumber: number;
  currentPlayer: string;
  playerIndex: number;
  gameData: Record<string, any>;
  turnActions: GameAction[];
  history: GameAction[];
}

export class GameState {
  private turnNumber: number = 1;
  private currentPlayer: string = 'player_1';
  private playerIndex: number = 0;
  private gameData: Record<string, any> = {};
  private turnActions: GameAction[] = [];
  private history: GameAction[] = [];
  private snapshots: GameStateSnapshot[] = [];

  constructor(initialPlayer: string = 'player_1') {
    this.currentPlayer = initialPlayer;
    this.saveSnapshot();
  }

  getCurrentPlayer(): string {
    return this.currentPlayer;
  }

  setCurrentPlayer(playerId: string): void {
    this.currentPlayer = playerId;
    // Extract player index from playerId (assumes format 'player_N')
    const match = playerId.match(/player_(\d+)/);
    this.playerIndex = match ? parseInt(match[1]) - 1 : 0;
  }

  getPlayerIndex(): number {
    return this.playerIndex;
  }

  getTurnNumber(): number {
    return this.turnNumber;
  }

  incrementTurn(): void {
    this.turnNumber++;
    this.saveSnapshot();
  }

  getTurnActions(): GameAction[] {
    return [...this.turnActions];
  }

  clearTurnActions(): void {
    // Move turn actions to history before clearing
    this.history.push(...this.turnActions);
    this.turnActions = [];
  }

  addAction(action: GameAction): void {
    this.turnActions.push(action);
  }

  getGameData(key?: string): any {
    return key ? this.gameData[key] : { ...this.gameData };
  }

  setGameData(key: string, value: any): void {
    this.gameData[key] = value;
  }

  getHistory(): GameAction[] {
    return [...this.history];
  }

  private saveSnapshot(): void {
    const snapshot: GameStateSnapshot = {
      turnNumber: this.turnNumber,
      currentPlayer: this.currentPlayer,
      playerIndex: this.playerIndex,
      gameData: { ...this.gameData },
      turnActions: [...this.turnActions],
      history: [...this.history]
    };
    this.snapshots.push(snapshot);
  }

  getSnapshots(): GameStateSnapshot[] {
    return [...this.snapshots];
  }

  canRollback(): boolean {
    return this.snapshots.length > 1;
  }

  rollback(steps: number = 1): boolean {
    if (steps <= 0 || steps >= this.snapshots.length) {
      return false;
    }

    // Remove the specified number of snapshots
    this.snapshots.splice(-steps);
    
    // Restore to the last remaining snapshot
    const targetSnapshot = this.snapshots[this.snapshots.length - 1];
    this.restoreFromSnapshot(targetSnapshot);
    
    return true;
  }

  private restoreFromSnapshot(snapshot: GameStateSnapshot): void {
    this.turnNumber = snapshot.turnNumber;
    this.currentPlayer = snapshot.currentPlayer;
    this.playerIndex = snapshot.playerIndex;
    this.gameData = { ...snapshot.gameData };
    this.turnActions = [...snapshot.turnActions];
    this.history = [...snapshot.history];
  }
}