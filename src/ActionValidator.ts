import { Action, GameStateData } from './GameState';

export interface ValidationRule<T extends GameStateData = GameStateData> {
  name: string;
  validate(action: Action, state: T): ValidationResult;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export class ActionValidator<T extends GameStateData = GameStateData> {
  private rules: ValidationRule<T>[] = [];

  constructor(rules: ValidationRule<T>[] = []) {
    this.rules = [...rules];
  }

  addRule(rule: ValidationRule<T>): void {
    this.rules.push(rule);
  }

  removeRule(ruleName: string): boolean {
    const initialLength = this.rules.length;
    this.rules = this.rules.filter(rule => rule.name !== ruleName);
    return this.rules.length < initialLength;
  }

  validate(action: Action, state: T): ValidationResult {
    const errors: string[] = [];
    let valid = true;

    for (const rule of this.rules) {
      const result = rule.validate(action, state);
      if (!result.valid) {
        valid = false;
        if (result.errors) {
          errors.push(...result.errors);
        }
      }
    }

    return {
      valid,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  getRules(): readonly ValidationRule<T>[] {
    return [...this.rules];
  }
}