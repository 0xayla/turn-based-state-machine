import { GameState, Player } from './GameState';
import { ActionValidator } from './ActionValidator';
import { BasicRules } from './rules/BasicRules';

export class TurnManager {
    private gameState: GameState;
    private validator: ActionValidator;
    private rules: BasicRules;

    constructor(gameState: GameState, validator?: ActionValidator, rules?: BasicRules) {
        this.gameState = gameState;
        this.validator = validator || new ActionValidator();
        this.rules = rules || new BasicRules();
    }

    public nextTurn(): void {
        if (this.gameState.isGameOver()) {
            throw new Error('Cannot advance turn: Game is over');
        }

        const players = this.gameState.getPlayers();
        if (players.length === 0) {
            throw new Error('Cannot advance turn: No players in game');
        }

        const currentPlayerIndex = this.gameState.getCurrentPlayerIndex();
        let nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
        
        // Skip inactive players
        let attempts = 0;
        while (!players[nextPlayerIndex].isActive && attempts < players.length) {
            nextPlayerIndex = (nextPlayerIndex + 1) % players.length;
            attempts++;
        }

        if (attempts >= players.length) {
            throw new Error('Cannot advance turn: No active players remaining');
        }

        this.gameState.setCurrentPlayer(nextPlayerIndex);
        this.gameState.incrementTurnNumber();

        // Apply end-of-turn effects if any
        this.applyEndOfTurnEffects();
    }

    public canPlayerAct(playerId: string): boolean {
        const currentPlayer = this.gameState.getCurrentPlayer();
        if (!currentPlayer || currentPlayer.id !== playerId) {
            return false;
        }

        return currentPlayer.isActive && !this.gameState.isGameOver();
    }

    public executeAction(playerId: string, action: any): boolean {
        if (!this.canPlayerAct(playerId)) {
            return false;
        }

        try {
            const isValid = this.validator.validateAction(action, this.gameState);
            if (!isValid) {
                return false;
            }

            this.gameState.applyAction(action);
            return true;
        } catch (error) {
            console.error('Error executing action:', error);
            return false;
        }
    }

    private applyEndOfTurnEffects(): void {
        // Apply any end-of-turn rules or effects
        const effects = this.rules.getEndOfTurnEffects(this.gameState);
        effects.forEach(effect => {
            try {
                effect.apply(this.gameState);
            } catch (error) {
                console.warn('Failed to apply end-of-turn effect:', error);
            }
        });
    }

    public getCurrentTurnInfo(): { player: Player; turnNumber: number } {
        return {
            player: this.gameState.getCurrentPlayer(),
            turnNumber: this.gameState.getTurnNumber()
        };
    }
}