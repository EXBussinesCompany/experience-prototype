// Shared by Today, Plan and both meeting modes. The demo clock starts on 13 Sep 2026.
const copyFor = (pl, en) => state.language === 'pl' ? pl : en;

function meetingIcon(name) {
  const paths = {
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    map: '<path d="M3 10 21 3l-7 18-3-8Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    orbit: '<circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-32 12 12)"/>',
    spark: '<path d="M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z"/>',
  };
  return `<svg class="mi" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function venueFor(city, format, changed) {
  const t = copyFor;
  if (city === 'krakow') {
    return format === 'walk'
      ? ['Planty', 'Stare Miasto', 'Barbakan, Kraków', t('Przy wejściu do Barbakanu.', 'By the Barbican entrance.')]
      : ['Sukiennice', 'Stare Miasto', 'Rynek Główny, Kraków', t('Przy wejściu od strony pomnika Mickiewicza.', 'At the entrance facing the Mickiewicz monument.')];
  }
  if (format === 'walk') return ['Ogród Saski', 'Śródmieście', 'Plac Piłsudskiego, Warszawa', t('Przy fontannie w ogrodzie.', 'By the fountain in the garden.')];
  if (changed) return ['Food Hall Browary', 'Wola', 'Haberbuscha i Schielego 2, Warszawa', t('Przed wejściem do Food Hall Browary.', 'Outside the Food Hall Browary entrance.')];
  if (format === 'coffee') return ['Hala Koszyki', 'Śródmieście', 'Koszykowa 63, Warszawa', t('Przy głównym wejściu od Koszykowej.', 'At the main entrance on Koszykowa Street.')];
  return ['Food Town', 'Wola', 'Żelazna 51/53, Warszawa', t('Przy szyldzie Food Town w Fabryce Norblina.', 'At the Food Town sign inside Fabryka Norblina.')];
}

function circleEvent() {
  const t = copyFor;
  const today = state.timing === 'today' || state.timing === 'soon';
  return {
    kind: 'circle', format: 'dinner', title: t('Wspólna kolacja', 'Dinner together'),
    day: today ? 0 : 4, time: '19:00', timing: state.timing,
    cost: '40–90 zł', language: state.meetingLanguage,
    place: venueFor('warsaw', 'dinner', state.venue === 'changed'),
    venue: state.venue, members: people, attending: state.attending, arrived: state.arrived, late: state.late,
  };
}

function eventDate(item, full = false) {
  const t = copyFor;
  if (!full && item.day === 0) return t('Dzisiaj','Today');
  if (!full && item.day === 1) return t('Jutro','Tomorrow');
  const date = new Date(Date.UTC(2026, 8, 13 + item.day));
  const result = date.toLocaleDateString(t('pl-PL','en-GB'), {
    weekday: full ? 'long' : 'short', day: 'numeric', month: full ? 'long' : 'short', timeZone: 'UTC',
  });
  return result.charAt(0).toUpperCase() + result.slice(1);
}

function attendees(item, compact) {
  const roster = item.attending ? [{name:copyFor('Ty','You'), tone:'you'}, ...item.members] : item.members;
  return `<span class="meet-faces ${compact ? 'stack' : ''}">${roster.map(person =>
    `<span><span class="meet-initial ${person.tone === 'you' && item.arrived ? 'checked-in' : ''} avatar-${person.tone}" aria-label="${person.name}">${person.name[0]}</span>${compact ? '' : `<small>${person.name}</small>`}</span>`).join('')}</span>`;
}

function meetLabel(item) {
  return item.kind === 'circle' ? copyFor('Stały krąg','Regular circle') : copyFor('Jednorazowe','One-off');
}

function meetStatus(item) {
  const t = copyFor;
  if (item.timing === 'invite') return t('Odpowiedz','RSVP');
  if (!item.attending) return t('Nie idziesz','Not going');
  if (item.arrived) return t('Na miejscu','Checked in');
  if (item.timing === 'after') return t('Zakończone','Finished');
  return t('Potwierdzone','Confirmed');
}

function meetingCard(item, compact = false) {
  const t = copyFor;
  const [name, area] = item.place;
  const heading = compact ? t('Najbliższe spotkanie','Your next meeting') : meetLabel(item);
  const review = item.venue === 'review';
  const route = item.kind === 'circle' ? (item.timing === 'after' ? 'after' : 'details') : 'oneoff';
  return `<button class="meet-card ${compact ? 'next' : ''}" data-route="${route}" data-event="${item.kind}">
    <span class="meet-row"><span class="meet-kind">${meetingIcon(item.kind === 'circle' ? 'orbit' : 'spark')}${heading}</span>
    ${compact ? '' : `<span class="meet-status ${!item.attending || item.timing === 'invite' ? 'muted' : ''}">${meetStatus(item)}</span>`}</span>
    <span class="meet-activity"><img src="art/${item.format}.svg" alt=""><strong>${item.title}</strong></span>
    <span class="meet-line">${meetingIcon('time')}${eventDate(item)} · ${item.time}</span>
    <span class="meet-line ${item.venue !== 'normal' ? 'accent' : ''}">${meetingIcon('pin')}${review ? t('Sprawdzamy miejsce','Venue under review') : `${item.venue === 'changed' ? t('Zmiana · ','New · ') : ''}${name} · ${area}`}</span>
    ${compact ? '' : `<span class="meet-row meet-footer">${attendees(item, true)}<b>${item.cost}</b></span>`}
    ${meetingIcon('arrow')}
  </button>`;
}

function meetHeader(back, context) {
  const t = copyFor;
  return `<div class="meet-head">
    ${back ? `<button data-route="${back}" aria-label="Wstecz">${meetingIcon('back')}</button>` : '<span class="logo">experience°</span>'}
    ${back ? `<b>${t('Szczegóły spotkania','Meeting details')}</b>` : ''}
    <button data-safety-context="${context}" aria-label="Centrum bezpieczeństwa">${meetingIcon('shield')}</button>
  </div>`;
}

function venuePanel(item) {
  const t = copyFor;
  if (item.venue === 'review') {
    return `<div class="meet-place"><h2>${t('Sprawdzamy miejsce','Checking the venue')}</h2>
      <p>${t('Poczekaj na aktualizację przed wyjściem.', 'Please wait for an update before setting off.')}</p></div>`;
  }
  const [name, area, address, point] = item.place;
  const url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ', ' + address);
  return `<div class="meet-place">
    ${item.venue === 'changed' ? `<span class="meet-change">↻ ${t('Zmiana miejsca','Venue changed')}</span>` : ''}
    <div class="meet-location">${meetingIcon('pin')}<div><h2>${name}</h2><p>${address} · ${area}</p></div></div>
    <div class="meet-point"><b>${t('Miejsce zbiórki','Meeting point')}</b>${point}</div>
    <a class="meet-map ${item.day === 0 && item.timing !== 'soon' ? 'priority' : ''}" href="${url}" target="_blank" rel="noopener noreferrer">${meetingIcon('map')}${t('Otwórz Mapy Google','Open Google Maps')}</a>
  </div>`;
}

function eventDetails(item) {
  const t = copyFor;
  const circle = item.kind === 'circle';
  const soon = item.timing === 'soon' && item.venue !== 'review' && item.attending;
  const arrival = circle ? 'data-action="arrival"' : 'data-oo-action="arrival"';
  const cancel = circle ? 'data-action="cancel"' : 'data-oo-action="cancel-attendance"';
  const late = circle ? 'data-action="late"' : 'data-oo-action="late"';
  const confirm = circle && (item.timing === 'invite' || !item.attending);
  return `<div class="meet-view">
    ${meetHeader(state.detailBack, circle ? 'details' : 'oneoff')}
    <div class="meet-row"><span class="meet-kind">${meetLabel(item)}</span><span class="meet-status ${confirm ? 'muted' : ''}">${meetStatus(item)}</span></div>
    <h1>${item.title}</h1>
    <div class="meet-date">${item.day === 0 ? eventDate(item) : eventDate(item,true)} · <b>${item.time}</b></div>
    ${confirm ? `<button class="primary" data-action="confirm-rsvp">${t('Potwierdź udział','Confirm attendance')}</button>` : ''}
    ${soon ? `<button class="primary" ${arrival} ${item.arrived ? 'disabled' : ''}>${item.arrived ? t('✓ Na miejscu','✓ Checked in') : t('Jestem na miejscu','I’m here')}</button>` : ''}
    ${venuePanel(item)}
    <div class="meet-group"><b>${t('Kto przyjdzie','Who’s coming')}</b>${attendees(item,false)}</div>
    <div class="meet-row meet-meta"><span>${t('Szacowany koszt','Estimated cost')}</span><b>${item.cost}</b></div>
    <div class="meet-row meet-meta"><span>${t('Język spotkania','Meeting language')}</span><b>${item.language === 'en' ? t('Angielski','English') : t('Polski','Polish')}</b></div>
    ${item.attending && !item.arrived ? `<details class="meet-rsvp"><summary>${t('✓ Idę','✓ You’re going')}<span>${t('Zmień','Change')} ›</span></summary>
        ${soon ? `<button ${late} ${item.late ? 'disabled' : ''}>${item.late ? t('Zapisano spóźnienie','Delay recorded') : t('Spóźnię się','I’m running late')}</button>` : ''}
        <button ${cancel}>${t('Odwołaj udział','Cancel attendance')}</button></details>` : ''}
    ${!circle ? `<button class="meet-help" data-oo-action="meeting-details">${t('Wskazówki','Practical tips')}</button>` : ''}
  </div>`;
}

function meetingDemoOptions() {
  const t = copyFor;
  const chips = (field, options) => options.map(([key,label]) =>
    `<button data-meet-demo="${field}" data-value="${key}" class="${state[field] === key ? 'selected' : ''}">${label}</button>`).join('');
  return `<p>${t('SPOTKANIE KRĘGU','CIRCLE MEETING')}</p>
    <div class="demo-chips">${chips('timing',[
      ['invite',t('Zaproszenie','Invitation')], ['upcoming',t('Potwierdzone','Confirmed')],
      ['today',t('Dziś','Today')], ['soon',t('Za 30 min','In 30 min')], ['after',t('Po spotkaniu','Afterwards')],
    ])}</div>
    <p>${t('MIEJSCE SPOTKANIA','CIRCLE VENUE')}</p>
    <div class="demo-chips">${chips('venue',[
      ['normal','Food Town'],['changed',t('Zmiana miejsca','Venue changed')],['review',t('Weryfikacja','Under review')],
    ])}</div>`;
}

function handleMeetingDemo(event) {
  const button = event.target.closest('[data-meet-demo]');
  if (!button) return false;
  const {meetDemo, value} = button.dataset;
  state.demoOpen = false;
  state.formingStage = 3;
  state.demoScenario = 'ready';
  state.detailBack = 'plan';
  state.arrived = false;
  state.late = false;
  if (meetDemo === 'timing') {
    state.timing = value;
    state.attending = value !== 'invite';
    if (value === 'soon') state.venue = 'normal';
    if (value === 'after') {
      state.followupReady = true;
      state.submitted = false;
    }
  } else {
    state.venue = value;
    if (state.timing === 'after') state.timing = 'upcoming';
  }
  go(state.timing === 'after' ? 'after' : 'details');
  return true;
}
