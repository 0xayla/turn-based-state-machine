export { GameState, GameAction, Player, GameStateManager } from './GameState';
export { ActionValidator, ValidationResult } from './ActionValidator';
export { BasicRules } from './rules/BasicRules';
export { TurnManager } from './TurnManager';
export { StateHistory, StateSnapshot } from './StateHistory';

// Re-export commonly used types
export type {
  GameState,
  GameAction,
  Player,
  ValidationResult,
  StateSnapshot
} from './GameState';

// Version information
export const VERSION = '1.0.0';