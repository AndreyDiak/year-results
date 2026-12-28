type QuizQuestionBase = {
  id: string;
  title: string;
  accent: string;
  options: string[];
  explanation: string;
  messageMeta?: { author: string; dateTime: string; timestamp: string };
  breakdown?: { label: string; value: string }[];
  hint?: string;
};

export type ChoiceQuestion = QuizQuestionBase & { kind?: 'choice'; correct: number };
export type OrderQuestion = QuizQuestionBase & { kind: 'order'; correctOrder: number[] };
export type QuizQuestion = ChoiceQuestion | OrderQuestion;
export type QuizAnswer = number | number[];

export function isAnswerCorrect(question: QuizQuestion, answer: QuizAnswer | undefined): boolean {
  if (answer === undefined) return false;
  if (question.kind === 'order') {
    return Array.isArray(answer)
      && answer.length === question.correctOrder.length
      && answer.every((choice, index) => choice === question.correctOrder[index]);
  }
  return !Array.isArray(answer) && answer === question.correct;
}

export function formatAnswer(question: QuizQuestion, answer: QuizAnswer | undefined): string {
  if (answer === undefined) return '—';
  if (question.kind === 'order') {
    return Array.isArray(answer) ? answer.map(index => question.options[index] ?? '—').join(' → ') : '—';
  }
  return typeof answer === 'number' ? question.options[answer] ?? '—' : '—';
}

export const questions: QuizQuestion[] = [
  {
    id: 'first-day', accent: 'числа', title: 'Какого числа мы впервые начали общаться?',
    options: ['13 января', '12 января', '27 декабря', '30 декабря'], correct: 0,
    explanation: '13 — моё любимое число и начало нашего общения. Судьба, не иначе.',
  },
  {
    id: 'altai-moscow-zoo', accent: 'раньше', title: 'Что было раньше — поездка на Алтай или поход в Московский зоопарк?',
    options: ['Алтай', 'Московский зоопарк'], correct: 0,
    explanation: 'Алтай — это 3 июня, а в Московский зоопарк мы сходили 16 июня, в тот же день, когда ты ездила на собеседование.',
  },
  {
    id: 'how-i-called-you', kind: 'order', accent: 'чаще',
    title: 'Какими словами я чаще всего тебя называл? Расставь их от самого частого к самому редкому.',
    options: ['радость', 'солнце', 'принцесса', 'красотка'],
    correctOrder: [1, 3, 2, 0],
    explanation: 'солнце — 44 раза, красотка — 18 раз, принцесса — 8 раз, радость — 5 раз.',
  },
  {
    id: 'dream-duet', accent: 'сне', title: 'Кем мы были у тебя во сне?',
    options: ['Мот и Zivert', 'Баста и Гагарина', 'Ваня и Аня', 'Шрек и Фиона'], correct: 1,
    explanation: 'Мы с тобой эту песню на сцене пели, там было много людей. Кароче, я пела за Гагарину, ты за Басту, я была в белом платье играла на пианино, а ты на гитаре играл в таком красном красивом костюме, потом весь зал нам стоя аплодировали, а мы пели и друг на друга смотрели. Очень красиво было, жаль что не играть на пианино, не петь, я не умею.',
    messageMeta: { author: 'Варя', dateTime: '2026-05-07T13:23:18', timestamp: '07.05.2026 · 13:23' },
  },
  {
    id: 'messages', accent: 'больше', title: 'Кто из нас отправил больше сообщений за год?',
    options: ['Я', 'Ты'], correct: 0,
    explanation: '',
    breakdown: [{ label: 'Я', value: '14 233' }, { label: 'Ты', value: '10 584' }],
  },
  {
    id: 'meetings', accent: 'встретиться', title: 'Сколько раз за год мы предлагали друг другу встретиться?',
    options: ['Около 70 раз', 'Около 100 раз', 'Около 130 раз', 'Около 160 раз'], correct: 2,
    explanation: 'Примерно 130 раз на двоих: я предлагал встретиться около 112 раз, а Варя — около 20 и ещё ∞ раз звала по телефону на срочные дела)',
  },
  {
    id: 'quiet-days', accent: 'дней', title: 'Сколько дней за год мы совсем не общались?',
    options: ['18 дней', '42 дня', '63 дня', '91 день'], correct: 1,
    explanation: 'Больше месяца мы не знали, как дела у друг-друга. Давай больше так не повторять.',
  },
  {
    id: 'poems', accent: 'стихов', title: 'Сколько стихов я отправил тебе за год?',
    options: ['12', '21', '29', '38'], correct: 2,
    explanation: '29 — вместе с четверостишиями и набросками. Пора выпускать сборник. Тираж — один экземпляр, зато для самого важного читателя.',
  },
  {
    id: 'voice-minutes', accent: 'голосовых', title: 'Сколько минут голосовых сообщений мы записали за год?',
    options: ['214 минут', '486 минут', '694 минуты', '1 028 минут'], correct: 2,
    explanation: '11 часов 34 минуты — почти вся расширенная трилогия «Властелин колец». Только у нас вместо похода в Мордор — «сейчас быстренько расскажу». Ну да, быстренько.',
  },
  {
    id: 'longest-streak', accent: 'рекорд', title: 'Какой у нас рекорд по дням общения без перерыва?',
    options: ['60 дней', '86 дней', '108 дней', '131 день'], correct: 2,
    explanation: 'Самый долгий отрезок — 108 дней: с 8 сентября по 24 декабря, без единого пропущенного дня.',
  },
];
