/**
 * Core game state management class for turn-based games
 */
export interface Player {
  id: string;
  name: string;
  isActive: boolean;
}

export interface GameConfig {
  maxPlayers: number;
  turnTimeLimit?: number;
  autoProgressTurns: boolean;
}

export class GameState<T = any> {
  private _currentTurn: number = 0;
  private _currentPlayerIndex: number = 0;
  private _players: Player[] = [];
  private _gameData: T;
  private _isGameActive: boolean = false;
  private _config: GameConfig;

  constructor(config: GameConfig, initialGameData: T) {
    this._config = { ...config };
    this._gameData = initialGameData;
  }

  /**
   * Add a player to the game
   */
  addPlayer(player: Omit<Player, 'isActive'>): void {
    if (this._players.length >= this._config.maxPlayers) {
      throw new Error(`Maximum number of players (${this._config.maxPlayers}) reached`);
    }

    if (this._isGameActive) {
      throw new Error('Cannot add players to an active game');
    }

    const newPlayer: Player = {
      ...player,
      isActive: false
    };

    this._players.push(newPlayer);
  }

  /**
   * Start the game and activate the first player
   */
  startGame(): void {
    if (this._players.length === 0) {
      throw new Error('Cannot start game without players');
    }

    this._isGameActive = true;
    this._currentTurn = 1;
    this._currentPlayerIndex = 0;
    this._setActivePlayer(0);
  }

  /**
   * Progress to the next turn
   */
  nextTurn(): void {
    if (!this._isGameActive) {
      throw new Error('Game is not active');
    }

    const nextPlayerIndex = (this._currentPlayerIndex + 1) % this._players.length;
    
    // If we've cycled through all players, increment turn number
    if (nextPlayerIndex === 0) {
      this._currentTurn++;
    }

    this._currentPlayerIndex = nextPlayerIndex;
    this._setActivePlayer(nextPlayerIndex);
  }

  /**
   * Set the active player
   */
  private _setActivePlayer(index: number): void {
    this._players.forEach((player, i) => {
      player.isActive = i === index;
    });
  }

  /**
   * Get current game state information
   */
  getState() {
    return {
      currentTurn: this._currentTurn,
      currentPlayer: this._players[this._currentPlayerIndex],
      players: [...this._players],
      gameData: this._gameData,
      isActive: this._isGameActive
    };
  }

  /**
   * Update game data
   */
  updateGameData(newData: Partial<T>): void {
    this._gameData = { ...this._gameData, ...newData };
  }

  /**
   * End the game
   */
  endGame(): void {
    this._isGameActive = false;
    this._players.forEach(player => {
      player.isActive = false;
    });
  }

  /**
   * Get the current active player
   */
  getCurrentPlayer(): Player | null {
    return this._isGameActive ? this._players[this._currentPlayerIndex] : null;
  }

  /**
   * Check if game is active
   */
  isActive(): boolean {
    return this._isGameActive;
  }
}