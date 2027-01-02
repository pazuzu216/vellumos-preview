'use strict';

const sdk = new CocAppSDK();
const key = 'tasks.v1';
const controls = document.querySelector('fieldset');
const list = document.querySelector('ul');
const statusLine = document.querySelector('output');
const input = document.querySelector('#task');
const retry = document.querySelector('#retry');
let tasks = [];

function render() {
  list.replaceChildren();
  for (const [index, task] of tasks.entries()) {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.done;
    check.onchange = () => {
      task.done = check.checked;
      save();
    };
    const text = document.createElement('span');
    text.textContent = task.text;
    label.append(check, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      tasks.splice(index, 1);
      save();
    };
    row.append(label, remove);
    list.append(row);
  }
  const remaining = tasks.filter(task => !task.done).length;
  statusLine.textContent = tasks.length ? remaining + ' remaining' : 'No tasks';
  sdk.setTitle(document.title + ' (' + remaining + ')').catch(() => {});
}

// Keep edits in memory on a failed write. Never overwrite a failed read.
async function sync(operation) {
  controls.disabled = retry.hidden = true;
  try {
    await operation();
    render();
    controls.disabled = false;
    input.focus();
  } catch (error) {
    statusLine.textContent = 'Storage unavailable: ' + error.message;
    retry.onclick = () => sync(operation);
    retry.hidden = false;
  }
}

function save() {
  sync(() => sdk.storage.set(key, tasks));
}

function add() {
  const text = input.value.trim();
  if (!text || controls.disabled) return;
  if (tasks.length >= 100) {
    statusLine.textContent = 'List full. Remove a task first.';
    return;
  }
  tasks.push({ text, done: false });
  input.value = '';
  save();
}
document.querySelector('#add').onclick = add;
input.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) add();
};

sync(async () => {
  const saved = await sdk.storage.get(key) ?? [];
  if (!Array.isArray(saved) || saved.length > 100 ||
      !saved.every(item => typeof item?.text === 'string' && typeof item.done === 'boolean')) {
    throw new Error('Unrecognized list format');
  }
  tasks = saved;
});
