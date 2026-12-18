// A private, in-memory demo. No uploads, birth-chart calculations or real messages.
function createPairDemo() {
  const t = copyFor;
  const bird = '<img src="art/crane.svg" alt="" class="paper-bird">';
  const card = { gender:'woman', seeking:'man', city:'minsk', date:'1992-08-14', time:'08:30', unknown:false };
  const names = { woman:['Lena','Julia'], man:['Tymon','Maks'], nonbinary:['Ari','Noa'], any:['Ari','Julia'] };
  const cities = { minsk:['Mińsk','Minsk'], warsaw:['Warszawa','Warsaw'], krakow:['Kraków','Kraków'], gdansk:['Gdańsk','Gdańsk'] };
  const genders = { woman:['Kobieta','Woman'], man:['Mężczyzna','Man'], nonbinary:['Osoba niebinarna','Non-binary'] };
  let origin = 'home';
  let step = 'intro';
  let candidate = 0;
  let consent = false;

  function status() {
    const labels = {
      intro:['Prywatnie · 18+', 'Private · 18+'],
      card:['Dokończ kartę', 'Finish your card'],
      preview:['Wstępne dopasowanie','Preliminary match'],
      letter:['Masz list', 'A letter for you'],
      match:['Zobacz dopasowanie', 'View your match'],
      verify:['Dokończ weryfikację','Finish verification'],
      pending:['Trwa weryfikacja','Under review'],
      place:['Propozycja miejsca','Suggested meeting place'],
      waiting:['Szukamy dalej','Still looking'],
      met:['Poszukiwania zakończone','Search complete']
    };
    return t(...labels[step]);
  }

  function title() {
    return t('Znajdź swoją drugą połówkę','Find your other half');
  }

  function entry() {
    return `<button class="pair-entry" data-route="pair">
      ${bird}<span><b>${title()}</b><small>${status()}</small></span>${meetingIcon('arrow')}
    </button>`;
  }

  function button(action, label, secondary = false, disabled = false) {
    return `<button type="button" class="${secondary ? 'text-action' : 'primary'}" data-pair="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  }

  function select(key, label, options) {
    return `<label>${label}<select data-birth="${key}">${Object.entries(options).map(([id, name]) =>
      `<option value="${id}" ${id === card[key] ? 'selected' : ''}>${t(...name)}</option>`).join('')}</select></label>`;
  }

  function birthCard() {
    return `<form id="birth-card" autocomplete="off">
      <h1>${t('Twoja karta urodzenia','Your birth card')}</h1>
      <p>${t('Dane przykładowe. Nie podawaj prawdziwych danych.', 'Use these sample details. Keep real data private.')}</p>
      <div class="paper-fields">
        ${select('gender',t('Płeć','Gender'),genders)}
        ${select('seeking',t('Kogo szukasz?','Looking for'),{...genders,any:['Dowolna płeć','Anyone']})}
        <label>${t('Data urodzenia','Birth date')}<input data-birth="date" type="date" min="1900-01-01" max="2008-09-13" required></label>
        ${select('city',t('Miejsce urodzenia','Birth city'), cities)}
        <label>${t('Godzina urodzenia','Birth time')}<input data-birth="time" type="time" required ${card.unknown ? 'disabled' : ''}></label>
        <label class="paper-check"><input type="checkbox" data-birth="unknown" ${card.unknown ? 'checked' : ''}>${t('Nie znam godziny','Time unknown')}</label>
      </div>
      <p class="birth-note">${timeHint()}</p>
      <button class="primary" type="submit">${t('Wyślij papierowego ptaka','Send the paper bird')}</button>
      <small>${t('18+ · Tylko demo, nic nie wysyłamy.', '18+ · Demo only, nothing is sent.')}</small>
    </form>`;
  }

  function timeHint() {
    return card.unknown
      ? t('Bez godziny zobaczysz tylko wstępny wynik. Druga osoba nie dostanie listu.', 'Without a birth time, you’ll see a preview. No letter goes to the other person.')
      : t('Porównamy dwie karty. Wynik to inspiracja do rozmowy.', 'The two birth charts give you a starting point for conversation.');
  }

  function content() {
    const name = names[card.seeking][candidate];
    const next = button('next',t('To nie dla mnie','Not for me'),true);
    const home = button('home',t('Wróć na stronę główną','Back to Today'));
    const reset = button('reset',t('Zacznij demo od nowa','Restart demo'),true);
    switch (step) {
      case 'intro':
        return `<h1>${title()}</h1>
          <p>${t('Złóż kartę urodzenia w papierowego ptaka. Gdy pojawi się dopasowanie, do każdego z Was przyleci list.', 'Fold your birth card into a paper bird. When there’s a match, a letter will fly to each of you.')}</p>
          ${button('card',t('Otwórz moją kartę','Open my birth card'))}
          <small>${t('18+ · Twój krąg nie zobaczy tego wyboru.', '18+ · Your circle won’t see this choice.')}</small>`;
      case 'card': return birthCard();
      case 'letter':
        return `<button class="open-letter" data-pair="match"><span class="envelope" aria-hidden="true"><i>✦</i></span>
          <strong>${t('Może Twoja druga połówka już tu jest','Your other half might already be here')}</strong>
          <span class="primary">${t('Otwórz list','Open the letter')}</span></button>`;
      case 'preview':
      case 'match':
        return `<h1>${t('Ty i ', 'You and ')}${name}</h1>
          <p>${step === 'preview' ? timeHint() : t('Oboje lubicie spokojne rozmowy i odkrywanie nowych kawiarni.', 'You both enjoy unhurried conversations and exploring new cafés.')}</p>
          <details class="chart-details"><summary>${t('Porównanie kart · demo','Chart comparison · demo')}</summary>
          <div>${t('Synastria','Synastry')} <b>${candidate ? 72 : 84} / 100</b></div>
          <div>Ashtakuta <b>${candidate ? 26 : 29} / 36</b></div>
          <p>${t('To przykładowe wyniki astrologiczne. Nie przewidują powodzenia relacji.', 'These sample astrology scores cannot predict how a relationship will go.')}</p></details>
          ${step === 'preview' ? button('card',t('Uzupełnij godzinę','Add birth time')) :
            button('verify',t('Przejdź do weryfikacji','Continue to verification')) + next}`;
      case 'verify':
        return `<h1>${t('Zanim się spotkacie','Before you meet')}</h1>
          <p>${t('Moderator sprawdza oba profile. Zdjęcia i dane zobaczycie dopiero po zatwierdzeniu obu ankiet.', 'A moderator reviews both profiles. Photos and details are shared only after both are approved.')}</p>
          <div class="sample-profile"><b>Aleks · ${t('Warszawa','Warsaw')}</b>
          <span>${age()} · 172 cm · 68 kg</span>
          <span>${t('Portret i cała sylwetka · symulacja', 'Portrait and full-length photo · simulated')}</span></div>
          <label class="paper-check"><input type="checkbox" data-pair-consent ${consent ? 'checked' : ''}>${t('Zgadzam się na sprawdzenie i udostępnienie przykładowej ankiety.', 'Allow review and sharing of this sample profile.')}</label>
          ${button('pending',t('Przekaż do sprawdzenia','Submit for review'),false,!consent)}`;
      case 'pending':
        return `<h1>${t('Sprawdzamy oba profile','Waiting for both reviews')}</h1>
          <p>${t('Możesz wrócić do swoich planów. Status znajdziesz w profilu.', 'Carry on with your plans. You can check the status in Profile.')}</p>
          ${home}${button('place',t('Demo · zatwierdź oba profile','Demo · approve both profiles'),true)}
          ${button('verify',t('Demo · popraw ankietę','Demo · revise profile'),true)}`;
      case 'place':
        return `<h1>${t('Kawa w centrum?', 'Coffee in the city centre?')}</h1>
          <p>${t('Oba profile zatwierdzone. Propozycja spotkania w miejscu publicznym.', 'Both profiles approved. Here’s a public spot to meet.')}</p>
          <div class="sample-profile"><b>${name} · ${t('Warszawa','Warsaw')}</b><span>${candidate ? '31 · 174 cm · 70 kg' : '32 · 177 cm · 72 kg'}</span></div>
          <a class="pair-map" href="https://www.google.com/maps/search/?api=1&query=Hala%20Koszyki%20Warszawa" target="_blank" rel="noopener noreferrer">${meetingIcon('map')} Hala Koszyki · Google Maps ↗</a>
          <small>${t('Bez rezerwacji i bez wymiany danych kontaktowych.', 'No booking or exchange of contact details.')}</small>
          ${button('met',t('Spotkaliśmy się','We met'))}
          ${button('next',t('Nie udało się spotkać','We didn’t meet'),true)}`;
      case 'waiting':
        return `<h1>${t('Twój ptak leci dalej','Your bird is still flying')}</h1>
          <p>${t('Na razie nie ma innych propozycji. Wróć do swoich planów.', 'No more suggestions for now. You can go back to your plans.')}</p>${home}${reset}`;
      case 'met':
        return `<h1>${t('Dobrze, że się spotkaliście!', 'Glad you met!')}</h1>
          <p>${t('Kończymy ten dobór. Pozostałe propozycje zostają zamknięte.', 'This search is complete. There are no more introductions for this card.')}</p>${home}${reset}`;
    }
  }

  // Use the same fixed date as Plan and the one-off demo.
  function age() {
    const [year, month, day] = card.date.split('-').map(Number);
    return 2026 - year - Number(month > 9 || month === 9 && day > 13);
  }

  function screen() {
    const compact = ['card','verify','place','letter'].includes(step);
    return `<section class="screen pair-screen pair-${step} ${compact ? 'compact' : ''}">
      <div class="pair-head"><button data-pair="back" aria-label="${t('Wstecz','Back')}">${meetingIcon('back')}</button>
        <span>experience°</span><button data-pair="reset" aria-label="${t('Zacznij demo od nowa','Restart demo')}">↻</button>
      </div>
      <div class="bird-sky" aria-hidden="true"><div class="flock">${bird}${bird}${bird}</div>${bird}</div>
      <div class="paper"><div class="pair-label">✦ &nbsp; ${status()}</div>${content()}</div>
    </section>${nav(origin)}`;
  }

  function bind() {
    const screen = app.querySelector('.pair-screen');
    if (!screen) return;
    if (step === 'card') {
      for (const key of ['date','time']) screen.querySelector(`[data-birth="${key}"]`).value = card[key];
      screen.addEventListener('input', event => {
        const input = event.target;
        const key = input.dataset.birth;
        if (!key) return;
        card[key] = key === 'unknown' ? input.checked : input.value;
        if (key === 'unknown') {
          screen.querySelector('[data-birth=time]').disabled = card.unknown;
          screen.querySelector('.birth-note').textContent = timeHint();
        }
      });
      screen.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        if (age() < 18 || !Number.isFinite(age())) return;
        move(card.unknown ? 'preview' : 'letter', !card.unknown);
      });
    }
    screen.addEventListener('change', event => {
      if (!event.target.matches('[data-pair-consent]')) return;
      consent = event.target.checked;
      screen.querySelector('[data-pair=pending]').disabled = !consent;
    });
  }

  function move(to, animate = false) {
    step = to;
    go('pair');
    if (animate) app.querySelector('.pair-screen').classList.add('sending');
  }

  function handle(action) {
    if (action === 'home') return go('home');
    if (action === 'reset') {
      state.pair = createPairDemo();
      state.pair.enter(origin);
      return go('pair');
    }
    if (action === 'back') {
      if (step === 'card') return move('intro');
      if (step === 'verify') return move('match');
      return go(origin);
    }
    if (action === 'next') {
      consent = false;
      if (candidate + 1 >= names[card.seeking].length) return move('waiting');
      candidate++;
      return move('letter',true);
    }
    if (action === 'card' && step === 'preview') card.unknown = false;
    if (action === 'verify') consent = false;
    move(action);
  }

  return { entry, screen, bind, handle, enter(from) { origin = from === 'account' ? 'account' : 'home'; } };
}
