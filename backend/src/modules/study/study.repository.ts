import { PrismaClient, Prisma, ReviewAnswer, ReviewMode, WordStatus } from '@prisma/client'
import { SrsResult } from './srs'

const prisma = new PrismaClient()

const lessonSelect = {
  select: {
    id: true,
    lessonNumber: true,
    title: true,
    volume: {
      select: {
        id: true,
        volumeNumber: true,
        title: true,
        book: { select: { id: true, title: true } },
      },
    },
  },
}

const phrasesInclude = {
  orderBy: { order: 'asc' as const },
  include: { examples: { orderBy: { order: 'asc' as const } } },
}

/** Full word payload for study cards, including this user's progress in the mode. */
function wordInclude(userId: string, mode: ReviewMode): Prisma.WordInclude {
  return {
    examples: { orderBy: { order: 'asc' } },
    phrases: phrasesInclude,
    lesson: lessonSelect,
    module: { select: { id: true, name: true, slug: true } },
    progress: {
      where: { userId, reviewMode: mode },
      select: { status: true, reviewMode: true },
    },
  }
}

/** Deterministic learning order: lesson, then legacy chapter, then insertion. */
const NEW_WORD_ORDER: Prisma.WordOrderByWithRelationInput[] = [
  { lesson: { lessonNumber: 'asc' } },
  { chapter: 'asc' },
  { createdAt: 'asc' },
  { id: 'asc' },
]

export class StudyRepository {
  async getUserSettings(userId: string) {
    return prisma.userSettings.findUnique({ where: { userId } })
  }

  async getActivePlans(userId: string) {
    return prisma.learningPlan.findMany({
      where: { userId, isActive: true },
      include: {
        volume: {
          select: {
            id: true,
            volumeNumber: true,
            title: true,
            book: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    })
  }

  /**
   * Due words not answered yet today, oldest-due first. `take` is what is left
   * of the volume's `dailyGoal` today — the oldest-due-first order means a cap
   * always drops the *least* overdue words, never the most urgent ones.
   */
  async getBacklogWords(
    userId: string,
    mode: ReviewMode,
    volumeId: string,
    dayStart: Date,
    dayEnd: Date,
    take: number,
  ) {
    if (take <= 0) return []
    return this.findDueWords(userId, mode, dayEnd, {
      lesson: { volumeId },
      reviewEvents: { none: this.answeredToday(userId, mode, dayStart, dayEnd) },
    }, take)
  }

  /** Words answered today that are due again today (AGAIN / first read). */
  async getRepeatTodayWords(
    userId: string,
    mode: ReviewMode,
    volumeId: string,
    dayStart: Date,
    dayEnd: Date,
  ) {
    return this.findDueWords(userId, mode, dayEnd, {
      lesson: { volumeId },
      reviewEvents: { some: this.answeredToday(userId, mode, dayStart, dayEnd) },
    })
  }

  /**
   * Distinct words of a volume whose review was started today, finished or not.
   * Words introduced today are left out: they belong to the new-word quota.
   */
  async countReviewsStartedToday(
    userId: string,
    mode: ReviewMode,
    volumeId: string,
    dayStart: Date,
    dayEnd: Date,
  ): Promise<number> {
    return prisma.word.count({
      where: {
        lesson: { volumeId },
        progress: { some: { userId, reviewMode: mode, introducedAt: { lt: dayStart } } },
        reviewEvents: { some: this.answeredToday(userId, mode, dayStart, dayEnd) },
      },
    })
  }

  private answeredToday(
    userId: string,
    mode: ReviewMode,
    dayStart: Date,
    dayEnd: Date,
  ): Prisma.ReviewEventWhereInput {
    return { userId, reviewMode: mode, reviewedAt: { gte: dayStart, lte: dayEnd } }
  }

  private async findDueWords(
    userId: string,
    mode: ReviewMode,
    dueBefore: Date,
    word: Prisma.WordWhereInput,
    take?: number,
  ) {
    const rows = await prisma.userWordProgress.findMany({
      where: {
        userId,
        reviewMode: mode,
        introducedAt: { not: null },
        nextReviewAt: { lte: dueBefore },
        word,
      },
      orderBy: { nextReviewAt: 'asc' },
      ...(take !== undefined ? { take } : {}),
      include: { word: { include: wordInclude(userId, mode) } },
    })
    return rows.map((r) => r.word)
  }

  /** Distinct active-plan words answered today and no longer due today. */
  async countCompletedTodayWords(
    userId: string,
    mode: ReviewMode,
    volumeIds: string[],
    dayStart: Date,
    dayEnd: Date,
  ): Promise<number> {
    if (volumeIds.length === 0) return 0
    return prisma.word.count({
      where: {
        lesson: { volumeId: { in: volumeIds } },
        progress: {
          some: {
            userId,
            reviewMode: mode,
            introducedAt: { not: null },
            nextReviewAt: { gt: dayEnd },
          },
        },
        reviewEvents: {
          some: {
            userId,
            reviewMode: mode,
            reviewedAt: { gte: dayStart, lte: dayEnd },
          },
        },
      },
    })
  }

  /** Not-yet-introduced words in a volume, in learning order, capped at `take`. */
  async getNewWords(userId: string, mode: ReviewMode, volumeId: string, take: number) {
    if (take <= 0) return []
    return prisma.word.findMany({
      where: {
        lesson: { volumeId },
        NOT: { progress: { some: { userId, reviewMode: mode, introducedAt: { not: null } } } },
      },
      orderBy: NEW_WORD_ORDER,
      take,
      include: wordInclude(userId, mode),
    })
  }

  /** How many new words this user has already started in a volume today. */
  async countIntroducedToday(userId: string, mode: ReviewMode, volumeId: string, since: Date) {
    return prisma.userWordProgress.count({
      where: {
        userId,
        reviewMode: mode,
        introducedAt: { gte: since },
        word: { lesson: { volumeId } },
      },
    })
  }

  /**
   * Every word this user met for the FIRST time today, oldest first — the pool
   * for the "practice today's new words" free review. Feeds a manual-only
   * reviewer, so it never touches SM-2 scheduling.
   */
  async getIntroducedTodayWords(userId: string, mode: ReviewMode, since: Date) {
    const rows = await prisma.userWordProgress.findMany({
      where: { userId, reviewMode: mode, introducedAt: { gte: since } },
      orderBy: { introducedAt: 'asc' },
      include: { word: { include: wordInclude(userId, mode) } },
    })
    return rows.map((r) => r.word)
  }

  /** Today's actual difficult recalls, scoped to the active learning plans. */
  private hardTodayWhere(
    userId: string,
    mode: ReviewMode,
    volumeIds: string[],
    dayStart: Date,
    dayEnd: Date,
  ): Prisma.WordWhereInput {
    return {
      lesson: { volumeId: { in: volumeIds } },
      progress: { some: { userId, reviewMode: mode, introducedAt: { not: null } } },
      reviewEvents: {
        some: {
          userId,
          reviewMode: mode,
          reviewedAt: { gte: dayStart, lte: dayEnd },
          // The first AGAIN is "خواندم", not a failed recall.
          OR: [
            { answer: ReviewAnswer.HARD },
            { answer: ReviewAnswer.AGAIN, isFirst: false },
          ],
        },
      },
    }
  }

  async countHardTodayWords(
    userId: string,
    mode: ReviewMode,
    volumeIds: string[],
    dayStart: Date,
    dayEnd: Date,
  ) {
    return prisma.word.count({
      where: this.hardTodayWhere(userId, mode, volumeIds, dayStart, dayEnd),
    })
  }

  async getHardTodayWords(
    userId: string,
    mode: ReviewMode,
    volumeIds: string[],
    dayStart: Date,
    dayEnd: Date,
  ) {
    // Query words rather than events so repeated HARD/AGAIN answers yield one card.
    return prisma.word.findMany({
      where: this.hardTodayWhere(userId, mode, volumeIds, dayStart, dayEnd),
      orderBy: NEW_WORD_ORDER,
      include: wordInclude(userId, mode),
    })
  }

  /** Remaining not-introduced words in a volume (for progress/ETA). */
  async countRemainingNew(userId: string, mode: ReviewMode, volumeId: string) {
    return prisma.word.count({
      where: {
        lesson: { volumeId },
        NOT: { progress: { some: { userId, reviewMode: mode, introducedAt: { not: null } } } },
      },
    })
  }

  /** Whether this lesson already has introduced words (⇒ resuming, "Continue Lesson"). */
  async hasIntroducedInLesson(userId: string, mode: ReviewMode, lessonId: string): Promise<boolean> {
    const count = await prisma.userWordProgress.count({
      where: {
        userId,
        reviewMode: mode,
        introducedAt: { not: null },
        word: { lessonId },
      },
    })
    return count > 0
  }

  async getProgressRow(userId: string, wordId: string, mode: ReviewMode) {
    return prisma.userWordProgress.findUnique({
      where: { userId_wordId_reviewMode: { userId, wordId, reviewMode: mode } },
    })
  }

  /** Persist an SM-2 outcome, stamping introducedAt on first entry into the cycle. */
  async saveSchedule(
    userId: string,
    wordId: string,
    mode: ReviewMode,
    result: SrsResult,
    now: Date,
    existingIntroducedAt: Date | null,
    isFirstRead = false,
  ) {
    const introducedAt = existingIntroducedAt ?? now
    const wrongInc = result.correct || isFirstRead ? 0 : 1
    return prisma.userWordProgress.upsert({
      where: { userId_wordId_reviewMode: { userId, wordId, reviewMode: mode } },
      create: {
        userId,
        wordId,
        reviewMode: mode,
        status: result.status,
        repetitions: result.repetitions,
        intervalDays: result.intervalDays,
        easeFactor: result.easeFactor,
        reviewCount: 1,
        correctCount: result.correct ? 1 : 0,
        wrongCount: wrongInc,
        hardCount: result.hard ? 1 : 0,
        lastReviewedAt: now,
        nextReviewAt: result.nextReviewAt,
        introducedAt,
      },
      update: {
        status: result.status,
        repetitions: result.repetitions,
        intervalDays: result.intervalDays,
        easeFactor: result.easeFactor,
        reviewCount: { increment: 1 },
        correctCount: { increment: result.correct ? 1 : 0 },
        wrongCount: { increment: wrongInc },
        hardCount: { increment: result.hard ? 1 : 0 },
        lastReviewedAt: now,
        nextReviewAt: result.nextReviewAt,
        introducedAt,
      },
    })
  }

  /**
   * Append one row to the review log. Called on every schedule-changing answer
   * (never for SKIP) — see the `ReviewEvent` model for why the aggregate
   * counters on `user_word_progress` are not enough.
   */
  async recordReviewEvent(input: {
    userId: string
    wordId: string
    mode: ReviewMode
    answer: ReviewAnswer
    result: SrsResult
    isFirst: boolean
    isLapse: boolean
    now: Date
  }) {
    return prisma.reviewEvent.create({
      data: {
        userId: input.userId,
        wordId: input.wordId,
        reviewMode: input.mode,
        answer: input.answer,
        repetitions: input.result.repetitions,
        intervalDays: input.result.intervalDays,
        easeFactor: input.result.easeFactor,
        isFirst: input.isFirst,
        isLapse: input.isLapse,
        reviewedAt: input.now,
      },
    })
  }

  async wordExists(wordId: string): Promise<boolean> {
    const w = await prisma.word.findUnique({ where: { id: wordId }, select: { id: true } })
    return w !== null
  }

  async createSession(userId: string, data: SessionInput) {
    return prisma.studySession.create({
      data: {
        userId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        durationSec: data.durationSec,
        reviewedCount: data.reviewedCount,
        correctCount: data.correctCount,
        wrongCount: data.wrongCount,
        hardCount: data.hardCount,
        skippedCount: data.skippedCount,
        newCount: data.newCount,
      },
    })
  }

  /**
   * Sum of every session's stats for one day (`[dayStart, dayEnd]`, the same
   * DAY_START_HOUR-bounded range `getToday` uses). The user may open `/study`
   * several times in a day — this is the total across all of those visits,
   * not any single one.
   */
  async getTodaySessionTotals(userId: string, dayStart: Date, dayEnd: Date): Promise<SessionTotals> {
    const agg = await prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: dayStart, lte: dayEnd } },
      _sum: {
        durationSec: true,
        reviewedCount: true,
        correctCount: true,
        wrongCount: true,
        hardCount: true,
        skippedCount: true,
        newCount: true,
      },
    })
    return {
      durationSec: agg._sum.durationSec ?? 0,
      reviewedCount: agg._sum.reviewedCount ?? 0,
      correctCount: agg._sum.correctCount ?? 0,
      wrongCount: agg._sum.wrongCount ?? 0,
      hardCount: agg._sum.hardCount ?? 0,
      skippedCount: agg._sum.skippedCount ?? 0,
      newCount: agg._sum.newCount ?? 0,
    }
  }
}

export interface SessionInput {
  startedAt: Date
  endedAt: Date
  durationSec: number
  reviewedCount: number
  correctCount: number
  wrongCount: number
  hardCount: number
  skippedCount: number
  newCount: number
}

export interface SessionTotals {
  durationSec: number
  reviewedCount: number
  correctCount: number
  wrongCount: number
  hardCount: number
  skippedCount: number
  newCount: number
}

export { WordStatus }
