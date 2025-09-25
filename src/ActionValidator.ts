import { Action, GameState, Player } from './index';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface ValidationRule<T extends Action = Action> {
  name: string;
  validate(action: T, state: GameState, player: Player): ValidationResult;
  priority?: number;
}

export class ActionValidator {
  private rules: Map<string, ValidationRule[]> = new Map();

  constructor() {
    this.registerDefaultRules();
  }

  registerRule(actionType: string, rule: ValidationRule): void {
    if (!this.isValidActionType(actionType)) {
      throw new Error(`Invalid action type: ${actionType}`);
    }

    if (!this.rules.has(actionType)) {
      this.rules.set(actionType, []);
    }
    
    const rules = this.rules.get(actionType)!;
    rules.push(rule);
    rules.sort((a, b) => (a.priority || 0) - (b.priority || 0));
  }

  validate(action: Action, state: GameState, player: Player): ValidationResult {
    if (!this.isValidAction(action)) {
      return {
        isValid: false,
        errors: ['Invalid action format']
      };
    }

    if (!this.isValidGameState(state)) {
      return {
        isValid: false,
        errors: ['Invalid game state']
      };
    }

    if (!this.isValidPlayer(player)) {
      return {
        isValid: false,
        errors: ['Invalid player']
      };
    }

    const rules = this.rules.get(action.type) || [];
    const allErrors: string[] = [];
    const allWarnings: string[] = [];

    for (const rule of rules) {
      try {
        const result = rule.validate(action, state, player);
        if (!result.isValid) {
          allErrors.push(...result.errors);
        }
        if (result.warnings) {
          allWarnings.push(...result.warnings);
        }
      } catch (error) {
        allErrors.push(`Rule '${rule.name}' failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings.length > 0 ? allWarnings : undefined
    };
  }

  private isValidAction(action: any): action is Action {
    return action && 
           typeof action === 'object' && 
           typeof action.type === 'string' && 
           action.type.length > 0 && 
           typeof action.playerId === 'string' && 
           action.playerId.length > 0;
  }

  private isValidGameState(state: any): state is GameState {
    return state && 
           typeof state === 'object' && 
           typeof state.currentTurn === 'number' && 
           state.currentTurn >= 0 && 
           Array.isArray(state.players) && 
           state.players.length > 0;
  }

  private isValidPlayer(player: any): player is Player {
    return player && 
           typeof player === 'object' && 
           typeof player.id === 'string' && 
           player.id.length > 0;
  }

  private isValidActionType(actionType: string): boolean {
    return typeof actionType === 'string' && actionType.length > 0;
  }

  private registerDefaultRules(): void {
    // Basic validation rules that apply to all actions
    this.registerRule('*', {
      name: 'player-exists',
      priority: 1,
      validate: (action, state, player) => {
        const playerExists = state.players.some(p => p.id === action.playerId);
        return {
          isValid: playerExists,
          errors: playerExists ? [] : ['Player does not exist in game']
        };
      }
    });

    this.registerRule('*', {
      name: 'player-turn',
      priority: 2,
      validate: (action, state, player) => {
        const isPlayerTurn = state.players[state.currentTurn % state.players.length].id === action.playerId;
        return {
          isValid: isPlayerTurn,
          errors: isPlayerTurn ? [] : ['Not your turn']
        };
      }
    });
  }
}