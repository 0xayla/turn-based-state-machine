import { GameState } from './GameState';
import { ActionValidator } from './ActionValidator';
import { StateHistory } from './StateHistory';

export interface TurnRule {
  validate(state: GameState): boolean;
  apply(state: GameState): void;
}

export class TurnManager {
  private validator: ActionValidator;
  private history: StateHistory;
  private rules: TurnRule[];
  private isTransitioning: boolean = false;
  private transitionPromise: Promise<void> | null = null;

  constructor(validator: ActionValidator, history: StateHistory, rules: TurnRule[] = []) {
    this.validator = validator;
    this.history = history;
    this.rules = rules;
  }

  async nextTurn(state: GameState): Promise<GameState> {
    // Ensure only one turn transition happens at a time
    if (this.isTransitioning) {
      if (this.transitionPromise) {
        await this.transitionPromise;
      }
      throw new Error('Turn transition already in progress');
    }

    this.isTransitioning = true;
    this.transitionPromise = this.performTurnTransition(state);

    try {
      await this.transitionPromise;
      return state;
    } finally {
      this.isTransitioning = false;
      this.transitionPromise = null;
    }
  }

  private async performTurnTransition(state: GameState): Promise<void> {
    // Create a snapshot before any modifications
    const preTransitionSnapshot = state.clone();
    
    try {
      // Apply turn rules in sequence
      for (const rule of this.rules) {
        if (!rule.validate(state)) {
          throw new Error('Turn rule validation failed');
        }
        rule.apply(state);
      }

      // Validate final state
      if (!this.validator.validateState(state)) {
        throw new Error('Invalid state after turn transition');
      }

      // Save successful state to history
      this.history.saveState(state.clone());
    } catch (error) {
      // Restore state on any failure
      Object.assign(state, preTransitionSnapshot);
      throw error;
    }
  }

  canExecuteTurn(state: GameState): boolean {
    if (this.isTransitioning) {
      return false;
    }

    return this.rules.every(rule => rule.validate(state));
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

  isTransitionInProgress(): boolean {
    return this.isTransitioning;
  }
}