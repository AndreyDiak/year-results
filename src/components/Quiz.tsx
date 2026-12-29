import { useEffect, useRef } from 'react';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { questions, isAnswerCorrect, formatAnswer, type QuizQuestion, type QuizAnswer } from '../quiz';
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
  index: number; selected: QuizAnswer | undefined;
  onSelect: (choice: QuizAnswer | undefined) => void; onNext: () => void;
}) {
  const question = questions[index];
  const isOrder = question.kind === 'order';
  const order = isOrder && Array.isArray(selected) ? selected : [];
  const isReady = isOrder ? order.length === question.options.length : typeof selected === 'number';
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [index]);
  const chooseOrder = (optionIndex: number) => {
    if (order.includes(optionIndex)) {
      const next = order.filter(item => item !== optionIndex);
      onSelect(next.length ? next : undefined);
    } else if (order.length < question.options.length) {
      onSelect([...order, optionIndex]);
    }
  };
  return <div className="quiz-screen-content" key={question.id}>
    <div className="quiz-topline"><span>Вопрос {index + 1} из {questions.length}</span><div className="quiz-steps" aria-hidden="true">{questions.map((q, i) => <i key={q.id} className={i <= index ? 'filled' : ''}/>)}</div></div>
    <div className="quiz-question-body">
      <div className="quiz-question-heading"><h1 ref={title} tabIndex={-1} id="quiz-question-title"><QuestionTitle question={question}/></h1>{question.hint && <p>{question.hint}</p>}</div>
      <div className="quiz-options" data-count={question.options.length} data-kind={isOrder ? 'order' : undefined} role="group" aria-labelledby="quiz-question-title">
        {question.options.map((option, i) => {
          const position = isOrder ? order.indexOf(i) : -1;
          const isSelected = isOrder ? position >= 0 : selected === i;
          return <button key={option} type="button" data-question={question.id} className={`quiz-option ${isSelected ? 'selected' : ''}`} aria-pressed={isSelected} aria-label={isOrder && isSelected ? `${option} — ${position + 1}-й по порядку` : option} onClick={() => isOrder ? chooseOrder(i) : onSelect(i)}>
            {isOrder ? <b className="quiz-option-order" aria-hidden="true">{isSelected ? position + 1 : ''}</b> : isSelected && <Check size={18} className="quiz-option-check" aria-hidden="true"/>}<span>{option}</span>
          </button>;
        })}
      </div>
    </div>
    <Button className="quiz-next" disabled={!isReady} onClick={onNext}>Далее<ArrowRight size={22}/></Button>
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

export function QuizAnswers({ answers, onPoem }: { answers: (QuizAnswer | undefined)[]; onPoem: () => void }) {
  const score = questions.filter((q, i) => isAnswerCorrect(q, answers[i])).length;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  return <div className="quiz-review-content">
    <span className="quiz-eyebrow">А ТЕПЕРЬ МОЖНО ПОДСМОТРЕТЬ</span>
    <h1 ref={title} tabIndex={-1}>Как ты справилась?</h1>
    <p className="quiz-score">{score}<span> / {questions.length}</span></p>
    <p className="quiz-score-caption">{score === questions.length ? 'Помнишь всё. Даже наши приглашения.' : 'Главное — сколько всего у нас было.'}</p>
    <ol className="quiz-results">{questions.map((q, i) => {
      const answer = answers[i]; const correct = isAnswerCorrect(q, answer);
      const correctAnswer = q.kind === 'order' ? q.correctOrder.map(index => q.options[index]).join(' → ') : q.options[q.correct];
      return <li key={q.id} className={correct ? 'answer-correct' : 'answer-missed'}>
        <span className="quiz-result-status">{correct ? 'В точку' : answer === undefined ? 'Без ответа' : 'Почти'}</span>
        <h2><QuestionTitle question={q}/></h2>
        <p>Твой ответ: <strong>{formatAnswer(q, answer)}</strong></p>
        {!correct && <p>{q.kind === 'order' ? 'Правильный порядок: ' : 'Правильный ответ: '}<strong>{correctAnswer}</strong></p>}
        {q.breakdown && <div className="quiz-message-counts" aria-label="Количество сообщений">{q.breakdown.map(person => <div key={person.label}><span>{person.label}</span><strong>{person.value}</strong><span>сообщения</span></div>)}</div>}
        {q.messageMeta ? <figure className="quiz-chat-message">
          <figcaption><span className="quiz-chat-author">{q.messageMeta.author}</span><time dateTime={q.messageMeta.dateTime}>{q.messageMeta.timestamp}</time></figcaption>
          <blockquote>{q.explanation}</blockquote>
        </figure> : q.explanation && <p className="quiz-result-note">{q.explanation}</p>}
      </li>;
    })}</ol>
    <div className="quiz-poem-dock">
      <Button className="quiz-next quiz-poem-button" onClick={onPoem}>Ещё кое-что<ArrowRight size={22}/></Button>
    </div>
  </div>;
}
