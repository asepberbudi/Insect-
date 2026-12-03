import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Play,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BugCard, type BugCardStatus } from './components/BugCard';
import { ExploreBugsView } from './components/ExploreBugsView';
import { InsectIllustration } from './components/InsectIllustration';
import { SoundStage } from './components/SoundStage';
import { type RoundResult, VictoryScreen } from './components/VictoryScreen';
import {
  buildFiveQuestionQuiz,
  HERO_BANNER_PATH,
  INSECT_BY_ID,
  INSECTS,
  type InsectId,
  type InsectInfo,
  type QuizQuestion,
} from './data/insects';
import { soundEngine } from './utils/soundEngine';

type AppScreen = 'TITLE_MENU' | 'EXPLORE' | 'PLAYING' | 'GAME_OVER';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('TITLE_MENU');
  const [isMuted, setIsMuted] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  // Quiz state (always 5 questions)
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildFiveQuestionQuiz(),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wrongChoices, setWrongChoices] = useState<InsectId[]>([]);
  const [hasSolvedCurrent, setHasSolvedCurrent] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);

  // Audio playback UI state
  const [playingInsectId, setPlayingInsectId] = useState<InsectId | null>(null);
  const autoPlayTimerRef = useRef<number | null>(null);

  const clearAutoPlayTimer = useCallback(() => {
    if (autoPlayTimerRef.current !== null) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    clearAutoPlayTimer();
    soundEngine.stopActiveInsectSound();
    setPlayingInsectId(null);
  }, [clearAutoPlayTimer]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const playInsectById = useCallback((id: InsectId) => {
    setPlayingInsectId(id);
    soundEngine.playInsectSound(id, () => {
      setPlayingInsectId((current) => (current === id ? null : current));
    });
  }, []);

  const startQuiz = useCallback(() => {
    stopAllAudio();
    soundEngine.playTapSfx();

    const freshQuestions = buildFiveQuestionQuiz();
    setQuestions(freshQuestions);
    setCurrentIndex(0);
    setWrongChoices([]);
    setHasSolvedCurrent(false);
    setShowClue(false);
    setFeedbackMessage(null);
    setResults([]);
    setScreen('PLAYING');

    const firstTarget = freshQuestions[0]?.targetId;
    if (firstTarget) {
      autoPlayTimerRef.current = window.setTimeout(() => {
        playInsectById(firstTarget);
      }, 240);
    }
  }, [playInsectById, stopAllAudio]);

  const navigateToScreen = useCallback(
    (nextScreen: AppScreen) => {
      stopAllAudio();
      soundEngine.playTapSfx();
      if (nextScreen === 'PLAYING') {
        startQuiz();
        return;
      }
      setScreen(nextScreen);
    },
    [startQuiz, stopAllAudio],
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (nextMuted) {
      stopAllAudio();
    } else {
      soundEngine.playTapSfx();
    }
  }, [isMuted, stopAllAudio]);

  const currentQuestion = questions[currentIndex];
  const currentTarget = currentQuestion
    ? INSECT_BY_ID[currentQuestion.targetId]
    : undefined;

  const handleSelectChoice = useCallback(
    (chosen: InsectInfo) => {
      if (!currentQuestion || !currentTarget || hasSolvedCurrent) return;
      if (wrongChoices.includes(chosen.id)) return;

      if (chosen.id === currentTarget.id) {
        stopAllAudio();
        soundEngine.playCorrectSfx();
        setHasSolvedCurrent(true);
        const earnedFirstTry = wrongChoices.length === 0;
        setResults((prev) => [
          ...prev,
          { insectId: currentTarget.id, firstTry: earnedFirstTry },
        ]);
        setFeedbackMessage(
          `Yay! That is the ${currentTarget.name}! ${currentTarget.funFact}`,
        );
      } else {
        soundEngine.playTryAgainSfx();
        setWrongChoices((prev) => [...prev, chosen.id]);
        setFeedbackMessage(
          `That's the ${chosen.name}. Listen to the sound again and pick another bug!`,
        );
      }
    },
    [currentQuestion, currentTarget, hasSolvedCurrent, stopAllAudio, wrongChoices],
  );

  const handleNextQuestion = useCallback(() => {
    stopAllAudio();
    soundEngine.playTapSfx();

    const nextIndex = currentIndex + 1;
    if (nextIndex >= questions.length) {
      setScreen('GAME_OVER');
      window.setTimeout(() => {
        soundEngine.playVictoryFanfare();
      }, 150);
      return;
    }

    setCurrentIndex(nextIndex);
    setWrongChoices([]);
    setHasSolvedCurrent(false);
    setShowClue(false);
    setFeedbackMessage(null);

    const nextTarget = questions[nextIndex]?.targetId;
    if (nextTarget) {
      autoPlayTimerRef.current = window.setTimeout(() => {
        playInsectById(nextTarget);
      }, 240);
    }
  }, [currentIndex, playInsectById, questions, stopAllAudio]);

  const earnedStars = results.filter((r) => r.firstTry).length;

  return (
    <div className="min-h-screen bg-[#F6FAF1] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-lime-200/80 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => navigateToScreen('TITLE_MENU')}
            className="font-display text-xl font-bold tracking-tight text-emerald-900 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg px-1 whitespace-nowrap shrink-0 sm:text-2xl"
          >
            Bug Sound Safari
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600"
          >
            <button
              type="button"
              onClick={() => navigateToScreen('TITLE_MENU')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
                screen === 'TITLE_MENU'
                  ? 'text-emerald-800 underline decoration-emerald-500 decoration-2 underline-offset-4'
                  : 'hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateToScreen('EXPLORE')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
                screen === 'EXPLORE'
                  ? 'text-emerald-800 underline decoration-emerald-500 decoration-2 underline-offset-4'
                  : 'hover:text-slate-900'
              }`}
            >
              Meet the Bugs
            </button>
            <button
              type="button"
              onClick={() => navigateToScreen('PLAYING')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
                screen === 'PLAYING' || screen === 'GAME_OVER'
                  ? 'text-emerald-800 underline decoration-emerald-500 decoration-2 underline-offset-4'
                  : 'hover:text-slate-900'
              }`}
            >
              5-Question Quiz
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Sound Toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={isMuted}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 ${
                isMuted
                  ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center">
        {screen === 'TITLE_MENU' && (
          <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:py-10">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-center rounded-3xl border-2 border-lime-200 bg-white p-6 shadow-[0_8px_0_0_#D9F99D] sm:p-9 lg:col-span-6">
                <p className="text-sm font-bold text-emerald-700">
                  KG-A Science &amp; Listening · 5 Questions
                </p>

                <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-slate-900 sm:text-5xl [text-wrap:balance]">
                  Match Every Insect to Its Exact Sound!
                </h1>

                <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg">
                  Listen closely to buzzing wings, cheerful chirps, and summer tree songs, then tap the matching garden bug.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="inline-flex min-h-[56px] items-center gap-2.5 rounded-2xl border-2 border-emerald-700 bg-emerald-500 px-7 py-3.5 font-display text-xl font-bold text-white shadow-[0_6px_0_0_#047857] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 active:translate-y-1 whitespace-nowrap shrink-0"
                  >
                    <Play className="h-5 w-5 fill-current shrink-0" aria-hidden="true" />
                    <span>Start 5-Question Quiz</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToScreen('EXPLORE')}
                    className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-amber-400 bg-amber-100 px-6 py-3.5 font-display text-lg font-bold text-amber-950 shadow-[0_5px_0_0_#FBBF24] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 active:translate-y-1 whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Meet the Bugs First</span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border-2 border-lime-200 bg-white p-3 shadow-[0_8px_0_0_#D9F99D] lg:col-span-6">
                {heroImgError ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-lime-100 to-amber-100 p-8 text-center">
                    <Sparkles className="h-14 w-14 text-amber-500" aria-hidden="true" />
                    <p className="mt-3 font-display text-2xl font-bold text-emerald-900">
                      Sunny Garden Meadow
                    </p>
                  </div>
                ) : (
                  <img
                    src={HERO_BANNER_PATH}
                    alt="Sunny kindergarten storybook meadow with colorful wildflowers"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full min-h-[260px] w-full rounded-2xl object-cover lg:h-full"
                  />
                )}
              </div>
            </div>

            {/* Colorful 5-bug preview strip */}
            <div className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-slate-800 sm:text-2xl">
                  Today&apos;s 5 Garden Bugs
                </h2>
                <span className="text-sm font-semibold text-slate-500">
                  Tap any bug to hear a preview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                {INSECTS.map((insect) => {
                  const isPlaying = playingInsectId === insect.id;
                  return (
                    <button
                      key={insect.id}
                      type="button"
                      onClick={() => playInsectById(insect.id)}
                      className={`group flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform duration-150 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 active:translate-y-0.5 ${
                        insect.theme.cardBg
                      } ${insect.theme.cardBorder} ${insect.theme.cardShadow} ${
                        isPlaying ? 'ring-4 ring-amber-300' : ''
                      }`}
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-xl border border-black/5 bg-[#FAF8F2]">
                        <InsectIllustration insect={insect} />
                      </div>
                      <span
                        className={`mt-2.5 font-display text-lg font-bold ${insect.theme.titleColor}`}
                      >
                        {insect.name}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isPlaying ? 'Playing...' : 'Hear'}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {screen === 'EXPLORE' && (
          <ExploreBugsView
            playingInsectId={playingInsectId}
            onPlayBug={(insect) => playInsectById(insect.id)}
            onStartQuiz={startQuiz}
          />
        )}

        {screen === 'PLAYING' && currentQuestion && currentTarget && (
          <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
            {/* Clean Quiz Progress Strip */}
            <div className="mx-auto mb-5 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-base font-bold text-slate-700 tabular-nums">
                <span>
                  Question {currentQuestion.questionNumber} of {questions.length}
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                  <span>{earnedStars} Stars</span>
                </span>
              </div>

              <div
                aria-label={`Progress: question ${currentQuestion.questionNumber} of 5`}
                className="flex items-center gap-2"
              >
                {questions.map((q, idx) => {
                  const isCompleted = idx < results.length;
                  const isCurrent = idx === currentIndex;
                  return (
                    <span
                      key={q.questionNumber}
                      className={`h-3 w-9 rounded-md transition-colors duration-200 ${
                        isCompleted
                          ? 'bg-emerald-500'
                          : isCurrent
                            ? 'bg-amber-400'
                            : 'bg-lime-200'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Central Sound Stage */}
            <SoundStage
              questionNumber={currentQuestion.questionNumber}
              totalQuestions={questions.length}
              isPlaying={playingInsectId === currentTarget.id}
              hasSolved={hasSolvedCurrent}
              showClue={showClue}
              soundClue={currentTarget.soundClue}
              onPlaySound={() => playInsectById(currentTarget.id)}
              onToggleClue={() => {
                soundEngine.playTapSfx();
                setShowClue((prev) => !prev);
              }}
            />

            {/* Feedback Banner + Next Button */}
            {feedbackMessage && (
              <div
                role="status"
                aria-live="polite"
                className={`mx-auto mt-5 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 sm:flex-row ${
                  hasSolvedCurrent
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-3 text-center sm:text-left">
                  {hasSolvedCurrent && (
                    <CheckCircle2
                      className="h-6 w-6 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                  )}
                  <p className="text-base font-bold leading-snug">
                    {feedbackMessage}
                  </p>
                </div>

                {hasSolvedCurrent && (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-emerald-700 bg-emerald-500 px-5 py-2.5 font-display text-lg font-bold text-white shadow-[0_4px_0_0_#047857] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 active:translate-y-0.5 whitespace-nowrap shrink-0"
                  >
                    <span>
                      {currentIndex + 1 >= questions.length
                        ? 'See My Stars!'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {/* 3 Colorful Insect Choice Cards */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {currentQuestion.choices.map((choiceId) => {
                const insect = INSECT_BY_ID[choiceId];
                let status: BugCardStatus = 'idle';
                if (hasSolvedCurrent && choiceId === currentTarget.id) {
                  status = 'correct';
                } else if (wrongChoices.includes(choiceId)) {
                  status = 'wrong';
                }

                return (
                  <BugCard
                    key={`${currentQuestion.questionNumber}-${choiceId}`}
                    insect={insect}
                    status={status}
                    disabled={hasSolvedCurrent}
                    onSelect={handleSelectChoice}
                  />
                );
              })}
            </div>
          </div>
        )}

        {screen === 'GAME_OVER' && (
          <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
            <VictoryScreen
              results={results}
              playingInsectId={playingInsectId}
              onPlayBug={(insect) => playInsectById(insect.id)}
              onPlayAgain={startQuiz}
              onExploreBugs={() => navigateToScreen('EXPLORE')}
            />
          </div>
        )}
      </main>

      {/* Mobile quick navigation bar for small viewports */}
      <footer className="border-t border-lime-200/80 bg-white/80 py-3 md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around px-4 text-sm font-bold text-slate-700">
          <button
            type="button"
            onClick={() => navigateToScreen('TITLE_MENU')}
            className={`min-h-[44px] px-3 ${
              screen === 'TITLE_MENU' ? 'text-emerald-700 underline' : ''
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigateToScreen('EXPLORE')}
            className={`min-h-[44px] px-3 ${
              screen === 'EXPLORE' ? 'text-emerald-700 underline' : ''
            }`}
          >
            Meet Bugs
          </button>
          <button
            type="button"
            onClick={() => navigateToScreen('PLAYING')}
            className={`min-h-[44px] px-3 ${
              screen === 'PLAYING' || screen === 'GAME_OVER'
                ? 'text-emerald-700 underline'
                : ''
            }`}
          >
            5-Bug Quiz
          </button>
        </div>
      </footer>
    </div>
  );
}
