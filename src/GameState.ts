import { Player, Action } from './index';

export interface GameStateSnapshot {
  currentTurn: number;
  players: Player[];
  gameData: Record<string, any>;
  metadata: {
    createdAt: Date;
    lastAction?: Action;
    version: string;
  };
}

export class GameState {
  public currentTurn: number = 0;
  public players: Player[] = [];
  public gameData: Record<string, any> = {};
  public metadata: {
    createdAt: Date;
    lastAction?: Action;
    version: string;
  };

  constructor(players: Player[]) {
    if (!this.isValidPlayersArray(players)) {
      throw new Error('Invalid players array provided');
    }

    this.players = [...players]; // Create defensive copy
    this.metadata = {
      createdAt: new Date(),
      version: '1.0.0'
    };
  }

  getCurrentPlayer(): Player {
    if (this.players.length === 0) {
      throw new Error('No players in game');
    }
    return this.players[this.currentTurn % this.players.length];
  }

  setGameData(key: string, value: any): void {
    if (typeof key !== 'string' || key.length === 0) {
      throw new Error('Game data key must be a non-empty string');
    }
    this.gameData[key] = value;
  }

  getGameData<T = any>(key: string): T | undefined {
    if (typeof key !== 'string') {
      return undefined;
    }
    return this.gameData[key] as T;
  }

  advanceTurn(): void {
    this.currentTurn++;
  }

  createSnapshot(): GameStateSnapshot {
    return {
      currentTurn: this.currentTurn,
      players: this.players.map(p => ({ ...p })), // Deep copy players
      gameData: JSON.parse(JSON.stringify(this.gameData)), // Deep copy game data
      metadata: {
        ...this.metadata,
        createdAt: new Date(this.metadata.createdAt)
      }
    };
  }

  restoreFromSnapshot(snapshot: GameStateSnapshot): void {
    if (!this.isValidSnapshot(snapshot)) {
      throw new Error('Invalid snapshot provided');
    }

    this.currentTurn = snapshot.currentTurn;
    this.players = snapshot.players.map(p => ({ ...p }));
    this.gameData = JSON.parse(JSON.stringify(snapshot.gameData));
    this.metadata = {
      ...snapshot.metadata,
      createdAt: new Date(snapshot.metadata.createdAt)
    };
  }

  private isValidPlayersArray(players: any): players is Player[] {
    return Array.isArray(players) && 
           players.length > 0 && 
           players.every(player => 
             player && 
             typeof player === 'object' && 
             typeof player.id === 'string' && 
             player.id.length > 0
           );
  }

  private isValidSnapshot(snapshot: any): snapshot is GameStateSnapshot {
    return snapshot && 
           typeof snapshot === 'object' && 
           typeof snapshot.currentTurn === 'number' && 
           snapshot.currentTurn >= 0 && 
           this.isValidPlayersArray(snapshot.players) && 
           typeof snapshot.gameData === 'object' && 
           snapshot.metadata && 
           typeof snapshot.metadata === 'object' && 
           snapshot.metadata.createdAt instanceof Date;
  }
}