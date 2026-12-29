import './FlightWish.css';

export function FlightWish({ onBack }: { onBack: () => void }) {
  return <div className="flight-wish">
    <button className="flight-wish-back" type="button" onClick={onBack}>← Вернуться к стиху</button>
    <div className="flight-wish-content">
      <svg className="flight-wish-plane" viewBox="0 0 360 220" role="img" aria-label="Бумажный самолётик в полёте">
        <path className="flight-wish-trail" d="M16 178 C80 210 88 122 143 154 S214 187 230 133"/>
        <path className="flight-wish-wing" d="M104 79 333 26 233 184 197 119Z"/>
        <path className="flight-wish-fold" d="M104 79 197 119 333 26 183 107Z"/>
        <path className="flight-wish-shadow" d="M197 119 233 184 217 132 333 26Z"/>
        <path className="flight-wish-line" d="M197 119 333 26 233 184"/>
      </svg>
      <h1>Счастливого полёта!</h1>
      <p>Пожалуйста, возвращайся ко мне! Живой, заряженной на свершения и просто самой-самой!.</p>
      <span className="flight-wish-signature">Твой Андрей, Люблю♡</span>
    </div>
    <p className="flight-wish-postscript">p.s. Жду много-много фоточек</p>
    <p className="flight-wish-postscript">p.s. 2 Звони мне по возможности, буду ждать)</p>
  </div>;
}
