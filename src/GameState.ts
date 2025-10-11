export interface PlayerState {
  id: string;
  name: string;
  health: number;
  isActive: boolean;
  resources: Record<string, number>;
}

export interface GameData {
  currentPlayerId: string;
  turnNumber: number;
  phase: string;
  isGameOver: boolean;
  metadata: Record<string, any>;
}

export class GameState {
  private players: Map<string, PlayerState> = new Map();
  private gameData: GameData;
  private readonly stateId: string;

  constructor(gameData: Partial<GameData> = {}) {
    this.gameData = {
      currentPlayerId: '',
      turnNumber: 1,
      phase: 'setup',
      isGameOver: false,
      metadata: {},
      ...gameData
    };
    this.stateId = this.generateStateId();
  }

  addPlayer(player: PlayerState): void {
    if (this.players.has(player.id)) {
      throw new Error(`Player with id ${player.id} already exists`);
    }
    this.players.set(player.id, { ...player });
  }

  removePlayer(playerId: string): void {
    if (!this.players.has(playerId)) {
      throw new Error(`Player with id ${playerId} does not exist`);
    }
    this.players.delete(playerId);
  }

  getPlayer(playerId: string): PlayerState | undefined {
    const player = this.players.get(playerId);
    return player ? { ...player } : undefined;
  }

  getAllPlayers(): PlayerState[] {
    return Array.from(this.players.values()).map(p => ({ ...p }));
  }

  updatePlayer(playerId: string, updates: Partial<PlayerState>): void {
    const player = this.players.get(playerId);
    if (!player) {
      throw new Error(`Player with id ${playerId} does not exist`);
    }
    this.players.set(playerId, { ...player, ...updates });
  }

  getCurrentPlayer(): PlayerState | undefined {
    return this.getPlayer(this.gameData.currentPlayerId);
  }

  setCurrentPlayer(playerId: string): void {
    if (!this.players.has(playerId)) {
      throw new Error(`Player with id ${playerId} does not exist`);
    }
    this.gameData.currentPlayerId = playerId;
  }

  getTurnNumber(): number {
    return this.gameData.turnNumber;
  }

  incrementTurn(): void {
    this.gameData.turnNumber++;
  }

  getPhase(): string {
    return this.gameData.phase;
  }

  setPhase(phase: string): void {
    this.gameData.phase = phase;
  }

  isGameOver(): boolean {
    return this.gameData.isGameOver;
  }

  setGameOver(gameOver: boolean): void {
    this.gameData.isGameOver = gameOver;
  }

  getMetadata(key: string): any {
    return this.gameData.metadata[key];
  }

  setMetadata(key: string, value: any): void {
    this.gameData.metadata[key] = value;
  }

  getStateId(): string {
    return this.stateId;
  }

  private generateStateId(): string {
    return `state_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  clone(): GameState {
    const cloned = new GameState({
      currentPlayerId: this.gameData.currentPlayerId,
      turnNumber: this.gameData.turnNumber,
      phase: this.gameData.phase,
      isGameOver: this.gameData.isGameOver,
      metadata: { ...this.gameData.metadata }
    });
    
    // Deep copy players
    this.players.forEach((player, id) => {
      cloned.players.set(id, {
        ...player,
        resources: { ...player.resources }
      });
    });
    
    return cloned;
  }

  serialize(): string {
    return JSON.stringify({
      players: Array.from(this.players.entries()),
      gameData: this.gameData,
      stateId: this.stateId
    });
  }

  static deserialize(data: string): GameState {
    const parsed = JSON.parse(data);
    const state = new GameState(parsed.gameData);
    
    // Restore players map
    parsed.players.forEach(([id, player]: [string, PlayerState]) => {
      state.players.set(id, player);
    });
    
    return state;
  }
}