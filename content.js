// Finds each board column by its title text, without relying on GitHub's
// internal attribute names. Add any new column names here (lowercase).
const COLUMN_NAMES = ['backlog', 'ready', 'in progress', 'in review', 'done'];

function tagColumns() {
  const root = document.querySelector('#memex-root');
  if (!root) return;

  const titles = [];
  root.querySelectorAll('h2, h3, span, div').forEach((el) => {
    if (el.children.length) return;
    const name = el.textContent.trim().toLowerCase();
    if (COLUMN_NAMES.includes(name)) titles.push({ el, name });
  });

  titles.forEach(({ el, name }) => {
    // Climb until the next step up would also include a different column.
    let box = el;
    while (box.parentElement && box.parentElement !== root) {
      const parent = box.parentElement;
      if (titles.some((t) => t.name !== name && parent.contains(t.el))) {
        if (box !== el && box.getAttribute('data-column-name') !== name) {
          box.setAttribute('data-column-name', name);
        }
        return;
      }
      box = parent;
    }
  });
}

// GitHub draws the board after the page loads, so re-check when it changes.
let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  setTimeout(() => { queued = false; tagColumns(); }, 200);
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
tagColumns();
