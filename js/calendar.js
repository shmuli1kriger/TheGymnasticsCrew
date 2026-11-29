import { classTimes, classEndTimes, classDates } from './info.js';

try {
  if (!globalThis.Temporal) {
    globalThis.Temporal = (await import('@js-temporal/polyfill')).Temporal;
  }

  if (typeof classDates !== 'undefined' && classDates.length) {
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const toKey = plainDate => plainDate.toString();
    const fromKey = key => Temporal.PlainDate.from(key);

    const sortedKeys = [...classDates].sort();
    const classSet = new Set(sortedKeys);
    const first = fromKey(sortedKeys[0]);
    const last = fromKey(sortedKeys[sortedKeys.length - 1]);
    const todayKey = toKey(Temporal.Now.plainDateISO());

    const timesPanel = document.createElement('div');
    timesPanel.className = 'class-times';
    timesPanel.setAttribute('role', 'tooltip');
    timesPanel.id = 'class-times';
    timesPanel.hidden = true;
    document.body.appendChild(timesPanel);
    let openButton = null;

    function closeTimes() {
      timesPanel.hidden = true;
      if (openButton) openButton.removeAttribute('aria-describedby');
      openButton = null;
    }

    function showTimes(button) {
      if (openButton === button) return;
      closeTimes();
      const count = Math.min(classTimes.length, classEndTimes.length);
      const list = document.createElement('ul');
      for (let i = 0; i < count; i++) {
        const li = document.createElement('li');
        li.textContent = `${classTimes[i]} - ${classEndTimes[i]}`;
        list.appendChild(li);
      }
      timesPanel.replaceChildren(list);
      timesPanel.hidden = false;
      button.setAttribute('aria-describedby', timesPanel.id);
      openButton = button;

      const gap = 8;
      const rect = button.getBoundingClientRect();
      const box = timesPanel.getBoundingClientRect();
      let left = rect.right + gap;
      if (left + box.width > window.innerWidth - gap) left = rect.left - gap - box.width;
      left = Math.max(gap, left);
      const top = Math.min(Math.max(gap, rect.top + rect.height / 2 - box.height / 2), window.innerHeight - box.height - gap);
      timesPanel.style.left = `${left}px`;
      timesPanel.style.top = `${top}px`;
    }

    function buildMonth(year, month) {
      const card = document.createElement('section');
      card.className = 'month';

      const table = document.createElement('table');
      const caption = document.createElement('caption');
      caption.textContent = `${MONTHS[month]} ${year}`;
      table.appendChild(caption);

      const headRow = document.createElement('tr');
      WEEKDAYS.forEach(day => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = day.slice(0, 3);
        th.abbr = day;
        headRow.appendChild(th);
      });
      const thead = document.createElement('thead');
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      const firstOfMonth = Temporal.PlainDate.from({ year, month: month + 1, day: 1 });
      const daysInMonth = firstOfMonth.daysInMonth;
      let row = document.createElement('tr');
      for (let i = 0; i < firstOfMonth.dayOfWeek % 7; i++) {
        row.appendChild(document.createElement('td'));
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const date = firstOfMonth.with({ day });
        const weekday = date.dayOfWeek % 7; // Sunday = 0
        const key = toKey(date);
        const td = document.createElement('td');
        const num = document.createElement('span');
        num.className = 'day-num';
        num.textContent = day;

        if (classSet.has(key)) {
          td.className = 'class-day';
          const button = document.createElement('button');
          button.type = 'button';
          button.setAttribute('aria-label', `${WEEKDAYS[weekday]}, ${MONTHS[month]} ${day}, class`);
          const label = document.createElement('span');
          label.className = 'day-label';
          label.textContent = 'Class';
          button.append(num, label);
          button.addEventListener('mouseenter', () => showTimes(button));
          button.addEventListener('mouseleave', closeTimes);
          button.addEventListener('focus', () => showTimes(button));
          button.addEventListener('blur', closeTimes);
          button.addEventListener('click', () => (openButton === button ? closeTimes() : showTimes(button)));
          td.appendChild(button);
        } else if (weekday === 0 && Temporal.PlainDate.compare(date, first) > 0 && Temporal.PlainDate.compare(date, last) < 0) {
          td.className = 'no-class';
          td.setAttribute('aria-label', `${WEEKDAYS[0]}, ${MONTHS[month]} ${day}, no class`);
          const label = document.createElement('span');
          label.className = 'day-label';
          label.textContent = 'No class';
          td.append(num, label);
        } else {
          td.appendChild(num);
        }
        if (key === todayKey) td.classList.add('today');
        if (key < todayKey) td.classList.add('past');

        row.appendChild(td);
        if (weekday === 6 || day === daysInMonth) {
          while (row.children.length < 7) row.appendChild(document.createElement('td'));
          tbody.appendChild(row);
          row = document.createElement('tr');
        }
      }

      table.appendChild(tbody);
      card.appendChild(table);
      return card;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'calendar';

    const legend = document.createElement('ul');
    legend.className = 'legend';
    legend.innerHTML =
      '<li><span class="swatch swatch-class"></span> Class</li>' +
      '<li><span class="swatch swatch-none"></span> No class</li>' +
      '<li><span class="swatch swatch-today"></span> Today</li>';
    wrapper.appendChild(legend);

    const months = [...new Set(sortedKeys.map(k => k.slice(0, 7)))];
    months.forEach(ym => {
      const [y, m] = ym.split('-').map(Number);
      wrapper.appendChild(buildMonth(y, m - 1));
    });

    const signup = document.createElement('a');
    signup.className = 'signup-link';
    signup.href = '/signup.html';
    signup.textContent = 'Sign Up For Classes!';
    wrapper.appendChild(signup);

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeTimes();
    });
    window.addEventListener('scroll', closeTimes, { passive: true });

    const comingSoon = document.querySelector('#coming-soon');
    if (comingSoon) comingSoon.hidden = true;
    document.querySelector('main').appendChild(wrapper);
    wrapper.querySelector('.today')?.scrollIntoView({ block: 'center' });
  } else {
    document.querySelector('#coming-soon')?.classList.add('show');
  }
} catch (err) {
  console.error('Calendar failed to load:', err);
  const comingSoon = document.querySelector('#coming-soon');
  if (comingSoon) comingSoon.hidden = false;
  comingSoon?.classList.add('show');
}
