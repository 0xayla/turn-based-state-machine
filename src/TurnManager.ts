import { ActionValidator } from './ActionValidator';
import { StateHistory } from './StateHistory';

export interface GameState {
  currentPlayer: number;
  players: any[];
  gameData: any;
  isGameOver: boolean;
  winner?: number;
  turnNumber: number;
}

export interface TurnRule {
  canEndTurn(state: GameState): boolean;
  getNextPlayer(state: GameState): number;
}

export class TurnManager {
  private validator: ActionValidator;
  private history: StateHistory;
  private rules: TurnRule[];

  constructor(validator: ActionValidator, history: StateHistory, rules: TurnRule[] = []) {
    this.validator = validator;
    this.history = history;
    this.rules = rules;
  }

  canEndTurn(state: GameState): boolean {
    return this.rules.every(rule => rule.canEndTurn(state));
  }

  endTurn(state: GameState): GameState {
    if (!this.canEndTurn(state)) {
      throw new Error('Cannot end turn: turn rules not satisfied');
    }

    const nextPlayer = this.getNextPlayer(state);
    const newState = {
      ...state,
      currentPlayer: nextPlayer,
      turnNumber: state.turnNumber + 1
    };

    this.history.saveState(newState);
    return newState;
  }

  private getNextPlayer(state: GameState): number {
    for (const rule of this.rules) {
      const nextPlayer = rule.getNextPlayer(state);
      if (nextPlayer !== -1) {
        return nextPlayer;
      }
    }
    
    // Default: next player in sequence
    return (state.currentPlayer + 1) % state.players.length;
  }

  addRule(rule: TurnRule): void {
    this.rules.push(rule);
  }

  removeRule(rule: TurnRule): void {
    const index = this.rules.indexOf(rule);
    if (index > -1) {
      this.rules.splice(index, 1);
    }
  }
}