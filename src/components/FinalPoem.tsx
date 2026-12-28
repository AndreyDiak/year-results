import type { CSSProperties } from 'react';
import './FinalPoem.css';

export const finalPoem: string[][] = [
  [
    'Подошли к концу итоги,',
    'Бой курантов — гаснет свет.',
    'Позабудь про все тревоги,',
    'Позабудь про слово «нет».',
  ],
  [
    'Нам открыты все-все двери,',
    'Наступает новый год!',
    'Продолжаем в себя верить',
    'И заводим хоровод.',
  ],
  [
    'Хоровод своих желаний',
    'Будем в жизнь мы превращать.',
    'Жажду я твоих касаний,',
    'Жажду я тебя обнять.',
  ],
  [
    'Стих кончая грандиозно,',
    'Я назад не отступлю.',
    'Между нами всё серьезно:',
    'Варя, с праздником, Love You!',
  ],
];

export function FinalPoem() {
  let lineNumber = 0;
  const lastLine = finalPoem.reduce((total, stanza) => total + stanza.length, 0) - 1;
  return <div className="final-poem" role="document" aria-label="Финальный стих">
    {finalPoem.map((stanza, stanzaIndex) => <p className="final-poem-stanza" key={stanzaIndex}>
      {stanza.map(line => {
        const index = lineNumber++;
        return <span
          key={index}
          className={`final-poem-line ${index === lastLine ? 'final-poem-line-last' : ''}`}
          style={{ '--line': index } as CSSProperties}
        >{line}</span>;
      })}
    </p>)}
  </div>;
}
