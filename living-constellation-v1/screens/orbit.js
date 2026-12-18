// The activity poll is separate from the private decision to continue a circle.
// Two other members have already replied in this demo. Nobody sees who voted.
function newPoll() {
  return { saved: null, draft: [], editing: true };
}

const activities = [
  ['coffee', 'Kawa', 'Coffee', '18:00', '20–40 zł'],
  ['dinner', 'Kolacja', 'Dinner', '19:00', '40–90 zł'],
  ['games', 'Planszówki', 'Games', '19:30', '20–50 zł']
];

function planet(person) {
  return `<span class="planet avatar-${person.tone}" aria-hidden="true">${person.name[0]}</span>`;
}

function selfMember() {
  return { id: 'self', name: copyFor('Ty','You'), tone: 'you' };
}

function circleSky(forming = false) {
  const members = [selfMember(), ...people];
  const count = forming ? state.formingStage : 2 + Number(state.poll.saved !== null);
  const total = forming ? 6 : members.length;
  const label = forming ? copyFor('w kręgu','joined') : copyFor('odpowiedzi','replied');
  const arcs = Array.from({length: total}, (_, index) =>
    `<circle class="${index < count ? 'lit' : ''}" cx="60" cy="60" r="54"
      stroke-dasharray="${339 / total - 6} 340" transform="rotate(${360 * index / total + 3} 60 60)"/>`);
  return `<div class="circle-sky ${forming ? 'forming-orbit' : ''}">
    <div class="sky-count">
      <svg viewBox="0 0 120 120" aria-hidden="true">${arcs.join('')}</svg>
      <b>${count} <span>/ ${total}</span></b><small>${label}</small>
    </div>
    ${members.map((p, index) => forming && index >= count ? '' :
      `<button class="sky-person sky-${p.id}" data-member="${p.id}">
        ${planet(p)}<span>${p.name}</span>
      </button>`).join('')}
    ${forming ? '<i class="dust"></i><i class="dust"></i><i class="dust"></i>' : ''}
  </div>`;
}

function showMember(id) {
  const t = copyFor;
  const person = [selfMember(), ...people].find(p => p.id === id);
  const bios = {
    self: t('To Ty. Ustawienia spotkań znajdziesz w profilu.', 'This is you. Your meeting preferences are in Profile.'),
    maja: t('Lubię kameralne koncerty i długie rozmowy przy kolacji.', 'I love small concerts and long conversations over dinner.'),
    olek: t('Szukam nowych kawiarni. W weekendy gram w planszówki.', 'I explore new cafés and play board games on weekends.'),
    nina: t('Lubię spacery po mieście i fotografię analogową.', 'I enjoy city walks and film photography.')
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'member-sheet';
  dialog.setAttribute('aria-labelledby', 'member-name');
  dialog.innerHTML = `${planet(person)}<h2 id="member-name">${person.name}</h2>
    ${person.verified ? `<small>✓ ${t('Profil potwierdzony','Verified profile')}</small>` : ''}
    <p>${bios[id]}</p><form method="dialog"><button class="primary">${t('Wróć do kręgu','Back to circle')}</button></form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.showModal();
}

function activityPoll() {
  const { saved, draft, editing } = state.poll;
  const t = copyFor;
  const title = editing ? t('Co robimy w czwartek?', 'What shall we do on Thursday?') :
    saved.length ? t('Twój głos zapisany', 'Your vote is in') : t('Pomijasz tę rundę', 'You skipped this round');
  return `<div class="activity-poll ${editing ? '' : 'submitted'}">
    <div class="poll-deadline">${meetingIcon('time')} ${t('Do środy, 23 wrz · 18:00','Until Wed 23 Sep · 18:00')}</div>
    <h2 id="poll-title">${title}</h2>
    <p>${editing ? t('Wybierz jedną lub dwie opcje na 24 września.', 'Pick one or two options for 24 September.') :
      t('Możesz zmienić odpowiedź do środy.', 'You can change your answer until Wednesday.')}</p>
    <div class="activity-options" role="group" aria-labelledby="poll-title">
      ${activities.map(([id, pl, en, time, cost]) => `<button data-activity="${id}"
        aria-pressed="${draft.includes(id)}" ${editing ? '' : 'disabled'}>
        <img src="art/${id}.svg" alt=""><i aria-hidden="true">✓</i>
        <strong>${t(pl,en)}</strong><span>${time}</span><span>${cost}</span>
      </button>`).join('')}
    </div>
    <div class="poll-hint" role="status">${editing ? t('Udział potwierdzisz osobno.', 'You’ll confirm attendance separately.') :
      t('Tylko Ty widzisz swój wybór.', 'Only you can see your choice.')}</div>
    <button class="primary" data-poll="${editing ? 'save' : 'edit'}" ${editing && !draft.length ? 'disabled' : ''}>
      ${editing ? t('Potwierdź wybór', 'Confirm choice') : t('Zmień odpowiedź', 'Change answer')}
    </button>
    ${editing ? `<button class="text-action" data-poll="skip">${t('Pomiń tę rundę','Skip this round')}</button>` : ''}
  </div>`;
}

function toggleActivity(button) {
  const poll = state.poll;
  const id = button.dataset.activity;
  const selected = poll.draft.includes(id);
  const hint = app.querySelector('.poll-hint');
  if (!selected && poll.draft.length === 2) {
    hint.textContent = copyFor('Odznacz opcję, aby wybrać inną.', 'Deselect an option to pick a different one.');
    return;
  }
  poll.draft = selected ? poll.draft.filter(item => item !== id) : [...poll.draft, id];
  button.setAttribute('aria-pressed', !selected);
  app.querySelector('[data-poll="save"]').disabled = !poll.draft.length;
  hint.textContent = copyFor('Udział potwierdzisz osobno.', 'You’ll confirm attendance separately.');
}

function answerPoll(action) {
  const poll = state.poll;
  const scroll = app.querySelector('.screen').scrollTop;
  const editing = action === 'edit';
  if (action === 'skip') poll.draft = [];
  if (!editing) poll.saved = [...poll.draft];
  poll.editing = editing;
  render();
  app.querySelector('.screen').scrollTop = scroll;
  app.querySelector(editing ? '[data-activity]' : '[data-poll="edit"]').focus({preventScroll:true});
  if (editing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ring = app.querySelector('.sky-count');
  ring.classList.add('answered');
  const end = ring.getBoundingClientRect();
  for (const card of app.querySelectorAll('[data-activity][aria-pressed=true] img')) {
    const start = card.getBoundingClientRect();
    const spark = document.createElement('i');
    spark.className = 'poll-spark';
    const left = start.x + start.width / 2;
    const top = start.y + start.height / 2;
    spark.style.left = left + 'px';
    spark.style.top = top + 'px';
    document.body.append(spark);
    const x = end.x + end.width / 2 - left;
    const y = end.y + end.height / 2 - top;
    spark.animate([{translate:'0px 0px',opacity:0}, {translate:`${x*.35-16}px ${y*.4}px`,opacity:1},
      {translate:`${x}px ${y}px`,opacity:0}], {duration:560,easing:'ease-in-out'}).onfinish = () => spark.remove();
  }
}
