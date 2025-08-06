import { GameState } from './GameState';
import { ActionValidator } from './ActionValidator';
import { BasicRules } from './rules/BasicRules';

export interface TurnConfig {
  maxPlayers: number;
  timeoutMs?: number;
  allowSkip?: boolean;
}

export class TurnManager {
  private gameState: GameState;
  private validator: ActionValidator;
  private config: TurnConfig;
  private currentTurnStartTime: number;

  constructor(gameState: GameState, config: TurnConfig) {
    this.gameState = gameState;
    this.validator = new ActionValidator(new BasicRules());
    this.config = config;
    this.currentTurnStartTime = Date.now();
  }

  getCurrentPlayer(): string {
    return this.gameState.getCurrentPlayer();
  }

  getNextPlayer(): string {
    const currentIndex = this.gameState.getPlayerIndex();
    const nextIndex = (currentIndex + 1) % this.config.maxPlayers;
    return `player_${nextIndex + 1}`;
  }

  canAdvanceTurn(): boolean {
    // Check if minimum turn requirements are met
    const minActionsCompleted = this.gameState.getTurnActions().length > 0;
    
    // Check timeout if configured
    if (this.config.timeoutMs) {
      const elapsed = Date.now() - this.currentTurnStartTime;
      if (elapsed >= this.config.timeoutMs) {
        return true;
      }
    }

    return minActionsCompleted || (this.config.allowSkip ?? false);
  }

  advanceTurn(): boolean {
    if (!this.canAdvanceTurn()) {
      return false;
    }

    const nextPlayer = this.getNextPlayer();
    this.gameState.setCurrentPlayer(nextPlayer);
    this.gameState.incrementTurn();
    this.gameState.clearTurnActions();
    this.currentTurnStartTime = Date.now();

    return true;
  }

  skipTurn(): boolean {
    if (!this.config.allowSkip) {
      return false;
    }

    return this.advanceTurn();
  }

  getTurnTimeRemaining(): number | null {
    if (!this.config.timeoutMs) {
      return null;
    }

    const elapsed = Date.now() - this.currentTurnStartTime;
    return Math.max(0, this.config.timeoutMs - elapsed);
  }

  isValidTurnAction(action: any): boolean {
    return this.validator.validate(action, this.gameState);
  }
}