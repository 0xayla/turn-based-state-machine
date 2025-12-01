import { TurnManager, GameState as IGameState } from './TurnManager';
import { ActionValidator } from './ActionValidator';
import { StateHistory } from './StateHistory';

export interface Action {
  type: string;
  playerId: number;
  data: any;
}

export class GameState {
  private state: IGameState;
  private turnManager: TurnManager;
  private validator: ActionValidator;
  private history: StateHistory;

  constructor(initialState: IGameState) {
    this.history = new StateHistory(10);
    this.validator = new ActionValidator();
    this.turnManager = new TurnManager(this.validator, this.history);
    
    this.state = { ...initialState };
    this.history.saveState(this.state);
  }

  getCurrentState(): IGameState {
    return { ...this.state };
  }

  executeAction(action: Action): boolean {
    if (!this.validator.validateAction(action, this.state)) {
      return false;
    }

    this.history.saveState(this.state);
    
    try {
      this.state = this.validator.executeAction(action, this.state);
      return true;
    } catch (error) {
      this.history.undo();
      return false;
    }
  }

  endTurn(): boolean {
    try {
      this.state = this.turnManager.endTurn(this.state);
      return true;
    } catch (error) {
      return false;
    }
  }

  canEndTurn(): boolean {
    return this.turnManager.canEndTurn(this.state);
  }

  undo(): boolean {
    const previousState = this.history.undo();
    if (previousState) {
      this.state = previousState;
      return true;
    }
    return false;
  }

  redo(): boolean {
    const nextState = this.history.redo();
    if (nextState) {
      this.state = nextState;
      return true;
    }
    return false;
  }

  getTurnManager(): TurnManager {
    return this.turnManager;
  }

  getValidator(): ActionValidator {
    return this.validator;
  }

  isGameOver(): boolean {
    return this.state.isGameOver;
  }

  getCurrentPlayer(): number {
    return this.state.currentPlayer;
  }

  getTurnNumber(): number {
    return this.state.turnNumber;
  }
}