import { ValidationRule, ValidationResult } from '../ActionValidator';
import { Action, GameStateData } from '../GameState';

export class PlayerTurnRule<T extends GameStateData = GameStateData> implements ValidationRule<T> {
  name = 'PlayerTurnRule';

  validate(action: Action, state: T): ValidationResult {
    if (!state.currentPlayer || action.playerId !== state.currentPlayer) {
      return {
        valid: false,
        errors: [`Action not allowed: it's player ${state.currentPlayer}'s turn, but player ${action.playerId} tried to act`]
      };
    }

    return { valid: true };
  }
}

export class ActionTypeRule<T extends GameStateData = GameStateData> implements ValidationRule<T> {
  name = 'ActionTypeRule';
  private allowedTypes: string[];

  constructor(allowedTypes: string[] = []) {
    this.allowedTypes = [...allowedTypes];
  }

  validate(action: Action, state: T): ValidationResult {
    if (this.allowedTypes.length === 0) {
      return { valid: true }; // No restrictions if no types specified
    }

    if (!this.allowedTypes.includes(action.type)) {
      return {
        valid: false,
        errors: [`Action type '${action.type}' is not allowed. Allowed types: ${this.allowedTypes.join(', ')}`]
      };
    }

    return { valid: true };
  }

  setAllowedTypes(types: string[]): void {
    this.allowedTypes = [...types];
  }

  getAllowedTypes(): readonly string[] {
    return [...this.allowedTypes];
  }
}