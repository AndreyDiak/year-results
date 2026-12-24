import { useEffect, useRef } from 'react';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { questions, type QuizQuestion } from '../quiz';
import './Quiz.css';

function QuestionTitle({ question }: { question: QuizQuestion }) {
  const start = question.title.indexOf(question.accent);
  if (start < 0) return <>{question.title}</>;
  return <>{question.title.slice(0, start)}<span className="quiz-word-accent">{question.accent}</span>{question.title.slice(start + question.accent.length)}</>;
}

export function QuizIntro({ onNext }: { onNext: () => void }) {
  return <div className="quiz-intro-content">
    <h1>Это наши<br/>итоги года</h1>
    <p>Но прежде чем к ним перейти, посмотрим, как ты справишься с моим заданием.</p>
    <span className="quiz-aside">Чур не подсматривать!</span>
    <Button className="quiz-next" onClick={onNext}>Далее <ArrowRight size={22}/></Button>
  </div>;
}

export function QuizScreen({ index, selected, onSelect, onNext }: {
  index: number; selected: number | undefined;
  onSelect: (choice: number) => void; onNext: () => void;
}) {
  const question = questions[index];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [index]);
  return <div className="quiz-screen-content" key={question.id}>
    <div className="quiz-topline"><span>Вопрос {index + 1} из {questions.length}</span><div className="quiz-steps" aria-hidden="true">{questions.map((q, i) => <i key={q.id} className={i <= index ? 'filled' : ''}/>)}</div></div>
    <div className="quiz-question-body">
      <div className="quiz-question-heading"><h1 ref={title} tabIndex={-1} id="quiz-question-title"><QuestionTitle question={question}/></h1>{question.hint && <p>{question.hint}</p>}</div>
      <div className="quiz-options" role="group" aria-labelledby="quiz-question-title">
        {question.options.map((option, i) => <button key={option} type="button" data-question={question.id} className={`quiz-option ${selected === i ? 'selected' : ''}`} aria-pressed={selected === i} onClick={() => onSelect(i)}>
          {selected === i && <Check size={18} className="quiz-option-check" aria-hidden="true"/>}<span>{option}</span>
        </button>)}
      </div>
    </div>
    <Button className="quiz-next" disabled={selected === undefined} onClick={onNext}>Далее<ArrowRight size={22}/></Button>
  </div>;
}

export function QuizComplete({ onNext }: { onNext: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  return <div className="quiz-complete-content">
    <div className="quiz-complete-message">
      <Sparkles className="quiz-complete-sparkles" size={44} aria-hidden="true"/>
      <h1 ref={title} tabIndex={-1}>Варя,<br/><span>ты умница!</span></h1>
      <p>Все вопросы позади. А теперь давай вспомним, каким был наш год.</p>
    </div>
    <Button className="quiz-next quiz-show-year" onClick={onNext}>Хочу увидеть итоги <ArrowRight size={22}/></Button>
  </div>;
}

export function QuizAnswers({ answers }: { answers: (number | undefined)[] }) {
  const score = questions.filter((q, i) => answers[i] === q.correct).length;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  return <div className="quiz-review-content">
    <span className="quiz-eyebrow">А ТЕПЕРЬ МОЖНО ПОДСМОТРЕТЬ</span>
    <h1 ref={title} tabIndex={-1}>Как ты справилась?</h1>
    <p className="quiz-score">{score}<span> / {questions.length}</span></p>
    <p className="quiz-score-caption">{score === questions.length ? 'Помнишь всё. Даже мои приглашения.' : 'Главное — сколько всего у нас было.'}</p>
    <ol className="quiz-results">{questions.map((q, i) => {
      const answer = answers[i]; const correct = answer === q.correct;
      return <li key={q.id} className={correct ? 'answer-correct' : 'answer-missed'}>
        <span className="quiz-result-status">{correct ? 'В точку' : answer === undefined ? 'Без ответа' : 'Почти'}</span>
        <h2><QuestionTitle question={q}/></h2>
        <p>Твой ответ: <strong>{answer === undefined ? '—' : q.options[answer]}</strong></p>
        {!correct && <p>Правильный: <strong>{q.options[q.correct]}</strong></p>}
        {q.breakdown && <div className="quiz-message-counts" aria-label="Количество сообщений">{q.breakdown.map(person => <div key={person.label}><span>{person.label}</span><strong>{person.value}</strong><span>сообщения</span></div>)}</div>}
        {q.messageMeta ? <figure className="quiz-chat-message">
          <figcaption><span className="quiz-chat-author">{q.messageMeta.author}</span><time dateTime={q.messageMeta.dateTime}>{q.messageMeta.timestamp}</time></figcaption>
          <blockquote>{q.explanation}</blockquote>
        </figure> : q.explanation && <p className="quiz-result-note">{q.explanation}</p>}
      </li>;
    })}</ol>
  </div>;
}
