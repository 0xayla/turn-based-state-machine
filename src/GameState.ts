export interface Player {
  id: string;
  name: string;
  data: Record<string, any>;
}

export interface GameAction {
  type: string;
  playerId: string;
  payload: Record<string, any>;
  timestamp?: number;
}

export interface GameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  turnNumber: number;
  phase: string;
  gameData: Record<string, any>;
  isGameOver: boolean;
  winner?: string;
  history: GameAction[];
  metadata: {
    createdAt: number;
    lastModified: number;
    version: string;
  };
}

export class GameStateManager {
  private state: GameState;

  constructor(initialState: Partial<GameState>) {
    this.state = this.createDefaultState(initialState);
  }

  getState(): GameState {
    return { ...this.state };
  }

  setState(newState: GameState): void {
    this.state = {
      ...newState,
      metadata: {
        ...newState.metadata,
        lastModified: Date.now()
      }
    };
  }

  updateState(updates: Partial<GameState>): void {
    this.state = {
      ...this.state,
      ...updates,
      metadata: {
        ...this.state.metadata,
        lastModified: Date.now()
      }
    };
  }

  getCurrentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex];
  }

  addAction(action: GameAction): void {
    const timestampedAction = {
      ...action,
      timestamp: action.timestamp || Date.now()
    };
    
    this.state.history.push(timestampedAction);
    this.state.metadata.lastModified = Date.now();
  }

  isValidPlayerTurn(playerId: string): boolean {
    return this.getCurrentPlayer().id === playerId;
  }

  clone(): GameState {
    return JSON.parse(JSON.stringify(this.state));
  }

  private createDefaultState(initialState: Partial<GameState>): GameState {
    const now = Date.now();
    
    return {
      id: initialState.id || `game_${now}`,
      players: initialState.players || [],
      currentPlayerIndex: initialState.currentPlayerIndex || 0,
      turnNumber: initialState.turnNumber || 1,
      phase: initialState.phase || 'setup',
      gameData: initialState.gameData || {},
      isGameOver: initialState.isGameOver || false,
      winner: initialState.winner,
      history: initialState.history || [],
      metadata: {
        createdAt: now,
        lastModified: now,
        version: '1.0.0'
      }
    };
  }
}