export type {
  Phase,
  PlayerState,
  PlayerSummary,
  RoomState,
  ScoreConfig,
  DomainResult,
  AnswerRecord,
} from './types';
export { DEFAULT_SCORING, speedBonus, answerScore } from './scoring';
export {
  createRoom,
  addPlayer,
  removePlayer,
  startGame,
  submitAnswer,
  reveal,
  nextQuestion,
  allAnswered,
  currentQuestion,
  isLastQuestion,
  msRemaining,
  leaderboard,
  domainBreakdown,
  type CreateRoomOptions,
} from './engine';
export {
  clientView,
  type ClientState,
  type ClientQuestion,
  type ClientPlayer,
  type ClientMessage,
  type ServerMessage,
} from './protocol';
