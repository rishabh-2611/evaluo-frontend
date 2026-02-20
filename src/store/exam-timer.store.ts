'use client';

import { create } from 'zustand';
import { Answer } from '@/types';

interface ExamTimerState {
  examId: string | null;
  attemptId: string | null;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> selectedOptionId
  startTimer: (
    examId: string,
    attemptId: string,
    durationMinutes: number,
  ) => void;
  tick: () => void;
  stopTimer: () => void;
  setAnswer: (questionId: string, selectedOptionId: string) => void;
  setCurrentQuestion: (index: number) => void;
  resetExam: () => void;
  getAnswerArray: () => Answer[];
}

export const useExamTimerStore = create<ExamTimerState>()((set, get) => ({
  examId: null,
  attemptId: null,
  remainingSeconds: 0,
  totalSeconds: 0,
  isRunning: false,
  currentQuestionIndex: 0,
  answers: {},

  startTimer: (examId, attemptId, durationMinutes) =>
    set({
      examId,
      attemptId,
      remainingSeconds: durationMinutes * 60,
      totalSeconds: durationMinutes * 60,
      isRunning: true,
      currentQuestionIndex: 0,
      answers: {},
    }),

  tick: () => {
    const { remainingSeconds } = get();
    if (remainingSeconds > 0) {
      set({ remainingSeconds: remainingSeconds - 1 });
    } else {
      set({ isRunning: false });
    }
  },

  stopTimer: () => set({ isRunning: false }),

  setAnswer: (questionId, selectedOptionId) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: selectedOptionId },
    })),

  setCurrentQuestion: (index) => set({ currentQuestionIndex: index }),

  resetExam: () =>
    set({
      examId: null,
      attemptId: null,
      remainingSeconds: 0,
      totalSeconds: 0,
      isRunning: false,
      currentQuestionIndex: 0,
      answers: {},
    }),

  getAnswerArray: () => {
    const { answers } = get();
    return Object.entries(answers).map(([questionId, selectedOptionId]) => ({
      questionId,
      selectedOptionId,
    }));
  },
}));
