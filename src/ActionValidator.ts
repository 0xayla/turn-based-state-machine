import { GameState } from './GameState';

export interface Action {
    type: string;
    playerId: string;
    data?: any;
    timestamp?: number;
}

export class ActionValidator {
    private validActionTypes: Set<string>;

    constructor(validActionTypes?: string[]) {
        this.validActionTypes = new Set(validActionTypes || ['move', 'attack', 'defend', 'skip']);
    }

    public validateAction(action: Action, gameState: GameState): boolean {
        if (!action || typeof action !== 'object') {
            return false;
        }

        // Validate required fields
        if (!action.type || !action.playerId) {
            return false;
        }

        // Check if action type is valid
        if (!this.validActionTypes.has(action.type)) {
            return false;
        }

        // Validate player exists and is active
        const player = gameState.getPlayer(action.playerId);
        if (!player || !player.isActive) {
            return false;
        }

        // Validate it's the player's turn
        const currentPlayer = gameState.getCurrentPlayer();
        if (!currentPlayer || currentPlayer.id !== action.playerId) {
            return false;
        }

        // Validate game is not over
        if (gameState.isGameOver()) {
            return false;
        }

        // Perform action-specific validation
        return this.validateActionSpecific(action, gameState);
    }

    private validateActionSpecific(action: Action, gameState: GameState): boolean {
        switch (action.type) {
            case 'skip':
                return true; // Skip is always valid
            case 'move':
                return this.validateMoveAction(action, gameState);
            case 'attack':
                return this.validateAttackAction(action, gameState);
            case 'defend':
                return this.validateDefendAction(action, gameState);
            default:
                return false;
        }
    }

    private validateMoveAction(action: Action, gameState: GameState): boolean {
        const { data } = action;
        if (!data || typeof data.position !== 'object') {
            return false;
        }

        const { x, y } = data.position;
        return typeof x === 'number' && typeof y === 'number' && x >= 0 && y >= 0;
    }

    private validateAttackAction(action: Action, gameState: GameState): boolean {
        const { data } = action;
        if (!data || !data.targetId) {
            return false;
        }

        const target = gameState.getPlayer(data.targetId);
        return target !== null && target.isActive && target.id !== action.playerId;
    }

    private validateDefendAction(action: Action, gameState: GameState): boolean {
        // Defend action is generally always valid for active players
        return true;
    }

    public addValidActionType(actionType: string): void {
        this.validActionTypes.add(actionType);
    }

    public removeValidActionType(actionType: string): void {
        this.validActionTypes.delete(actionType);
    }

    public getValidActionTypes(): string[] {
        return Array.from(this.validActionTypes);
    }
}