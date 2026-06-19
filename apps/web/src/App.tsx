import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import './App.css';

const QUIZ_BANK = [
  {"id": 1, "question": "Which GitHub Copilot surface is best for real-time code generation while editing a file?", "answers": ["Inline edits", "Chat", "CLI", "Agent mode"], "correct": 0, "domain": "features"},
  {"id": 2, "question": "GitHub Copilot in Chat allows you to:", "answers": ["Ask natural language questions about code", "Only write new code", "Execute code directly", "Modify file permissions"], "correct": 0, "domain": "features"},
  {"id": 3, "question": "Which of these is a GitHub Copilot feature in VSCode?", "answers": ["Code completion", "Chat", "Code Explanation", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 4, "question": "Copilot's Inline edits feature enables:", "answers": ["Real-time code generation while typing", "Batch processing", "Network requests", "Database access"], "correct": 0, "domain": "features"},
  {"id": 5, "question": "What is the primary benefit of using GitHub Copilot for code generation?", "answers": ["Increased developer productivity", "No testing needed", "Perfect code always", "Eliminates need for code review"], "correct": 0, "domain": "features"},
  {"id": 6, "question": "GitHub Copilot CLI can be used to:", "answers": ["Generate git commit messages", "Answer terminal questions", "Explain shell commands", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 7, "question": "Which GitHub Copilot feature allows you to comment code blocks for explanation?", "answers": ["Code Explanation", "Chat", "Spaces", "Custom instructions"], "correct": 0, "domain": "features"},
  {"id": 8, "question": "Copilot Agent mode operates by:", "answers": ["Taking user instructions and executing actions", "Random code generation", "Blocking all user input", "Operating independently without oversight"], "correct": 0, "domain": "features"},
  {"id": 9, "question": "The GitHub Copilot routing system handles:", "answers": ["Model selection based on context", "User authentication", "File system access", "Network configuration"], "correct": 0, "domain": "features"},
  {"id": 10, "question": "Which Copilot surface is best for learning and exploration?", "answers": ["Chat", "Inline edits", "CLI", "Spaces"], "correct": 0, "domain": "features"},
  {"id": 11, "question": "GitHub Copilot can generate code for:", "answers": ["Web applications", "Mobile apps", "Infrastructure", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 12, "question": "Copilot's ability to understand context improves with:", "answers": ["Well-written prompts and surrounding code", "Fewer lines of code", "No documentation", "Private repositories only"], "correct": 0, "domain": "features"},
  {"id": 13, "question": "Which of these is NOT a GitHub Copilot surface?", "answers": ["Chat", "Inline edits", "Neural Network Editor", "CLI"], "correct": 2, "domain": "features"},
  {"id": 14, "question": "GitHub Copilot can assist with:", "answers": ["Writing tests", "Debugging code", "Refactoring", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 15, "question": "The Copilot extension model for customization uses:", "answers": ["Model Context Protocol (MCP)", "Direct model training", "Server-side plugins", "Only hardcoded rules"], "correct": 0, "domain": "features"},
  {"id": 16, "question": "GitHub Copilot improves code quality by:", "answers": ["Providing best practice suggestions", "Catching syntax errors", "Reducing boilerplate", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 17, "question": "What does Copilot's 'block completion' feature do?", "answers": ["Completes entire code blocks", "Blocks user input", "Prevents compilation", "Disables the IDE"], "correct": 0, "domain": "features"},
  {"id": 18, "question": "Copilot's multi-language support includes:", "answers": ["Python, JavaScript, TypeScript, Java, C#", "Only Python", "Only JavaScript", "Proprietary languages only"], "correct": 0, "domain": "features"},
  {"id": 19, "question": "Which GitHub Copilot feature helps understand existing code?", "answers": ["Code Explanation", "Inline edits", "Custom instructions", "Game mode"], "correct": 0, "domain": "features"},
  {"id": 20, "question": "Copilot's performance is optimized for:", "answers": ["Speed and relevance of suggestions", "Absolute accuracy", "Maximum file size", "Offline operation only"], "correct": 0, "domain": "features"},
  {"id": 21, "question": "GitHub Copilot can be used for:", "answers": ["Documentation generation", "API design", "Database schema creation", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 22, "question": "The Copilot suggestion ranking considers:", "answers": ["Relevance, style consistency, safety", "Random selection", "Alphabetical order", "File creation date"], "correct": 0, "domain": "features"},
  {"id": 23, "question": "What is an important use case for Copilot Chat?", "answers": ["Interactive pair programming", "Automatic bug fixes", "Code execution", "Replacing developers"], "correct": 0, "domain": "features"},
  {"id": 24, "question": "GitHub Copilot's context window allows it to:", "answers": ["Understand larger code sections", "Access the entire codebase", "Make financial decisions", "Delete files"], "correct": 0, "domain": "features"},
  {"id": 25, "question": "Copilot suggestions are based on:", "answers": ["Training on public code", "Individual user data only", "Random guessing", "Hardcoded patterns"], "correct": 0, "domain": "features"},
  {"id": 26, "question": "Which feature helps maintain code style consistency?", "answers": ["Copilot's learning from project patterns", "Random formatting", "Disabled configuration", "No solution exists"], "correct": 0, "domain": "features"},
  {"id": 27, "question": "GitHub Copilot can help with:", "answers": ["Performance optimization", "Security improvements", "Architecture decisions", "All of the above"], "correct": 3, "domain": "features"},
  {"id": 28, "question": "The Copilot Agent can perform:", "answers": ["Multi-step tasks with tool use", "Only single-line completions", "Network administration", "System-level operations"], "correct": 0, "domain": "features"},
  {"id": 29, "question": "GitHub Copilot workspace context includes:", "answers": ["Open files and recent edits", "Personal calendar", "Email contents", "Banking information"], "correct": 0, "domain": "features"},
  {"id": 30, "question": "What is a key advantage of GitHub Copilot?", "answers": ["24/7 availability for coding assistance", "Guarantees bug-free code", "Eliminates testing", "Works offline only"], "correct": 0, "domain": "features"},
  {"id": 31, "question": "What is the core responsibility of developers when using Copilot output?", "answers": ["Review, test, and verify generated code", "Trust all output without checking", "Use immediately in production", "Ignore edge cases"], "correct": 0, "domain": "responsible"},
  {"id": 32, "question": "What does responsible AI mean in GitHub Copilot context?", "answers": ["Using AI ethically, reviewing output, maintaining oversight", "Using as much as possible", "Letting AI make all decisions", "Avoiding AI entirely"], "correct": 0, "domain": "responsible"},
  {"id": 33, "question": "Which is a security consideration when using Copilot?", "answers": ["Verify suggestions don't introduce vulnerabilities", "All suggestions are secure", "Security doesn't matter", "Only enterprise versions are secure"], "correct": 0, "domain": "responsible"},
  {"id": 34, "question": "When using Copilot for sensitive code, you should:", "answers": ["Apply extra scrutiny and testing", "Skip review for speed", "Trust vendor guarantees", "Use different tool"], "correct": 0, "domain": "responsible"},
  {"id": 35, "question": "What's the responsibility regarding Copilot and intellectual property?", "answers": ["Understand licensing, avoid copyrighted code", "All code is free to use", "IP doesn't matter", "Always safe to use"], "correct": 0, "domain": "responsible"},
  {"id": 36, "question": "Copilot suggestions should be evaluated for:", "answers": ["Bias, security, correctness", "Speed only", "Only functionality", "Never needed"], "correct": 0, "domain": "responsible"},
  {"id": 37, "question": "The human developer must maintain responsibility for:", "answers": ["Code quality and correctness", "Following safety rules", "Testing and validation", "All of the above"], "correct": 3, "domain": "responsible"},
  {"id": 38, "question": "What is a key aspect of responsible Copilot usage?", "answers": ["Understanding model limitations", "Blind trust in suggestions", "No validation needed", "Perfect suggestions always"], "correct": 0, "domain": "responsible"},
  {"id": 39, "question": "Organizations should establish policies for:", "answers": ["Copilot usage guidelines", "No rules needed", "Unlimited Copilot access", "Copilot ban"], "correct": 0, "domain": "responsible"},
  {"id": 40, "question": "How should developers handle Copilot suggestions?", "answers": ["Review and adapt to context", "Use verbatim always", "Never use them", "Random selection"], "correct": 0, "domain": "responsible"},
  {"id": 41, "question": "Responsible AI includes awareness of:", "answers": ["Model hallucinations", "Perfect accuracy", "No limitations", "Only language limitations"], "correct": 0, "domain": "responsible"},
  {"id": 42, "question": "Copilot usage requires maintaining:", "answers": ["Human judgment and oversight", "Automated processing only", "No human involvement", "Complete automation"], "correct": 0, "domain": "responsible"},
  {"id": 43, "question": "What responsibility exists for code reviewing Copilot suggestions?", "answers": ["Same rigor as human code", "Less scrutiny needed", "No review necessary", "Skip security checks"], "correct": 0, "domain": "responsible"},
  {"id": 44, "question": "Organizations using Copilot should consider:", "answers": ["Team training on responsible use", "No training needed", "Ignore best practices", "Unrestricted usage"], "correct": 0, "domain": "responsible"},
  {"id": 45, "question": "Developers should be aware that Copilot:", "answers": ["Is a tool requiring human judgment", "Replaces developers", "Never makes mistakes", "Guarantees success"], "correct": 0, "domain": "responsible"},
  {"id": 46, "question": "Which is NOT a responsibility in Copilot usage?", "answers": ["Ensuring code quality", "Skipping security review", "Testing suggestions", "Understanding limitations"], "correct": 1, "domain": "responsible"},
  {"id": 47, "question": "Responsible Copilot users focus on:", "answers": ["Augmenting human skills", "Replacing human expertise", "Reducing thinking", "Skipping review"], "correct": 0, "domain": "responsible"},
  {"id": 48, "question": "What role does human oversight play?", "answers": ["Critical for ensuring quality", "Unnecessary with Copilot", "Only for checking spelling", "Slows down development"], "correct": 0, "domain": "responsible"},
  {"id": 49, "question": "GitHub Copilot's backend routing system primarily decides:", "answers": ["Which model processes a request", "Whether to delete files", "How to charge users", "Random selection"], "correct": 0, "domain": "architecture"},
  {"id": 50, "question": "How does Copilot's context window function?", "answers": ["Analyzes code to understand surrounding context", "Stores all code globally", "Has unlimited capacity", "Doesn't use context"], "correct": 0, "domain": "architecture"},
  {"id": 51, "question": "The Copilot extension model allows:", "answers": ["Custom functionality via MCP", "Only core features", "No extensions", "Direct model changes"], "correct": 0, "domain": "architecture"},
  {"id": 52, "question": "GitHub Copilot architecture includes:", "answers": ["Language models", "Context processors", "Safety filters", "All of the above"], "correct": 3, "domain": "architecture"},
  {"id": 53, "question": "Copilot's multi-surface design means:", "answers": ["Same backend supports Chat, Inline, CLI, etc.", "Each surface has separate backend", "No unified system", "Surface selection doesn't matter"], "correct": 0, "domain": "architecture"},
  {"id": 54, "question": "How does Copilot handle large code repositories?", "answers": ["Intelligently filters context", "Loads entire repository", "Ignores file size", "Crashes on large files"], "correct": 0, "domain": "architecture"},
  {"id": 55, "question": "The safety layer in Copilot architecture:", "answers": ["Filters harmful suggestions", "Allows all suggestions", "No safety measures", "Only blocks syntax errors"], "correct": 0, "domain": "architecture"},
  {"id": 56, "question": "GitHub Copilot's enterprise features include:", "answers": ["Policy enforcement", "Content exclusions", "Usage tracking", "All of the above"], "correct": 3, "domain": "architecture"},
  {"id": 57, "question": "Copilot's suggestion ranking algorithm considers:", "answers": ["Code quality metrics", "Random weights", "Only recent changes", "File size only"], "correct": 0, "domain": "architecture"},
  {"id": 58, "question": "How are custom instructions implemented?", "answers": ["Affect model behavior via context", "Change model weights", "Require retraining", "Not possible"], "correct": 0, "domain": "architecture"},
  {"id": 59, "question": "The Copilot infrastructure handles:", "answers": ["Concurrent requests", "Model serving", "Telemetry", "All of the above"], "correct": 3, "domain": "architecture"},
  {"id": 60, "question": "GitHub Copilot's multi-model approach means:", "answers": ["Using different models for different tasks", "Only one model", "Model selection by file type", "No choice available"], "correct": 0, "domain": "architecture"},
  {"id": 61, "question": "What is the core principle of effective prompts for Copilot?", "answers": ["Be single, specific, short, surrounded by context", "Use many details", "Only natural language", "Avoid code examples"], "correct": 0, "domain": "engineering"},
  {"id": 62, "question": "An effective prompt should include:", "answers": ["Clear intent and context", "Vague descriptions", "No examples", "Random text"], "correct": 0, "domain": "engineering"},
  {"id": 63, "question": "When asking Copilot for help, provide:", "answers": ["Relevant code context", "No context", "Only pseudocode", "Only comments"], "correct": 0, "domain": "engineering"},
  {"id": 64, "question": "Surrounding context in prompts helps Copilot by:", "answers": ["Understanding code style and intent", "Confusing the model", "Slowing response", "Causing errors"], "correct": 0, "domain": "engineering"},
  {"id": 65, "question": "A good prompt for Copilot would be:", "answers": ["'Write a function to sort an array using bubble sort in Python'", "'Do something'", "'Fix this'", "'I need code'"], "correct": 0, "domain": "engineering"},
  {"id": 66, "question": "When using Copilot Chat, effective prompts are:", "answers": ["Conversational and iterative", "One-time questions only", "Never specific", "Always vague"], "correct": 0, "domain": "engineering"},
  {"id": 67, "question": "Adding code examples to prompts:", "answers": ["Improves suggestion quality", "Reduces quality", "Has no effect", "Breaks the system"], "correct": 0, "domain": "engineering"},
  {"id": 68, "question": "Specificity in prompts matters because it:", "answers": ["Helps Copilot understand exact needs", "Wastes time", "Doesn't matter", "Confuses the AI"], "correct": 0, "domain": "engineering"},
  {"id": 69, "question": "When refactoring with Copilot, you should:", "answers": ["Explain what you want to change", "Provide no context", "Expect magic", "Never provide code"], "correct": 0, "domain": "engineering"},
  {"id": 70, "question": "Copilot performs better when prompts include:", "answers": ["Framework/library names", "No frameworks", "Vague tech stacks", "Random libraries"], "correct": 0, "domain": "engineering"},
  {"id": 71, "question": "An example of a weak prompt:", "answers": ["'Write a function'", "'Create a Python function that takes a list and returns it sorted in ascending order'", "'I need something'", "'Make code'"], "correct": 0, "domain": "engineering"},
  {"id": 72, "question": "Prompt engineering for tests should include:", "answers": ["Test framework and expectations", "No framework", "No assertions", "Random expectations"], "correct": 0, "domain": "engineering"},
  {"id": 73, "question": "To get better suggestions from Copilot:", "answers": ["Iterate on your prompts", "Give up quickly", "Never refine", "Use different tool"], "correct": 0, "domain": "engineering"},
  {"id": 74, "question": "How does GitHub Copilot improve developer productivity?", "answers": ["Reduces time on repetitive coding tasks", "Slows down developers", "Causes distractions", "Requires more work"], "correct": 0, "domain": "productivity"},
  {"id": 75, "question": "Copilot saves time by:", "answers": ["Auto-completing boilerplate code", "Creating bugs", "Deleting code", "Freezing the IDE"], "correct": 0, "domain": "productivity"},
  {"id": 76, "question": "Using Copilot for code generation helps with:", "answers": ["Faster prototyping", "Slower development", "No impact", "Worse code"], "correct": 0, "domain": "productivity"},
  {"id": 77, "question": "Copilot's CLI feature improves productivity by:", "answers": ["Suggesting git and shell commands", "Only text editing", "Providing no help", "Breaking commands"], "correct": 0, "domain": "productivity"},
  {"id": 78, "question": "Code explanation features speed up productivity by:", "answers": ["Quickly understanding unfamiliar code", "Hiding documentation", "Making code confusing", "Creating complexity"], "correct": 0, "domain": "productivity"},
  {"id": 79, "question": "Copilot reduces mental load by:", "answers": ["Handling routine coding tasks", "Adding complexity", "Requiring manual work", "No benefit"], "correct": 0, "domain": "productivity"},
  {"id": 80, "question": "Using Copilot Chat increases productivity through:", "answers": ["Real-time interactive assistance", "Delayed responses", "No assistance", "Blocking developers"], "correct": 0, "domain": "productivity"},
  {"id": 81, "question": "Copilot helps teams by:", "answers": ["Standardizing code patterns", "Creating inconsistency", "Slowing collaboration", "No team benefit"], "correct": 0, "domain": "productivity"},
  {"id": 82, "question": "The time saved with Copilot can be used for:", "answers": ["Complex problem solving and design", "Wasting time", "Doing nothing", "Manual coding"], "correct": 0, "domain": "productivity"},
  {"id": 83, "question": "Copilot reduces context switching by:", "answers": ["Keeping developers in their editor", "Forcing tool changes", "Requiring external tools", "No improvement"], "correct": 0, "domain": "productivity"},
  {"id": 84, "question": "For new developers, Copilot helps by:", "answers": ["Accelerating learning while providing examples", "Slowing learning", "Hiding learning", "No learning benefit"], "correct": 0, "domain": "productivity"},
  {"id": 85, "question": "Copilot improves code review speed by:", "answers": ["Generating summary suggestions", "No code review help", "Only checking syntax", "Preventing reviews"], "correct": 0, "domain": "productivity"},
  {"id": 86, "question": "Which productivity benefit is most significant?", "answers": ["Elimination of repetitive coding", "Forcing slower work", "No benefits", "Only formatting help"], "correct": 0, "domain": "productivity"},
  {"id": 87, "question": "GitHub Copilot enterprise policies primarily control:", "answers": ["What data Copilot accesses and what it generates", "How fast it runs", "UI colors", "Individual behavior only"], "correct": 0, "domain": "safeguards"},
  {"id": 88, "question": "Content exclusions in Copilot allow organizations to:", "answers": ["Exclude sensitive code from training influence", "Block all suggestions", "Delete code", "Prevent access"], "correct": 0, "domain": "safeguards"},
  {"id": 89, "question": "Which GitHub Copilot safeguard is most important?", "answers": ["Content exclusions and privacy settings", "No safeguards", "Random blocking", "User-only restrictions"], "correct": 0, "domain": "safeguards"},
  {"id": 90, "question": "Custom instructions in Copilot can enforce:", "answers": ["Organization coding standards", "No rules", "Random behavior", "User preferences only"], "correct": 0, "domain": "safeguards"},
  {"id": 91, "question": "Enterprise Copilot features include:", "answers": ["Policy enforcement", "Content exclusions", "Usage analytics", "All of the above"], "correct": 3, "domain": "safeguards"},
  {"id": 92, "question": "Organizations should configure Copilot to:", "answers": ["Match company policies and standards", "No configuration needed", "Allow everything", "Restrict all usage"], "correct": 0, "domain": "safeguards"},
  {"id": 93, "question": "The privacy and content exclusion setting prevents:", "answers": ["Copilot from learning company-specific code", "All learning", "Public code usage", "Model updates"], "correct": 0, "domain": "safeguards"},
  {"id": 94, "question": "Copilot safeguards help protect:", "answers": ["Intellectual property", "Nothing", "Only passwords", "External systems only"], "correct": 0, "domain": "safeguards"},
  {"id": 95, "question": "Configuration best practices include:", "answers": ["Reviewing and customizing security settings", "Never changing defaults", "Disabling all protections", "No practices needed"], "correct": 0, "domain": "safeguards"},
  {"id": 96, "question": "Enterprise Copilot policies are used for:", "answers": ["Governance and compliance", "Speed optimization", "Cost reduction", "No purpose"], "correct": 0, "domain": "safeguards"},
  {"id": 97, "question": "When configuring Copilot, teams should consider:", "answers": ["Sensitive project exclusions", "No consideration", "Include everything", "Random selection"], "correct": 0, "domain": "safeguards"},
  {"id": 98, "question": "GitHub Copilot's safety features include:", "answers": ["Harmful content filtering", "No filtering", "Allow everything", "Only syntax checking"], "correct": 0, "domain": "safeguards"},
  {"id": 99, "question": "Copilot's content exclusion feature works by:", "answers": ["Preventing specific code from influencing suggestions", "Blocking all suggestions", "Hiding code", "No effect"], "correct": 0, "domain": "safeguards"},
  {"id": 100, "question": "Proper Copilot configuration requires:", "answers": ["Understanding organizational needs", "No planning", "Random settings", "Copying others"], "correct": 0, "domain": "safeguards"}
];
// Domain weights for stratified sampling
const DOMAIN_WEIGHTS: { [key: string]: number } = {
  'features': 0.30,
  'responsible': 0.18,
  'architecture': 0.12,
  'engineering': 0.13,
  'productivity': 0.13,
  'safeguards': 0.14
};

const getRandomQuestions = (count: number) => {
  // Stratified random sampling by domain
  const questionsByDomain: { [key: string]: any[] } = {};
  
  for (const q of QUIZ_BANK) {
    if (!questionsByDomain[q.domain]) {
      questionsByDomain[q.domain] = [];
    }
    questionsByDomain[q.domain].push(q);
  }
  
  const selected: any[] = [];
  
  for (const [domain, weight] of Object.entries(DOMAIN_WEIGHTS)) {
    const targetCount = Math.round(count * weight);
    const domainQuestions = questionsByDomain[domain] || [];
    
    // Randomly select without replacement
    for (let i = 0; i < Math.min(targetCount, domainQuestions.length); i++) {
      const randomIdx = Math.floor(Math.random() * domainQuestions.length);
      selected.push(domainQuestions[randomIdx]);
      domainQuestions.splice(randomIdx, 1);
    }
  }
  
  // Shuffle the final selection
  return selected.sort(() => Math.random() - 0.5);
};

const QUIZ_LENGTH_OPTIONS = [10, 15, 20, 25, 30, 50, 75, 100];


const ANSWER_COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa07a'];

interface Player {
  id: string;
  name: string;
  score: number;
  answered: boolean;
  selectedAnswer: number | null;
  correct: boolean;
}

interface GameSession {
  gameCode: string;
  phase: 'setup' | 'playing' | 'results';
  currentQuestion: number;
  players: { [key: string]: Player };
  facilitator: string;
  questionCount: number;
  selectedQuestions: typeof QUIZ_BANK;
}

export default function App() {
  const [screen, setScreen] = useState<'mode' | 'facilitator-setup' | 'player-join' | 'facilitator-game' | 'player-game' | 'results'>('mode');
  const [role, setRole] = useState<'facilitator' | 'player' | null>(null);
  const [gameCode, setGameCode] = useState<string>('');
  const [playerName, setPlayerName] = useState('');
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [playersInGame, setPlayersInGame] = useState<Player[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [playerAnswer, setPlayerAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameStarted, setGameStarted] = useState(false);
  const [soloScore, setSoloScore] = useState(0);
  const [gameMode, setGameMode] = useState<'solo' | 'local-multi' | 'remote-multi' | null>(null);
  const [selectedQuizLength, setSelectedQuizLength] = useState<number>(15);
  const wsRef = useRef<WebSocket | null>(null);
  const [gameSessions, setGameSessions] = useState<{ [key: string]: GameSession }>({});

  const generateGameCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleFacilitatorStart = () => {
    const code = generateGameCode();
    const session: GameSession = {
      gameCode: code,
      phase: 'setup',
      currentQuestion: 0,
      players: {},
      facilitator: 'You',
      questionCount: selectedQuizLength,
      selectedQuestions: getRandomQuestions(selectedQuizLength)
    };
    setGameSessions({ ...gameSessions, [code]: session });
    setGameCode(code);
    setGameSession(session);
    setScreen('facilitator-game');
  };

  const handlePlayerJoin = () => {
    if (!gameCode.trim() || !playerName.trim()) return;

    const code = gameCode.toUpperCase();
    const session = gameSessions[code];

    if (!session) {
      alert('Game code not found! Make sure the facilitator created the game first.');
      return;
    }

    const playerId = Math.random().toString(36).substr(2, 9);
    const player: Player = {
      id: playerId,
      name: playerName,
      score: 0,
      answered: false,
      selectedAnswer: null,
      correct: false
    };

    session.players[playerId] = player;
    setGameSessions({ ...gameSessions, [code]: session });
    setGameSession(session);
    setRole('player');
    setScreen('player-game');
  };

  const handleStartQuiz = () => {
    if (!gameSession) return;
    const updated = { ...gameSession, phase: 'playing' as const, currentQuestion: 0 };
    setGameSessions({ ...gameSessions, [gameSession.gameCode]: updated });
    setGameSession(updated);
    setGameStarted(true);
    setTimeLeft(30);
  };

  const handlePlayerAnswer = (answerIdx: number) => {
    if (!gameSession || answered) return;
    const isCorrect = answerIdx === QUIZ_DATA[currentQuestionIdx].correct;
    setPlayerAnswer(answerIdx);
    setAnswered(true);

    const playerId = Object.keys(gameSession.players)[0];
    if (gameSession.players[playerId]) {
      gameSession.players[playerId].answered = true;
      gameSession.players[playerId].selectedAnswer = answerIdx;
      gameSession.players[playerId].correct = isCorrect;
      if (isCorrect) {
        gameSession.players[playerId].score += 1;
      }
    }
    setGameSessions({ ...gameSessions, [gameSession.gameCode]: gameSession });
  };

  const handleNextQuestion = () => {
    if (!gameSession) return;
    if (currentQuestionIdx < gameSession?.selectedQuestions.length || 15 - 1) {
      const updated = { ...gameSession, currentQuestion: currentQuestionIdx + 1 };
      setGameSessions({ ...gameSessions, [gameSession.gameCode]: updated });
      setGameSession(updated);
      setCurrentQuestionIdx(currentQuestionIdx + 1);
      setPlayerAnswer(null);
      setAnswered(false);
      setTimeLeft(30);
    } else {
      const updated = { ...gameSession, phase: 'results' as const };
      setGameSessions({ ...gameSessions, [gameSession.gameCode]: updated });
      setGameSession(updated);
    }
  };

  const handleExportResults = () => {
    if (!gameSession) return;
    const sorted = Object.values(gameSession.players).sort((a, b) => b.score - a.score);
    const csv = [
      ['Rank', 'Player', 'Score', 'Percentage'].join(','),
      ...sorted.map((p, i) => [
        i + 1,
        p.name,
        p.score,
        ((p.score / gameSession?.selectedQuestions.length || 15) * 100).toFixed(0) + '%'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `copilotforce-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleRestart = () => {
    setScreen('mode');
    setRole(null);
    setGameCode('');
    setPlayerName('');
    setGameSession(null);
    setCurrentQuestionIdx(0);
    setPlayerAnswer(null);
    setAnswered(false);
    setGameStarted(false);
    setGameMode(null);
  };

  // Mode selection screen
  if (screen === 'mode') {
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">⚡</div>
          <h1>CopilotForce</h1>
          <h2>GH-300 Quiz Arena</h2>

          <div className="mode-selector">
            <button className="mode-button solo-mode" onClick={() => { setGameMode('solo'); setScreen('facilitator-game'); }}>
              <span className="mode-icon">🎮</span>
              <span className="mode-title">Solo</span>
              <span className="mode-desc">Train alone</span>
            </button>

            <button className="mode-button multi-mode" onClick={() => { setRole('facilitator'); setScreen('facilitator-setup'); }}>
              <span className="mode-icon">🎙️</span>
              <span className="mode-title">Host</span>
              <span className="mode-desc">Run the arena</span>
            </button>

            <button className="mode-button join-mode" onClick={() => { setRole('player'); setScreen('player-join'); }}>
              <span className="mode-icon">⚡</span>
              <span className="mode-title">Battle</span>
              <span className="mode-desc">Join the fight</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Player join screen
  if (screen === 'player-join') {
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">⚡</div>
          <h1>Join CopilotForce</h1>
          <p className="subtitle">Enter the arena</p>

          <div className="join-form">
            <div className="form-group">
              <label>Your Codename</label>
              <input
                type="text"
                placeholder="What's your handle?"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && gameCode && handlePlayerJoin()}
              />
            </div>

            <div className="form-group">
              <label>Arena Code</label>
              <input
                type="text"
                placeholder="e.g., FORCE7"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                maxLength={6}
                onKeyPress={(e) => e.key === 'Enter' && playerName && handlePlayerJoin()}
              />
            </div>

            <Button onClick={handlePlayerJoin} disabled={!playerName || !gameCode} className="start-button" size="lg">
              Enter Arena
            </Button>

            <Button onClick={handleRestart} variant="outline" className="back-button">
              Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Facilitator setup screen
  if (screen === 'facilitator-setup') {
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">🎙️</div>
          <h1>Host CopilotForce</h1>
          <p className="subtitle">Set up the arena for battle</p>

          <Button onClick={handleFacilitatorStart} className="start-button" size="lg">
            Launch Arena
          </Button>

          <Button onClick={handleRestart} variant="outline" className="back-button">
            Back
          </Button>
        </div>
      </div>
    );
  }

  // Facilitator game screen
  if (screen === 'facilitator-game' && role === 'facilitator') {
    if (!gameSession) return null;

    const players = Object.values(gameSession.players);
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

    if (gameSession.phase === 'setup') {
      const arenaUrl = window.location.href.split('?')[0];
      const handleCopyLink = () => {
        navigator.clipboard.writeText(arenaUrl);
        alert('Arena link copied to clipboard!');
      };

      return (
        <div className="container facilitator-setup">
          <div className="setup-content">
            <h1>Arena Code: <span className="game-code">{gameSession.gameCode}</span></h1>
            <p className="code-instruction">Share this code. Warriors will join!</p>

            <div className="qr-placeholder">📡 Arena: {gameSession.gameCode}</div>

            <div className="arena-link-section">
              <p className="link-label">Share this link with warriors:</p>
              <div className="arena-link-box">
                <code className="arena-link-text">{arenaUrl}</code>
                <button 
                  onClick={handleCopyLink}
                  className="copy-button"
                  title="Copy arena link"
                >
                  📋 Copy
                </button>
              </div>
            </div>

            <h3>Warriors Ready ({players.length})</h3>
            <div className="players-list-setup">
              {players.length === 0 ? (
                <p className="no-players">Waiting for warriors...</p>
              ) : (
                players.map(p => (
                  <div key={p.id} className="player-item">
                    ⚡ {p.name}
                  </div>
                ))
              )}
            </div>

            <div className="setup-buttons">
              <Button 
                onClick={handleStartQuiz}
                disabled={players.length === 0}
                className="start-button"
                size="lg"
              >
                Begin Battle ({players.length})
              </Button>
              <Button onClick={handleRestart} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      );
    }

    if (gameSession.phase === 'playing') {
      const question = gameSession?.selectedQuestions[gameSession.currentQuestion];
      const allAnswered = players.every(p => p.answered);

      return (
        <div className="container facilitator-game-playing">
          <div className="facilitator-header">
            <h2>Round {gameSession.currentQuestion + 1}/{gameSession?.selectedQuestions.length || 15}</h2>
            <span className="player-count">⚡ {players.length} warriors</span>
          </div>

          <div className="facilitator-layout">
            <div className="question-display">
              <h1 className="question-text">{question.question}</h1>
              <div className="answers-display">
                {question.answers.map((answer, idx) => (
                  <div key={idx} className={`answer-display answer-${idx}`}>
                    <span className="letter">{String.fromCharCode(65 + idx)}</span>
                    <span className="text">{answer}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="facilitator-leaderboard">
              <h3>⚡ Force Scores</h3>
              <div className="scoreboard">
                {sortedPlayers.map((p, i) => (
                  <div key={p.id} className={`score-row ${p.answered ? 'answered' : 'waiting'}`}>
                    <span className="rank">#{i + 1}</span>
                    <span className="name">{p.name}</span>
                    <span className="score">{p.score}</span>
                    {p.answered && (
                      <span className={`check ${p.correct ? 'correct' : 'wrong'}`}>
                        {p.correct ? '✓' : '✗'}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {allAnswered && (
                <Button onClick={handleNextQuestion} className="next-btn" size="lg">
                  {gameSession.currentQuestion === gameSession?.selectedQuestions.length || 15 - 1 ? 'Final Round' : 'Next Round'}
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (gameSession.phase === 'results') {
      return (
        <div className="container results-screen">
          <h1>⚡ Force Rankings</h1>

          <div className="leaderboard">
            {sortedPlayers.map((p, i) => {
              const medals = ['🥇', '🥈', '🥉'];
              const medal = i < 3 ? medals[i] : '✨';
              const pct = ((p.score / gameSession?.selectedQuestions.length || 15) * 100).toFixed(0);

              return (
                <div key={p.id} className={`leaderboard-row rank-${i + 1}`}>
                  <span className="medal">{medal}</span>
                  <span className="rank">#{i + 1}</span>
                  <span className="name">{p.name}</span>
                  <span className="score">{p.score}/{gameSession?.selectedQuestions.length || 15}</span>
                  <span className="pct">({pct}%)</span>
                </div>
              );
            })}
          </div>

          <div className="results-actions">
            <Button onClick={handleExportResults} variant="outline">📊 Export Results</Button>
            <Button onClick={handleRestart} className="start-button">Play Again</Button>
          </div>
        </div>
      );
    }
  }

  // Player game screen
  if (screen === 'player-game' && role === 'player' && gameSession) {
    const question = gameSession?.selectedQuestions[gameSession.currentQuestion];

    if (gameSession.phase === 'setup') {
      return (
        <div className="container player-waiting">
          <div className="waiting-content">
            <h1>Waiting for host...</h1>
            <p className="game-code-display">{gameSession.gameCode}</p>
            <div className="spinner"></div>
          </div>
        </div>
      );
    }

    if (gameSession.phase === 'playing') {
      return (
        <div className="container player-game-screen">
          <div className="player-header">
            <span>Q {gameSession.currentQuestion + 1}/{gameSession?.selectedQuestions.length || 15}</span>
            <span className="score-badge">{Object.values(gameSession.players)[0]?.score || 0}</span>
          </div>

          <h2 className="question-text">{question.question}</h2>

          <div className="answers-grid">
            {question.answers.map((answer, idx) => (
              <button
                key={idx}
                onClick={() => handlePlayerAnswer(idx)}
                disabled={answered}
                className={`answer-btn answer-${idx} ${playerAnswer === idx ? 'selected' : ''} ${
                  answered && idx === question.correct ? 'correct' : ''
                } ${answered && playerAnswer === idx && idx !== question.correct ? 'incorrect' : ''}`}
                style={{ '--answer-color': ANSWER_COLORS[idx] } as React.CSSProperties}
              >
                <span className="letter">{String.fromCharCode(65 + idx)}</span>
                <span className="text">{answer}</span>
              </button>
            ))}
          </div>

          {answered && (
            <div className="feedback-popup">
              {playerAnswer === question.correct ? (
                <>
                  <span className="emoji">✅</span>
                  <p>Force acquired!</p>
                </>
              ) : (
                <>
                  <span className="emoji">❌</span>
                  <p>Answer: {question.answers[question.correct]}</p>
                </>
              )}
              <p className="waiting">Next round incoming...</p>
            </div>
          )}
        </div>
      );
    }

    if (gameSession.phase === 'results') {
      const myPlayer = Object.values(gameSession.players)[0];
      const allPlayers = Object.values(gameSession.players);
      const sorted = [...allPlayers].sort((a, b) => b.score - a.score);
      const myRank = sorted.findIndex(p => p.id === myPlayer?.id) + 1;

      return (
        <div className="container player-results">
          <h1>⚡ Battle Complete!</h1>

          <div className="my-result">
            <p className="my-score">{myPlayer?.score || 0}/{gameSession?.selectedQuestions.length || 15}</p>
            <p className="my-rank">You are Force #{myRank}</p>
          </div>

          <h3>Force Rankings</h3>
          <div className="simple-leaderboard">
            {sorted.slice(0, 5).map((p, i) => (
              <div key={p.id} className={`lb-entry ${p.id === myPlayer?.id ? 'me' : ''}`}>
                <span>#{i + 1} {p.name}</span>
                <span>{p.score}/{gameSession?.selectedQuestions.length || 15}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
  }

  return null;
}
