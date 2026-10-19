import { describe, it, expect } from 'vitest';
import {
  rankFoodsForQuiz,
  generateChefReason,
  FALLBACK_FOODS,
  type QuizAnswers,
} from './quizScoring';

describe('quizScoring utility', () => {
  it('returns valid ranked results for empty answers', () => {
    const results = rankFoodsForQuiz(FALLBACK_FOODS, {});
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].food).toBeDefined();
    expect(results[0].score).toBeGreaterThan(0);
  });

  it('correctly ranks royal biryani when hunger is high, mood is royal, and meat is selected', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_high',
      mood: 'mood_royal',
      diet: 'diet_meat',
      spice: 'spice_medium',
      dessert: 'dessert_no',
    };

    const results = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    expect(results[0].food.slug).toBe('dhaka-kacchi-biryani');
    expect(results[0].score).toBeGreaterThan(results[results.length - 1].score);
  });

  it('strictly prioritizes vegetarian food when diet is veg', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_high',
      diet: 'diet_veg',
      mood: 'mood_comfort',
    };

    const results = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    // Top results must be vegetarian
    expect(results[0].food.is_vegetarian).toBe(true);
  });

  it('prioritizes drinks when hunger is drinks or dessert is drinks', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_drinks',
      mood: 'mood_rainy',
    };

    const results = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    expect(results[0].food.is_drink).toBe(true);
  });

  it('prioritizes street food when hunger is light and mood is street', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_light',
      mood: 'mood_street',
      spice: 'spice_high',
    };

    const results = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    expect(results[0].food.category_slug).toBe('fuchka-chaat-streetfood');
  });

  it('safely falls back to FALLBACK_FOODS if empty catalog is provided', () => {
    const results = rankFoodsForQuiz([], { hunger: 'hunger_high' });
    expect(results.length).toBe(FALLBACK_FOODS.length);
    expect(results[0].food.name_bn).toBeDefined();
  });

  it('generates a descriptive Bengali chef reason', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_high',
      mood: 'mood_royal',
      spice: 'spice_high',
    };
    const food = FALLBACK_FOODS[0];
    const reason = generateChefReason(food, answers);
    expect(reason).toContain(food.name_bn);
    expect(reason).toContain('শেফ');
  });

  it('guarantees deterministic ranking for rerolls', () => {
    const answers: QuizAnswers = {
      hunger: 'hunger_medium',
      mood: 'mood_comfort',
    };
    const results1 = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    const results2 = rankFoodsForQuiz(FALLBACK_FOODS, answers);
    expect(results1.map((r) => r.food.id)).toEqual(results2.map((r) => r.food.id));
  });
});
